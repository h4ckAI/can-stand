import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface ThemeOption {
  id: string;
  name: string;
  accent: string;
  preview: string;
}

export const themes: ThemeOption[] = [
  { id: 'cyber', name: 'Cyber Blue', accent: '187 100% 42%', preview: 'from-cyan-500 to-cyan-700' },
  { id: 'matrix', name: 'Matrix Green', accent: '142 100% 50%', preview: 'from-green-500 to-green-700' },
  { id: 'neon', name: 'Neon Purple', accent: '270 100% 65%', preview: 'from-purple-500 to-purple-700' },
  { id: 'amber', name: 'Amber', accent: '45 100% 50%', preview: 'from-amber-500 to-amber-700' },
  { id: 'crimson', name: 'Crimson', accent: '0 72% 51%', preview: 'from-red-500 to-red-700' },
];

interface ThemeContextType {
  currentTheme: ThemeOption;
  setTheme: (theme: ThemeOption) => void;
  themeId: string;
  setThemeById: (themeId: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [currentTheme, setCurrentTheme] = useState<ThemeOption>(themes[0]); // Default to cyber theme

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedThemeId = localStorage.getItem('cyberos-theme');
    if (savedThemeId) {
      const savedTheme = themes.find(t => t.id === savedThemeId);
      if (savedTheme) {
        setCurrentTheme(savedTheme);
        applyTheme(savedTheme);
      }
    } else {
      // Apply default theme
      applyTheme(themes[0]);
    }
  }, []);

  const applyTheme = (theme: ThemeOption) => {
    // Set CSS variables with raw HSL values (no hsl() wrapper)
    document.documentElement.style.setProperty('--primary', theme.accent);
    document.documentElement.style.setProperty('--ring', theme.accent);
    document.documentElement.style.setProperty('--sidebar-primary', theme.accent);
    document.documentElement.style.setProperty('--sidebar-ring', theme.accent);
  };

  const setTheme = (theme: ThemeOption) => {
    setCurrentTheme(theme);
    applyTheme(theme);
    localStorage.setItem('cyberos-theme', theme.id);
  };

  const setThemeById = (themeId: string) => {
    const theme = themes.find(t => t.id === themeId);
    if (theme) {
      setTheme(theme);
    }
  };

  const value: ThemeContextType = {
    currentTheme,
    setTheme,
    themeId: currentTheme.id,
    setThemeById,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}