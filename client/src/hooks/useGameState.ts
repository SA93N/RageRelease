import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import type { GameSession, WeaponType } from '@shared/schema';

interface GameState {
  gameSession: GameSession | null;
  satisfaction: number;
  currentWeapon: WeaponType;
  isActive: boolean;
  punches: number;
  targetId: string | null;
  updatePunches: (newCount: number) => void;
  updateSatisfaction: (newLevel: number) => void;
  setWeapon: (weapon: WeaponType) => void;
  endGame: () => void;
}

export function useGameState(sessionId?: string): GameState {
  const [satisfaction, setSatisfaction] = useState(0);
  const [currentWeapon, setCurrentWeapon] = useState<WeaponType>('pillow');
  const [punches, setPunches] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [targetId, setTargetId] = useState<string | null>(null);
  
  const queryClient = useQueryClient();

  // Fetch existing game session
  const { data: gameSession } = useQuery<GameSession>({
    queryKey: ['/api/game-sessions', sessionId],
    enabled: !!sessionId,
    refetchInterval: false,
  });

  // Initialize state from session data
  useEffect(() => {
    if (gameSession) {
      setSatisfaction(gameSession.satisfaction || 0);
      setCurrentWeapon(gameSession.currentWeapon as WeaponType || 'pillow');
      setPunches(gameSession.punches || 0);
      setIsActive(gameSession.isActive ?? true);
      setTargetId(gameSession.targetId);
    }
  }, [gameSession]);

  // Mutation to update game session
  const updateSessionMutation = useMutation({
    mutationFn: async (updates: Partial<GameSession>) => {
      if (!sessionId) return null;
      const response = await apiRequest('PATCH', `/api/game-sessions/${sessionId}`, updates);
      return response.json();
    },
    onSuccess: (updatedSession) => {
      if (updatedSession && sessionId) {
        queryClient.setQueryData(['/api/game-sessions', sessionId], updatedSession);
      }
    },
    onError: (error) => {
      console.error('Failed to update game session:', error);
    },
  });

  // Debounced update to avoid too many API calls
  const [updateTimeout, setUpdateTimeout] = useState<NodeJS.Timeout | null>(null);

  const debouncedUpdate = useCallback((updates: Partial<GameSession>) => {
    if (updateTimeout) {
      clearTimeout(updateTimeout);
    }

    const timeout = setTimeout(() => {
      updateSessionMutation.mutate(updates);
    }, 1000); // Wait 1 second before sending update

    setUpdateTimeout(timeout);
  }, [updateTimeout, updateSessionMutation]);

  const updatePunches = useCallback((newCount: number) => {
    setPunches(newCount);
    debouncedUpdate({ punches: newCount });
  }, [debouncedUpdate]);

  const updateSatisfaction = useCallback((newLevel: number) => {
    const clampedLevel = Math.max(0, Math.min(100, newLevel));
    setSatisfaction(clampedLevel);
    debouncedUpdate({ satisfaction: clampedLevel });
  }, [debouncedUpdate]);

  const setWeapon = useCallback((weapon: WeaponType) => {
    setCurrentWeapon(weapon);
    debouncedUpdate({ currentWeapon: weapon });
  }, [debouncedUpdate]);

  const endGame = useCallback(() => {
    setIsActive(false);
    if (sessionId) {
      updateSessionMutation.mutate({ isActive: false });
    }
  }, [sessionId, updateSessionMutation]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (updateTimeout) {
        clearTimeout(updateTimeout);
      }
    };
  }, [updateTimeout]);

  // Auto-save periodically for long sessions
  useEffect(() => {
    if (!sessionId || !isActive) return;

    const autoSaveInterval = setInterval(() => {
      updateSessionMutation.mutate({
        punches,
        satisfaction,
        currentWeapon,
        isActive,
      });
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [sessionId, isActive, punches, satisfaction, currentWeapon, updateSessionMutation]);

  return {
    gameSession: gameSession ?? null,
    satisfaction,
    currentWeapon,
    isActive,
    punches,
    targetId,
    updatePunches,
    updateSatisfaction,
    setWeapon,
    endGame,
  };
}
