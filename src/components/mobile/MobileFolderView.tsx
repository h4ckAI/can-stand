import React, { useState } from 'react';
import { Folder, FileText, ChevronRight, ChevronLeft, Globe, User, Briefcase, Code, Gamepad } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'file' | 'app';
  content?: string;
  appId?: string;
}

interface FolderData {
  [key: string]: FileItem[];
}

const folderStructure: FolderData = {
  about: [
    { id: 'bio', name: 'bio.txt', type: 'file', content: `Hey there! I'm a cybersecurity professional with a passion for breaking things (legally) and making them more secure.

With 5+ years in the industry, I've worked on everything from web app pentests to infrastructure security assessments.

When I'm not hunting bugs, you'll find me:
• Contributing to open-source security tools
• Writing about my findings
• Playing CTF challenges
• Building cool security projects` },
    { id: 'values', name: 'values.md', type: 'file', content: `Core Values

🔒 Security First
Every system I build or test prioritizes security from the ground up.

🎯 Ethical Hacking
I believe in responsible disclosure and working with organizations to improve their security posture.

📚 Continuous Learning
The security landscape evolves daily. I stay current through research, training, and community engagement.

🤝 Collaboration
Security is a team effort. I work closely with developers, ops, and leadership to build secure solutions.` },
    { id: 'skills', name: 'skills.json', type: 'file', content: `Technical Skills

Penetration Testing:
• Web Application Testing
• Network Penetration Testing
• API Security Assessment
• Mobile App Security

Tools:
• Burp Suite, Metasploit, Nmap
• Wireshark, SQLMap, Ghidra

Languages:
• Python, Go, JavaScript
• Bash, SQL, C

Certifications:
• OSCP, CEH, Security+` },
  ],
  experience: [
    { id: 'exp-1', name: 'Senior Security Engineer', type: 'folder' },
    { id: 'exp-2', name: 'Penetration Tester', type: 'folder' },
    { id: 'exp-3', name: 'Security Analyst', type: 'folder' },
  ],
  projects: [
    { id: 'proj-1', name: 'VulnScanner Pro', type: 'folder' },
    { id: 'proj-2', name: 'SecureAuth Framework', type: 'folder' },
    { id: 'proj-3', name: 'Network Sentinel', type: 'folder' },
    { id: 'proj-4', name: 'CryptoAudit Tool', type: 'folder' },
  ],
  playground: [
    { id: 'browser', name: 'Project Demos', type: 'app', appId: 'browser' },
    { id: 'play-1', name: 'CTF Writeups', type: 'folder' },
    { id: 'play-2', name: 'Security Research', type: 'folder' },
    { id: 'play-3', name: 'Tool Experiments', type: 'folder' },
  ],
  'Senior Security Engineer': [
    { id: 'exp1-overview', name: 'overview.txt', type: 'file', content: `SENIOR SECURITY ENGINEER
TechCorp Inc. | 2022 - Present

Role: Lead security initiatives and manage vulnerability assessment programs.

Key Responsibilities:
• Lead red team exercises
• Develop security automation tools
• Mentor junior security engineers
• Architect secure cloud solutions

Impact:
✓ Reduced security incidents by 60%
✓ Automated 80% of security testing
✓ Led team of 5 security engineers

Tools: AWS, Terraform, Python, Go` },
  ],
  'Penetration Tester': [
    { id: 'exp2-overview', name: 'overview.txt', type: 'file', content: `PENETRATION TESTER
SecureLabs | 2020 - 2022

Role: Conducted security assessments for enterprise clients.

Key Responsibilities:
• Web application penetration testing
• Network vulnerability assessments
• Social engineering campaigns
• Security report writing

Impact:
✓ Discovered 200+ critical vulnerabilities
✓ 100% client satisfaction rate
✓ Published 5 CVEs` },
  ],
  'Security Analyst': [
    { id: 'exp3-overview', name: 'overview.txt', type: 'file', content: `SECURITY ANALYST
CyberDefense Corp | 2018 - 2020

Role: Monitored and analyzed security events.

Key Responsibilities:
• SIEM monitoring and analysis
• Incident response
• Threat intelligence
• Security awareness training

Impact:
✓ Reduced incident response time by 40%
✓ Trained 500+ employees
✓ Implemented new detection rules` },
  ],
  'VulnScanner Pro': [
    { id: 'proj1-readme', name: 'README.md', type: 'file', content: `VulnScanner Pro

An advanced vulnerability scanning tool for web applications.

Features:
• Automated XSS detection
• SQL injection testing
• CSRF vulnerability scanning
• Authentication bypass detection

Tech Stack:
• Python 3.10+
• aiohttp for async scanning
• Beautiful Soup for parsing
• Custom rule engine

Results:
• 500+ vulnerabilities discovered
• Used by 50+ security teams
• Open source on GitHub` },
  ],
  'SecureAuth Framework': [
    { id: 'proj2-readme', name: 'README.md', type: 'file', content: `SecureAuth Framework

A modern authentication framework with built-in security.

Features:
• Multi-factor authentication
• OAuth 2.0 / OpenID Connect
• Rate limiting & brute force protection
• Session management

Tech Stack:
• Node.js / TypeScript
• PostgreSQL
• Redis for sessions
• JWT tokens` },
  ],
  'Network Sentinel': [
    { id: 'proj3-readme', name: 'README.md', type: 'file', content: `Network Sentinel

Real-time network monitoring and intrusion detection.

Features:
• Packet inspection
• Anomaly detection with ML
• Alert management
• Dashboard visualization

Tech Stack:
• Go for performance
• ClickHouse for storage
• React for dashboard
• TensorFlow for ML` },
  ],
  'CryptoAudit Tool': [
    { id: 'proj4-readme', name: 'README.md', type: 'file', content: `CryptoAudit Tool

Cryptographic implementation auditing tool.

Features:
• Weak cipher detection
• Key length analysis
• Certificate validation
• Protocol analysis

Tech Stack:
• Python
• OpenSSL bindings
• Custom analysis engine` },
  ],
  'CTF Writeups': [
    { id: 'ctf1', name: 'DefCon 2023', type: 'file', content: `DefCon CTF 2023 Writeup

Challenge: Binary Bomb
Category: Reverse Engineering
Points: 500

Solution:
Used Ghidra to analyze the binary. Found a buffer overflow in the input parsing function. Crafted payload to bypass stack canary and achieve RCE.

Key Learnings:
• Stack canary bypass techniques
• Return-oriented programming
• Binary analysis workflow` },
  ],
  'Security Research': [
    { id: 'research1', name: 'Research Topics', type: 'file', content: `Current Research Areas

1. AI Security
   • Adversarial machine learning
   • Model extraction attacks
   • Data poisoning

2. Cloud Security
   • Container escape techniques
   • Serverless security
   • IAM misconfigurations

3. Zero-Day Research
   • Browser vulnerabilities
   • Kernel exploitation
   • Firmware analysis` },
  ],
  'Tool Experiments': [
    { id: 'tools1', name: 'Lab Setup', type: 'file', content: `Security Lab Environment

Virtual Machines:
• Kali Linux (Attack)
• Metasploitable (Target)
• Windows AD Lab
• DVWA / WebGoat

Tools Configured:
• Burp Suite Professional
• Cobalt Strike
• BloodHound
• Nuclei

Network Setup:
• Isolated VLAN
• Traffic capture
• Proxy configuration` },
  ],
};

