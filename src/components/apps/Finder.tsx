import React, { useState } from 'react';
import { Folder, FileText, ChevronRight, ArrowLeft, Globe } from 'lucide-react';
import { useWindows } from '@/contexts/WindowContext';

interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'file' | 'app';
  content?: string;
  appId?: string;
  props?: Record<string, any>;
}

interface FolderData {
  [key: string]: FileItem[];
}

const folderStructure: FolderData = {
  about: [
    { id: 'bio', name: 'bio.txt', type: 'file', content: `═══════════════════════════════════════
              ABOUT ME
═══════════════════════════════════════

Hey there! I'm a cybersecurity professional 
with a passion for breaking things (legally) 
and making them more secure.

With 5+ years in the industry, I've worked 
on everything from web app pentests to 
infrastructure security assessments.

When I'm not hunting bugs, you'll find me:
• Contributing to open-source security tools
• Writing about my findings
• Playing CTF challenges
• Building cool security projects

═══════════════════════════════════════` },
    { id: 'values', name: 'values.md', type: 'file', content: `# Core Values

## 🔒 Security First
Every system I build or test prioritizes 
security from the ground up.

## 🎯 Ethical Hacking
I believe in responsible disclosure and 
working with organizations to improve 
their security posture.

## 📚 Continuous Learning
The security landscape evolves daily. 
I stay current through research, training, 
and community engagement.

## 🤝 Collaboration
Security is a team effort. I work closely 
with developers, ops, and leadership to 
build secure solutions.` },
    { id: 'skills', name: 'skills.json', type: 'file', content: `{
  "penetration_testing": [
    "Web Application Testing",
    "Network Penetration Testing",
    "API Security Assessment",
    "Mobile App Security"
  ],
  "tools": [
    "Burp Suite", "Metasploit", "Nmap",
    "Wireshark", "SQLMap", "Ghidra"
  ],
  "languages": [
    "Python", "Go", "JavaScript",
    "Bash", "SQL", "C"
  ],
  "certifications": [
    "OSCP", "CEH", "Security+"
  ]
}` },
  ],
  experience: [
    { id: 'exp-1', name: 'Senior Security Engineer', type: 'folder' },
    { id: 'exp-2', name: 'Penetration Tester', type: 'folder' },
    { id: 'exp-3', name: 'Security Analyst', type: 'folder' },
  ],
  projects: [
    { id: 'dolphin-electrical', name: 'Dolphin Electrical', type: 'app', appId: 'browser', props: { initialUrl: 'https://dolphinelectrical.netlify.app/' } },
    { id: 'btc-nairobi', name: 'BTC Nairobi', type: 'app', appId: 'browser', props: { initialUrl: 'https://btcnairobi.netlify.app/' } },
    { id: 'fja', name: 'FJA', type: 'app', appId: 'browser', props: { initialUrl: 'https://fja.netlify.app/' } },
    { id: 'green-edge-wood', name: 'Green Edge Wood', type: 'app', appId: 'browser', props: { initialUrl: 'https://app.netlify.com/projects/greenedgewood/' } },
    { id: 'cybertrix', name: 'Cybertrix', type: 'app', appId: 'browser', props: { initialUrl: 'https://cybertrix.netlify.app/' } },
    { id: 'github-profile', name: 'GitHub Profile', type: 'app', appId: 'browser', props: { initialUrl: 'https://github.com/st3v3nn' } },
    { id: 'steven-mwangi', name: 'Steven Mwangi', type: 'app', appId: 'browser', props: { initialUrl: 'https://stevenmwangi.netlify.app/' } },
  ],
  playground: [
    { id: 'browser', name: 'Project Demos', type: 'app', appId: 'browser' },
    { id: 'play-1', name: 'CTF Writeups', type: 'folder' },
    { id: 'play-2', name: 'Security Research', type: 'folder' },
    { id: 'play-3', name: 'Tool Experiments', type: 'folder' },
  ],
  'Senior Security Engineer': [
    { id: 'exp1-overview', name: 'overview.txt', type: 'file', content: `═══════════════════════════════════════
  SENIOR SECURITY ENGINEER
  TechCorp Inc. | 2022 - Present
═══════════════════════════════════════

Role: Lead security initiatives and 
manage vulnerability assessment programs.

Key Responsibilities:
• Lead red team exercises
• Develop security automation tools
• Mentor junior security engineers
• Architect secure cloud solutions

Impact:
✓ Reduced security incidents by 60%
✓ Automated 80% of security testing
✓ Led team of 5 security engineers

Tools: AWS, Terraform, Python, Go
═══════════════════════════════════════` },
  ],
  'VulnScanner Pro': [
    { id: 'proj1-readme', name: 'README.md', type: 'file', content: `# VulnScanner Pro

An advanced vulnerability scanning tool 
for web applications.

## Features
- Automated XSS detection
- SQL injection testing
- CSRF vulnerability scanning
- Authentication bypass detection

## Tech Stack
- Python 3.10+
- aiohttp for async scanning
- Beautiful Soup for parsing
- Custom rule engine

## Results
- 500+ vulnerabilities discovered
- Used by 50+ security teams
- Open source on GitHub` },
  ],
};

