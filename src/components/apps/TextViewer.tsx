import React from 'react';
import { FileText } from 'lucide-react';

interface TextViewerProps {
  content: string;
  filename: string;
}

export function TextViewer({ content, filename }: TextViewerProps) {
  return (
    <div className="h-full flex flex-col bg-card">
      {/* Toolbar */}
      <div className="h-10 border-b border-border flex items-center px-4 bg-window-header">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileText className="w-4 h-4" />
          <span>{filename}</span>
        </div>
      </div>

      {/* Text Content */}
      <div className="flex-1 overflow-auto p-4 bg-white text-gray-900">
        <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
          {content}
        </pre>
      </div>
    </div>
  );
}