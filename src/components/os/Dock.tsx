import React from 'react';
import { Terminal, Folder, Mail, Grid3X3, Gamepad2, Settings, Music, Globe, Activity, Calculator as CalculatorIcon, StickyNote, Calendar as CalendarIcon } from 'lucide-react';
import { useWindows } from '@/contexts/WindowContext';
import { useAchievements } from '@/contexts/AchievementContext';
import { useSounds } from '@/hooks/useSounds';

interface DockItem {
  id: string;
  title: string;
  component: string;
  icon: React.ReactNode;
  color: string;
}

const dockItems: DockItem[] = [
  { 
    id: 'terminal', 
    title: 'Terminal', 
    component: 'terminal',
    icon: <Terminal className="w-6 h-6" />,
    color: 'from-gray-700 to-gray-900'
  },
  { 
    id: 'finder', 
    title: 'Finder', 
    component: 'finder',
    icon: <Folder className="w-6 h-6" />,
    color: 'from-blue-500 to-blue-700'
  },
  { 
    id: 'browser', 
    title: 'Browser', 
    component: 'browser',
    icon: <Globe className="w-6 h-6" />,
    color: 'from-cyan-500 to-blue-600'
  },
  { 
    id: 'email', 
    title: 'Email', 
    component: 'email',
    icon: <Mail className="w-6 h-6" />,
    color: 'from-red-500 to-red-700'
  },
  { 
    id: 'minesweeper', 
    title: 'Minesweeper', 
    component: 'minesweeper',
    icon: <Grid3X3 className="w-6 h-6" />,
    color: 'from-orange-500 to-orange-700'
  },
  { 
    id: 'snake', 
    title: 'Snake', 
    component: 'snake',
    icon: <Activity className="w-6 h-6" />,
    color: 'from-green-500 to-green-700'
  },
  { 
    id: 'calculator', 
    title: 'Calculator', 
    component: 'calculator',
    icon: <CalculatorIcon className="w-6 h-6" />,
    color: 'from-cyan-500 to-cyan-700'
  },
  { 
    id: 'notes', 
    title: 'Notes', 
    component: 'notes',
    icon: <StickyNote className="w-6 h-6" />,
    color: 'from-yellow-500 to-yellow-700'
  },
  { 
    id: 'calendar', 
    title: 'Calendar', 
    component: 'calendar',
    icon: <CalendarIcon className="w-6 h-6" />,
    color: 'from-blue-500 to-blue-700'
  },
  { 
    id: 'preferences', 
    title: 'System Preferences', 
    component: 'preferences',
    icon: <Settings className="w-6 h-6" />,
    color: 'from-gray-500 to-gray-700'
  },
  { 
    id: 'spotify', 
    title: 'Music Player', 
    component: 'spotify',
    icon: <Music className="w-6 h-6" />,
    color: 'from-green-600 to-green-800'
  },
];

export function Dock() {
  const { openWindow, windows, focusWindow } = useWindows();
  const { unlockAchievement } = useAchievements();
  const { play } = useSounds();

  const handleClick = (item: DockItem) => {
    const existingWindow = windows.find(w => w.id === item.id);
    if (existingWindow) {
      play('click');
      focusWindow(item.id);
    } else {
      play('open');
      openWindow(item.id, item.title, item.component);
      
      // Achievement triggers
      if (item.id === 'terminal') {
        unlockAchievement('command_line');
      }
      if (item.id === 'minesweeper') {
        unlockAchievement('first_mine');
      }
      if (item.id === 'snake') {
        unlockAchievement('gamer');
      }
    }
  };

  const handleHover = () => {
    play('hover');
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[9998]">
      <div className="dock flex items-end gap-1">
        {dockItems.map((item) => {
          const isOpen = windows.some(w => w.id === item.id);
          return (
            <div key={item.id} className="relative">
              <button
                onClick={() => handleClick(item)}
                onMouseEnter={handleHover}
                className={`dock-icon bg-gradient-to-br ${item.color} text-white`}
                title={item.title}
              >
                {item.icon}
              </button>
              {isOpen && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
