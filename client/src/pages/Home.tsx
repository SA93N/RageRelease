import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import PhotoUpload from "@/components/PhotoUpload";
import { Haze, Users, Play, Crown, Shield, Camera, Gamepad2, TrendingUp, Share, Gift, Laugh, Building } from "lucide-react";

export default function Home() {
  const [activeSection, setActiveSection] = useState("home");

  // Mock user data - in real app this would come from authentication
  const mockUser = {
    id: "user-1",
    level: 2,
    totalPunches: 427,
    streak: 12,
    achievements: 7,
    subscription: "free"
  };

  const levels = [
    {
      id: 1,
      name: "Офисный Бунт",
      requirement: "100 ударов",
      completed: true,
      rewards: ["Пачка срочных документов", "Стикер \"Надо было сделать вчера\""],
      icon: "💼"
    },
    {
      id: 2,
      name: "Социальный Релиз",
      requirement: "500 ударов",
      current: true,
      progress: 85,
      rewards: ["Совместная сессия"],
      icon: "👥"
    },
    {
      id: 3,
      name: "Политический Катарсис",
      requirement: "1000 ударов + 10 друзей",
      locked: true,
      rewards: ["Новые фоны", "Абсурдные реакции"],
      icon: "🏛️"
    },
    {
      id: 4,
      name: "Мастер Стресса",
      requirement: "Подписка Rage Master",
      premium: true,
      rewards: ["Персонализация", "Супер-удар"],
      icon: "👑"
    }
  ];

  const features = [
    {
      icon: <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center"><Gamepad2 className="text-2xl text-primary" /></div>,
      title: "ИИ распознавание",
      description: "Автоматическое обнаружение лица и встраивание в 3D модель за секунды"
    },
    {
      icon: <div className="w-14 h-14 bg-accent/20 rounded-xl flex items-center justify-center"><Shield className="text-2xl text-accent" /></div>,
      title: "Анонимность",
      description: "ИИ стилизация сохраняет черты, но делает лицо неузнаваемым"
    },
    {
      icon: <div className="w-14 h-14 bg-secondary/20 rounded-xl flex items-center justify-center"><Gamepad2 className="text-2xl text-secondary" /></div>,
      title: "Игровая механика",
      description: "Плавные анимации и контекстные звуковые эффекты для каждого оружия"
    },
    {
      icon: <div className="w-14 h-14 bg-success/20 rounded-xl flex items-center justify-center"><TrendingUp className="text-2xl text-success" /></div>,
      title: "Отслеживание прогресса",
      description: "Визуальная шкала удовлетворения и детальная статистика ударов"
    },
    {
      icon: <div className="w-14 h-14 bg-destructive/20 rounded-xl flex items-center justify-center"><Share className="text-2xl text-destructive" /></div>,
      title: "Вирусность",
      description: "Мгновенные скриншоты с автогенерацией ироничных подписей"
    },
    {
      icon: <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center"><Users className="text-2xl text-primary" /></div>,
      title: "Мультиплеер",
      description: "Синхронизированные удары и общая шкала удовлетворения в реальном времени"
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-effect">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center">
              <Haze className="text-white" size={20} />
            </div>
            <h1 className="text-2xl font-bold gradient-text" data-testid="text-app-title">Rage Release</h1>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => setActiveSection("features")} 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-nav-features"
            >
              Возможности
            </button>
            <button 
              onClick={() => setActiveSection("levels")} 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-nav-levels"
            >
              Уровни
            </button>
            <button 
              onClick={() => setActiveSection("pricing")} 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-nav-pricing"
            >
              Подписка
            </button>
          </nav>
          
          <div className="flex items-center gap-3">
            <Button variant="outline" className="hidden md:block" data-testid="button-login">
              Вход
            </Button>
            <Button className="gradient-bg text-white hover:opacity-90" data-testid="button-start">
              Начать
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-64 h-64 bg-primary rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-destructive rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6 px-4 py-2">
              🎮 Самая быстрая платформа для снятия стресса
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight" data-testid="text-hero-title">
              Превратите <span className="gradient-text">гнев</span> в <span className="gradient-text">веселье</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="text-hero-description">
              Загрузите фото, выберите оружие и начните бить! Мгновенный эмоциональный релиз с вирусным юмором для социальных сетей.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button 
                size="lg" 
                className="gradient-bg text-white hover:opacity-90 pulse-glow px-8 py-4"
                data-testid="button-start-release"
              >
                <Play className="mr-2" size={20} />
                Начать Релиз
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="px-8 py-4"
                data-testid="button-invite-friend"
              >
                <Users className="mr-2" size={20} />
                Пригласить Друга
              </Button>
            </div>
            
            <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto">
              <Card className="stat-card">
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-primary mb-2" data-testid="text-stat-punches">1M+</div>
                  <div className="text-sm text-muted-foreground">Ударов в день</div>
                </CardContent>
              </Card>
              <Card className="stat-card">
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-secondary mb-2" data-testid="text-stat-players">500K+</div>
                  <div className="text-sm text-muted-foreground">Активных игроков</div>
                </CardContent>
              </Card>
              <Card className="stat-card">
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-success mb-2" data-testid="text-stat-relief">98%</div>
                  <div className="text-sm text-muted-foreground">Снижение стресса</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Photo Upload Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-upload-title">Создайте свою мишень</h2>
              <p className="text-xl text-muted-foreground">Загрузите фото и ИИ автоматически подготовит мишень</p>
            </div>
            
            <PhotoUpload userId={mockUser.id} />
          </div>
        </div>
      </section>

      {/* Multiplayer Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4 px-4 py-2">
                <Users className="mr-2" size={16} />
                Совместная сессия
              </Badge>
              <h2 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-multiplayer-title">Бейте вместе с друзьями!</h2>
              <p className="text-xl text-muted-foreground">Пригласите друга и удвойте хаос</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <Card className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-primary/20 rounded-full flex items-center justify-center">
                  <div className="text-3xl text-primary">⚡</div>
                </div>
                <CardTitle className="text-lg mb-2">Удвоенный хаос</CardTitle>
                <p className="text-sm text-muted-foreground">Удары суммируются для быстрого заполнения шкалы</p>
              </Card>
              
              <Card className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-secondary/20 rounded-full flex items-center justify-center">
                  <Gift className="text-3xl text-secondary" />
                </div>
                <CardTitle className="text-lg mb-2">Бонусы за друзей</CardTitle>
                <p className="text-sm text-muted-foreground">Получайте очки и премиум оружие за каждого приглашенного</p>
              </Card>
              
              <Card className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-accent/20 rounded-full flex items-center justify-center">
                  <Laugh className="text-3xl text-accent" />
                </div>
                <CardTitle className="text-lg mb-2">Уникальные реакции</CardTitle>
                <p className="text-sm text-muted-foreground">Более смешные комментарии при совместных ударах</p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Levels & Progression Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-levels-title">Система прогресса</h2>
              <p className="text-xl text-muted-foreground">Разблокируйте новые уровни и эксклюзивный контент</p>
            </div>
            
            <div className="space-y-12">
              {levels.map((level, index) => (
                <div key={level.id} className="relative" data-testid={`card-level-${level.id}`}>
                  <div className="grid md:grid-cols-2 gap-8 items-center">
                    <div className={`${index % 2 === 0 ? 'md:order-1' : 'md:order-2'} text-center md:text-left`}>
                      <div className="inline-block mb-4">
                        {level.completed && (
                          <Badge className="bg-success/20 text-success mb-2">
                            ✅ Пройден
                          </Badge>
                        )}
                        {level.current && (
                          <Badge className="bg-primary/20 text-primary mb-2 pulse-glow">
                            🎯 В процессе
                          </Badge>
                        )}
                        {level.locked && (
                          <Badge variant="secondary" className="mb-2 opacity-60">
                            🔒 Заблокирован
                          </Badge>
                        )}
                        {level.premium && (
                          <Badge className="bg-secondary/20 text-secondary mb-2">
                            <Crown className="mr-1" size={14} />
                            Premium
                          </Badge>
                        )}
                        <h3 className="text-2xl font-bold mb-2" data-testid={`text-level-${level.id}-name`}>
                          Уровень {level.id}: {level.name}
                        </h3>
                        <p className="text-muted-foreground mb-3">{level.requirement}</p>
                        {level.current && (
                          <div className="flex items-center gap-2 text-sm">
                            <Progress value={level.progress} className="flex-1 max-w-xs" />
                            <span className="font-semibold">{mockUser.totalPunches}/500</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className={`${index % 2 === 0 ? 'md:order-2' : 'md:order-1'}`}>
                      <Card className={`p-4 ${level.completed ? 'border-success/30' : level.current ? 'gradient-bg border-primary/50' : 'opacity-60'}`}>
                        <div className="space-y-3">
                          {level.rewards.map((reward, rewardIndex) => (
                            <div key={rewardIndex} className="flex items-center gap-3">
                              <div className="text-3xl">{level.icon}</div>
                              <div>
                                <div className="font-semibold">{reward}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-pricing-title">Выберите свой план</h2>
              <p className="text-xl text-muted-foreground">Разблокируйте всю мощь Rage Release</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {/* Free Plan */}
              <Card className="border-2 border-border hover:border-primary/50 transition-colors">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                    <Users className="text-3xl text-foreground" />
                  </div>
                  <CardTitle className="text-2xl mb-2">Бесплатно</CardTitle>
                  <div className="text-4xl font-bold mb-2" data-testid="text-price-free">$0</div>
                  <div className="text-muted-foreground">Навсегда</div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-start gap-3">
                      <span className="text-success">✓</span>
                      <span className="text-sm">3 базовых оружия</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-success">✓</span>
                      <span className="text-sm">До 100 ударов в день</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-success">✓</span>
                      <span className="text-sm">Базовые фоны</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-success">✓</span>
                      <span className="text-sm">Скриншоты с водяным знаком</span>
                    </li>
                    <li className="flex items-start gap-3 opacity-40">
                      <span className="text-muted-foreground">✗</span>
                      <span className="text-sm">Совместные сессии</span>
                    </li>
                  </ul>
                  <Button variant="outline" className="w-full" data-testid="button-plan-free">
                    Текущий план
                  </Button>
                </CardContent>
              </Card>
              
              {/* Rage Pass */}
              <Card className="relative border-2 border-primary bg-gradient-to-br from-primary/20 to-destructive/20">
                <Badge className="absolute -top-4 left-1/2 transform -translate-x-1/2 gradient-bg text-white">
                  Популярно
                </Badge>
                <CardHeader className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-primary/20 rounded-full flex items-center justify-center">
                    <div className="text-3xl text-primary">🔥</div>
                  </div>
                  <CardTitle className="text-2xl mb-2">Rage Pass</CardTitle>
                  <div className="text-4xl font-bold mb-2" data-testid="text-price-rage">$6.99</div>
                  <div className="text-muted-foreground">в месяц</div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-start gap-3">
                      <span className="text-primary">✓</span>
                      <span className="text-sm font-semibold">Все базовые функции</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-primary">✓</span>
                      <span className="text-sm font-semibold">Неограниченные удары</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-primary">✓</span>
                      <span className="text-sm font-semibold">Без рекламы</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-primary">✓</span>
                      <span className="text-sm font-semibold">Все фоны</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-primary">✓</span>
                      <span className="text-sm font-semibold">Базовое премиум оружие</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-primary">✓</span>
                      <span className="text-sm font-semibold">Совместные сессии</span>
                    </li>
                  </ul>
                  <Button className="w-full gradient-bg text-white hover:opacity-90" data-testid="button-plan-rage">
                    Подписаться
                  </Button>
                </CardContent>
              </Card>
              
              {/* Corporate */}
              <Card className="border-2 border-secondary/50 hover:border-secondary transition-colors">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-secondary/20 rounded-full flex items-center justify-center">
                    <Building className="text-3xl text-secondary" />
                  </div>
                  <CardTitle className="text-2xl mb-2">Корпоративный</CardTitle>
                  <div className="text-4xl font-bold mb-2" data-testid="text-price-corporate">Custom</div>
                  <div className="text-muted-foreground">Годовой контракт</div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-start gap-3">
                      <span className="text-secondary">✓</span>
                      <span className="text-sm font-semibold">Все функции Rage Pass</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-secondary">✓</span>
                      <span className="text-sm font-semibold">Тематические наборы</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-secondary">✓</span>
                      <span className="text-sm font-semibold">Корпоративный тимбилдинг</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-secondary">✓</span>
                      <span className="text-sm font-semibold">Приоритетная поддержка</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-secondary">✓</span>
                      <span className="text-sm font-semibold">Аналитика команды</span>
                    </li>
                  </ul>
                  <Button variant="outline" className="w-full border-secondary text-secondary hover:bg-secondary/10" data-testid="button-plan-corporate">
                    Связаться с нами
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-features-title">Почему Rage Release?</h2>
              <p className="text-xl text-muted-foreground">Превосходство в каждой детали</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <Card key={index} className="p-6 hover:shadow-xl transition-shadow" data-testid={`card-feature-${index}`}>
                  <CardContent className="p-0">
                    {feature.icon}
                    <CardTitle className="text-xl mb-3 mt-4">{feature.title}</CardTitle>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="gradient-bg p-12 text-center relative overflow-hidden border-0">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-10 left-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 right-10 w-60 h-60 bg-white rounded-full blur-3xl"></div>
              </div>
              
              <CardContent className="relative z-10 p-0">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6" data-testid="text-cta-title">
                  Готовы снять стресс?
                </h2>
                <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                  Присоединяйтесь к 500,000+ пользователей, которые уже нашли самый веселый способ борьбы со стрессом
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 px-8 py-4" data-testid="button-cta-start">
                    <Play className="mr-2" size={20} />
                    Начать бесплатно
                  </Button>
                  <Button size="lg" variant="outline" className="bg-white/20 text-white border-white hover:bg-white/30 px-8 py-4" data-testid="button-cta-premium">
                    <Crown className="mr-2" size={20} />
                    Попробовать Premium
                  </Button>
                </div>
                
                <div className="mt-8 flex items-center justify-center gap-8 text-white/80 text-sm">
                  <div className="flex items-center gap-2">
                    <span>✓</span>
                    <span>Без кредитной карты</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>✓</span>
                    <span>Отмена в любое время</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center">
                  <Haze className="text-white" size={20} />
                </div>
                <h3 className="text-xl font-bold gradient-text">Rage Release</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Превращаем гнев в веселье с 2024 года
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Продукт</h4>
              <ul className="space-y-2 text-sm">
                <li><button className="text-muted-foreground hover:text-foreground transition-colors">Возможности</button></li>
                <li><button className="text-muted-foreground hover:text-foreground transition-colors">Уровни</button></li>
                <li><button className="text-muted-foreground hover:text-foreground transition-colors">Цены</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Компания</h4>
              <ul className="space-y-2 text-sm">
                <li><button className="text-muted-foreground hover:text-foreground transition-colors">О нас</button></li>
                <li><button className="text-muted-foreground hover:text-foreground transition-colors">Блог</button></li>
                <li><button className="text-muted-foreground hover:text-foreground transition-colors">Карьера</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Поддержка</h4>
              <ul className="space-y-2 text-sm">
                <li><button className="text-muted-foreground hover:text-foreground transition-colors">Помощь</button></li>
                <li><button className="text-muted-foreground hover:text-foreground transition-colors">Контакты</button></li>
                <li><button className="text-muted-foreground hover:text-foreground transition-colors">FAQ</button></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-muted-foreground">
              © 2024 Rage Release. Все права защищены.
            </div>
            <div className="flex gap-6 text-sm">
              <button className="text-muted-foreground hover:text-foreground transition-colors">Конфиденциальность</button>
              <button className="text-muted-foreground hover:text-foreground transition-colors">Условия</button>
              <button className="text-muted-foreground hover:text-foreground transition-colors">Cookies</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
