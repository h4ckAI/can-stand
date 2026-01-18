import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export interface WindowState {
  id: string;
  title: string;
  component: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  props?: Record<string, any>;
}

interface WindowContextType {
  windows: WindowState[];
  activeWindowId: string | null;
  openWindow: (id: string, title: string, component: string, props?: Record<string, any>) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindowPosition: (id: string, x: number, y: number) => void;
  updateWindowSize: (id: string, width: number, height: number) => void;
  isWindowOpen: (id: string) => boolean;
}

const WindowContext = createContext<WindowContextType | undefined>(undefined);

const defaultWindowSizes: Record<string, { width: number; height: number }> = {
  terminal: { width: 900, height: 600 },
  finder: { width: 1000, height: 650 },
  email: { width: 1050, height: 700 },
  minesweeper: { width: 500, height: 580 },
  snake: { width: 520, height: 580 },
  preferences: { width: 850, height: 650 },
  achievements: { width: 800, height: 650 },
  pdf: { width: 900, height: 750 },
  pdfviewer: { width: 900, height: 750 },
  spotify: { width: 500, height: 650 },
  about: { width: 800, height: 550 },
  project: { width: 950, height: 700 },
  trash: { width: 650, height: 550 },
  text: { width: 800, height: 600 },
  browser: { width: 1200, height: 800 },
  aiassistant: { width: 850, height: 650 },
  calculator: { width: 400, height: 600 },
  notes: { width: 900, height: 650 },
  calendar: { width: 800, height: 700 },
  pet: { width: 700, height: 600 },
};

export function WindowProvider({ children }: { children: ReactNode }) {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [highestZIndex, setHighestZIndex] = useState(100);

  const openWindow = useCallback((id: string, title: string, component: string, props?: Record<string, any>) => {
    setWindows(prev => {
      const existing = prev.find(w => w.id === id);
      if (existing) {
        // Focus existing window
        const newZIndex = highestZIndex + 1;
        setHighestZIndex(newZIndex);
        setActiveWindowId(id);
        return prev.map(w => 
          w.id === id 
            ? { ...w, isMinimized: false, zIndex: newZIndex }
            : w
        );
      }

      const size = defaultWindowSizes[component] || { width: 600, height: 400 };
      const offset = prev.length * 30;
      const newZIndex = highestZIndex + 1;
      setHighestZIndex(newZIndex);
      setActiveWindowId(id);

      return [...prev, {
        id,
        title,
        component,
        x: 100 + offset,
        y: 80 + offset,
        width: size.width,
        height: size.height,
        isMinimized: false,
        isMaximized: false,
        zIndex: newZIndex,
        props,
      }];
    });
  }, [highestZIndex]);

  const closeWindow = useCallback((id: string) => {
    setWindows(prev => prev.filter(w => w.id !== id));
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
  }, [activeWindowId]);

  const minimizeWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isMinimized: true } : w
    ));
  }, []);

  const maximizeWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isMaximized: !w.isMaximized } : w
    ));
  }, []);

  const focusWindow = useCallback((id: string) => {
    const newZIndex = highestZIndex + 1;
    setHighestZIndex(newZIndex);
    setActiveWindowId(id);
    setWindows(prev => prev.map(w => 
      w.id === id 
        ? { ...w, zIndex: newZIndex, isMinimized: false }
        : w
    ));
  }, [highestZIndex]);

  const updateWindowPosition = useCallback((id: string, x: number, y: number) => {
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, x, y } : w
    ));
  }, []);

  const updateWindowSize = useCallback((id: string, width: number, height: number) => {
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, width, height } : w
    ));
  }, []);

  const isWindowOpen = useCallback((id: string) => {
    return windows.some(w => w.id === id && !w.isMinimized);
  }, [windows]);

  return (
    <WindowContext.Provider value={{
      windows,
      activeWindowId,
      openWindow,
      closeWindow,
      minimizeWindow,
      maximizeWindow,
      focusWindow,
      updateWindowPosition,
      updateWindowSize,
      isWindowOpen,
    }}>
      {children}
    </WindowContext.Provider>
  );
}

export function useWindows() {
  const context = useContext(WindowContext);
  if (context === undefined) {
    throw new Error('useWindows must be used within a WindowProvider');
  }
  return context;
}
