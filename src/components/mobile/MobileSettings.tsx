import React, { useState } from 'react';
import { 
  Monitor, Palette, User, LogOut, LogIn, Mail, Lock, Eye, EyeOff, 
  ChevronLeft, ChevronRight, Check, RotateCcw, Loader2
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAchievements } from '@/contexts/AchievementContext';
import { useTheme, themes } from '@/contexts/ThemeContext';
import { ScrollArea } from '@/components/ui/scroll-area';

// Wallpaper imports
import nebulaDark from '@/assets/wallpapers/nebula-dark.jpg';
import cyberCity from '@/assets/wallpapers/cyber-city.jpg';
import darkForest from '@/assets/wallpapers/dark-forest.jpg';
import amberWaves from '@/assets/wallpapers/amber-waves.jpg';
import auroraMountain from '@/assets/wallpapers/aurora-mountain.jpg';
import deepOcean from '@/assets/wallpapers/deep-ocean.jpg';

interface WallpaperOption {
  id: string;
  name: string;
  image: string;
  category: 'dark' | 'nature' | 'abstract';
}

const wallpapers: WallpaperOption[] = [
  { id: 'nebula', name: 'Nebula', image: nebulaDark, category: 'dark' },
  { id: 'cyber-city', name: 'Cyber City', image: cyberCity, category: 'dark' },
  { id: 'dark-forest', name: 'Dark Forest', image: darkForest, category: 'nature' },
  { id: 'amber-waves', name: 'Amber Waves', image: amberWaves, category: 'abstract' },
  { id: 'aurora', name: 'Aurora', image: auroraMountain, category: 'nature' },
  { id: 'deep-ocean', name: 'Deep Ocean', image: deepOcean, category: 'nature' },
];

interface ThemeOption {
  id: string;
  name: string;
  accent: string;
  preview: string;
}

interface MobileSettingsProps {
  onBack: () => void;
  onWallpaperChange?: (wallpaper: WallpaperOption) => void;
  currentWallpaper?: string;
}

type SettingsView = 'main' | 'account' | 'login' | 'signup' | 'wallpaper' | 'theme';