interface FinderProps {
  folder?: string;
}

export function Finder({ folder = 'about' }: FinderProps) {
  const [currentPath, setCurrentPath] = useState<string[]>([folder]);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const { openWindow } = useWindows();

  const currentFolder = currentPath[currentPath.length - 1];
  const items = folderStructure[currentFolder] || [];

  const handleItemClick = (item: FileItem) => {
    if (item.type === 'folder') {
      setCurrentPath([...currentPath, item.name]);
      setSelectedFile(null);
    } else if (item.type === 'app' && item.appId) {
      openWindow(item.appId, item.name, item.appId, item.props);
    } else if (item.type === 'file') {
      // Open text files in their own windows
      openWindow(`${item.id}-file`, item.name, 'text', { content: item.content, filename: item.name });
    } else {
      setSelectedFile(item);
    }
  };

  const handleBack = () => {
    if (currentPath.length > 1) {
      setCurrentPath(currentPath.slice(0, -1));
      setSelectedFile(null);
    }
  };

  return (
    <div className="h-full flex bg-card">
      {/* Sidebar */}
      <div className="w-48 bg-sidebar border-r border-border p-3 flex-shrink-0">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Locations
        </h3>
        <div className="space-y-1">
          {['about', 'experience', 'projects', 'playground'].map((loc) => (
            <button
              key={loc}
              onClick={() => { setCurrentPath([loc]); setSelectedFile(null); }}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors ${
                currentPath[0] === loc 
                  ? 'bg-primary/20 text-primary' 
                  : 'text-sidebar-foreground hover:bg-sidebar-accent'
              }`}
            >
              <Folder className="w-4 h-4" />
              <span className="capitalize">{loc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="h-10 border-b border-border flex items-center gap-2 px-3 bg-window-header">
          <button
            onClick={handleBack}
            disabled={currentPath.length <= 1}
            className="p-1 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center text-sm text-muted-foreground">
            {currentPath.map((p, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ChevronRight className="w-4 h-4 mx-1" />}
                <span className={i === currentPath.length - 1 ? 'text-foreground' : ''}>
                  {p}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 flex overflow-hidden">
          {/* File list */}
          <div className="flex-1 p-4 overflow-auto">
            <div className="grid grid-cols-4 gap-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-lg transition-colors ${
                    selectedFile?.id === item.id 
                      ? 'bg-primary/20 ring-1 ring-primary/50' 
                      : 'hover:bg-white/5'
                  }`}
                >
                  {item.type === 'folder' ? (
                    <Folder className="w-12 h-12 text-cyan-400 fill-cyan-400/20" />
                  ) : item.type === 'app' ? (
                    <Globe className="w-12 h-12 text-blue-400" />
                  ) : (
                    <FileText className="w-12 h-12 text-gray-400" />
                  )}
                  <span className="text-xs text-center truncate w-full">{item.name}</span>
                </button>
              ))}
            </div>
            
            {items.length === 0 && (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Folder is empty
              </div>
            )}
          </div>

          {/* Preview panel */}
          {selectedFile && selectedFile.content && (
            <div className="w-80 border-l border-border bg-sidebar p-4 overflow-auto">
              <h3 className="font-medium mb-3 text-foreground">{selectedFile.name}</h3>
              <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-mono">
                {selectedFile.content}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
