import React from 'react';
import { useWindows } from '@/contexts/WindowContext';

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
}

export function ContextMenu({ x, y, onClose }: ContextMenuProps) {
  const { openWindow } = useWindows();

  const handleAction = (action: string) => {
    switch (action) {
      case 'about':
        openWindow('about-folder', 'About', 'finder', { folder: 'about' });
        break;
      case 'terminal':
        openWindow('terminal', 'Terminal', 'terminal');
        break;
      case 'preferences':
        openWindow('preferences', 'System Preferences', 'preferences');
        break;
    }
    onClose();
  };

  return (
    <div 
      className="context-menu fixed"
      style={{ left: x, top: y }}
    >
      <div className="context-menu-item" onClick={() => handleAction('about')}>
        About This System
      </div>
      <div className="border-t border-border my-1" />
      <div className="context-menu-item" onClick={() => handleAction('terminal')}>
        Open Terminal
      </div>
      <div className="context-menu-item" onClick={() => handleAction('preferences')}>
        System Preferences
      </div>
      <div className="border-t border-border my-1" />
      <div className="context-menu-item text-muted-foreground cursor-not-allowed">
        Change Wallpaper...
      </div>
    </div>
  );
}
