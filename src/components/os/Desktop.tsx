import React, { useState, useCallback } from 'react';
import { DesktopIcon } from './DesktopIcon';
import { ContextMenu } from './ContextMenu';
import { SystemBar } from './SystemBar';
import { Dock } from './Dock';
import { Window } from './Window';
import { NotificationToast } from './NotificationToast';
import { MatrixBackground } from './MatrixBackground';
import { useWindows } from '@/contexts/WindowContext';
import { useAchievements } from '@/contexts/AchievementContext';

// Apps
import { Terminal } from '../apps/Terminal';
import { Finder } from '../apps/Finder';
import { Email } from '../apps/Email';
import { Minesweeper } from '../apps/Minesweeper';
import { Snake } from '../apps/Snake';
import { Achievements } from '../apps/Achievements';
import { SystemPreferences, WallpaperOption } from '../apps/SystemPreferences';
import { PDFViewer } from '../apps/PDFViewer';
import { Spotify } from '../apps/Spotify';
import { Trash } from '../apps/Trash';
import { Browser } from '../apps/Browser';
import { AIAssistant } from '../apps/AIAssistant';
import { TextViewer } from '../apps/TextViewer';
import { MusicPlayer } from '../apps/MusicPlayer';
import { Calculator } from '../apps/Calculator';
import { NotesApp } from '../apps/NotesApp';
import { Calendar } from '../apps/Calendar';
import { VirtualPet } from '../apps/VirtualPet';

interface DesktopIconData {
  id: string;
  label: string;
  type: 'folder' | 'file' | 'trash';
  position: { x: number; y: number };
}

const desktopIcons: DesktopIconData[] = [
  { id: 'about', label: 'About', type: 'folder', position: { x: 30, y: 60 } },
  { id: 'experience', label: 'Experience', type: 'folder', position: { x: 30, y: 160 } },
  { id: 'projects', label: 'Projects', type: 'folder', position: { x: 30, y: 260 } },
  { id: 'playground', label: 'Playground', type: 'folder', position: { x: 30, y: 360 } },
  { id: 'cv', label: 'cv.pdf', type: 'file', position: { x: 30, y: 460 } },
  { id: 'trash', label: 'Trash', type: 'trash', position: { x: 30, y: 560 } },
];

const appComponents: Record<string, React.ComponentType<any>> = {
  terminal: Terminal,
  finder: Finder,
  email: Email,
  minesweeper: Minesweeper,
  snake: Snake,
  achievements: Achievements,
  preferences: SystemPreferences,
  pdf: PDFViewer,
  spotify: MusicPlayer,
  trash: Trash,
  browser: Browser,
  aiassistant: AIAssistant,
  text: TextViewer,
  calculator: Calculator,
  notes: NotesApp,
  calendar: Calendar,
};

export function Desktop() {
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [wallpaper, setWallpaper] = useState('matrix');
  const [wallpaperStyle, setWallpaperStyle] = useState('bg-[#0a0a0a]');
  
  const { windows, openWindow } = useWindows();
  const { unlockAchievement } = useAchievements();

  const handleDesktopClick = () => {
    setSelectedIcon(null);
    setContextMenu(null);
  };

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  }, []);

  const handleIconSelect = (id: string) => {
    setSelectedIcon(id);
    unlockAchievement('desktop_explorer');
  };

  const handleIconDoubleClick = (id: string) => {
    switch (id) {
      case 'about':
        openWindow('about-folder', 'About', 'finder', { folder: 'about' });
        break;
      case 'experience':
        openWindow('experience-folder', 'Experience', 'finder', { folder: 'experience' });
        break;
      case 'projects':
        openWindow('projects-folder', 'Projects', 'finder', { folder: 'projects' });
        break;
      case 'playground':
        openWindow('playground-folder', 'Playground', 'finder', { folder: 'playground' });
        break;
      case 'cv':
        openWindow('cv', 'cv.pdf', 'pdf');
        break;
      case 'trash':
        openWindow('trash', 'Trash', 'trash');
        break;
    }
  };

  const handleWallpaperChange = (wp: WallpaperOption) => {
    setWallpaper(wp.id);
    setWallpaperStyle(wp.style);
    if (wp.image) {
      // For image wallpapers, we need to set the background image dynamically
      document.documentElement.style.setProperty('--wallpaper-image', `url(${wp.image})`);
    } else {
      document.documentElement.style.removeProperty('--wallpaper-image');
    }
  };

  const renderWindowContent = (win: typeof windows[0]) => {
    const Component = appComponents[win.component];
    if (!Component) return null;
    
    if (win.component === 'finder') {
      return <Component folder={win.props?.folder} />;
    }
    if (win.component === 'preferences') {
      return <Component onWallpaperChange={handleWallpaperChange} />;
    }
    return <Component {...(win.props || {})} />;
  };

  return (
    <div 
      className={`fixed inset-0 ${wallpaperStyle} overflow-hidden select-none`}
      style={{
        backgroundImage: wallpaper.startsWith('nebula') || wallpaper.startsWith('cyber') || wallpaper.startsWith('dark') || wallpaper.startsWith('amber') || wallpaper.startsWith('aurora') || wallpaper.startsWith('deep') 
          ? `var(--wallpaper-image)` 
          : undefined
      }}
      onClick={handleDesktopClick}
      onContextMenu={handleContextMenu}
    >
      {/* Matrix Background Animation */}
      {wallpaper === 'matrix' && <MatrixBackground opacity={0.12} speed={0.8} density={0.4} />}
      
      {/* Grain overlay */}
      <div className="absolute inset-0 grain-overlay" />

      {/* System Bar */}
      <SystemBar />

      {/* Desktop Icons */}
      {desktopIcons.map((icon) => (
        <DesktopIcon
          key={icon.id}
          id={icon.id}
          label={icon.label}
          type={icon.type}
          selected={selectedIcon === icon.id}
          position={icon.position}
          onSelect={handleIconSelect}
          onDoubleClick={handleIconDoubleClick}
        />
      ))}

      {/* Windows */}
      {windows.map((win) => (
        <Window key={win.id} window={win}>
          {renderWindowContent(win)}
        </Window>
      ))}

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu 
          x={contextMenu.x} 
          y={contextMenu.y} 
          onClose={() => setContextMenu(null)} 
        />
      )}

      {/* Dock */}
      <Dock />

      {/* Notifications */}
      <NotificationToast />
    </div>
  );
}
