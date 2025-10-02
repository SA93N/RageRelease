import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Camera, Share, Download, Star, ExternalLink, Copy } from "lucide-react";

interface SocialShareProps {
  sessionStats: {
    satisfaction: number;
    totalPunches: number;
    weaponUsed: string;
    level: number;
  };
}

export default function SocialShare({ sessionStats }: SocialShareProps) {
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [caption, setCaption] = useState<string>("");
  const [isCapturing, setIsCapturing] = useState(false);
  const { toast } = useToast();

  const screenshotMutation = useMutation({
    mutationFn: async () => {
      setIsCapturing(true);
      
      // Simulate screenshot capture - in real app this would capture the canvas
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock screenshot data
      const mockScreenshot = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
      
      const response = await apiRequest('POST', '/api/screenshots', {
        sessionId: "mock-session-id",
        imageData: mockScreenshot,
      });
      
      return response.json();
    },
    onSuccess: (data) => {
      setScreenshot(data.imageUrl);
      setCaption(data.caption || generateDefaultCaption());
      setIsCapturing(false);
      toast({
        title: "Скриншот готов!",
        description: "Идеальный кадр захвачен и готов к публикации",
      });
    },
    onError: (error) => {
      setIsCapturing(false);
      toast({
        title: "Ошибка",
        description: "Не удалось сделать скриншот",
        variant: "destructive",
      });
    },
  });

  const generateDefaultCaption = () => {
    const { satisfaction, totalPunches, level } = sessionStats;
    return `Мой уровень снятия стресса: ${satisfaction}%. За эту сессию нанёс ${totalPunches} ударов на уровне ${level}! 🎯💪 #RageRelease`;
  };

  const handleCaptureScreenshot = () => {
    screenshotMutation.mutate();
  };

  const handleShareTelegram = () => {
    if (!screenshot) return;
    
    const text = encodeURIComponent(caption);
    const url = `https://t.me/share/url?url=${window.location.origin}&text=${text}`;
    window.open(url, '_blank');
    
    toast({
      title: "Поделились в Telegram!",
      description: "+50 очков за публикацию",
    });
  };

  const handleShareVK = () => {
    if (!screenshot) return;
    
    const text = encodeURIComponent(caption);
    const url = `https://vk.com/share.php?url=${window.location.origin}&title=${text}`;
    window.open(url, '_blank');
    
    toast({
      title: "Поделились в VK!",
      description: "+50 очков за публикацию",
    });
  };

  const handleShareTwitter = () => {
    if (!screenshot) return;
    
    const text = encodeURIComponent(caption);
    const url = `https://twitter.com/intent/tweet?text=${text}&url=${window.location.origin}`;
    window.open(url, '_blank');
    
    toast({
      title: "Поделились в Twitter!",
      description: "+50 очков за публикацию",
    });
  };

  const handleDownload = () => {
    if (!screenshot) return;
    
    // Create download link
    const link = document.createElement('a');
    link.download = `rage-release-${Date.now()}.png`;
    link.href = screenshot;
    link.click();
    
    toast({
      title: "Скриншот сохранён",
      description: "Файл загружен на ваше устройство",
    });
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      toast({
        title: "Подпись скопирована",
        description: "Вставьте её в любую социальную сеть",
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось скопировать подпись",
        variant: "destructive",
      });
    }
  };

  return (
    <Card data-testid="social-share">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share className="text-primary" size={24} />
          Поделитесь результатом
        </CardTitle>
        <p className="text-muted-foreground">Мгновенный кадр в самый абсурдный момент</p>
      </CardHeader>
      <CardContent>
        {/* Screenshot Area */}
        <div className="aspect-video bg-gradient-to-br from-muted via-card to-muted rounded-xl mb-6 relative overflow-hidden">
          {screenshot ? (
            <div className="w-full h-full relative">
              <img 
                src={screenshot} 
                alt="Game screenshot" 
                className="w-full h-full object-cover"
                data-testid="captured-screenshot"
              />
              {/* Watermark */}
              <div className="absolute bottom-4 right-4 px-4 py-2 glass-effect rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">R</span>
                  </div>
                  <span className="font-bold text-sm" data-testid="watermark">RageRelease.com</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full" data-testid="screenshot-placeholder">
              {isCapturing ? (
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 animate-spin">
                    <Camera className="w-full h-full text-primary" />
                  </div>
                  <p className="text-muted-foreground">Захват идеального кадра...</p>
                  <div className="mt-2 text-sm text-accent">Ищем самый абсурдный момент 🎭</div>
                </div>
              ) : (
                <div className="text-center">
                  <Camera className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">Идеальный кадр появится здесь</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Capture Button */}
        {!screenshot && (
          <div className="text-center mb-6">
            <Button 
              onClick={handleCaptureScreenshot}
              disabled={isCapturing}
              className="gradient-bg text-white hover:opacity-90 px-8 py-3"
              data-testid="button-capture-screenshot"
            >
              <Camera className="mr-2" size={20} />
              {isCapturing ? "Захватываю кадр..." : "Сделать идеальный кадр"}
            </Button>
          </div>
        )}

        {/* Caption and Sharing */}
        {screenshot && (
          <div className="space-y-4">
            {/* Caption Editor */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold">Подпись к посту</label>
                <Button variant="ghost" size="sm" onClick={handleCopyCaption} data-testid="button-copy-caption">
                  <Copy size={16} className="mr-1" />
                  Копировать
                </Button>
              </div>
              <Textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Автоматически сгенерированная подпись..."
                className="resize-none"
                data-testid="textarea-caption"
              />
            </div>

            {/* Social Share Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button 
                onClick={handleShareTelegram}
                className="bg-[#0088cc] hover:bg-[#0088cc]/90 text-white"
                data-testid="button-share-telegram"
              >
                <ExternalLink className="mr-2" size={16} />
                Telegram
              </Button>
              
              <Button 
                onClick={handleShareVK}
                className="bg-[#0077ff] hover:bg-[#0077ff]/90 text-white"
                data-testid="button-share-vk"
              >
                <ExternalLink className="mr-2" size={16} />
                VK
              </Button>
              
              <Button 
                onClick={handleShareTwitter}
                className="bg-[#1DA1F2] hover:bg-[#1DA1F2]/90 text-white"
                data-testid="button-share-twitter"
              >
                <ExternalLink className="mr-2" size={16} />
                Twitter
              </Button>
              
              <Button 
                variant="outline"
                onClick={handleDownload}
                data-testid="button-download"
              >
                <Download className="mr-2" size={16} />
                Скачать
              </Button>
            </div>

            {/* Bonus Info */}
            <Card className="bg-primary/10 border border-primary/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Star className="text-primary" size={20} />
                  <div className="flex-1">
                    <div className="font-semibold text-sm">Бонус за публикацию</div>
                    <div className="text-xs text-muted-foreground">Получите +50 очков за каждый пост в соцсетях</div>
                  </div>
                  <Badge className="bg-primary/20 text-primary" data-testid="share-bonus">
                    +50 XP
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-card/50 rounded-xl">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary" data-testid="stat-satisfaction">
                  {sessionStats.satisfaction}%
                </div>
                <div className="text-xs text-muted-foreground">Снятие стресса</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary" data-testid="stat-punches">
                  {sessionStats.totalPunches}
                </div>
                <div className="text-xs text-muted-foreground">Ударов</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-accent" data-testid="stat-level">
                  {sessionStats.level}
                </div>
                <div className="text-xs text-muted-foreground">Уровень</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-success" data-testid="stat-weapon">
                  🎯
                </div>
                <div className="text-xs text-muted-foreground">{sessionStats.weaponUsed}</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