export function MobileSettings({ onBack, onWallpaperChange, currentWallpaper = 'nebula' }: MobileSettingsProps) {
  const [view, setView] = useState<SettingsView>('main');
  const [selectedWallpaper, setSelectedWallpaper] = useState(currentWallpaper);
  const { resetAchievements, unlockAchievement } = useAchievements();
  const { user, profile, loading, signIn, signUp, signOut, isAuthenticated } = useAuth();
  const { currentTheme, setTheme } = useTheme();
  
  // Auth form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  const handleWallpaperChange = (wp: WallpaperOption) => {
    setSelectedWallpaper(wp.id);
    onWallpaperChange?.(wp);
    unlockAchievement('theme_changer');
  };

  const handleThemeChange = (theme: ThemeOption) => {
    setTheme(theme);
    unlockAchievement('theme_changer');
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setAuthError('Please fill in all fields');
      return;
    }
    
    setAuthLoading(true);
    setAuthError(null);
    
    const { error } = await signIn(email, password);
    
    if (error) {
      setAuthError(error.message);
    } else {
      setAuthSuccess('Welcome back!');
      setTimeout(() => setView('main'), 1500);
    }
    
    setAuthLoading(false);
  };

  const handleSignup = async () => {
    if (!email || !password) {
      setAuthError('Please fill in all fields');
      return;
    }
    
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters');
      return;
    }
    
    setAuthLoading(true);
    setAuthError(null);
    
    const { error } = await signUp(email, password, displayName);
    
    if (error) {
      if (error.message.includes('already registered')) {
        setAuthError('This email is already registered. Try logging in instead.');
      } else {
        setAuthError(error.message);
      }
    } else {
      setAuthSuccess('Account created! Welcome aboard.');
      setTimeout(() => setView('main'), 1500);
    }
    
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    setAuthLoading(true);
    await signOut();
    setAuthLoading(false);
  };

  const handleRestart = () => {
    if (confirm('This will reset all achievements and reload. Continue?')) {
      resetAchievements();
      window.location.reload();
    }
  };

  const renderHeader = (title: string, showBack: boolean = true) => (
    <div className="flex items-center gap-3 p-4 border-b border-border/50 bg-card">
      {showBack && (
        <button 
          onClick={() => view === 'main' ? onBack() : setView('main')}
          className="p-2 -ml-2 rounded-full hover:bg-muted active:scale-90 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      <h1 className="font-semibold text-lg">{title}</h1>
    </div>
  );

  // Login View
  if (view === 'login') {
    return (
      <div className="flex flex-col h-full bg-background">
        {renderHeader('Sign In')}
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {authError && (
              <div className="bg-destructive/20 border border-destructive/50 rounded-xl p-3">
                <p className="text-sm text-destructive">{authError}</p>
              </div>
            )}
            {authSuccess && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-3">
                <p className="text-sm text-green-500">{authSuccess}</p>
              </div>
            )}
            
            <div className="space-y-3">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full pl-12 pr-4 py-3.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-12 pr-12 py-3.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <Eye className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>
            
            <button
              onClick={handleLogin}
              disabled={authLoading}
              className="w-full py-3.5 bg-primary text-primary-foreground font-medium rounded-xl active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {authLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
            
            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <button 
                onClick={() => { setView('signup'); setAuthError(null); setAuthSuccess(null); }}
                className="text-primary font-medium"
              >
                Sign up
              </button>
            </p>
          </div>
        </ScrollArea>
      </div>
    );
  }

  // Signup View
  if (view === 'signup') {
    return (
      <div className="flex flex-col h-full bg-background">
        {renderHeader('Create Account')}
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {authError && (
              <div className="bg-destructive/20 border border-destructive/50 rounded-xl p-3">
                <p className="text-sm text-destructive">{authError}</p>
              </div>
            )}
            {authSuccess && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-3">
                <p className="text-sm text-green-500">{authSuccess}</p>
              </div>
            )}
            
            <div className="space-y-3">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Display name (optional)"
                  className="w-full pl-12 pr-4 py-3.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full pl-12 pr-4 py-3.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min. 6 characters)"
                  className="w-full pl-12 pr-12 py-3.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <Eye className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>
            
            <button
              onClick={handleSignup}
              disabled={authLoading}
              className="w-full py-3.5 bg-primary text-primary-foreground font-medium rounded-xl active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {authLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <User className="w-5 h-5" />
                  Create Account
                </>
              )}
            </button>
            
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <button 
                onClick={() => { setView('login'); setAuthError(null); setAuthSuccess(null); }}
                className="text-primary font-medium"
              >
                Sign in
              </button>
            </p>
          </div>
        </ScrollArea>
      </div>
    );
  }

  // Wallpaper View
  if (view === 'wallpaper') {
    return (
      <div className="flex flex-col h-full bg-background">
        {renderHeader('Wallpaper')}
        <ScrollArea className="flex-1">
          <div className="p-4">
            <div className="grid grid-cols-2 gap-3">
              {wallpapers.map((wp) => (
                <button
                  key={wp.id}
                  onClick={() => handleWallpaperChange(wp)}
                  className={`relative aspect-video rounded-2xl overflow-hidden border-2 transition-all ${
                    selectedWallpaper === wp.id 
                      ? 'border-primary ring-2 ring-primary/30' 
                      : 'border-border hover:border-muted-foreground'
                  }`}
                >
                  <img 
                    src={wp.image} 
                    alt={wp.name}
                    className="w-full h-full object-cover"
                  />
                  {selectedWallpaper === wp.id && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary-foreground" />
                    </div>
                  )}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                    <p className="text-xs text-white font-medium">{wp.name}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </ScrollArea>
      </div>
    );
  }

  // Theme View
  if (view === 'theme') {
    return (
      <div className="flex flex-col h-full bg-background">
        {renderHeader('Accent Color')}
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-3">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => handleThemeChange(theme)}
                className={`w-full flex items-center gap-4 p-4 bg-card rounded-2xl border transition-all ${
                  currentTheme.id === theme.id 
                    ? 'border-primary' 
                    : 'border-border'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${theme.preview}`} />
                <span className="flex-1 text-left font-medium">{theme.name}</span>
                {currentTheme.id === theme.id && (
                  <Check className="w-5 h-5 text-primary" />
                )}
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>
    );
  }

  // Main Settings View
  return (
    <div className="flex flex-col h-full bg-background">
      {renderHeader('Settings')}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Account Section */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">Account</h2>
            
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : isAuthenticated ? (
              <div className="bg-card rounded-2xl border border-border overflow-hidden">
                <div className="p-4 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-7 h-7 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">
                      {profile?.display_name || user?.email?.split('@')[0]}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  disabled={authLoading}
                  className="w-full p-4 border-t border-border flex items-center gap-3 text-destructive hover:bg-destructive/10 transition-colors"
                >
                  {authLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <LogOut className="w-5 h-5" />
                  )}
                  <span className="font-medium">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={() => setView('login')}
                  className="w-full flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:bg-card/80 active:scale-[0.98] transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                    <LogIn className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium">Sign In</p>
                    <p className="text-xs text-muted-foreground">Access your saved data</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
                </button>
                
                <button
                  onClick={() => setView('signup')}
                  className="w-full flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:bg-card/80 active:scale-[0.98] transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-green-500" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium">Create Account</p>
                    <p className="text-xs text-muted-foreground">Save your preferences</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
                </button>
              </div>
            )}
          </div>

          {/* Appearance Section */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">Appearance</h2>
            
            <button
              onClick={() => setView('wallpaper')}
              className="w-full flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:bg-card/80 active:scale-[0.98] transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <Monitor className="w-5 h-5 text-blue-500" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium">Wallpaper</p>
                <p className="text-xs text-muted-foreground">
                  {wallpapers.find(w => w.id === selectedWallpaper)?.name || 'Default'}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
            </button>
            
            <button
              onClick={() => setView('theme')}
              className="w-full flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:bg-card/80 active:scale-[0.98] transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Palette className="w-5 h-5 text-purple-500" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium">Accent Color</p>
                <p className="text-xs text-muted-foreground">
                  {themes.find(t => t.id === selectedTheme)?.name || 'Cyber Blue'}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
            </button>
          </div>

          {/* System Section */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">System</h2>
            
            <button
              onClick={handleRestart}
              className="w-full flex items-center gap-4 p-4 bg-card rounded-2xl border border-border hover:bg-destructive/10 active:scale-[0.98] transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-destructive/20 flex items-center justify-center">
                <RotateCcw className="w-5 h-5 text-destructive" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-destructive">Reset System</p>
                <p className="text-xs text-muted-foreground">Clear all achievements and reload</p>
              </div>
            </button>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
