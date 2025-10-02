import { Card, CardContent } from "@/components/ui/card";
import { Heart, TrendingUp, Zap } from "lucide-react";

interface SatisfactionMeterProps {
  satisfaction: number;
}

export default function SatisfactionMeter({ satisfaction }: SatisfactionMeterProps) {
  const getSatisfactionIcon = () => {
    if (satisfaction > 80) return <Zap className="text-destructive" size={20} />;
    if (satisfaction > 50) return <TrendingUp className="text-primary" size={20} />;
    return <Heart className="text-success" size={20} />;
  };

  const getSatisfactionColor = () => {
    if (satisfaction > 80) return "from-destructive via-primary to-success";
    if (satisfaction > 50) return "from-primary to-success";
    return "from-success to-primary";
  };

  const getSatisfactionText = () => {
    if (satisfaction >= 90) return "ЯРОСТЬ!";
    if (satisfaction >= 70) return "ЗЛОСТЬ";
    if (satisfaction >= 50) return "РАЗДРАЖЕНИЕ";
    if (satisfaction >= 30) return "НЕДОВОЛЬСТВО";
    return "СПОКОЙСТВИЕ";
  };

  return (
    <Card className="glass-effect rounded-full border-0 w-16" data-testid="satisfaction-meter">
      <CardContent className="p-3">
        <div className="text-center mb-2">
          {getSatisfactionIcon()}
        </div>
        
        {/* Vertical progress bar */}
        <div className="h-40 bg-muted rounded-full overflow-hidden relative">
          <div 
            className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${getSatisfactionColor()} transition-all duration-500 ease-out satisfaction-meter`}
            style={{ height: `${satisfaction}%` }}
            data-testid="satisfaction-progress"
          />
          
          {/* Tick marks */}
          <div className="absolute inset-0 flex flex-col justify-between py-1">
            {[100, 75, 50, 25, 0].map((tick) => (
              <div key={tick} className="h-0.5 bg-background/30 mx-1" />
            ))}
          </div>
        </div>
        
        <div className="text-center mt-2">
          <div className="text-sm font-bold" data-testid="satisfaction-percentage">
            {satisfaction}%
          </div>
        </div>
        
        {/* Satisfaction level text */}
        <div className="text-center mt-1">
          <div className="text-xs font-semibold transform -rotate-90 origin-center whitespace-nowrap" 
               style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
               data-testid="satisfaction-text">
            {getSatisfactionText()}
          </div>
        </div>
        
        {/* Pulse effect for high satisfaction */}
        {satisfaction > 80 && (
          <div className="absolute inset-0 rounded-full bg-destructive/20 animate-ping" />
        )}
      </CardContent>
    </Card>
  );
}
