import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Terminal, Folder, Mail, Grid3X3, Gamepad2, Settings, Trophy, FileText, Trash2, ChevronLeft, ChevronDown, X, Wifi, Signal, Battery, BatteryCharging, Search, Mic, User, Briefcase, Code, Gamepad, Sun, Moon, Bluetooth, Plane, Volume2, Globe, MessageCircle, Send, Loader2, Music, Activity, Calculator as CalculatorIcon, StickyNote, Calendar as CalendarIcon, PawPrint } from 'lucide-react';
import { useAchievements } from '@/contexts/AchievementContext';
import { useSounds } from '@/hooks/useSounds';
import goatSkullLogo from '@/assets/goat-skull-logo.png';
import { supabase } from '@/integrations/supabase/client';

// App imports
import { Terminal as TerminalApp } from '../apps/Terminal';
import { Finder } from '../apps/Finder';
import { Email } from '../apps/Email';
import { Minesweeper } from '../apps/Minesweeper';
import { Snake } from '../apps/Snake';
import { Achievements } from '../apps/Achievements';
import { SystemPreferences } from '../apps/SystemPreferences';
import { PDFViewer } from '../apps/PDFViewer';
import { Trash } from '../apps/Trash';
import { Browser } from '../apps/Browser';
import { MusicPlayer } from '../apps/MusicPlayer';
import { Calculator } from '../apps/Calculator';
import { NotesApp } from '../apps/NotesApp';
import { Calendar } from '../apps/Calendar';
import { VirtualPet } from '../apps/VirtualPet';

// Mobile-specific components
import { MobileFolderView } from '../mobile/MobileFolderView';
import { MobileSettings } from '../mobile/MobileSettings';

// Wallpaper imports
import nebulaDark from '@/assets/wallpapers/nebula-dark.jpg';
import cyberCity from '@/assets/wallpapers/cyber-city.jpg';
import darkForest from '@/assets/wallpapers/dark-forest.jpg';
import amberWaves from '@/assets/wallpapers/amber-waves.jpg';
import auroraMountain from '@/assets/wallpapers/aurora-mountain.jpg';
import deepOcean from '@/assets/wallpapers/deep-ocean.jpg';

const wallpaperImages: Record<string, string> = {
  nebula: nebulaDark,
  'cyber-city': cyberCity,
  'dark-forest': darkForest,
  'amber-waves': amberWaves,
  aurora: auroraMountain,
  'deep-ocean': deepOcean,
};

interface AppConfig {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  component: React.ComponentType<any>;
}

const apps: AppConfig[] = [
  { id: 'terminal', title: 'Terminal', icon: <Terminal className="w-6 h-6" />, color: 'from-zinc-700 to-zinc-900', component: TerminalApp },
  { id: 'finder', title: 'Files', icon: <Folder className="w-6 h-6" />, color: 'from-amber-500 to-amber-700', component: Finder },
  { id: 'email', title: 'Email', icon: <Mail className="w-6 h-6" />, color: 'from-red-500 to-red-700', component: Email },
  { id: 'minesweeper', title: 'Minesweeper', icon: <Grid3X3 className="w-6 h-6" />, color: 'from-blue-500 to-blue-700', component: Minesweeper },
  { id: 'snake', title: 'Snake', icon: <Activity className="w-6 h-6" />, color: 'from-green-500 to-green-700', component: Snake },
  { id: 'calculator', title: 'Calculator', icon: <CalculatorIcon className="w-6 h-6" />, color: 'from-cyan-500 to-cyan-700', component: Calculator },
  { id: 'notes', title: 'Notes', icon: <StickyNote className="w-6 h-6" />, color: 'from-yellow-500 to-yellow-700', component: NotesApp },
  { id: 'calendar', title: 'Calendar', icon: <CalendarIcon className="w-6 h-6" />, color: 'from-blue-500 to-blue-700', component: Calendar },
  { id: 'pet', title: 'Pet', icon: <PawPrint className="w-6 h-6" />, color: 'from-pink-500 to-pink-700', component: VirtualPet },
  { id: 'music', title: 'Music', icon: <Music className="w-6 h-6" />, color: 'from-green-600 to-green-800', component: MusicPlayer },
  { id: 'achievements', title: 'Trophies', icon: <Trophy className="w-6 h-6" />, color: 'from-yellow-500 to-amber-600', component: Achievements },
  { id: 'preferences', title: 'Settings', icon: <Settings className="w-6 h-6" />, color: 'from-slate-600 to-slate-800', component: SystemPreferences },
  { id: 'pdf', title: 'Resume', icon: <FileText className="w-6 h-6" />, color: 'from-rose-500 to-rose-700', component: PDFViewer },
  { id: 'trash', title: 'Trash', icon: <Trash2 className="w-6 h-6" />, color: 'from-gray-600 to-gray-800', component: Trash },
  { id: 'browser', title: 'Browser', icon: <Globe className="w-6 h-6" />, color: 'from-cyan-500 to-blue-600', component: Browser },
];

