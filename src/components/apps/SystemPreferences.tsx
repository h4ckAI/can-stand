import React, { useState } from 'react';
import { Monitor, Palette, Clock, RotateCcw, User, LogIn, LogOut, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAchievements } from '@/contexts/AchievementContext';
import { useAuth } from '@/hooks/useAuth';
import { useTheme, themes } from '@/contexts/ThemeContext';

// Wallpaper imports
import nebulaDark from '@/assets/wallpapers/nebula-dark.jpg';
import cyberCity from '@/assets/wallpapers/cyber-city.jpg';
import darkForest from '@/assets/wallpapers/dark-forest.jpg';
import amberWaves from '@/assets/wallpapers/amber-waves.jpg';
import auroraMountain from '@/assets/wallpapers/aurora-mountain.jpg';
import deepOcean from '@/assets/wallpapers/deep-ocean.jpg';

export interface WallpaperOption {
  id: string;
  name: string;
  style: string;
  preview?: string;
  category: 'dark' | 'light' | 'animated' | 'image';
  image?: string;
}

interface ThemeOption {
  id: string;
  name: string;
  accent: string;
  preview: string;
}

const wallpapers: WallpaperOption[] = [
  // Animated wallpapers
  { id: 'matrix', name: 'Matrix Rain', style: 'bg-[#0a0a0a]', category: 'animated' },
  
  // Image wallpapers
  { id: 'nebula-dark', name: 'Nebula Dark', style: 'bg-cover bg-center', category: 'image', image: nebulaDark },
  { id: 'cyber-city', name: 'Cyber City', style: 'bg-cover bg-center', category: 'image', image: cyberCity },
  { id: 'dark-forest', name: 'Dark Forest', style: 'bg-cover bg-center', category: 'image', image: darkForest },
  { id: 'amber-waves', name: 'Amber Waves', style: 'bg-cover bg-center', category: 'image', image: amberWaves },
  { id: 'aurora-mountain', name: 'Aurora Mountain', style: 'bg-cover bg-center', category: 'image', image: auroraMountain },
  { id: 'deep-ocean', name: 'Deep Ocean', style: 'bg-cover bg-center', category: 'image', image: deepOcean },
];

interface PreferencesSectionProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}

function PreferencesSection({ icon, title, children }: PreferencesSectionProps) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="font-medium">{title}</h3>
      </div>
      {children}
    </div>
  );
}

interface SystemPreferencesProps {
  onWallpaperChange?: (wallpaper: WallpaperOption) => void;
  currentWallpaper?: string;
}

