import React, { useState, useRef, useEffect } from 'react';
import { Mail, Star, Circle, Edit, Send, ArrowLeft, Loader2, Search, X, Plus } from 'lucide-react';
import { useAchievements } from '@/contexts/AchievementContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useIsMobile } from '@/hooks/use-mobile';

interface EmailMessage {
  id: string;
  from: string;
  role: string;
  subject: string;
  preview: string;
  content: string;
  date: string;
  read: boolean;
  starred: boolean;
}

const emails: EmailMessage[] = [
  {
    id: '1',
    from: 'Sarah Chen',
    role: 'CTO @ TechCorp',
    subject: 'Outstanding Security Assessment',
    preview: 'I wanted to personally thank you for the incredible work...',
    content: `Hi there,

I wanted to personally thank you for the incredible work you did on our security assessment last month.

Your team identified 23 critical vulnerabilities that our internal team had missed for years. The detailed report and remediation guidance you provided was exactly what we needed.

Since implementing your recommendations, we've seen:
• Zero successful breach attempts
• 60% reduction in security alerts
• Complete compliance with SOC2 requirements

You've set a new standard for how we approach security. Looking forward to our continued partnership.

Best regards,
Sarah Chen
CTO, TechCorp`,
    date: 'Dec 15',
    read: false,
    starred: true,
  },
  {
    id: '2',
    from: 'Marcus Johnson',
    role: 'Security Lead @ FinanceHub',
    subject: 'Re: Penetration Test Results',
    preview: 'The depth of analysis in your pentest report was remarkable...',
    content: `Hey,

The depth of analysis in your pentest report was remarkable. I've been in security for 15 years, and your approach to the authentication bypass was something I'd never seen before.

Your methodology documentation was so thorough that we've adopted it as our internal standard. The team here has learned more from your report than most training courses.

Would love to have you present at our next security summit. Let me know if you're interested!

Cheers,
Marcus`,
    date: 'Dec 10',
    read: false,
    starred: false,
  },
  {
    id: '3',
    from: 'Emma Rodriguez',
    role: 'CISO @ HealthTech',
    subject: 'Thank you - HIPAA Compliance',
    preview: 'Your security consultation helped us achieve HIPAA compliance...',
    content: `Hello,

Your security consultation helped us achieve HIPAA compliance three months ahead of schedule. The board was thrilled.

What impressed me most was your ability to explain complex security concepts to non-technical stakeholders. Our executives finally understand why security investments matter.

The custom security training you developed for our staff has become mandatory for all new hires. Phishing click rates dropped from 23% to under 2%.

You've been instrumental in our security journey.

Warmly,
Emma Rodriguez
CISO, HealthTech Solutions`,
    date: 'Dec 5',
    read: true,
    starred: true,
  },
  {
    id: '4',
    from: 'David Park',
    role: 'Founder @ StartupXYZ',
    subject: 'Security saved our company',
    preview: 'I wanted to share how your audit literally saved our startup...',
    content: `Hi there,

I wanted to share how your audit literally saved our startup.

Two weeks after you identified the SQL injection vulnerability in our payment system, we detected an actual attack attempt. Because of your findings, we had already patched it.

If that attack had succeeded, we would have lost customer data and probably the company. Instead, we're thriving with a reputation for taking security seriously.

You don't just find vulnerabilities - you protect businesses.

Forever grateful,
David Park
Founder & CEO, StartupXYZ`,
    date: 'Nov 28',
    read: true,
    starred: false,
  },
];