// Portfolio sections for dock
const portfolioSections = [
  { id: 'about', title: 'About', folder: 'about', icon: <User className="w-6 h-6" /> },
  { id: 'experience', title: 'Experience', folder: 'experience', icon: <Briefcase className="w-6 h-6" /> },
  { id: 'projects', title: 'Projects', folder: 'projects', icon: <Code className="w-6 h-6" /> },
  { id: 'playground', title: 'Play', folder: 'playground', icon: <Gamepad className="w-6 h-6" /> },
];

interface RecentApp {
  app: AppConfig;
  timestamp: number;
}

export function MobileOS() {
  const [activeApp, setActiveApp] = useState<AppConfig | null>(null);
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAppSwitcher, setShowAppSwitcher] = useState(false);
  const [recentApps, setRecentApps] = useState<RecentApp[]>([]);
  const [appTransition, setAppTransition] = useState<'opening' | 'closing' | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const { unlockAchievement, unlockedCount, notifications: achievementNotifs } = useAchievements();
  const [currentTime, setCurrentTime] = useState(new Date());
  const { play } = useSounds();
  const [currentWallpaper, setCurrentWallpaper] = useState('nebula');
  const [showSettings, setShowSettings] = useState(false);
  
  // AI Chat state
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const aiInputRef = useRef<HTMLInputElement>(null);
  
  // Touch handling refs
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const touchCurrentX = useRef(0);
  const touchCurrentY = useRef(0);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [notificationPull, setNotificationPull] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalPages = 3; // Home + Apps + More Apps

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Touch handlers for home screen pagination
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchCurrentX.current = e.touches[0].clientX;
    touchCurrentY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchCurrentX.current = e.touches[0].clientX;
    touchCurrentY.current = e.touches[0].clientY;
    
    const deltaX = touchCurrentX.current - touchStartX.current;
    const deltaY = touchCurrentY.current - touchStartY.current;
    
    // Vertical swipe from top for notifications (only on home screen) - single swipe reveals
    if (!activeApp && !activeFolder && !showAppSwitcher && touchStartY.current < 100) {
      if (deltaY > 0 && Math.abs(deltaY) > Math.abs(deltaX)) {
        setNotificationPull(Math.min(deltaY * 1.2, 350));
        return;
      }
    }
    
    // Horizontal swipe for page navigation (only on home screen)
    if (!activeApp && !activeFolder && !showNotifications && !showAppSwitcher) {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Limit swipe based on current page
        let limitedOffset = deltaX;
        if (currentPage === 0 && deltaX > 0) limitedOffset = deltaX * 0.3;
        if (currentPage === totalPages - 1 && deltaX < 0) limitedOffset = deltaX * 0.3;
        setSwipeOffset(limitedOffset);
      }
    }
  };

  const handleTouchEnd = () => {
    const deltaX = touchCurrentX.current - touchStartX.current;
    const deltaY = touchCurrentY.current - touchStartY.current;
    
    // Handle notification pull - lower threshold for easier reveal
    if (notificationPull > 60) {
      setShowNotifications(true);
      play('open');
    }
    setNotificationPull(0);
    
    // Handle horizontal page swipe
    if (Math.abs(deltaX) > 80 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0 && currentPage < totalPages - 1) {
        setCurrentPage(prev => prev + 1);
        play('click');
      } else if (deltaX > 0 && currentPage > 0) {
        setCurrentPage(prev => prev - 1);
        play('click');
      }
    }
    setSwipeOffset(0);
    
    // Handle swipe up for app switcher
    if (deltaY < -100 && touchStartY.current > window.innerHeight - 100 && recentApps.length > 0) {
      setShowAppSwitcher(true);
      play('open');
    }
    
    // Handle swipe right to go back in apps
    if (deltaX > 100 && (activeApp || activeFolder)) {
      handleBack();
    }
  };

  const handleAppOpen = (app: AppConfig) => {
    play('click');
    setAppTransition('opening');
    
    setTimeout(() => {
      setActiveApp(app);
      setShowAppSwitcher(false);
      setAppTransition(null);
      play('open');
    }, 150);
    
    setRecentApps(prev => {
      const filtered = prev.filter(r => r.app.id !== app.id);
      return [{ app, timestamp: Date.now() }, ...filtered].slice(0, 5);
    });
    
    unlockAchievement('first_boot');
    if (app.id === 'terminal') unlockAchievement('command_line');
    if (app.id === 'minesweeper') unlockAchievement('first_mine');
    if (app.id === 'snake') unlockAchievement('gamer');
  };

  const handleFolderOpen = (folder: string) => {
    play('click');
    setAppTransition('opening');
    
    setTimeout(() => {
      setActiveFolder(folder);
      setAppTransition(null);
      play('open');
    }, 150);
    
    unlockAchievement('desktop_explorer');
  };

  const handleBack = useCallback(() => {
    setAppTransition('closing');
    play('close');
    
    setTimeout(() => {
      setActiveApp(null);
      setActiveFolder(null);
      setAppTransition(null);
    }, 200);
  }, [play]);

  const handleCloseNotifications = () => {
    play('close');
    setShowNotifications(false);
  };

  const handleCloseAppSwitcher = () => {
    play('close');
    setShowAppSwitcher(false);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  // AI Chat handlers
  const handleAISubmit = async () => {
    if (!aiQuery.trim() || aiLoading) return;
    
    setAiLoading(true);
    setAiResponse('');
    play('click');
    unlockAchievement('ai_curious');
    
    try {
      const response = await supabase.functions.invoke('ai-assistant', {
        body: { message: aiQuery }
      });
      
      if (response.error) throw response.error;
      setAiResponse(response.data.response);
    } catch (error) {
      console.error('AI error:', error);
      setAiResponse('Sorry, I encountered an error. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const openAIChat = () => {
    setShowAIChat(true);
    play('open');
    setTimeout(() => aiInputRef.current?.focus(), 100);
  };

  const closeAIChat = () => {
    setShowAIChat(false);
    setAiQuery('');
    setAiResponse('');
    play('close');
  };

  // Android-style status bar
  const StatusBar = ({ transparent = false, dark = false }: { transparent?: boolean; dark?: boolean }) => (
    <div className={`h-7 flex items-center justify-between px-4 text-xs ${transparent ? 'bg-transparent' : 'bg-background/80 backdrop-blur-sm'} ${dark ? 'text-white' : ''}`}>
      <span className="font-medium">{formatTime(currentTime)}</span>
      <div className="flex items-center gap-2">
        <Signal className="w-3.5 h-3.5 opacity-80" />
        <Wifi className="w-3.5 h-3.5 opacity-80" />
        <div className="flex items-center gap-0.5">
          <span className="text-[10px] opacity-60">100</span>
          <Battery className="w-4 h-4 opacity-80 fill-current" />
        </div>
      </div>
    </div>
  );

  // Touch-enabled navigation bar with swipe indicator
  const NavigationBar = ({ onBack, showBack = false }: { onBack?: () => void; showBack?: boolean }) => (
    <div className="h-10 bg-background/90 backdrop-blur-sm flex items-center justify-center relative">
      {showBack && (
        <button 
          onClick={onBack}
          className="absolute left-4 p-2 rounded-full hover:bg-muted active:scale-90 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      <div className="w-32 h-1 bg-foreground/40 rounded-full" />
    </div>
  );

  // Notification shade (Android-style)
  if (showNotifications) {
    return (
      <div 
        className="fixed inset-0 bg-background/95 backdrop-blur-xl flex flex-col android-slide-down z-50"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <StatusBar />
        
        <div className="flex-1 overflow-auto">
          {/* Pull handle */}
          <div className="flex justify-center py-3">
            <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
          </div>
          
          {/* Quick settings grid */}
          <div className="px-4 pb-4">
            <div className="grid grid-cols-4 gap-2 mb-4">
              {[
                { icon: <Wifi className="w-5 h-5" />, label: 'Wi-Fi', active: true },
                { icon: <Bluetooth className="w-5 h-5" />, label: 'Bluetooth', active: true },
                { icon: <Plane className="w-5 h-5" />, label: 'Airplane', active: false },
                { icon: <Moon className="w-5 h-5" />, label: 'DND', active: false },
              ].map((tile, i) => (
                <button 
                  key={i}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all active:scale-95 ${
                    tile.active ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {tile.icon}
                  <span className="text-[10px] font-medium">{tile.label}</span>
                </button>
              ))}
            </div>
            
            <div className="grid grid-cols-4 gap-2 mb-4">
              {[
                { icon: <Signal className="w-5 h-5" />, label: 'Mobile', active: true },
                { icon: <Volume2 className="w-5 h-5" />, label: 'Sound', active: true },
                { icon: <Sun className="w-5 h-5" />, label: 'Brightness', active: false },
                { icon: <Settings className="w-5 h-5" />, label: 'Settings', active: false, action: () => { handleCloseNotifications(); handleAppOpen(apps.find(a => a.id === 'preferences')!); } },
              ].map((tile, i) => (
                <button 
                  key={i}
                  onClick={tile.action}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all active:scale-95 ${
                    tile.active ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {tile.icon}
                  <span className="text-[10px] font-medium">{tile.label}</span>
                </button>
              ))}
            </div>
            
            {/* Brightness slider */}
            <div className="bg-muted rounded-xl p-4 flex items-center gap-3">
              <Sun className="w-4 h-4 text-muted-foreground" />
              <div className="flex-1 h-1 bg-background rounded-full overflow-hidden">
                <div className="w-3/4 h-full bg-primary rounded-full" />
              </div>
            </div>
          </div>
          
          {/* Notifications */}
          <div className="px-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Notifications</h3>
            <div className="space-y-2">
              {achievementNotifs.length > 0 ? (
                achievementNotifs.map((notif) => (
                  <button 
                    key={notif.id} 
                    onClick={() => {
                      handleCloseNotifications();
                      const achievementsApp = apps.find(a => a.id === 'achievements');
                      if (achievementsApp) handleAppOpen(achievementsApp);
                    }}
                    className="w-full bg-card rounded-2xl p-4 flex items-start gap-3 shadow-sm border border-border/50 hover:bg-card/80 active:scale-[0.98] transition-all text-left"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-xl">
                      {notif.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{notif.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{notif.description}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground">now</span>
                  </button>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                    <Mail className="w-8 h-8 opacity-50" />
                  </div>
                  <p className="text-sm">No notifications</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <NavigationBar onBack={handleCloseNotifications} showBack />
      </div>
    );
  }

  // App switcher (Recent apps)
  if (showAppSwitcher) {
    return (
      <div 
        className="fixed inset-0 bg-background flex flex-col android-scale-in z-50"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <StatusBar />
        
        <div className="px-4 py-3">
          <h2 className="text-sm font-medium text-muted-foreground">Recent apps</h2>
        </div>
        
        <div className="flex-1 overflow-x-auto px-4 scrollbar-hide">
          <div className="flex gap-3 h-full items-center py-4">
            {recentApps.length > 0 ? (
              recentApps.map(({ app }, index) => (
                <button
                  key={app.id}
                  onClick={() => handleAppOpen(app)}
                  className="flex-shrink-0 w-56 bg-card rounded-3xl overflow-hidden border border-border/50 shadow-lg transition-all hover:scale-[1.02] active:scale-95"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="h-10 bg-card flex items-center px-3 gap-2 border-b border-border/30">
                    <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${app.color} flex items-center justify-center`}>
                      <span className="text-white scale-75">{app.icon}</span>
                    </div>
                    <span className="text-xs font-medium truncate">{app.title}</span>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setRecentApps(prev => prev.filter(r => r.app.id !== app.id));
                      }}
                      className="ml-auto p-1 rounded-full hover:bg-muted"
                    >
                      <X className="w-3 h-3 text-muted-foreground" />
                    </button>
                  </div>
                  <div className="h-72 bg-gradient-to-br from-muted/50 to-card flex items-center justify-center">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${app.color} flex items-center justify-center opacity-60`}>
                      {React.cloneElement(app.icon as React.ReactElement, { className: 'w-8 h-8' })}
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-muted-foreground text-sm">No recent apps</p>
              </div>
            )}
          </div>
        </div>
        
        {recentApps.length > 0 && (
          <div className="px-4 pb-4">
            <button 
              onClick={() => setRecentApps([])}
              className="w-full py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear all
            </button>
          </div>
        )}
        
        <NavigationBar onBack={handleCloseAppSwitcher} showBack />
      </div>
    );
  }

  // Active app view with touch navigation
  if (activeApp) {
    const AppComponent = activeApp.component;
    return (
      <div 
        className={`fixed inset-0 bg-card flex flex-col ${appTransition === 'closing' ? 'android-slide-out' : 'android-slide-in'} z-40`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="bg-card border-b border-border/50">
          <StatusBar />
          <div className="h-12 flex items-center px-2 gap-2">
            <button 
              onClick={handleBack}
              className="p-2 rounded-full hover:bg-muted active:scale-90 transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${activeApp.color} flex items-center justify-center`}>
              <span className="text-white scale-75">{activeApp.icon}</span>
            </div>
            <span className="font-medium text-sm">{activeApp.title}</span>
          </div>
        </div>
        
        <div className="flex-1 overflow-auto bg-background touch-pan-y">
          {activeApp.id === 'preferences' ? (
            <AppComponent onWallpaperChange={() => {}} />
          ) : (
            <AppComponent />
          )}
        </div>
        
        <NavigationBar onBack={handleBack} showBack />
      </div>
    );
  }

  // Settings view with native Android UI
  if (showSettings) {
    return (
      <div 
        className={`fixed inset-0 bg-background flex flex-col ${appTransition === 'closing' ? 'android-slide-out' : 'android-slide-in'} z-40`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <StatusBar />
        <div className="flex-1 overflow-hidden">
          <MobileSettings 
            onBack={() => { setShowSettings(false); play('close'); }}
            onWallpaperChange={(wp) => setCurrentWallpaper(wp.id)}
            currentWallpaper={currentWallpaper}
          />
        </div>
        <NavigationBar onBack={() => { setShowSettings(false); play('close'); }} showBack />
      </div>
    );
  }

  // Folder view with native Android UI
  if (activeFolder) {
    return (
      <div 
        className={`fixed inset-0 bg-background flex flex-col ${appTransition === 'closing' ? 'android-slide-out' : 'android-slide-in'} z-40`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <StatusBar />
        <div className="flex-1 overflow-hidden">
          <MobileFolderView 
            folder={activeFolder} 
            onBack={handleBack}
            onOpenApp={(appId) => {
              const app = apps.find(a => a.id === appId);
              if (app) handleAppOpen(app);
            }}
          />
        </div>
        <NavigationBar onBack={handleBack} showBack />
      </div>
    );
  }

  // Page content renderer
  const renderPage = (pageIndex: number) => {
    if (pageIndex === 0) {
      // Main home page with Resume and Clock
      return (
        <div className="min-w-full px-4 flex flex-col h-full">
          {/* Clock & Date widget */}
          <div className="text-center py-8">
            <h1 className="text-6xl font-extralight tracking-tight text-white">
              {formatTime(currentTime)}
            </h1>
            <p className="text-sm text-white/60 mt-2">{formatDate(currentTime)}</p>
          </div>

          {/* AI Assistant button */}
          <div className="mb-6">
            <button
              onClick={openAIChat}
              className="w-full bg-white/10 backdrop-blur-md rounded-full px-5 py-3.5 flex items-center gap-3 border border-white/10 active:scale-[0.98] transition-all"
            >
              <MessageCircle className="w-6 h-6 text-primary" />
              <span className="flex-1 text-sm text-white/50 text-left">Ask AI anything...</span>
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            </button>
          </div>

          {/* Resume quick access widget */}
          <button
            onClick={() => handleAppOpen(apps.find(a => a.id === 'pdf')!)}
            className="mb-6 bg-gradient-to-br from-rose-500/20 to-rose-700/20 backdrop-blur-md rounded-3xl p-5 border border-rose-500/20 active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-rose-700 flex items-center justify-center shadow-lg shadow-rose-500/30">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-white font-semibold">My Resume</h3>
                <p className="text-white/60 text-sm">View professional experience</p>
              </div>
              <ChevronLeft className="w-5 h-5 text-white/40 rotate-180" />
            </div>
          </button>

          {/* Quick apps */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[apps.find(a => a.id === 'terminal')!, apps.find(a => a.id === 'achievements')!, apps.find(a => a.id === 'email')!, apps.find(a => a.id === 'preferences')!].map((app) => (
              <button
                key={app.id}
                onClick={() => handleAppOpen(app)}
                className="flex flex-col items-center gap-2 active:scale-90 transition-all"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${app.color} flex items-center justify-center shadow-lg relative`}>
                  <span className="text-white">{app.icon}</span>
                  {app.id === 'achievements' && unlockedCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-[10px] font-bold rounded-full flex items-center justify-center text-white">
                      {unlockedCount}
                    </span>
                  )}
                </div>
                <span className="text-xs text-white/70">{app.title}</span>
              </button>
            ))}
          </div>

          <div className="flex-1" />
        </div>
      );
    } else if (pageIndex === 1) {
      // Apps page
      const appsPage1 = apps.filter(a => a.id !== 'pdf');
      return (
        <div className="min-w-full px-4 pt-8 flex flex-col h-full">
          <h2 className="text-lg font-semibold text-white/80 mb-4 px-2">Apps</h2>
          <div className="grid grid-cols-4 gap-x-4 gap-y-6">
            {appsPage1.map((app) => (
              <button
                key={app.id}
                onClick={() => handleAppOpen(app)}
                className="flex flex-col items-center gap-2 active:scale-90 transition-all"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${app.color} flex items-center justify-center shadow-lg relative`}>
                  <span className="text-white">{app.icon}</span>
                  {app.id === 'achievements' && unlockedCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-[10px] font-bold rounded-full flex items-center justify-center text-white">
                      {unlockedCount}
                    </span>
                  )}
                </div>
                <span className="text-xs text-white/70 text-center truncate w-full">{app.title}</span>
              </button>
            ))}
          </div>
          <div className="flex-1" />
        </div>
      );
    } else {
      // Folders page
      return (
        <div className="min-w-full px-4 pt-8 flex flex-col h-full">
          <h2 className="text-lg font-semibold text-white/80 mb-4 px-2">Folders</h2>
          <div className="space-y-3">
            {[
              { id: 'about', title: 'About Me', folder: 'about', desc: 'Learn about my background' },
              { id: 'experience', title: 'Experience', folder: 'experience', desc: 'Professional journey' },
              { id: 'projects', title: 'Projects', folder: 'projects', desc: 'Featured work' },
              { id: 'playground', title: 'Playground', folder: 'playground', desc: 'Fun experiments' },
            ].map((folder) => (
              <button
                key={folder.id}
                onClick={() => handleFolderOpen(folder.folder)}
                className="w-full bg-white/5 backdrop-blur-sm rounded-2xl p-4 flex items-center gap-4 border border-white/10 active:scale-[0.98] transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center">
                  <Folder className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-white font-medium">{folder.title}</h3>
                  <p className="text-white/50 text-sm">{folder.desc}</p>
                </div>
                <ChevronLeft className="w-5 h-5 text-white/30 rotate-180" />
              </button>
            ))}
          </div>
          <div className="flex-1" />
        </div>
      );
    }
  };

  // Handle opening settings
  const handleOpenSettings = () => {
    play('click');
    setAppTransition('opening');
    setTimeout(() => {
      setShowSettings(true);
      setAppTransition(null);
      play('open');
    }, 150);
  };

  // Home screen with pages
  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 flex flex-col overflow-hidden"
      style={{
        backgroundImage: wallpaperImages[currentWallpaper] ? `url(${wallpaperImages[currentWallpaper]})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: !wallpaperImages[currentWallpaper] ? '#0a0f1a' : undefined,
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black/30 pointer-events-none" />
      {/* Notification pull indicator */}
      <div 
        className="absolute top-0 left-0 right-0 bg-gradient-to-b from-primary/30 to-transparent transition-all duration-100 pointer-events-none z-50 flex flex-col items-center pt-8"
        style={{ 
          height: notificationPull,
          opacity: notificationPull > 0 ? 1 : 0,
        }}
      >
        <div className="w-12 h-12 rounded-full bg-primary/20 backdrop-blur-xl flex items-center justify-center border border-primary/30">
          <ChevronDown className={`w-6 h-6 text-primary transition-transform ${notificationPull > 120 ? 'rotate-180' : ''}`} />
        </div>
        <p className="text-primary text-xs mt-2 font-medium">
          {notificationPull > 120 ? 'Release to open' : 'Pull for notifications'}
        </p>
      </div>
      
      {/* Status bar */}
      <StatusBar transparent dark />

      {/* Pages container with swipe */}
      <div className="flex-1 overflow-hidden">
        <div 
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ 
            transform: `translateX(calc(-${currentPage * 100}% + ${swipeOffset}px))`,
            transition: swipeOffset !== 0 ? 'none' : 'transform 0.3s ease-out'
          }}
        >
          {[0, 1, 2].map(pageIndex => (
            <div key={pageIndex} className="min-w-full h-full">
              {renderPage(pageIndex)}
            </div>
          ))}
        </div>
      </div>

      {/* Page indicator dots */}
      <div className="flex justify-center gap-2 py-3">
        {[0, 1, 2].map((i) => (
          <button 
            key={i}
            onClick={() => { setCurrentPage(i); play('click'); }}
            className={`w-2 h-2 rounded-full transition-all ${
              i === currentPage ? 'bg-white w-6' : 'bg-white/30'
            }`}
          />
        ))}
      </div>

      {/* Portfolio Dock (bottom bar) */}
      <div className="px-4 pb-3">
        <div className="bg-white/10 backdrop-blur-xl rounded-[28px] px-2 py-2 flex items-center justify-around border border-white/10">
          {portfolioSections.map((section) => (
            <button
              key={section.id}
              onClick={() => handleFolderOpen(section.folder)}
              className="flex flex-col items-center gap-1 p-2 rounded-2xl active:scale-90 active:bg-white/10 transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/90 to-amber-600 flex items-center justify-center shadow-lg">
                <span className="text-white">{section.icon}</span>
              </div>
              <span className="text-[10px] text-white/70 font-medium">{section.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation bar */}
      <div className="h-8 flex items-center justify-center">
        <div className="w-32 h-1 bg-white/30 rounded-full" />
      </div>

      {/* AI Chat Overlay */}
      {showAIChat && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-xl flex flex-col android-slide-up z-50">
          <StatusBar />
          
          {/* Header */}
          <div className="flex items-center px-4 py-3 border-b border-border/50">
            <button 
              onClick={closeAIChat}
              className="p-2 -ml-2 rounded-full hover:bg-muted active:scale-90 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 ml-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold text-sm">AI Assistant</h2>
                <p className="text-xs text-muted-foreground">Powered by CyberOS</p>
              </div>
            </div>
          </div>
          
          {/* Chat content */}
          <div className="flex-1 overflow-auto p-4">
            {!aiResponse && !aiLoading && (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                  <MessageCircle className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Ask me anything!</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  I know about this portfolio, projects, experience, and skills.
                </p>
                <div className="grid grid-cols-1 gap-2 w-full max-w-sm">
                  {[
                    "What projects have you worked on?",
                    "Tell me about your experience",
                    "What are your skills?",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setAiQuery(suggestion);
                        setTimeout(handleAISubmit, 100);
                      }}
                      className="text-sm text-left p-3 rounded-xl bg-muted/50 hover:bg-muted active:scale-[0.98] transition-all border border-border/50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {aiLoading && (
              <div className="flex items-center gap-3 bg-muted/50 rounded-2xl p-4">
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
                <span className="text-sm text-muted-foreground">Thinking...</span>
              </div>
            )}
            
            {aiResponse && !aiLoading && (
              <div className="space-y-4">
                <div className="bg-primary/10 rounded-2xl p-4 ml-8">
                  <p className="text-sm">{aiQuery}</p>
                </div>
                <div className="bg-muted/50 rounded-2xl p-4 mr-8">
                  <p className="text-sm whitespace-pre-wrap">{aiResponse}</p>
                </div>
                <button
                  onClick={() => {
                    setAiQuery('');
                    setAiResponse('');
                    setTimeout(() => aiInputRef.current?.focus(), 100);
                  }}
                  className="w-full py-2 text-sm text-primary hover:underline"
                >
                  Ask another question
                </button>
              </div>
            )}
          </div>
          
          {/* Input area */}
          <div className="p-4 border-t border-border/50">
            <div className="flex items-center gap-2 bg-muted rounded-full px-4 py-2">
              <input
                ref={aiInputRef}
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAISubmit()}
                placeholder="Type your question..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                disabled={aiLoading}
              />
              <button
                onClick={handleAISubmit}
                disabled={!aiQuery.trim() || aiLoading}
                className="p-2 rounded-full bg-primary text-primary-foreground disabled:opacity-50 active:scale-90 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <NavigationBar onBack={closeAIChat} showBack />
        </div>
      )}
    </div>
  );
}
