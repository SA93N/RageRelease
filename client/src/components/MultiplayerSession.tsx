import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import type { MultiplayerSession, MultiplayerParticipant } from "@shared/schema";
import { Users, Copy, ExternalLink, UserMinus, Crown, Wifi, WifiOff } from "lucide-react";

interface MultiplayerSessionProps {
  session: MultiplayerSession | null;
  participants: MultiplayerParticipant[];
  currentUserId: string;
  isConnected: boolean;
}

export default function MultiplayerSession({ 
  session, 
  participants, 
  currentUserId, 
  isConnected 
}: MultiplayerSessionProps) {
  const { toast } = useToast();

  if (!session) {
    return (
      <Card data-testid="multiplayer-no-session">
        <CardContent className="pt-6 text-center">
          <div className="text-4xl mb-4">👥</div>
          <h3 className="text-xl font-bold mb-2">Мультиплеер недоступен</h3>
          <p className="text-muted-foreground">Создайте или присоединитесь к сессии</p>
        </CardContent>
      </Card>
    );
  }

  const handleCopyInviteLink = async () => {
    if (!session) return;
    
    const inviteUrl = `${window.location.origin}/game?multiplayer=${session.id}&invite=${session.inviteCode}`;
    
    try {
      await navigator.clipboard.writeText(inviteUrl);
      toast({
        title: "Ссылка скопирована!",
        description: "Отправьте ссылку друзьям для присоединения",
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось скопировать ссылку",
        variant: "destructive",
      });
    }
  };

  const handleShareTelegram = () => {
    if (!session) return;
    
    const inviteUrl = `${window.location.origin}/game?multiplayer=${session.id}&invite=${session.inviteCode}`;
    const text = encodeURIComponent(`Присоединяйтесь к игре Rage Release! 🎯\n\n${inviteUrl}`);
    window.open(`https://t.me/share/url?url=${inviteUrl}&text=${text}`, '_blank');
  };

  const handleShareVK = () => {
    if (!session) return;
    
    const inviteUrl = `${window.location.origin}/game?multiplayer=${session.id}&invite=${session.inviteCode}`;
    const text = encodeURIComponent(`Присоединяйтесь к игре Rage Release! 🎯`);
    window.open(`https://vk.com/share.php?url=${inviteUrl}&title=${text}`, '_blank');
  };

  const currentParticipant = participants.find(p => p.userId === currentUserId);
  const isHost = currentParticipant?.isHost || false;
  const onlineParticipants = participants.filter(p => p.isOnline);
  const totalPunches = participants.reduce((sum, p) => sum + p.punches, 0);

  return (
    <div className="space-y-6">
      {/* Session Header */}
      <Card className="bg-gradient-to-br from-accent/20 to-primary/20 border-2 border-accent/50" data-testid="multiplayer-session-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="text-accent" size={24} />
              {session.name}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge 
                variant={isConnected ? "default" : "destructive"}
                className={isConnected ? "bg-success/20 text-success" : ""}
                data-testid="connection-status"
              >
                {isConnected ? <Wifi size={14} className="mr-1" /> : <WifiOff size={14} className="mr-1" />}
                {isConnected ? "Live" : "Отключен"}
              </Badge>
              {isHost && (
                <Badge className="bg-secondary/20 text-secondary" data-testid="host-badge">
                  <Crown size={14} className="mr-1" />
                  Хост
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Invite Section */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <label className="text-sm font-semibold">Пригласительный код:</label>
              <Badge variant="outline" className="font-mono text-lg" data-testid="invite-code">
                {session.inviteCode}
              </Badge>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleCopyInviteLink}
                data-testid="button-copy-invite"
              >
                <Copy size={16} className="mr-2" />
                Копировать ссылку
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleShareTelegram}
                className="bg-[#0088cc]/10 hover:bg-[#0088cc]/20 border-[#0088cc]/30"
                data-testid="button-share-telegram"
              >
                <ExternalLink size={16} className="mr-2" />
                Telegram
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleShareVK}
                className="bg-[#0077ff]/10 hover:bg-[#0077ff]/20 border-[#0077ff]/30"
                data-testid="button-share-vk"
              >
                <ExternalLink size={16} className="mr-2" />
                VK
              </Button>
            </div>
          </div>

          {/* Combined Stats */}
          <div className="bg-card/50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold">Общая шкала удовлетворения</div>
              <div className="text-2xl font-bold text-success" data-testid="combined-satisfaction">
                {session.combinedSatisfaction}%
              </div>
            </div>
            <Progress value={session.combinedSatisfaction} className="h-3 mb-3" data-testid="combined-progress" />
            <div className="text-xs text-center text-muted-foreground">
              Всего ударов: <span className="text-primary font-semibold" data-testid="total-punches">{totalPunches}</span>
              {session.combinedSatisfaction < 100 && (
                <> • Осталось до максимума: <span className="text-primary font-semibold">{100 - session.combinedSatisfaction}%</span></>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Participants List */}
      <Card data-testid="participants-list">
        <CardHeader>
          <CardTitle>
            Участники ({onlineParticipants.length}/{session.maxPlayers})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {participants.map((participant) => (
              <div 
                key={participant.id} 
                className="flex items-center justify-between p-4 bg-card/50 rounded-xl"
                data-testid={`participant-${participant.userId}`}
              >
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className={
                      participant.userId === currentUserId 
                        ? "bg-gradient-to-br from-primary to-destructive text-white font-bold"
                        : participant.isHost
                        ? "bg-secondary text-secondary-foreground"
                        : "bg-muted"
                    }>
                      {participant.userId === currentUserId 
                        ? "ВЫ" 
                        : participant.isHost 
                        ? "👑"
                        : "👤"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">
                      {participant.userId === currentUserId ? "Вы" : `Игрок ${participant.userId.slice(-4)}`}
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      {participant.isHost && (
                        <Badge variant="secondary" className="text-xs px-1 py-0">Хост</Badge>
                      )}
                      <span className={participant.isOnline ? "text-success" : "text-muted-foreground"}>
                        {participant.isOnline ? "● Онлайн" : "○ Офлайн"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-primary" data-testid={`participant-punches-${participant.userId}`}>
                    {participant.punches}
                  </div>
                  <div className="text-xs text-muted-foreground">ударов</div>
                </div>
              </div>
            ))}
            
            {/* Empty slots */}
            {Array.from({ length: session.maxPlayers - participants.length }).map((_, index) => (
              <div 
                key={`empty-${index}`}
                className="flex items-center justify-between p-4 bg-card/30 rounded-xl border-2 border-dashed border-border"
                data-testid={`empty-slot-${index}`}
              >
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 bg-muted">
                    <AvatarFallback className="text-muted-foreground">
                      <Users size={20} />
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-muted-foreground">Ожидание игрока...</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Session Actions */}
      {isHost && (
        <Card data-testid="host-actions">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" data-testid="button-session-settings">
                Настройки сессии
              </Button>
              <Button variant="destructive" className="flex-1" data-testid="button-end-session">
                <UserMinus className="mr-2" size={16} />
                Завершить сессию
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
