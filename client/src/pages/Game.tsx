import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import GameCanvas from "@/components/GameCanvas";
import WeaponSelector from "@/components/WeaponSelector";
import SatisfactionMeter from "@/components/SatisfactionMeter";
import MultiplayerSession from "@/components/MultiplayerSession";
import SocialShare from "@/components/SocialShare";
import { useGameState } from "@/hooks/useGameState";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { WeaponType } from "@shared/schema";
import { Settings, X, Camera, UserPlus, Trophy, Flame, Target } from "lucide-react";

export default function Game() {
  const { sessionId } = useParams();
  const [, navigate] = useLocation();
  const [isMultiplayer, setIsMultiplayer] = useState(false);
  
  // Mock user data - in real app this would come from authentication
  const mockUser = {
    id: "user-1",
    level: 2,
    totalPunches: 427,
    streak: 12,
    achievements: 7,
    subscription: "free"
  };

  const {
    gameSession,
    satisfaction,
    currentWeapon,
    isActive,
    punches,
    updatePunches,
    updateSatisfaction,
    setWeapon,
    endGame
  } = useGameState(sessionId);

  const { 
    isConnected, 
    multiplayerSession, 
    participants, 
    sendPunch, 
    sendWeaponChange,
    joinSession,
    leaveSession 
  } = useWebSocket();

  // Fetch game session if sessionId provided
  const { data: session } = useQuery({
    queryKey: ['/api/game-sessions', sessionId],
    enabled: !!sessionId && !isMultiplayer,
  });

  useEffect(() => {
    // Check if this is a multiplayer session
    const urlParams = new URLSearchParams(window.location.search);
    const inviteCode = urlParams.get('invite');
    const multiplayerSessionId = urlParams.get('multiplayer');
    
    if (inviteCode || multiplayerSessionId) {
      setIsMultiplayer(true);
      if (multiplayerSessionId) {
        joinSession(multiplayerSessionId, mockUser.id);
      }
    }
  }, []);

  const handlePunch = (weapon: string, force: number = 1) => {
    const newPunches = punches + 1;
    const newSatisfaction = Math.min(100, satisfaction + Math.floor(force * 2));
    
    updatePunches(newPunches);
    updateSatisfaction(newSatisfaction);

    if (isMultiplayer && isConnected) {
      sendPunch(weapon, force);
    }
  };

  const handleWeaponChange = (weapon: string) => {
    setWeapon(weapon as WeaponType);
    if (isMultiplayer && isConnected) {
      sendWeaponChange(weapon);
    }
  };

  const handleExitGame = () => {
    if (isMultiplayer) {
      leaveSession();
    }
    endGame();
    navigate("/");
  };

  const handleInviteFriend = () => {
    if (isMultiplayer && multiplayerSession) {
      // Copy invite link to clipboard
      const inviteUrl = `${window.location.origin}/game?multiplayer=${multiplayerSession.id}&invite=${multiplayerSession.inviteCode}`;
      navigator.clipboard.writeText(inviteUrl);
      // Show toast notification
    }
  };

  const handleCaptureScreenshot = () => {
    // This would capture the canvas content and create a screenshot
    console.log("Capturing screenshot...");
  };

  if (!isActive && !isMultiplayer) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <div className="text-4xl mb-4">🎯</div>
            <h2 className="text-2xl font-bold mb-4">Сессия не найдена</h2>
            <p className="text-muted-foreground mb-6">
              Игровая сессия не существует или была завершена
            </p>
            <Button onClick={() => navigate("/")} data-testid="button-back-home">
              Вернуться домой
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Game Interface */}
      <div className="max-w-6xl mx-auto">
        <Card className="rounded-2xl overflow-hidden shadow-2xl border border-border">
          {/* Top HUD */}
          <div className="relative">
            <div className="absolute top-0 left-0 right-0 z-20 p-6 flex items-start justify-between">
              <Card className="glass-effect px-4 py-3 border-0">
                <CardContent className="p-0">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-destructive flex items-center justify-center text-white font-bold">
                      {mockUser.level}
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Уровень</div>
                      <div className="text-xl font-bold" data-testid="text-user-level">{mockUser.level}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="glass-effect px-4 py-3 min-w-[200px] border-0">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Удары</span>
                    <span className="text-sm font-bold" data-testid="text-punch-count">{punches}</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-secondary satisfaction-meter transition-all duration-500" 
                      style={{ width: `${satisfaction}%` }}
                      data-testid="progress-satisfaction"
                    />
                  </div>
                </CardContent>
              </Card>
              
              <Button variant="outline" size="icon" className="glass-effect border-0" data-testid="button-settings">
                <Settings size={20} />
              </Button>
            </div>
            
            {/* Main Game Canvas */}
            <div className="aspect-video relative">
              <GameCanvas 
                onPunch={handlePunch} 
                currentWeapon={currentWeapon}
                satisfaction={satisfaction}
                isMultiplayer={isMultiplayer}
                participants={participants}
              />
              
              {/* Satisfaction Meter - Vertical */}
              <div className="absolute right-6 top-1/2 -translate-y-1/2 z-20">
                <SatisfactionMeter satisfaction={satisfaction} />
              </div>
            </div>
            
            {/* Bottom HUD - Weapon Selection */}
            <div className="absolute bottom-0 left-0 right-0 z-20 p-6">
              <WeaponSelector 
                currentWeapon={currentWeapon}
                onWeaponChange={handleWeaponChange}
                userLevel={mockUser.level}
                subscription={mockUser.subscription}
              />
            </div>
          </div>
          
          {/* Action Bar */}
          <div className="bg-card/80 border-t border-border p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button 
                variant="destructive" 
                onClick={handleExitGame}
                data-testid="button-exit-game"
              >
                <X className="mr-2" size={16} />
                Выход
              </Button>
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                onClick={handleCaptureScreenshot}
                data-testid="button-screenshot"
              >
                <Camera className="mr-2" size={16} />
                Скриншот
              </Button>
              
              <Button 
                onClick={handleInviteFriend}
                data-testid="button-invite-friend"
              >
                <UserPlus className="mr-2" size={16} />
                {isMultiplayer ? "Пригласить друга" : "Совместная игра"}
              </Button>
            </div>
          </div>
        </Card>
        
        {/* Game Stats */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <Card className="stat-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Target className="text-primary" size={20} />
                </div>
                <div>
                  <div className="text-2xl font-bold" data-testid="text-total-punches">{punches}</div>
                  <div className="text-sm text-muted-foreground">Ударов в сессии</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="stat-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center">
                  <Flame className="text-secondary" size={20} />
                </div>
                <div>
                  <div className="text-2xl font-bold" data-testid="text-streak">{mockUser.streak}</div>
                  <div className="text-sm text-muted-foreground">Серия дней</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="stat-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                  <Trophy className="text-success" size={20} />
                </div>
                <div>
                  <div className="text-2xl font-bold" data-testid="text-achievements">{mockUser.achievements}</div>
                  <div className="text-sm text-muted-foreground">Достижения</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Multiplayer Session Panel */}
        {isMultiplayer && (
          <div className="mt-8">
            <MultiplayerSession 
              session={multiplayerSession}
              participants={participants}
              currentUserId={mockUser.id}
              isConnected={isConnected}
            />
          </div>
        )}

        {/* Social Share Panel */}
        <div className="mt-8">
          <SocialShare 
            sessionStats={{
              satisfaction,
              totalPunches: punches,
              weaponUsed: currentWeapon,
              level: mockUser.level
            }}
          />
        </div>
      </div>
    </div>
  );
}
