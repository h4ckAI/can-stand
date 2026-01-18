import { useRef, useEffect, useCallback, useState } from 'react';

interface SwipeState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  isSwiping: boolean;
}

interface SwipeHandlers {
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
}

interface SwipeOptions {
  threshold?: number; // minimum distance to trigger swipe
  velocityThreshold?: number; // minimum velocity
  edgeThreshold?: number; // pixels from edge for edge swipes
}

export function useSwipeGestures(
  handlers: SwipeHandlers,
  options: SwipeOptions = {}
) {
  const { threshold = 50, velocityThreshold = 0.3, edgeThreshold = 30 } = options;
  
  const [swipeProgress, setSwipeProgress] = useState({ x: 0, y: 0 });
  const swipeState = useRef<SwipeState>({
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    isSwiping: false,
  });
  const startTime = useRef(0);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    swipeState.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      currentX: touch.clientX,
      currentY: touch.clientY,
      isSwiping: true,
    };
    startTime.current = Date.now();
    setSwipeProgress({ x: 0, y: 0 });
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!swipeState.current.isSwiping) return;
    
    const touch = e.touches[0];
    swipeState.current.currentX = touch.clientX;
    swipeState.current.currentY = touch.clientY;
    
    const deltaX = touch.clientX - swipeState.current.startX;
    const deltaY = touch.clientY - swipeState.current.startY;
    
    setSwipeProgress({ x: deltaX, y: deltaY });
  }, []);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (!swipeState.current.isSwiping) return;
    
    const { startX, startY, currentX, currentY } = swipeState.current;
    const deltaX = currentX - startX;
    const deltaY = currentY - startY;
    const deltaTime = Date.now() - startTime.current;
    
    const velocityX = Math.abs(deltaX) / deltaTime;
    const velocityY = Math.abs(deltaY) / deltaTime;
    
    const isHorizontal = Math.abs(deltaX) > Math.abs(deltaY);
    const isEdgeSwipeDown = startY < edgeThreshold;
    const isEdgeSwipeUp = startY > window.innerHeight - 100;
    
    // Swipe down from top edge - notifications
    if (isEdgeSwipeDown && deltaY > threshold && velocityY > velocityThreshold) {
      handlers.onSwipeDown?.();
    }
    // Swipe up from bottom - app switcher
    else if (isEdgeSwipeUp && deltaY < -threshold && velocityY > velocityThreshold) {
      handlers.onSwipeUp?.();
    }
    // Horizontal swipes
    else if (isHorizontal && Math.abs(deltaX) > threshold && velocityX > velocityThreshold) {
      if (deltaX > 0) {
        handlers.onSwipeRight?.();
      } else {
        handlers.onSwipeLeft?.();
      }
    }
    
    swipeState.current.isSwiping = false;
    setSwipeProgress({ x: 0, y: 0 });
  }, [handlers, threshold, velocityThreshold, edgeThreshold]);

  useEffect(() => {
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
    
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return { swipeProgress };
}
