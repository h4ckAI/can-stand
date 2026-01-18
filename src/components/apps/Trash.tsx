import React, { useState } from 'react';
import { FileText, AlertTriangle, X } from 'lucide-react';
import { useAchievements } from '@/contexts/AchievementContext';

interface TrashFile {
  id: string;
  name: string;
  message: string;
}

const trashFiles: TrashFile[] = [
  {
    id: '1',
    name: 'passwords.txt',
    message: "Nice try! But I don't actually store passwords in plain text files. That would be... ironic for a security professional, wouldn't it?",
  },
  {
    id: '2',
    name: 'journal_2020-2022.txt',
    message: "Some things are better left unread. Let's just say 2020-2022 was... an experience we all shared.",
  },
  {
    id: '3',
    name: 'bank_transactions_2021.csv',
    message: "Spoiler alert: It's mostly coffee, CTF entry fees, and security conference tickets. The glamorous life of a security researcher!",
  },
  {
    id: '4',
    name: 'side_projects_roi.csv',
    message: "Error: Cannot calculate ROI on passion projects. They pay in experience, not currency. (Also, some of them became actual products!)",
  },
];

export function Trash() {
  const [selectedFile, setSelectedFile] = useState<TrashFile | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const { unlockAchievement } = useAchievements();

  const handleFileClick = (file: TrashFile) => {
    setSelectedFile(file);
    setShowPopup(true);
    unlockAchievement('trash_explorer');
  };

  return (
    <div className="h-full flex flex-col bg-card p-4">
      <div className="flex items-center gap-2 mb-4 text-muted-foreground">
        <AlertTriangle className="w-4 h-4" />
        <span className="text-sm">These files cannot be opened or recovered</span>
      </div>

      <div className="grid grid-cols-2 gap-3 flex-1">
        {trashFiles.map((file) => (
          <button
            key={file.id}
            onClick={() => handleFileClick(file)}
            className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left"
          >
            <FileText className="w-10 h-10 text-muted-foreground flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground">Deleted file</p>
            </div>
          </button>
        ))}
      </div>

      {/* Popup */}
      {showPopup && selectedFile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[10001]">
          <div className="bg-card border border-border rounded-lg shadow-2xl max-w-md mx-4 overflow-hidden animate-window-open">
            <div className="flex items-center justify-between px-4 py-3 bg-window-header border-b border-border">
              <h3 className="font-medium">Cannot Open File</h3>
              <button
                onClick={() => setShowPopup(false)}
                className="p-1 rounded hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-lg bg-destructive/20 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-6 h-6 text-destructive" />
                </div>
                <div>
                  <p className="font-medium mb-1">{selectedFile.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedFile.message}</p>
                </div>
              </div>
              <button
                onClick={() => setShowPopup(false)}
                className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
