import React, { useState, useRef, useEffect, useCallback, ReactNode } from 'react';
import { useWindows, WindowState } from '@/contexts/WindowContext';
import { useSounds } from '@/hooks/useSounds';

interface WindowProps {
  window: WindowState;
  children: ReactNode;
}

export function Window({ window: win, children }: WindowProps) {
  const { closeWindow, minimizeWindow, maximizeWindow, focusWindow, updateWindowPosition, updateWindowSize, activeWindowId } = useWindows();
  const { play } = useSounds();
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeEdge, setResizeEdge] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const windowRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.window-controls')) return;
    focusWindow(win.id);
    
    const rect = windowRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      setIsDragging(true);
    }
  }, [focusWindow, win.id]);

  const handleResizeStart = useCallback((e: React.MouseEvent, edge: string) => {
    e.stopPropagation();
    focusWindow(win.id);
    setResizeEdge(edge);
    setIsResizing(true);
  }, [focusWindow, win.id]);

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const newX = Math.max(0, e.clientX - dragOffset.x);
        const newY = Math.max(28, e.clientY - dragOffset.y);
        updateWindowPosition(win.id, newX, newY);
      }
      
      if (isResizing && resizeEdge) {
        const rect = windowRef.current?.getBoundingClientRect();
        if (!rect) return;

        let newWidth = win.width;
        let newHeight = win.height;
        let newX = win.x;
        let newY = win.y;

        if (resizeEdge.includes('e')) {
          newWidth = Math.max(300, e.clientX - win.x);
        }
        if (resizeEdge.includes('w')) {
          const deltaX = win.x - e.clientX;
          newWidth = Math.max(300, win.width + deltaX);
          newX = e.clientX;
        }
        if (resizeEdge.includes('s')) {
          newHeight = Math.max(200, e.clientY - win.y);
        }
        if (resizeEdge.includes('n')) {
          const deltaY = win.y - e.clientY;
          newHeight = Math.max(200, win.height + deltaY);
          newY = e.clientY;
        }

        updateWindowSize(win.id, newWidth, newHeight);
        if (resizeEdge.includes('w') || resizeEdge.includes('n')) {
          updateWindowPosition(win.id, newX, newY);
        }
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setResizeEdge(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, dragOffset, resizeEdge, win, updateWindowPosition, updateWindowSize]);

  const handleClose = () => {
    play('close');
    setIsClosing(true);
    setTimeout(() => closeWindow(win.id), 150);
  };

  const handleMinimize = () => {
    play('click');
    minimizeWindow(win.id);
  };

  const handleMaximize = () => {
    play('click');
    maximizeWindow(win.id);
  };

  if (win.isMinimized) return null;

  const isActive = activeWindowId === win.id;

  return (
    <div
      ref={windowRef}
      className={`fixed window ${isClosing ? 'animate-window-close' : 'animate-window-open'} ${isActive ? 'ring-1 ring-primary/30' : ''}`}
      style={{
        left: win.isMaximized ? 0 : win.x,
        top: win.isMaximized ? 28 : win.y,
        width: win.isMaximized ? '100%' : win.width,
        height: win.isMaximized ? 'calc(100vh - 28px - 80px)' : win.height,
        zIndex: win.zIndex,
      }}
      onClick={() => focusWindow(win.id)}
    >
      {/* Resize handles */}
      {!win.isMaximized && (
        <>
          <div className="absolute top-0 left-0 w-2 h-2 cursor-nw-resize" onMouseDown={(e) => handleResizeStart(e, 'nw')} />
          <div className="absolute top-0 right-0 w-2 h-2 cursor-ne-resize" onMouseDown={(e) => handleResizeStart(e, 'ne')} />
          <div className="absolute bottom-0 left-0 w-2 h-2 cursor-sw-resize" onMouseDown={(e) => handleResizeStart(e, 'sw')} />
          <div className="absolute bottom-0 right-0 w-2 h-2 cursor-se-resize" onMouseDown={(e) => handleResizeStart(e, 'se')} />
          <div className="absolute top-0 left-2 right-2 h-1 cursor-n-resize" onMouseDown={(e) => handleResizeStart(e, 'n')} />
          <div className="absolute bottom-0 left-2 right-2 h-1 cursor-s-resize" onMouseDown={(e) => handleResizeStart(e, 's')} />
          <div className="absolute left-0 top-2 bottom-2 w-1 cursor-w-resize" onMouseDown={(e) => handleResizeStart(e, 'w')} />
          <div className="absolute right-0 top-2 bottom-2 w-1 cursor-e-resize" onMouseDown={(e) => handleResizeStart(e, 'e')} />
        </>
      )}

      {/* Window header */}
      <div
        className="window-header cursor-move select-none"
        onMouseDown={handleMouseDown}
      >
        <div className="window-controls flex gap-2">
          <button
            className="traffic-light traffic-light-close"
            onClick={handleClose}
          />
          <button
            className="traffic-light traffic-light-minimize"
            onClick={handleMinimize}
          />
          <button
            className="traffic-light traffic-light-maximize"
            onClick={handleMaximize}
          />
        </div>
        <span className="flex-1 text-center text-sm text-muted-foreground font-medium truncate px-4">
          {win.title}
        </span>
        <div className="w-14" />
      </div>

      {/* Window content */}
      <div className="flex-1 overflow-auto h-[calc(100%-48px)]">
        {children}
      </div>
    </div>
  );
}
