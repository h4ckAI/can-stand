import React, { useState, useEffect, useRef } from 'react';
import { Wifi, Volume2, Trophy, Search, Sparkles, X, Folder, FileText, Mail, Terminal, Worm, Gamepad2 } from 'lucide-react';
import { useWindows } from '@/contexts/WindowContext';
import { useAchievements } from '@/contexts/AchievementContext';
import goatSkullLogo from '@/assets/goat-skull-logo.png';

interface SearchResult {
  id: string;
  title: string;
  type: 'app' | 'folder' | 'file';
  icon: React.ReactNode;
  action: () => void;
}

export function SystemBar() {
  const [time, setTime] = useState(new Date());
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { windows, activeWindowId, openWindow } = useWindows();
  const { unlockedCount, notifications, unlockAchievement } = useAchievements();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showSearch]);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(prev => !prev);
      }
      if (e.key === 'Escape') {
        setShowSearch(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const activeWindow = windows.find(w => w.id === activeWindowId);
  const hasNewAchievement = notifications.length > 0;

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const allSearchItems: SearchResult[] = [
    { id: 'terminal', title: 'Terminal', type: 'app', icon: <Terminal className="w-4 h-4" />, action: () => { openWindow('terminal', 'Terminal', 'terminal'); unlockAchievement('command_line'); } },
    { id: 'finder', title: 'Finder', type: 'app', icon: <Folder className="w-4 h-4" />, action: () => openWindow('finder', 'Finder', 'finder') },
    { id: 'email', title: 'Email', type: 'app', icon: <Mail className="w-4 h-4" />, action: () => openWindow('email', 'Email', 'email') },
    { id: 'minesweeper', title: 'Minesweeper', type: 'app', icon: <Gamepad2 className="w-4 h-4" />, action: () => { openWindow('minesweeper', 'Minesweeper', 'minesweeper'); unlockAchievement('first_mine'); } },
    { id: 'snake', title: 'Snake', type: 'app', icon: <Worm className="w-4 h-4" />, action: () => { openWindow('snake', 'Snake', 'snake'); unlockAchievement('gamer'); } },
    { id: 'aiassistant', title: 'AI Assistant', type: 'app', icon: <Sparkles className="w-4 h-4" />, action: () => { openWindow('aiassistant', 'AI Assistant', 'aiassistant'); unlockAchievement('ai_curious'); } },
    { id: 'about', title: 'About', type: 'folder', icon: <Folder className="w-4 h-4" />, action: () => openWindow('about-folder', 'About', 'finder', { folder: 'about' }) },
    { id: 'experience', title: 'Experience', type: 'folder', icon: <Folder className="w-4 h-4" />, action: () => openWindow('experience-folder', 'Experience', 'finder', { folder: 'experience' }) },
    { id: 'projects', title: 'Projects', type: 'folder', icon: <Folder className="w-4 h-4" />, action: () => openWindow('projects-folder', 'Projects', 'finder', { folder: 'projects' }) },
    { id: 'cv', title: 'CV / Resume', type: 'file', icon: <FileText className="w-4 h-4" />, action: () => openWindow('cv', 'cv.pdf', 'pdf') },
    { id: 'preferences', title: 'System Preferences', type: 'app', icon: <Folder className="w-4 h-4" />, action: () => openWindow('preferences', 'System Preferences', 'preferences') },
    { id: 'achievements', title: 'Achievements', type: 'app', icon: <Trophy className="w-4 h-4" />, action: () => openWindow('achievements', 'Achievements', 'achievements') },
  ];

  const filteredResults = searchQuery.trim()
    ? allSearchItems.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : allSearchItems.slice(0, 6);

  const handleResultClick = (result: SearchResult) => {
    result.action();
    setShowSearch(false);
    setSearchQuery('');
  };

  return (
    <>
      <div className="system-bar fixed top-0 left-0 right-0 z-[9999]">
        {/* Left - Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <img src={goatSkullLogo} alt="CyberOS" className="w-5 h-5 drop-shadow-[0_0_4px_rgba(0,212,255,0.5)]" />
            <span className="font-semibold text-foreground">CyberOS</span>
          </div>
        </div>

        {/* Center - Search */}
        <div className="absolute left-1/2 -translate-x-1/2">
          <button
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-2 px-4 py-2 bg-muted/50 border border-border rounded-lg text-sm text-muted-foreground hover:bg-muted transition-colors"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden sm:inline text-xs bg-background/50 px-1.5 py-0.5 rounded">⌘K</kbd>
          </button>
        </div>

        {/* Right - Status Icons */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => { openWindow('aiassistant', 'AI Assistant', 'aiassistant'); unlockAchievement('ai_curious'); }}
            className="hover:text-primary transition-colors"
            title="AI Assistant"
          >
            <Sparkles className="w-4 h-4 text-muted-foreground hover:text-primary" />
          </button>
          <Wifi className="w-4 h-4 text-muted-foreground" />
          <Volume2 className="w-4 h-4 text-muted-foreground" />
          
          <button
            onClick={() => openWindow('achievements', 'Achievements', 'achievements')}
            className="relative flex items-center gap-1 hover:text-primary transition-colors"
          >
            <Trophy className={`w-4 h-4 ${hasNewAchievement ? 'text-cyber-yellow animate-pulse' : 'text-muted-foreground'}`} />
            <span className="text-xs text-muted-foreground">{unlockedCount}/14</span>
          </button>

          <div className="flex items-center gap-2 text-muted-foreground">
            <button
              onClick={() => openWindow('calendar', 'Calendar', 'calendar')}
              className="hover:text-primary transition-colors"
              title="Open Calendar"
            >
              <span>{formatDate(time)}</span>
            </button>
            <span className="font-medium text-foreground">{formatTime(time)}</span>
          </div>
        </div>
      </div>

      {/* Search Modal */}
      {showSearch && (
        <div 
          className="fixed inset-0 z-[10000] flex items-start justify-center pt-24 bg-black/50 backdrop-blur-sm"
          onClick={() => { setShowSearch(false); setSearchQuery(''); }}
        >
          <div 
            className="w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search className="w-5 h-5 text-muted-foreground" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search apps, folders, files..."
                className="flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
              />
              <button onClick={() => { setShowSearch(false); setSearchQuery(''); }}>
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
            <div className="max-h-80 overflow-auto p-2">
              {filteredResults.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground text-sm">
                  No results found
                </div>
              ) : (
                filteredResults.map((result) => (
                  <button
                    key={result.id}
                    onClick={() => handleResultClick(result)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                      {result.icon}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{result.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{result.type}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
