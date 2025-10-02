import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CloudUpload, Shield, Image, Trash2, Play } from "lucide-react";
import { useLocation } from "wouter";

interface PhotoUploadProps {
  userId: string;
}

export default function PhotoUpload({ userId }: PhotoUploadProps) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [targetId, setTargetId] = useState<string | null>(null);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const uploadMutation = useMutation({
    mutationFn: async (data: { file: File; isAnonymous: boolean }) => {
      const formData = new FormData();
      formData.append('photo', data.file);
      formData.append('userId', userId);
      formData.append('isAnonymous', data.isAnonymous.toString());
      
      // Simulate processing progress
      const progressInterval = setInterval(() => {
        setProcessingProgress(prev => {
          if (prev >= 95) {
            clearInterval(progressInterval);
            return 95;
          }
          return prev + 5;
        });
      }, 200);

      const response = await apiRequest('POST', '/api/targets', formData);
      
      clearInterval(progressInterval);
      setProcessingProgress(100);
      
      return response.json();
    },
    onSuccess: (data) => {
      setTargetId(data.id);
      toast({
        title: "Успешно обработано!",
        description: "Ваша мишень готова к игре",
      });
    },
    onError: (error: any) => {
      console.error('Upload error:', error);
      setProcessingProgress(0);
      toast({
        title: "Ошибка обработки",
        description: error.message || "Не удалось обработать фото",
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[], isAnonymous: boolean = false) => {
    const file = acceptedFiles[0];
    if (file) {
      setProcessingProgress(0);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload file
      uploadMutation.mutate({ file, isAnonymous });
    }
  }, [uploadMutation]);

  const { getRootProps: getNormalProps, getInputProps: getNormalInputProps, isDragActive: isNormalDragActive } = useDropzone({
    onDrop: (files) => onDrop(files, false),
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const { getRootProps: getAnonProps, getInputProps: getAnonInputProps, isDragActive: isAnonDragActive } = useDropzone({
    onDrop: (files) => onDrop(files, true),
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleStartGame = async () => {
    if (!targetId) return;

    try {
      const response = await apiRequest('POST', '/api/game-sessions', {
        targetId,
        userId,
        punches: 0,
        satisfaction: 0,
        currentWeapon: 'pillow',
        isActive: true,
      });
      
      const session = await response.json();
      navigate(`/game/${session.id}`);
    } catch (error) {
      toast({
        title: "Ошибка",
        description: "Не удалось начать игру",
        variant: "destructive",
      });
    }
  };

  const handleDelete = () => {
    setUploadedImage(null);
    setTargetId(null);
    setProcessingProgress(0);
  };

  return (
    <div className="space-y-8">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Normal Mode Upload */}
        <Card 
          className={`border-2 border-dashed transition-colors cursor-pointer ${
            isNormalDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
          }`}
          data-testid="card-upload-normal"
        >
          <div {...getNormalProps()}>
            <input {...getNormalInputProps()} data-testid="input-upload-normal" />
            <CardContent className="pt-8 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-primary/20 rounded-full flex items-center justify-center">
                <CloudUpload className="text-4xl text-primary" size={32} />
              </div>
              <CardTitle className="text-2xl mb-3">Обычный режим</CardTitle>
              <p className="text-muted-foreground mb-6">ИИ распознает лицо и встроит его в модель для ударов</p>
              
              <Button className="mb-4" disabled={uploadMutation.isPending} data-testid="button-upload-normal">
                <Image className="mr-2" size={16} />
                Загрузить фото
              </Button>
              
              <div className="text-sm text-muted-foreground">
                Поддерживаются JPG, PNG до 10MB
              </div>
            </CardContent>
          </div>
        </Card>
        
        {/* Anonymous Mode Upload */}
        <Card 
          className={`border-2 bg-gradient-to-br from-accent/20 to-accent/5 transition-colors cursor-pointer ${
            isAnonDragActive ? 'border-accent' : 'border-accent/50 hover:border-accent'
          }`}
          data-testid="card-upload-anonymous"
        >
          <div {...getAnonProps()}>
            <input {...getAnonInputProps()} data-testid="input-upload-anonymous" />
            <CardContent className="pt-8 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-accent/20 rounded-full flex items-center justify-center">
                <Shield className="text-4xl text-accent" size={32} />
              </div>
              <div className="flex items-center justify-center gap-2 mb-3">
                <CardTitle className="text-2xl">Анонимный режим</CardTitle>
                <Badge className="px-2 py-1 bg-accent text-accent-foreground text-xs">NEW</Badge>
              </div>
              <p className="text-muted-foreground mb-6">ИИ стилизует лицо, сохраняя узнаваемые черты</p>
              
              <Button 
                className="bg-accent text-accent-foreground hover:opacity-90 mb-4" 
                disabled={uploadMutation.isPending}
                data-testid="button-upload-anonymous"
              >
                <Shield className="mr-2" size={16} />
                Загрузить анонимно
              </Button>
              
              <div className="flex items-center justify-center gap-2 text-sm text-accent">
                <Shield size={16} />
                <span>100% конфиденциально</span>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>
      
      {/* Preview Section */}
      {uploadedImage && (
        <Card data-testid="card-preview">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle data-testid="text-preview-title">Предпросмотр мишени</CardTitle>
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={handleDelete}
                data-testid="button-delete-image"
              >
                <Trash2 className="mr-2" size={16} />
                Удалить
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="aspect-video bg-muted rounded-xl flex items-center justify-center relative overflow-hidden">
              {uploadMutation.isPending ? (
                <div className="text-center" data-testid="processing-indicator">
                  <div className="w-32 h-32 mx-auto rounded-full bg-primary/20 mb-4 flex items-center justify-center">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
                  </div>
                  <div className="max-w-xs mx-auto mb-4">
                    <Progress value={processingProgress} className="h-2" data-testid="progress-processing" />
                  </div>
                  <p className="text-sm text-muted-foreground">ИИ обработка: {processingProgress}%</p>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center" data-testid="preview-image">
                  <img 
                    src={uploadedImage} 
                    alt="Uploaded target" 
                    className="max-w-full max-h-full object-contain rounded-lg"
                  />
                </div>
              )}
            </div>
            
            <div className="mt-6 flex gap-4">
              <Button 
                variant="outline" 
                className="flex-1" 
                onClick={handleDelete}
                disabled={uploadMutation.isPending}
                data-testid="button-upload-another"
              >
                <CloudUpload className="mr-2" size={16} />
                Загрузить другое
              </Button>
              <Button 
                className="flex-1 gradient-bg text-white hover:opacity-90" 
                onClick={handleStartGame}
                disabled={uploadMutation.isPending || !targetId}
                data-testid="button-start-game"
              >
                <Play className="mr-2" size={16} />
                Начать игру
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
