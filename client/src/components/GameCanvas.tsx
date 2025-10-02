import { useRef, useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WEAPONS } from "@shared/schema";
import type { WeaponType, MultiplayerParticipant } from "@shared/schema";

interface GameCanvasProps {
  onPunch: (weapon: string, force?: number) => void;
  currentWeapon: WeaponType;
  satisfaction: number;
  isMultiplayer?: boolean;
  participants?: MultiplayerParticipant[];
}

interface PunchEffect {
  id: string;
  x: number;
  y: number;
  weapon: WeaponType;
  timestamp: number;
  userId?: string;
}

export default function GameCanvas({ 
  onPunch, 
  currentWeapon, 
  satisfaction, 
  isMultiplayer = false, 
  participants = [] 
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [punchEffects, setPunchEffects] = useState<PunchEffect[]>([]);
  const [isTargetLoaded, setIsTargetLoaded] = useState(false);
  const [targetShake, setTargetShake] = useState(false);

  // Mock target data - in real app this would come from props
  const hasTarget = true;

  useEffect(() => {
    // Simulate target loading
    const timer = setTimeout(() => {
      setIsTargetLoaded(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Clean up old punch effects
  useEffect(() => {
    const cleanup = setInterval(() => {
      const now = Date.now();
      setPunchEffects(effects => 
        effects.filter(effect => now - effect.timestamp < 2000)
      );
    }, 1000);

    return () => clearInterval(cleanup);
  }, []);

  const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (!hasTarget) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Calculate force based on distance from center
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
    const maxDistance = Math.sqrt(centerX ** 2 + centerY ** 2);
    const force = Math.max(0.5, 1 - (distance / maxDistance));

    // Add punch effect
    const punchEffect: PunchEffect = {
      id: Math.random().toString(36),
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      weapon: currentWeapon,
      timestamp: Date.now(),
    };

    setPunchEffects(effects => [...effects, punchEffect]);
    
    // Trigger target shake
    setTargetShake(true);
    setTimeout(() => setTargetShake(false), 300);

    // Call punch handler
    onPunch(currentWeapon, force);
  }, [hasTarget, currentWeapon, onPunch]);

  // Handle multiplayer punch effects
  const addMultiplayerPunchEffect = useCallback((x: number, y: number, weapon: WeaponType, userId: string) => {
    const punchEffect: PunchEffect = {
      id: Math.random().toString(36),
      x,
      y,
      weapon,
      timestamp: Date.now(),
      userId,
    };

    setPunchEffects(effects => [...effects, punchEffect]);
    setTargetShake(true);
    setTimeout(() => setTargetShake(false), 200);
  }, []);

  const getWeaponEmoji = (weapon: WeaponType) => {
    return WEAPONS[weapon]?.emoji || "👊";
  };

  const getPunchText = (weapon: WeaponType) => {
    const texts: Record<WeaponType, string[]> = {
      pillow: ["МЯГКО!", "ПУШИСТО!", "СПАТЬ ПОРА!"],
      tomato: ["СОЧНО!", "ПЛОП!", "САЛАТИК!"],
      papers: ["БЮРОКРАТИЯ!", "ДЕДЛАЙН!", "ОТЧЁТ!"],
      sticker: ["КЛЕЙ!", "ЛИПКО!", "НА ЛОБА!"],
      meteor: ["БУМ!", "КОСМОС!", "ВЗРЫВ!"],
      freeze: ["ЗАМОРОЖЕН!", "ЛЕДЫШКА!", "ХОЛОДНО!"],
      fireball: ["ОГОНЬ!", "ЖАРКО!", "ПОЖАР!"],
      nuclear: ["БАБАХ!", "АТОМ!", "ВЗРЫВ!"],
    };
    const options = texts[weapon] || ["УДАР!"];
    return options[Math.floor(Math.random() * options.length)];
  };

  if (!hasTarget) {
    return (
      <div className="aspect-video bg-gradient-to-br from-muted via-card to-muted flex items-center justify-center">
        <div className="text-center" data-testid="canvas-no-target">
          <div className="text-6xl mb-4">🎯</div>
          <p className="text-muted-foreground">Загрузите фото для создания мишени</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={canvasRef}
      className="aspect-video bg-gradient-to-br from-muted via-card to-muted relative cursor-crosshair overflow-hidden"
      onClick={handleCanvasClick}
      data-testid="game-canvas"
    >
      {/* Background Effects */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-primary rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-destructive rounded-full blur-2xl animate-pulse delay-1000"></div>
      </div>

      {/* Target */}
      <div className="absolute inset-0 flex items-center justify-center">
        {!isTargetLoaded ? (
          <div className="text-center" data-testid="target-loading">
            <div className="w-32 h-32 mx-auto rounded-full bg-primary/20 mb-4 flex items-center justify-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
            <p className="text-muted-foreground">Подготовка мишени...</p>
          </div>
        ) : (
          <div 
            className={`relative transition-all duration-300 ${targetShake ? 'punch-effect' : ''} floating`}
            data-testid="target-display"
          >
            <div className="w-64 h-64 rounded-full bg-gradient-to-br from-primary/30 to-destructive/30 flex items-center justify-center relative overflow-hidden">
              {/* Mock target face - in real app this would be the processed image */}
              <div className="absolute inset-4 rounded-full bg-gradient-to-br from-muted to-card flex items-center justify-center">
                <div className="text-8xl opacity-80">😤</div>
              </div>
              
              {/* Target rings */}
              <div className="absolute inset-8 rounded-full border-4 border-destructive/30"></div>
              <div className="absolute inset-12 rounded-full border-4 border-primary/30"></div>
              <div className="absolute inset-16 rounded-full border-4 border-accent/30"></div>
            </div>
            
            {/* Satisfaction indicator on target */}
            <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
              <Badge 
                variant="outline" 
                className={`glass-effect px-3 py-1 ${
                  satisfaction > 70 ? 'border-success text-success' :
                  satisfaction > 40 ? 'border-primary text-primary' :
                  'border-destructive text-destructive'
                }`}
                data-testid="target-satisfaction-badge"
              >
                {satisfaction}% злости
              </Badge>
            </div>
          </div>
        )}
      </div>

      {/* Punch Effects */}
      {punchEffects.map((effect) => (
        <div
          key={effect.id}
          className="absolute pointer-events-none z-10 animate-bounce"
          style={{
            left: `${effect.x}%`,
            top: `${effect.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
          data-testid={`punch-effect-${effect.weapon}`}
        >
          <div className="text-center">
            <div className="text-4xl mb-1">{getWeaponEmoji(effect.weapon)}</div>
            <div 
              className={`text-xl font-bold punch-effect ${
                effect.userId ? 'text-accent' : 'text-destructive'
              }`}
            >
              {getPunchText(effect.weapon)}
            </div>
          </div>
        </div>
      ))}

      {/* Multiplayer Indicators */}
      {isMultiplayer && participants.length > 1 && (
        <div className="absolute top-4 right-4 z-20">
          <Card className="glass-effect border-0 px-3 py-2">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
              <span className="text-success font-semibold" data-testid="multiplayer-indicator">
                {participants.filter(p => p.isOnline).length} игроков онлайн
              </span>
            </div>
          </Card>
        </div>
      )}

      {/* Click Instruction */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20">
        <Card className="glass-effect border-0 px-4 py-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="text-xl">👆</span>
            <span data-testid="click-instruction">Кликните для удара</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
