import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';

export interface TipNotification {
  id: string;
  title: string;
  message: string;
  icon: string;
  action?: string;
  shown: boolean;
}

interface TipNotificationContextType {
  tips: TipNotification[];
  activeTips: TipNotification[];
  showTip: (id: string) => void;
  dismissTip: (id: string) => void;
  resetTips: () => void;
}

const TipNotificationContext = createContext<TipNotificationContextType | undefined>(undefined);

const initialTips: TipNotification[] = [
  { 
    id: 'welcome', 
    title: 'Welcome to CyberOS! 👋', 
    message: 'Explore this interactive portfolio. Click on apps to discover more about me!',
    icon: '🎉',
    shown: false 
  },
  { 
    id: 'browser_tip', 
    title: 'Try the Browser! 🌐', 
    message: 'Use the Browser app in Playground to interact with my live project demos.',
    icon: '💡',
    action: 'browser',
    shown: false 
  },
  { 
    id: 'terminal_tip', 
    title: 'Terminal Commands 💻', 
    message: 'Open Terminal and type "help" to see available commands and hidden features.',
    icon: '⌨️',
    action: 'terminal',
    shown: false 
  },
  { 
    id: 'achievements_tip', 
    title: 'Unlock Achievements 🏆', 
    message: 'Explore the OS to unlock achievements! Check your progress in the Trophies app.',
    icon: '🎮',
    action: 'achievements',
    shown: false 
  },
  { 
    id: 'resume_tip', 
    title: 'Download My Resume 📄', 
    message: 'Click on cv.pdf to view and download my professional resume.',
    icon: '📎',
    action: 'cv',
    shown: false 
  },
  { 
    id: 'games_tip', 
    title: 'Play Some Games! 🎮', 
    message: 'Take a break with Snake or Minesweeper in the Games folder.',
    icon: '🐍',
    shown: false 
  },
];

export function TipNotificationProvider({ children }: { children: ReactNode }) {
  const [tips, setTips] = useState<TipNotification[]>(() => {
    const saved = localStorage.getItem('cyberOS_tips');
    if (saved) {
      return JSON.parse(saved);
    }
    return initialTips;
  });
  
  const [activeTips, setActiveTips] = useState<TipNotification[]>([]);

  useEffect(() => {
    localStorage.setItem('cyberOS_tips', JSON.stringify(tips));
  }, [tips]);

  // Schedule tips to appear at intervals after boot
  useEffect(() => {
    const shownTipsCount = tips.filter(t => t.shown).length;
    
    // If all tips have been shown, don't schedule any more
    if (shownTipsCount >= tips.length) return;

    // Show welcome tip immediately after component mounts (with delay)
    const welcomeTimer = setTimeout(() => {
      showTip('welcome');
    }, 3000);

    // Show browser tip after 15 seconds
    const browserTimer = setTimeout(() => {
      showTip('browser_tip');
    }, 15000);

    // Show terminal tip after 45 seconds
    const terminalTimer = setTimeout(() => {
      showTip('terminal_tip');
    }, 45000);

    // Show achievements tip after 90 seconds
    const achievementsTimer = setTimeout(() => {
      showTip('achievements_tip');
    }, 90000);

    // Show resume tip after 120 seconds
    const resumeTimer = setTimeout(() => {
      showTip('resume_tip');
    }, 120000);

    // Show games tip after 180 seconds
    const gamesTimer = setTimeout(() => {
      showTip('games_tip');
    }, 180000);

    return () => {
      clearTimeout(welcomeTimer);
      clearTimeout(browserTimer);
      clearTimeout(terminalTimer);
      clearTimeout(achievementsTimer);
      clearTimeout(resumeTimer);
      clearTimeout(gamesTimer);
    };
  }, []);

  const showTip = useCallback((id: string) => {
    setTips(prev => {
      const tip = prev.find(t => t.id === id);
      if (tip && !tip.shown) {
        const updated = prev.map(t => 
          t.id === id ? { ...t, shown: true } : t
        );
        
        // Add to active tips
        setActiveTips(active => [...active, { ...tip, shown: true }]);
        
        // Auto dismiss after 6 seconds
        setTimeout(() => {
          setActiveTips(active => active.filter(t => t.id !== id));
        }, 6000);
        
        return updated;
      }
      return prev;
    });
  }, []);

  const dismissTip = useCallback((id: string) => {
    setActiveTips(prev => prev.filter(t => t.id !== id));
  }, []);

  const resetTips = useCallback(() => {
    setTips(initialTips);
    localStorage.removeItem('cyberOS_tips');
  }, []);

  return (
    <TipNotificationContext.Provider value={{
      tips,
      activeTips,
      showTip,
      dismissTip,
      resetTips,
    }}>
      {children}
    </TipNotificationContext.Provider>
  );
}

export function useTipNotifications() {
  const context = useContext(TipNotificationContext);
  if (context === undefined) {
    throw new Error('useTipNotifications must be used within a TipNotificationProvider');
  }
  return context;
}