export function SystemPreferences({ onWallpaperChange, currentWallpaper = 'matrix' }: SystemPreferencesProps) {
  const [selectedWallpaper, setSelectedWallpaper] = useState(currentWallpaper);
  const [wallpaperCategory, setWallpaperCategory] = useState<'all' | 'animated' | 'image'>('all');
  const [screensaverEnabled, setScreensaverEnabled] = useState(false);
  const [screensaverTimeout, setScreensaverTimeout] = useState(5);
  const [currentView, setCurrentView] = useState<'main' | 'account' | 'login' | 'signup'>('main');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const { resetAchievements, unlockAchievement } = useAchievements();
  const { currentTheme, setTheme } = useTheme();
  const { user, profile, isAuthenticated, loading } = useAuth();

  // Don't block the UI on auth loading - most preferences work without auth
  const authLoading = loading;

  const filteredWallpapers = wallpaperCategory === 'all' 
    ? wallpapers 
    : wallpapers.filter(wp => wp.category === wallpaperCategory);

  const handleWallpaperChange = (wp: WallpaperOption) => {
    setSelectedWallpaper(wp.id);
    onWallpaperChange?.(wp);
    unlockAchievement('theme_changer');
  };

  const handleThemeChange = (theme: ThemeOption) => {
    setTheme(theme);
    unlockAchievement('theme_changer');
  };

  const handleRestart = () => {
    if (confirm('This will reset all achievements and reload the system. Continue?')) {
      resetAchievements();
      window.location.reload();
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setAuthError('Please fill in all fields');
      return;
    }
    setAuthError(null);
    setAuthSuccess(null);
    try {
      const { error } = await signIn(email, password);
      if (error) {
        setAuthError(error.message);
      } else {
        setAuthSuccess('Logged in successfully!');
        setCurrentView('account');
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      setAuthError('An unexpected error occurred');
    }
  };

  const handleSignup = async () => {
    if (!email || !password || !displayName) {
      setAuthError('Please fill in all fields');
      return;
    }
    setAuthError(null);
    setAuthSuccess(null);
    try {
      const { error } = await signUp(email, password, displayName);
      if (error) {
        setAuthError(error.message);
      } else {
        setAuthSuccess('Account created! Please check your email to verify your account.');
        setCurrentView('account');
        setEmail('');
        setPassword('');
        setDisplayName('');
      }
    } catch (err) {
      setAuthError('An unexpected error occurred');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setAuthSuccess('Logged out successfully!');
      setCurrentView('main');
    } catch (err) {
      setAuthError('Error signing out');
    }
  };

  if (currentView === 'login') {
    return (
      <div className="h-full bg-card p-6 overflow-auto">
        <div className="max-w-md mx-auto">
          <button
            onClick={() => setCurrentView('account')}
            className="mb-6 text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to Account
          </button>
          
          <h1 className="text-2xl font-semibold mb-6">Sign In</h1>
          
          {authError && (
            <div className="mb-4 p-3 bg-destructive/20 text-destructive rounded-lg text-sm">
              {authError}
            </div>
          )}
          
          {authSuccess && (
            <div className="mb-4 p-3 bg-green-500/20 text-green-400 rounded-lg text-sm">
              {authSuccess}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="your@email.com"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 bg-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="••••••••"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
            
            <div className="text-center">
              <span className="text-sm text-muted-foreground">Don't have an account? </span>
              <button
                onClick={() => { setCurrentView('signup'); setAuthError(null); setAuthSuccess(null); }}
                className="text-primary hover:underline text-sm"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'signup') {
    return (
      <div className="h-full bg-card p-6 overflow-auto">
        <div className="max-w-md mx-auto">
          <button
            onClick={() => setCurrentView('account')}
            className="mb-6 text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to Account
          </button>
          
          <h1 className="text-2xl font-semibold mb-6">Create Account</h1>
          
          {authError && (
            <div className="mb-4 p-3 bg-destructive/20 text-destructive rounded-lg text-sm">
              {authError}
            </div>
          )}
          
          {authSuccess && (
            <div className="mb-4 p-3 bg-green-500/20 text-green-400 rounded-lg text-sm">
              {authSuccess}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Display Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Your Name"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="your@email.com"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 bg-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="••••••••"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            
            <button
              onClick={handleSignup}
              disabled={loading}
              className="w-full py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
            
            <div className="text-center">
              <span className="text-sm text-muted-foreground">Already have an account? </span>
              <button
                onClick={() => { setCurrentView('login'); setAuthError(null); setAuthSuccess(null); }}
                className="text-primary hover:underline text-sm"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-card p-6 overflow-auto">
      <h1 className="text-2xl font-semibold mb-6">System Preferences</h1>

      <PreferencesSection 
        icon={<Monitor className="w-5 h-5 text-primary" />}
        title="Wallpaper"
      >
        {/* Category filter */}
        <div className="flex gap-2 mb-4">
          {(['all', 'animated', 'image'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setWallpaperCategory(cat)}
              className={`px-3 py-1 text-xs rounded-full capitalize transition-colors ${
                wallpaperCategory === cat 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted hover:bg-muted/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        <div className="grid grid-cols-3 gap-3 max-h-48 overflow-auto pr-1">
          {filteredWallpapers.map((wp) => (
            <button
              key={wp.id}
              onClick={() => handleWallpaperChange(wp)}
              className={`relative h-16 rounded-lg ${wp.style} border-2 transition-all overflow-hidden ${
                selectedWallpaper === wp.id 
                  ? 'border-primary ring-2 ring-primary/30' 
                  : 'border-border hover:border-muted-foreground'
              }`}
              style={wp.image ? { backgroundImage: `url(${wp.image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
              title={wp.name}
            >
              {wp.id === 'matrix' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[8px] text-cyber-green font-mono opacity-60">
                    ア イ ウ エ オ
                  </span>
                </div>
              )}
              {wp.category === 'animated' && wp.id !== 'matrix' && (
                <div className="absolute top-1 right-1">
                  <span className="text-[8px] bg-primary/80 px-1 rounded">LIVE</span>
                </div>
              )}
              <span className="sr-only">{wp.name}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Selected: {wallpapers.find(w => w.id === selectedWallpaper)?.name}
        </p>
      </PreferencesSection>

      <PreferencesSection
        icon={<Clock className="w-5 h-5 text-primary" />}
        title="Screensaver"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Enable Screensaver</span>
            <button
              onClick={() => setScreensaverEnabled(!screensaverEnabled)}
              className={`w-12 h-6 rounded-full transition-colors ${
                screensaverEnabled ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-foreground transition-transform ${
                screensaverEnabled ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Start after</span>
            <select
              value={screensaverTimeout}
              onChange={(e) => setScreensaverTimeout(Number(e.target.value))}
              disabled={!screensaverEnabled}
              className="bg-muted text-foreground rounded px-3 py-1 text-sm disabled:opacity-50"
            >
              <option value={1}>1 minute</option>
              <option value={5}>5 minutes</option>
              <option value={10}>10 minutes</option>
              <option value={30}>30 minutes</option>
            </select>
          </div>
        </div>
      </PreferencesSection>

      <PreferencesSection
        icon={<Palette className="w-5 h-5 text-primary" />}
        title="Accent Color"
      >
        <div className="grid grid-cols-5 gap-3">
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => handleThemeChange(theme)}
              className={`relative h-12 rounded-lg bg-gradient-to-br ${theme.preview} border-2 transition-all ${
                currentTheme.id === theme.id 
                  ? 'border-white ring-2 ring-white/30' 
                  : 'border-transparent hover:border-white/30'
              }`}
              title={theme.name}
            >
              <span className="sr-only">{theme.name}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Selected: {themes.find(t => t.id === selectedTheme)?.name}
        </p>
      </PreferencesSection>

      <PreferencesSection
        icon={<User className="w-5 h-5 text-primary" />}
        title="Account"
      >
        {authLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        ) : isAuthenticated ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                {profile?.display_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <p className="font-medium">{profile?.display_name || 'User'}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 bg-destructive/20 text-destructive rounded-lg hover:bg-destructive/30 transition-colors text-sm"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Sign in to sync your preferences and access additional features.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentView('login')}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm"
              >
                Sign In
              </button>
              <button
                onClick={() => setCurrentView('signup')}
                className="px-4 py-2 bg-muted text-foreground rounded-lg hover:bg-muted/80 transition-colors text-sm"
              >
                Sign Up
              </button>
            </div>
          </div>
        )}
      </PreferencesSection>

      <PreferencesSection
        icon={<RotateCcw className="w-5 h-5 text-destructive" />}
        title="System"
      >
        <button
          onClick={handleRestart}
          className="px-4 py-2 bg-destructive/20 text-destructive rounded-lg hover:bg-destructive/30 transition-colors text-sm"
        >
          Restart System
        </button>
        <p className="text-xs text-muted-foreground mt-2">
          This will reset all achievements and reload the system.
        </p>
      </PreferencesSection>
    </div>
  );
}
