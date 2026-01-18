import React, { useEffect, useRef } from 'react';
import { Lightbulb, X, ExternalLink } from 'lucide-react';
import { useTipNotifications, TipNotification } from '@/contexts/TipNotificationContext';
import { useWindows } from '@/contexts/WindowContext';
import { useSounds } from '@/hooks/useSounds';

export function TipToast() {
  const { activeTips, dismissTip } = useTipNotifications();
  const { openWindow } = useWindows();
  const { play } = useSounds();
  const prevTipsCount = useRef(activeTips.length);

  // Play notification sound when new tip appears
  useEffect(() => {
    if (activeTips.length > prevTipsCount.current) {
      play('notification');
    }
    prevTipsCount.current = activeTips.length;
  }, [activeTips.length, play]);

  const handleClick = (tip: TipNotification) => {
    play('click');
    
    // Open relevant app if action is specified
    if (tip.action) {
      switch (tip.action) {
        case 'browser':
          openWindow('browser', 'Browser', 'browser');
          break;
        case 'terminal':
          openWindow('terminal', 'Terminal', 'terminal');
          break;
        case 'achievements':
          openWindow('achievements', 'Achievements', 'achievements');
          break;
        case 'cv':
          openWindow('cv', 'cv.pdf', 'pdf');
          break;
      }
    }
    
    dismissTip(tip.id);
  };

  return (
    <div className="fixed top-10 left-4 z-[10000] flex flex-col gap-2 max-w-[320px]">
      {activeTips.map((tip) => (
        <div
          key={tip.id}
          className="tip-toast flex items-start gap-3 cursor-pointer group bg-gradient-to-r from-background/95 to-muted/95 backdrop-blur-md border border-primary/30 rounded-lg p-3 shadow-lg animate-in slide-in-from-left-5 duration-300"
          onClick={() => handleClick(tip)}
        >
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center text-xl border border-primary/20 shrink-0">
            {tip.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-primary font-medium flex items-center gap-1">
              <Lightbulb className="w-3 h-3" /> Tip
            </p>
            <p className="font-medium text-foreground text-sm">{tip.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{tip.message}</p>
            {tip.action && (
              <p className="text-xs text-primary mt-1 flex items-center gap-1">
                Click to open <ExternalLink className="w-3 h-3" />
              </p>
            )}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              dismissTip(tip.id);
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded shrink-0"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      ))}
    </div>
  );
}
