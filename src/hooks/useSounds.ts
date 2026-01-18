import { useCallback, useRef, useEffect } from 'react';

type SoundType = 'boot' | 'click' | 'open' | 'close' | 'notification' | 'error' | 'success' | 'hover';

class SoundManager {
  private audioContext: AudioContext | null = null;
  private enabled: boolean = true;
  private volume: number = 0.3;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine', attack = 0.01, decay = 0.1) {
    if (!this.enabled) return;
    
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(this.volume, ctx.currentTime + attack);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Sound playback failed:', e);
    }
  }

  playBoot() {
    if (!this.enabled) return;
    
    // Cyberpunk boot sequence - ascending tones
    const notes = [220, 330, 440, 550, 660, 880];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 0.15, 'sine', 0.01, 0.1);
      }, i * 100);
    });
    
    // Final chord
    setTimeout(() => {
      this.playTone(440, 0.4, 'sine');
      this.playTone(550, 0.4, 'sine');
      this.playTone(660, 0.4, 'sine');
    }, 700);
  }

  playClick() {
    this.playTone(800, 0.05, 'square', 0.001, 0.03);
  }

  playOpen() {
    // Whoosh up effect
    if (!this.enabled) return;
    
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(200, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(this.volume * 0.5, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.warn('Sound playback failed:', e);
    }
  }

  playClose() {
    // Whoosh down effect
    if (!this.enabled) return;
    
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(500, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(this.volume * 0.5, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.12);
    } catch (e) {
      console.warn('Sound playback failed:', e);
    }
  }

  playNotification() {
    // Two-tone notification
    this.playTone(880, 0.1, 'sine');
    setTimeout(() => this.playTone(1100, 0.15, 'sine'), 100);
  }

  playError() {
    this.playTone(200, 0.2, 'sawtooth', 0.01, 0.15);
    setTimeout(() => this.playTone(150, 0.3, 'sawtooth', 0.01, 0.2), 150);
  }

  playSuccess() {
    this.playTone(523, 0.1, 'sine');
    setTimeout(() => this.playTone(659, 0.1, 'sine'), 80);
    setTimeout(() => this.playTone(784, 0.15, 'sine'), 160);
  }

  playHover() {
    this.playTone(1200, 0.02, 'sine', 0.001, 0.015);
  }

  play(type: SoundType) {
    switch (type) {
      case 'boot': this.playBoot(); break;
      case 'click': this.playClick(); break;
      case 'open': this.playOpen(); break;
      case 'close': this.playClose(); break;
      case 'notification': this.playNotification(); break;
      case 'error': this.playError(); break;
      case 'success': this.playSuccess(); break;
      case 'hover': this.playHover(); break;
    }
  }
}

// Singleton instance
const soundManager = new SoundManager();

export function useSounds() {
  const play = useCallback((type: SoundType) => {
    soundManager.play(type);
  }, []);

  const setEnabled = useCallback((enabled: boolean) => {
    soundManager.setEnabled(enabled);
  }, []);

  const setVolume = useCallback((volume: number) => {
    soundManager.setVolume(volume);
  }, []);

  return { play, setEnabled, setVolume };
}

export { soundManager };
