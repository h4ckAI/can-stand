import React from 'react';
import { Folder, FileText, Trash2 } from 'lucide-react';
import { useSounds } from '@/hooks/useSounds';

interface DesktopIconProps {
  id: string;
  label: string;
  type: 'folder' | 'file' | 'trash';
  selected: boolean;
  position: { x: number; y: number };
  onSelect: (id: string) => void;
  onDoubleClick: (id: string) => void;
}

export function DesktopIcon({ 
  id, 
  label, 
  type, 
  selected, 
  position, 
  onSelect, 
  onDoubleClick 
}: DesktopIconProps) {
  const { play } = useSounds();
  
  const getIcon = () => {
    switch (type) {
      case 'folder':
        return (
          <div className="w-14 h-14 flex items-center justify-center">
            <Folder className="w-12 h-12 text-cyan-400 fill-cyan-400/20" />
          </div>
        );
      case 'trash':
        return (
          <div className="w-14 h-14 flex items-center justify-center">
            <Trash2 className="w-12 h-12 text-gray-400" />
          </div>
        );
      case 'file':
        if (label.endsWith('.pdf')) {
          return (
            <div className="w-14 h-14 flex items-center justify-center relative">
              <FileText className="w-12 h-12 text-red-400" />
              <span className="absolute bottom-1 text-[8px] font-bold text-red-400">PDF</span>
            </div>
          );
        }
        return (
          <div className="w-14 h-14 flex items-center justify-center">
            <FileText className="w-12 h-12 text-gray-400" />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`desktop-icon absolute ${selected ? 'selected' : ''}`}
      style={{ left: position.x, top: position.y }}
      onClick={(e) => {
        e.stopPropagation();
        play('click');
        onSelect(id);
      }}
      onDoubleClick={() => {
        play('open');
        onDoubleClick(id);
      }}
    >
      <div className="desktop-icon-image">
        {getIcon()}
      </div>
      <span className="desktop-icon-label">{label}</span>
    </div>
  );
}
