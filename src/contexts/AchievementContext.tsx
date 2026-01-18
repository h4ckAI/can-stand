import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
}

interface AchievementContextType {
  achievements: Achievement[];
  unlockAchievement: (id: string) => void;
  isUnlocked: (id: string) => boolean;
  notifications: Achievement[];
  dismissNotification: (id: string) => void;
  resetAchievements: () => void;
  unlockedCount: number;
}

const AchievementContext = createContext<AchievementContextType | undefined>(undefined);

const initialAchievements: Achievement[] = [
  { id: 'first_boot', name: 'First Boot', description: 'Welcome to CyberOS', icon: '🖥️', unlocked: false },
  { id: 'desktop_explorer', name: 'Desktop Explorer', description: 'Click on a desktop icon', icon: '🗂️', unlocked: false },
  { id: 'command_line', name: 'Command Line Curious', description: 'Open the terminal', icon: '💻', unlocked: false },
  { id: 'help_actually', name: 'Help, Actually', description: 'Run the help command', icon: '❓', unlocked: false },
  { id: 'trash_explorer', name: 'Trash Explorer', description: 'Try to open a file in trash', icon: '🗑️', unlocked: false },
  { id: 'first_mine', name: 'First Mine', description: 'Play Minesweeper', icon: '💣', unlocked: false },
  { id: 'clean_board', name: 'Clean Board', description: 'Win a game of Minesweeper', icon: '🏆', unlocked: false },
  { id: 'gamer', name: 'Gamer', description: 'Play Snake', icon: '🐍', unlocked: false },
  { id: 'time_spent', name: 'Time Well Spent', description: 'Spend 5 minutes exploring', icon: '⏰', unlocked: false },
  { id: 'email_reader', name: 'Email Reader', description: 'Read a testimonial', icon: '📧', unlocked: false },
  { id: 'email_sender', name: 'Reaching Out', description: 'Send a contact email', icon: '✉️', unlocked: false },
  { id: 'theme_changer', name: 'Personalized', description: 'Change the wallpaper', icon: '🎨', unlocked: false },
  { id: 'secret_finder', name: 'Secret Finder', description: 'Discover an easter egg', icon: '🥚', unlocked: false },
  { id: 'ai_curious', name: 'AI Curious', description: 'Chat with the AI assistant', icon: '🤖', unlocked: false },
];

export function AchievementProvider({ children }: { children: ReactNode }) {
  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('cyberOS_achievements');
    if (saved) {
      return JSON.parse(saved);
    }
    return initialAchievements;
  });
  
  const [notifications, setNotifications] = useState<Achievement[]>([]);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    localStorage.setItem('cyberOS_achievements', JSON.stringify(achievements));
  }, [achievements]);

  // Time tracking for "Time Well Spent" achievement
  useEffect(() => {
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= 5 * 60 * 1000) {
        unlockAchievement('time_spent');
        clearInterval(timer);
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [startTime]);

  // First boot achievement
  useEffect(() => {
    const hasBooted = localStorage.getItem('cyberOS_booted');
    if (!hasBooted) {
      setTimeout(() => {
        unlockAchievement('first_boot');
        localStorage.setItem('cyberOS_booted', 'true');
      }, 2000);
    }
  }, []);

  const unlockAchievement = useCallback((id: string) => {
    setAchievements(prev => {
      const achievement = prev.find(a => a.id === id);
      if (achievement && !achievement.unlocked) {
        const updated = prev.map(a => 
          a.id === id 
            ? { ...a, unlocked: true, unlockedAt: new Date() }
            : a
        );
        
        const unlockedAchievement = { ...achievement, unlocked: true, unlockedAt: new Date() };
        setNotifications(n => [...n, unlockedAchievement]);
        
        // Auto dismiss after 4 seconds
        setTimeout(() => {
          setNotifications(n => n.filter(notif => notif.id !== id));
        }, 4000);
        
        return updated;
      }
      return prev;
    });
  }, []);

  const isUnlocked = useCallback((id: string) => {
    return achievements.find(a => a.id === id)?.unlocked ?? false;
  }, [achievements]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const resetAchievements = useCallback(() => {
    setAchievements(initialAchievements);
    localStorage.removeItem('cyberOS_achievements');
    localStorage.removeItem('cyberOS_booted');
  }, []);

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <AchievementContext.Provider value={{
      achievements,
      unlockAchievement,
      isUnlocked,
      notifications,
      dismissNotification,
      resetAchievements,
      unlockedCount,
    }}>
      {children}
    </AchievementContext.Provider>
  );
}

export function useAchievements() {
  const context = useContext(AchievementContext);
  if (context === undefined) {
    throw new Error('useAchievements must be used within an AchievementProvider');
  }
  return context;
}
