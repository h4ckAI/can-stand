import React, { useState, useRef, useEffect } from 'react';
import { useWindows } from '@/contexts/WindowContext';
import { useAchievements } from '@/contexts/AchievementContext';

interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'success';
  content: string;
}

export function Terminal() {
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'output', content: 'CyberOS Terminal v2.1.0' },
    { type: 'output', content: 'Type "help" for available commands.\n' },
  ]);
  const [currentInput, setCurrentInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { openWindow } = useWindows();
  const { unlockAchievement } = useAchievements();

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleFocus = () => {
    inputRef.current?.focus();
  };

  const processCommand = (cmd: string) => {
    const command = cmd.trim().toLowerCase();
    const args = command.split(' ');
    const baseCmd = args[0];

    switch (baseCmd) {
      case 'help':
        unlockAchievement('help_actually');
        return [
          { type: 'output' as const, content: '\nAvailable commands:' },
          { type: 'output' as const, content: '  help          Show this help message' },
          { type: 'output' as const, content: '  ls            List desktop items' },
          { type: 'output' as const, content: '  open <item>   Open an item (about, projects, experience, cv, email)' },
          { type: 'output' as const, content: '  cat <file>    Display file contents' },
          { type: 'output' as const, content: '  whoami        Display user info' },
          { type: 'output' as const, content: '  about         Open About folder' },
          { type: 'output' as const, content: '  projects      Open Projects folder' },
          { type: 'output' as const, content: '  cv            Open CV' },
          { type: 'output' as const, content: '  email         Open Email app' },
          { type: 'output' as const, content: '  minesweeper   Launch Minesweeper' },
          { type: 'output' as const, content: '  snake         Launch Snake' },
          { type: 'output' as const, content: '  clear         Clear terminal' },
          { type: 'output' as const, content: '  easter_eggs   ???\n' },
        ];

      case 'ls':
        return [
          { type: 'output' as const, content: '\n📁 About/' },
          { type: 'output' as const, content: '📁 Experience/' },
          { type: 'output' as const, content: '📁 Projects/' },
          { type: 'output' as const, content: '📁 Playground/' },
          { type: 'output' as const, content: '📄 cv.pdf' },
          { type: 'output' as const, content: '🗑️ Trash/\n' },
        ];

      case 'whoami':
        return [
          { type: 'success' as const, content: '\n┌─────────────────────────────────────┐' },
          { type: 'success' as const, content: '│  Security Researcher & Developer   │' },
          { type: 'success' as const, content: '│  Specializing in:                  │' },
          { type: 'success' as const, content: '│  • Penetration Testing             │' },
          { type: 'success' as const, content: '│  • Security Auditing               │' },
          { type: 'success' as const, content: '│  • Vulnerability Research          │' },
          { type: 'success' as const, content: '└─────────────────────────────────────┘\n' },
        ];

      case 'about':
        openWindow('about-folder', 'About', 'finder', { folder: 'about' });
        return [{ type: 'success' as const, content: 'Opening About folder...\n' }];

      case 'projects':
        openWindow('projects-folder', 'Projects', 'finder', { folder: 'projects' });
        return [{ type: 'success' as const, content: 'Opening Projects folder...\n' }];

      case 'cv':
        openWindow('cv', 'cv.pdf', 'pdf');
        return [{ type: 'success' as const, content: 'Opening cv.pdf...\n' }];

      case 'email':
        openWindow('email', 'Email', 'email');
        return [{ type: 'success' as const, content: 'Opening Email...\n' }];

      case 'minesweeper':
        openWindow('minesweeper', 'Minesweeper', 'minesweeper');
        unlockAchievement('first_mine');
        return [{ type: 'success' as const, content: 'Launching Minesweeper...\n' }];

      case 'snake':
        openWindow('snake', 'Snake', 'snake');
        unlockAchievement('gamer');
        return [{ type: 'success' as const, content: 'Launching Snake...\n' }];

      case 'clear':
        setLines([]);
        return [];

      case 'open':
        const target = args[1];
        if (!target) {
          return [{ type: 'error' as const, content: 'Usage: open <item>\n' }];
        }
        switch (target) {
          case 'about':
            openWindow('about-folder', 'About', 'finder', { folder: 'about' });
            return [{ type: 'success' as const, content: 'Opening About folder...\n' }];
          case 'projects':
            openWindow('projects-folder', 'Projects', 'finder', { folder: 'projects' });
            return [{ type: 'success' as const, content: 'Opening Projects folder...\n' }];
          case 'experience':
            openWindow('experience-folder', 'Experience', 'finder', { folder: 'experience' });
            return [{ type: 'success' as const, content: 'Opening Experience folder...\n' }];
          case 'cv':
            openWindow('cv', 'cv.pdf', 'pdf');
            return [{ type: 'success' as const, content: 'Opening cv.pdf...\n' }];
          case 'email':
            openWindow('email', 'Email', 'email');
            return [{ type: 'success' as const, content: 'Opening Email...\n' }];
          default:
            return [{ type: 'error' as const, content: `Unknown item: ${target}\n` }];
        }

      case 'cat':
        const file = args[1];
        if (!file) {
          return [{ type: 'error' as const, content: 'Usage: cat <file>\n' }];
        }
        if (file === 'bio.txt') {
          return [
            { type: 'output' as const, content: '\n═══════════════════════════════════════' },
            { type: 'output' as const, content: '              PROFILE' },
            { type: 'output' as const, content: '═══════════════════════════════════════' },
            { type: 'output' as const, content: '' },
            { type: 'output' as const, content: 'Cybersecurity professional with 5+ years' },
            { type: 'output' as const, content: 'of experience in penetration testing,' },
            { type: 'output' as const, content: 'vulnerability assessment, and security' },
            { type: 'output' as const, content: 'research.' },
            { type: 'output' as const, content: '' },
            { type: 'output' as const, content: 'Specializations:' },
            { type: 'output' as const, content: '  • Web Application Security' },
            { type: 'output' as const, content: '  • Network Penetration Testing' },
            { type: 'output' as const, content: '  • Cloud Security Assessment' },
            { type: 'output' as const, content: '  • Security Tool Development' },
            { type: 'output' as const, content: '' },
            { type: 'output' as const, content: '═══════════════════════════════════════\n' },
          ];
        }
        return [{ type: 'error' as const, content: `File not found: ${file}\n` }];

      case 'easter_eggs':
        unlockAchievement('secret_finder');
        return [
          { type: 'success' as const, content: '\n🥚 You found the easter egg command!' },
          { type: 'output' as const, content: 'Try exploring the Trash folder...' },
          { type: 'output' as const, content: 'Or check out the System Preferences.\n' },
        ];

      case 'sudo':
        return [{ type: 'error' as const, content: 'Nice try. Access denied.\n' }];

      case 'rm':
        if (args[1] === '-rf' && args[2] === '/') {
          return [
            { type: 'error' as const, content: '🛑 CRITICAL: System destruction prevented.' },
            { type: 'output' as const, content: 'This is a portfolio, not a real system!\n' },
          ];
        }
        return [{ type: 'error' as const, content: 'Permission denied.\n' }];

      case '':
        return [];

      default:
        return [{ type: 'error' as const, content: `Command not found: ${baseCmd}. Type "help" for available commands.\n` }];
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newLines: TerminalLine[] = [
      ...lines,
      { type: 'input', content: `guest@cyberos:~$ ${currentInput}` },
      ...processCommand(currentInput),
    ];
    
    setLines(newLines);
    setHistory(prev => [...prev, currentInput]);
    setHistoryIndex(-1);
    setCurrentInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const newIndex = historyIndex < history.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setCurrentInput(history[history.length - 1 - newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCurrentInput(history[history.length - 1 - newIndex] || '');
      } else {
        setHistoryIndex(-1);
        setCurrentInput('');
      }
    }
  };

  return (
    <div 
      ref={containerRef}
      className="terminal h-full overflow-auto text-sm"
      onClick={handleFocus}
    >
      {lines.map((line, i) => (
        <div 
          key={i} 
          className={`whitespace-pre-wrap ${
            line.type === 'error' ? 'text-destructive' : 
            line.type === 'success' ? 'text-cyber-green' : 
            line.type === 'input' ? 'text-cyber-blue' : 
            'text-terminal-text'
          }`}
        >
          {line.content}
        </div>
      ))}
      
      <form onSubmit={handleSubmit} className="flex items-center">
        <span className="text-cyber-blue">guest@cyberos:~$ </span>
        <input
          ref={inputRef}
          type="text"
          value={currentInput}
          onChange={(e) => setCurrentInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent outline-none text-terminal-text caret-terminal-cursor"
          autoComplete="off"
          spellCheck={false}
        />
        <span className="terminal-cursor" />
      </form>
    </div>
  );
}