export function Email() {
  const [selectedEmail, setSelectedEmail] = useState<EmailMessage | null>(null);
  const [emailList, setEmailList] = useState(emails);
  const [showCompose, setShowCompose] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [composeForm, setComposeForm] = useState({
    senderName: '',
    senderEmail: '',
    subject: '',
    message: '',
  });
  const { unlockAchievement } = useAchievements();
  const isMobile = useIsMobile();
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Focus on name input when compose opens
  useEffect(() => {
    if (showCompose && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [showCompose]);

  // Filter emails based on search
  const filteredEmails = emailList.filter(email => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      email.from.toLowerCase().includes(query) ||
      email.subject.toLowerCase().includes(query) ||
      email.preview.toLowerCase().includes(query) ||
      email.role.toLowerCase().includes(query)
    );
  });

  const handleSelectEmail = (email: EmailMessage) => {
    setSelectedEmail(email);
    setShowCompose(false);
    setEmailList(prev => prev.map(e => 
      e.id === email.id ? { ...e, read: true } : e
    ));
    unlockAchievement('email_reader');
  };

  const toggleStar = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEmailList(prev => prev.map(email => 
      email.id === id ? { ...email, starred: !email.starred } : email
    ));
  };

  const handleCompose = () => {
    setShowCompose(true);
    setSelectedEmail(null);
  };

  const handleSendEmail = async () => {
    const { senderName, senderEmail, subject, message } = composeForm;
    
    if (!senderName.trim() || !senderEmail.trim() || !subject.trim() || !message.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(senderEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSending(true);

    try {
      const { data, error } = await supabase.functions.invoke('send-contact-email', {
        body: {
          senderEmail: senderEmail.trim(),
          senderName: senderName.trim(),
          subject: subject.trim(),
          message: message.trim(),
        },
      });

      if (error) {
        throw error;
      }

      toast.success('Email sent successfully!');
      setComposeForm({ senderName: '', senderEmail: '', subject: '', message: '' });
      setShowCompose(false);
      unlockAchievement('email_sender');
    } catch (error: any) {
      console.error('Error sending email:', error);
      toast.error(error.message || 'Failed to send email. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  if (isMobile) {
    // Mobile layout - native Android style
    if (showCompose) {
      return (
        <div className="h-full bg-background flex flex-col">
          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-border bg-card">
            <button 
              onClick={() => setShowCompose(false)}
              className="p-2 rounded-full hover:bg-muted active:scale-90 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold">New Message</h1>
          </div>

          {/* Compose form */}
          <div className="flex-1 overflow-auto p-4">
            <div className="space-y-4 max-w-full">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Your Name
                </label>
                <input
                  ref={nameInputRef}
                  type="text"
                  value={composeForm.senderName}
                  onChange={(e) => setComposeForm(prev => ({ ...prev, senderName: e.target.value }))}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="John Doe"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Your Email
                </label>
                <input
                  type="email"
                  value={composeForm.senderEmail}
                  onChange={(e) => setComposeForm(prev => ({ ...prev, senderEmail: e.target.value }))}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="john@example.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  value={composeForm.subject}
                  onChange={(e) => setComposeForm(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Message subject"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Message
                </label>
                <textarea
                  value={composeForm.message}
                  onChange={(e) => setComposeForm(prev => ({ ...prev, message: e.target.value }))}
                  rows={8}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                  placeholder="Your message..."
                />
              </div>
              
              <button
                onClick={handleSendEmail}
                disabled={isSending}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {isSending ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (selectedEmail) {
      return (
        <div className="h-full bg-background flex flex-col">
          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-border bg-card">
            <button 
              onClick={() => setSelectedEmail(null)}
              className="p-2 rounded-full hover:bg-muted active:scale-90 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-semibold truncate">{selectedEmail.subject}</h1>
              <p className="text-sm text-muted-foreground truncate">{selectedEmail.from}</p>
            </div>
            <button
              onClick={(e) => toggleStar(selectedEmail.id, e)}
              className="p-2 rounded-full hover:bg-muted"
            >
              <Star 
                className={`w-5 h-5 ${
                  selectedEmail.starred 
                    ? 'fill-cyber-yellow text-cyber-yellow' 
                    : 'text-muted-foreground'
                }`} 
              />
            </button>
          </div>

          {/* Email content */}
          <div className="flex-1 overflow-auto p-4">
            <div className="mb-4">
              <p className="text-sm text-muted-foreground mb-2">{selectedEmail.role}</p>
              <p className="text-sm text-muted-foreground">{selectedEmail.date}</p>
            </div>
            <div className="border-t border-border pt-4">
              <pre className="whitespace-pre-wrap font-sans text-foreground/90 leading-relaxed">
                {selectedEmail.content}
              </pre>
            </div>
          </div>
        </div>
      );
    }

    // Email list view
    return (
      <div className="h-full bg-background flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border bg-card">
          <h1 className="text-xl font-semibold mb-2">Testimonials</h1>
          <p className="text-sm text-muted-foreground">From colleagues & clients</p>
          
          {/* Search bar */}
          <div className="mt-3 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search emails..."
              className="w-full pl-10 pr-10 py-2 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>
        </div>

        {/* Email list */}
        <div className="flex-1 overflow-auto">
          {filteredEmails.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <Mail className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No emails found</p>
            </div>
          ) : filteredEmails.map((email) => (
            <button
              key={email.id}
              onClick={() => handleSelectEmail(email)}
              className={`w-full p-4 border-b border-border text-left transition-colors active:scale-[0.98] ${
                email.read 
                  ? 'bg-transparent hover:bg-white/5' 
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                {!email.read && (
                  <Circle className="w-2 h-2 fill-primary text-primary flex-shrink-0" />
                )}
                <span className={`text-sm truncate flex-1 ${!email.read ? 'font-semibold' : ''}`}>
                  {email.from}
                </span>
                <button
                  onClick={(e) => toggleStar(email.id, e)}
                  className="flex-shrink-0 p-1"
                >
                  <Star 
                    className={`w-4 h-4 ${
                      email.starred 
                        ? 'fill-cyber-yellow text-cyber-yellow' 
                        : 'text-muted-foreground'
                    }`} 
                  />
                </button>
              </div>
              <p className="text-xs text-muted-foreground truncate mb-1">{email.role}</p>
              <p className={`text-sm truncate mb-1 ${!email.read ? 'font-medium' : 'text-muted-foreground'}`}>
                {email.subject}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground truncate flex-1">{email.preview}</p>
                <span className="text-xs text-muted-foreground ml-2">{email.date}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Floating compose button */}
        <button
          onClick={handleCompose}
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 active:scale-90 transition-all flex items-center justify-center z-10"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="h-full flex bg-card">
      {/* Sidebar */}
      <div className="w-48 bg-sidebar border-r border-border p-3 flex-shrink-0">
        <button 
          onClick={handleCompose}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 mb-3 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors"
        >
          <Edit className="w-4 h-4" />
          Compose
        </button>
        <div className="space-y-1">
          <button 
            onClick={() => { setShowCompose(false); setSelectedEmail(null); }}
            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm ${!showCompose ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-sidebar-accent'}`}
          >
            <Mail className="w-4 h-4" />
            <span>Inbox</span>
            <span className="ml-auto text-xs bg-primary/30 px-1.5 rounded">
              {emailList.filter(e => !e.read).length}
            </span>
          </button>
          <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-muted-foreground hover:bg-sidebar-accent">
            <Star className="w-4 h-4" />
            <span>Starred</span>
          </button>
        </div>
      </div>

      {/* Email list */}
      <div className="w-72 border-r border-border overflow-auto flex-shrink-0">
        <div className="p-3 border-b border-border">
          <h2 className="font-semibold">Testimonials</h2>
          <p className="text-xs text-muted-foreground">From colleagues & clients</p>
          {/* Search bar */}
          <div className="mt-2 relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search emails..."
              className="w-full pl-8 pr-8 py-1.5 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2"
              >
                <X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>
        </div>
        <div>
          {filteredEmails.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground text-sm">
              No emails found
            </div>
          ) : filteredEmails.map((email) => (
            <button
              key={email.id}
              onClick={() => handleSelectEmail(email)}
              className={`w-full p-3 border-b border-border text-left transition-colors ${
                selectedEmail?.id === email.id 
                  ? 'bg-primary/10' 
                  : email.read 
                    ? 'bg-transparent hover:bg-white/5' 
                    : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {!email.read && (
                  <Circle className="w-2 h-2 fill-primary text-primary flex-shrink-0" />
                )}
                <span className={`text-sm truncate ${!email.read ? 'font-semibold' : ''}`}>
                  {email.from}
                </span>
                <button
                  onClick={(e) => toggleStar(email.id, e)}
                  className="ml-auto flex-shrink-0"
                >
                  <Star 
                    className={`w-4 h-4 ${
                      email.starred 
                        ? 'fill-cyber-yellow text-cyber-yellow' 
                        : 'text-muted-foreground'
                    }`} 
                  />
                </button>
              </div>
              <p className="text-xs text-muted-foreground truncate">{email.role}</p>
              <p className={`text-sm truncate ${!email.read ? 'font-medium' : 'text-muted-foreground'}`}>
                {email.subject}
              </p>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-muted-foreground truncate flex-1">{email.preview}</p>
                <span className="text-xs text-muted-foreground ml-2">{email.date}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Email content / Compose */}
      <div className="flex-1 overflow-auto">
        {showCompose ? (
          <div className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <button 
                onClick={() => setShowCompose(false)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-semibold">New Message</h1>
            </div>
            
            <div className="space-y-4 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Your Name
                </label>
                <input
                  ref={nameInputRef}
                  type="text"
                  value={composeForm.senderName}
                  onChange={(e) => setComposeForm(prev => ({ ...prev, senderName: e.target.value }))}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="John Doe"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Your Email
                </label>
                <input
                  type="email"
                  value={composeForm.senderEmail}
                  onChange={(e) => setComposeForm(prev => ({ ...prev, senderEmail: e.target.value }))}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="john@example.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  value={composeForm.subject}
                  onChange={(e) => setComposeForm(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="What's this about?"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1.5">
                  Message
                </label>
                <textarea
                  value={composeForm.message}
                  onChange={(e) => setComposeForm(prev => ({ ...prev, message: e.target.value }))}
                  rows={8}
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                  placeholder="Write your message here..."
                />
              </div>
              
              <button
                onClick={handleSendEmail}
                disabled={isSending}
                className="flex items-center justify-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Message
                  </>
                )}
              </button>
            </div>
          </div>
        ) : selectedEmail ? (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-xl font-semibold">{selectedEmail.subject}</h1>
                <p className="text-muted-foreground">{selectedEmail.from} • {selectedEmail.role}</p>
              </div>
              <span className="text-sm text-muted-foreground">{selectedEmail.date}</span>
            </div>
            <div className="border-t border-border pt-4">
              <pre className="whitespace-pre-wrap font-sans text-foreground/90 leading-relaxed">
                {selectedEmail.content}
              </pre>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Mail className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Select an email to read</p>
              <p className="text-sm mt-1">or click Compose to send a message</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
