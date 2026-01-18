import React, { useState, useEffect } from 'react';
import goatSkullLogo from '@/assets/goat-skull-logo.png';
import { useSounds } from '@/hooks/useSounds';

interface BootScreenProps {
  onBootComplete: () => void;
}

const bootMessages = [
  '[OK] Initializing kernel...',
  '[OK] Loading security modules...',
  '[OK] Mounting encrypted filesystems...',
  '[OK] Starting network services...',
  '[OK] Initializing cryptographic subsystems...',
  '[OK] Loading user environment...',
  '[OK] Starting CyberOS desktop...',
];

export function BootScreen({ onBootComplete }: BootScreenProps) {
  const [currentLine, setCurrentLine] = useState(0);
  const [displayedText, setDisplayedText] = useState<string[]>([]);
  const [phase, setPhase] = useState<'logo' | 'boot' | 'complete'>('logo');
  const [logoOpacity, setLogoOpacity] = useState(0);
  const [progress, setProgress] = useState(0);
  const { play } = useSounds();

  // Logo fade-in phase
  useEffect(() => {
    const fadeIn = setTimeout(() => setLogoOpacity(1), 100);
    const startBoot = setTimeout(() => {
      setPhase('boot');
      play('boot'); // Play boot sound when boot sequence starts
    }, 2000);
    return () => {
      clearTimeout(fadeIn);
      clearTimeout(startBoot);
    };
  }, [play]);

  // Boot messages phase
  useEffect(() => {
    if (phase !== 'boot') return;
    
    if (currentLine < bootMessages.length) {
      const timer = setTimeout(() => {
        setDisplayedText(prev => [...prev, bootMessages[currentLine]]);
        setCurrentLine(prev => prev + 1);
        setProgress((currentLine + 1) / bootMessages.length * 100);
      }, 200 + Math.random() * 150);
      return () => clearTimeout(timer);
    } else {
      const completeTimer = setTimeout(() => {
        setPhase('complete');
      }, 500);
      return () => clearTimeout(completeTimer);
    }
  }, [phase, currentLine]);

  // Complete phase - fade out with success sound
  useEffect(() => {
    if (phase === 'complete') {
      play('success');
      const timer = setTimeout(onBootComplete, 800);
      return () => clearTimeout(timer);
    }
  }, [phase, onBootComplete, play]);

  return (
    <div 
      className={`fixed inset-0 bg-[#050505] z-[99999] flex flex-col items-center justify-center transition-opacity duration-700 ${
        phase === 'complete' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Scanline effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,0,0,0.3)_2px,rgba(0,0,0,0.3)_4px)]" />
      </div>

      {/* CRT glow effect */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />

      {/* Logo */}
      <div 
        className="relative mb-8 transition-all duration-1000"
        style={{ opacity: logoOpacity, transform: `scale(${logoOpacity})` }}
      >
        <img 
          src={goatSkullLogo} 
          alt="CyberOS Logo" 
          className="w-32 h-32 md:w-40 md:h-40 drop-shadow-[0_0_30px_rgba(0,212,255,0.5)]"
        />
        {/* Pulsing glow ring */}
        <div className="absolute inset-0 rounded-full animate-ping opacity-20 bg-primary" style={{ animationDuration: '2s' }} />
      </div>

      {/* System name */}
      <h1 
        className="text-2xl md:text-3xl font-mono text-primary mb-8 tracking-widest transition-opacity duration-700"
        style={{ opacity: logoOpacity }}
      >
        CYBER<span className="text-cyber-green">OS</span>
      </h1>

      {/* Boot messages container */}
      {phase !== 'logo' && (
        <div className="w-full max-w-xl px-6">
          <div className="bg-black/50 border border-border/30 rounded-lg p-4 font-mono text-xs md:text-sm h-48 overflow-hidden">
            {displayedText.map((line, index) => (
              <div 
                key={index} 
                className="text-cyber-green animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {line}
              </div>
            ))}
            {currentLine < bootMessages.length && (
              <span className="inline-block w-2 h-4 bg-cyber-green animate-pulse" />
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-4 h-1 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-cyber-green transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          <p className="text-center text-muted-foreground text-xs mt-3 font-mono">
            {progress < 100 ? 'Initializing system...' : 'System ready'}
          </p>
        </div>
      )}

      {/* Version info */}
      <div 
        className="absolute bottom-6 text-muted-foreground text-xs font-mono transition-opacity duration-700"
        style={{ opacity: logoOpacity * 0.7 }}
      >
        CyberOS v1.0.0 | Secure Environment
      </div>
    </div>
  );
}
