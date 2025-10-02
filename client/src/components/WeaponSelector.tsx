import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WEAPONS } from "@shared/schema";
import type { WeaponType } from "@shared/schema";
import { Lock, Plus } from "lucide-react";

interface WeaponSelectorProps {
  currentWeapon: WeaponType;
  onWeaponChange: (weapon: WeaponType) => void;
  userLevel: number;
  subscription: string;
}

export default function WeaponSelector({ 
  currentWeapon, 
  onWeaponChange, 
  userLevel, 
  subscription 
}: WeaponSelectorProps) {
  const getWeaponStatus = (weaponKey: WeaponType) => {
    const weapon = WEAPONS[weaponKey];
    
    if (weapon.isPremium && subscription === "free") {
      return "premium";
    }
    
    if (userLevel < weapon.unlockLevel) {
      return "locked";
    }
    
    return "available";
  };

  const getWeaponDescription = (weaponKey: WeaponType, status: string) => {
    const weapon = WEAPONS[weaponKey];
    
    switch (status) {
      case "premium":
        return "Premium";
      case "locked":
        return `${weapon.unlockLevel} ур.`;
      default:
        return "Доступно";
    }
  };

  const handleWeaponSelect = (weaponKey: WeaponType) => {
    const status = getWeaponStatus(weaponKey);
    if (status === "available") {
      onWeaponChange(weaponKey);
    }
  };

  // Available weapons to display
  const weaponKeys = Object.keys(WEAPONS) as WeaponType[];
  const displayWeapons = weaponKeys.slice(0, 5); // Show first 5 weapons

  return (
    <Card className="glass-effect rounded-2xl border-0 max-w-2xl mx-auto" data-testid="weapon-selector">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold text-muted-foreground">Выберите оружие</div>
          <Button variant="ghost" size="sm" className="text-accent hover:text-accent/80" data-testid="button-unlock-more">
            <Plus className="mr-1" size={16} />
            Разблокировать больше
          </Button>
        </div>
        
        <div className="grid grid-cols-5 gap-3">
          {displayWeapons.map((weaponKey) => {
            const weapon = WEAPONS[weaponKey];
            const status = getWeaponStatus(weaponKey);
            const isSelected = currentWeapon === weaponKey;
            const isDisabled = status !== "available";
            
            return (
              <button
                key={weaponKey}
                onClick={() => handleWeaponSelect(weaponKey)}
                disabled={isDisabled}
                className={`weapon-card relative p-3 rounded-xl border-2 transition-all duration-300 text-center ${
                  isSelected && !isDisabled
                    ? "bg-primary/20 border-primary scale-105" 
                    : isDisabled
                    ? "bg-card/50 border-border/50 opacity-60 cursor-not-allowed"
                    : "bg-card border-border hover:border-primary/50 hover:scale-105"
                }`}
                data-testid={`weapon-${weaponKey}`}
                data-weapon={weaponKey}
              >
                <div className="text-3xl mb-2">
                  {status === "locked" ? <Lock size={24} /> : weapon.emoji}
                </div>
                <div className="text-xs font-semibold mb-1">{weapon.name}</div>
                <div className={`text-xs ${
                  status === "premium" 
                    ? "text-secondary" 
                    : status === "locked" 
                    ? "text-muted-foreground" 
                    : "text-success"
                }`}>
                  {getWeaponDescription(weaponKey, status)}
                </div>
                
                {/* Premium badge */}
                {status === "premium" && (
                  <Badge 
                    className="absolute -top-1 -right-1 bg-secondary/20 text-secondary text-xs px-1 py-0"
                    data-testid={`badge-premium-${weaponKey}`}
                  >
                    ★
                  </Badge>
                )}
                
                {/* Selected indicator */}
                {isSelected && !isDisabled && (
                  <div 
                    className="absolute inset-0 rounded-xl border-2 border-primary animate-pulse" 
                    data-testid={`selected-${weaponKey}`}
                  />
                )}
              </button>
            );
          })}
        </div>
        
        {/* Current weapon info */}
        <div className="mt-4 pt-3 border-t border-border/50">
          <div className="flex items-center justify-center gap-3 text-sm">
            <span className="text-muted-foreground">Текущее оружие:</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{WEAPONS[currentWeapon].emoji}</span>
              <span className="font-semibold text-primary" data-testid="current-weapon-name">
                {WEAPONS[currentWeapon].name}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
