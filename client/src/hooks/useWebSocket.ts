import { useState, useEffect, useCallback, useRef } from 'react';
import type { MultiplayerSession, MultiplayerParticipant } from '@shared/schema';

interface WSMessage {
  type: string;
  data: any;
}

interface WebSocketHook {
  isConnected: boolean;
  multiplayerSession: MultiplayerSession | null;
  participants: MultiplayerParticipant[];
  sendPunch: (weapon: string, force: number) => void;
  sendWeaponChange: (weapon: string) => void;
  joinSession: (sessionId: string, userId: string) => void;
  leaveSession: () => void;
  error: string | null;
}

export function useWebSocket(): WebSocketHook {
  const [isConnected, setIsConnected] = useState(false);
  const [multiplayerSession, setMultiplayerSession] = useState<MultiplayerSession | null>(null);
  const [participants, setParticipants] = useState<MultiplayerParticipant[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setError(null);
        reconnectAttemptsRef.current = 0;
        
        // Start heartbeat
        const heartbeat = setInterval(() => {
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: 'HEARTBEAT', data: {} }));
          } else {
            clearInterval(heartbeat);
          }
        }, 30000);
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data);
          handleMessage(message);
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason);
        setIsConnected(false);
        
        // Attempt reconnection if not manually closed
        if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 10000);
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            connect();
          }, delay);
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('Ошибка подключения к серверу');
      };

    } catch (err) {
      console.error('Failed to create WebSocket connection:', err);
      setError('Не удалось установить соединение');
    }
  }, []);

  const handleMessage = useCallback((message: WSMessage) => {
    switch (message.type) {
      case 'SESSION_JOINED':
        console.log('Joined session:', message.data);
        break;

      case 'SESSION_UPDATE':
        setMultiplayerSession(message.data.session);
        setParticipants(message.data.participants || []);
        break;

      case 'PUNCH_RECEIVED':
        console.log('Punch received:', message.data);
        // This would trigger visual effects in the game canvas
        break;

      case 'WEAPON_CHANGED':
        console.log('Weapon changed:', message.data);
        break;

      case 'ERROR':
        setError(message.data.message);
        console.error('WebSocket error:', message.data);
        break;

      case 'HEARTBEAT_ACK':
        // Heartbeat acknowledged
        break;

      default:
        console.warn('Unknown message type:', message.type);
    }
  }, []);

  const sendMessage = useCallback((message: WSMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, cannot send message:', message);
    }
  }, []);

  const joinSession = useCallback((sessionId: string, userId: string) => {
    connect(); // Ensure connection is established
    
    // Wait for connection before joining
    const joinWhenReady = () => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        sendMessage({
          type: 'JOIN_SESSION',
          data: { sessionId, userId }
        });
      } else {
        setTimeout(joinWhenReady, 100);
      }
    };
    
    joinWhenReady();
  }, [connect, sendMessage]);

  const leaveSession = useCallback(() => {
    sendMessage({
      type: 'LEAVE_SESSION',
      data: {}
    });
    
    setMultiplayerSession(null);
    setParticipants([]);
  }, [sendMessage]);

  const sendPunch = useCallback((weapon: string, force: number) => {
    sendMessage({
      type: 'PUNCH',
      data: { weapon, force }
    });
  }, [sendMessage]);

  const sendWeaponChange = useCallback((weapon: string) => {
    sendMessage({
      type: 'CHANGE_WEAPON',
      data: { weapon }
    });
  }, [sendMessage]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.close(1000, 'Component unmounting');
      }
    };
  }, []);

  return {
    isConnected,
    multiplayerSession,
    participants,
    sendPunch,
    sendWeaponChange,
    joinSession,
    leaveSession,
    error,
  };
}