const folderIcons: Record<string, React.ReactNode> = {
  about: <User className="w-5 h-5 text-primary" />,
  experience: <Briefcase className="w-5 h-5 text-amber-500" />,
  projects: <Code className="w-5 h-5 text-green-500" />,
  playground: <Gamepad className="w-5 h-5 text-purple-500" />,
};

interface MobileFolderViewProps {
  folder: string;
  onBack: () => void;
  onOpenApp?: (appId: string) => void;
}

export function MobileFolderView({ folder, onBack, onOpenApp }: MobileFolderViewProps) {
  const [currentPath, setCurrentPath] = useState<string[]>([folder]);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);

  const currentFolder = currentPath[currentPath.length - 1];
  const items = folderStructure[currentFolder] || [];

  const handleItemClick = (item: FileItem) => {
    if (item.type === 'folder') {
      setCurrentPath([...currentPath, item.name]);
      setSelectedFile(null);
    } else if (item.type === 'app' && item.appId && onOpenApp) {
      onOpenApp(item.appId);
    } else {
      setSelectedFile(item);
    }
  };

  const handleBack = () => {
    if (selectedFile) {
      setSelectedFile(null);
    } else if (currentPath.length > 1) {
      setCurrentPath(currentPath.slice(0, -1));
    } else {
      onBack();
    }
  };

  // File detail view
  if (selectedFile) {
    return (
      <div className="flex flex-col h-full bg-background">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-border/50 bg-card">
          <button 
            onClick={handleBack}
            className="p-2 -ml-2 rounded-full hover:bg-muted active:scale-90 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <FileText className="w-5 h-5 text-muted-foreground" />
          <span className="font-medium text-sm truncate flex-1">{selectedFile.name}</span>
        </div>
        
        {/* Content */}
        <ScrollArea className="flex-1">
          <div className="p-4">
            <div className="bg-card rounded-2xl p-4 border border-border/50">
              <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                {selectedFile.content}
              </p>
            </div>
          </div>
        </ScrollArea>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border/50 bg-card">
        <button 
          onClick={handleBack}
          className="p-2 -ml-2 rounded-full hover:bg-muted active:scale-90 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        {folderIcons[folder] || <Folder className="w-5 h-5 text-amber-500" />}
        <div className="flex-1 min-w-0">
          <h1 className="font-semibold text-base capitalize truncate">{currentFolder}</h1>
          {currentPath.length > 1 && (
            <p className="text-xs text-muted-foreground truncate">
              {currentPath.slice(0, -1).join(' / ')}
            </p>
          )}
        </div>
      </div>

      {/* Items list */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Folder className="w-12 h-12 mb-3 opacity-50" />
              <p className="text-sm">This folder is empty</p>
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                onClick={() => handleItemClick(item)}
                className="w-full flex items-center gap-4 p-4 bg-card rounded-2xl border border-border/50 hover:bg-card/80 active:scale-[0.98] transition-all text-left"
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  item.type === 'folder' 
                    ? 'bg-amber-500/20' 
                    : item.type === 'app'
                    ? 'bg-blue-500/20'
                    : 'bg-muted'
                }`}>
                  {item.type === 'folder' ? (
                    <Folder className="w-6 h-6 text-amber-500" />
                  ) : item.type === 'app' ? (
                    <Globe className="w-6 h-6 text-blue-500" />
                  ) : (
                    <FileText className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>
                
                {/* Name & Meta */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm truncate">{item.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.type === 'folder' 
                      ? `${folderStructure[item.name]?.length || 0} items`
                      : item.type === 'app'
                      ? 'Open app'
                      : 'Text file'
                    }
                  </p>
                </div>
                
                {/* Chevron */}
                <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
              </button>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
