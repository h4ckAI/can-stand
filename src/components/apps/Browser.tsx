import React, { useState, useRef, useEffect } from 'react';
import { Globe, ArrowLeft, ArrowRight, RotateCcw, Home, Star, Clock, X, Plus, Search } from 'lucide-react';

interface HistoryItem {
  url: string;
  title: string;
  favicon?: string;
  visitedAt: Date;
}

interface Bookmark {
  url: string;
  title: string;
  favicon?: string;
}

// Demo projects with Netlify links - customize these with your actual project URLs
const frequentlyVisited: Bookmark[] = [
  { url: 'https://dolphinelectrical.netlify.app/', title: 'Dolphin Electrical', favicon: '⚡' },
  { url: 'https://btcnairobi.netlify.app/', title: 'BTC Nairobi', favicon: '🏢' },
  { url: 'https://fja.netlify.app/', title: 'FJA', favicon: '📄' },
  { url: 'https://app.netlify.com/projects/greenedgewood/', title: 'Green Edge Wood', favicon: '🌿' },
  { url: 'https://cybertrix.netlify.app/', title: 'Cybertrix', favicon: '🤖' },
  { url: 'https://github.com/st3v3nn', title: 'GitHub Profile', favicon: '🐙' },
  { url: 'https://stevenmwangi.netlify.app/', title: 'Steven Mwangi', favicon: '👨‍💻' },
];

interface BrowserProps {
  initialUrl?: string;
}

export function Browser({ initialUrl }: BrowserProps = {}) {
  const [currentUrl, setCurrentUrl] = useState(initialUrl || '');
  const [inputUrl, setInputUrl] = useState(initialUrl || '');
  const [isLoading, setIsLoading] = useState(false);
  const [showHomePage, setShowHomePage] = useState(!initialUrl);
  const [history, setHistory] = useState<HistoryItem[]>([
    { url: 'https://dolphinelectrical.netlify.app/', title: 'Dolphin Electrical', favicon: '⚡', visitedAt: new Date(Date.now() - 3600000) },
    { url: 'https://btcnairobi.netlify.app/', title: 'BTC Nairobi', favicon: '🏢', visitedAt: new Date(Date.now() - 7200000) },
    { url: 'https://github.com/st3v3nn', title: 'GitHub Profile', favicon: '🐙', visitedAt: new Date(Date.now() - 86400000) },
  ]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [activeTab, setActiveTab] = useState<'frequent' | 'history'>('frequent');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (initialUrl) {
      navigateTo(initialUrl);
    }
  }, [initialUrl]);

  const navigateTo = (url: string, title?: string) => {
    let fullUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      fullUrl = 'https://' + url;
    }
    
    setIsLoading(true);
    setCurrentUrl(fullUrl);
    setInputUrl(fullUrl);
    setShowHomePage(false);
    
    // Add to history
    const newHistoryItem: HistoryItem = {
      url: fullUrl,
      title: title || new URL(fullUrl).hostname,
      visitedAt: new Date(),
    };
    setHistory(prev => [newHistoryItem, ...prev.filter(h => h.url !== fullUrl)].slice(0, 50));
    setHistoryIndex(0);
    
    // Simulate loading
    setTimeout(() => setIsLoading(false), 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputUrl.trim()) {
      navigateTo(inputUrl.trim());
    }
  };

  const goBack = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const item = history[newIndex];
      setCurrentUrl(item.url);
      setInputUrl(item.url);
      setShowHomePage(false);
    }
  };

  const goForward = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const item = history[newIndex];
      setCurrentUrl(item.url);
      setInputUrl(item.url);
      setShowHomePage(false);
    }
  };

  const goHome = () => {
    setShowHomePage(true);
    setCurrentUrl('');
    setInputUrl('');
  };

  const refresh = () => {
    if (iframeRef.current && currentUrl) {
      setIsLoading(true);
      iframeRef.current.src = currentUrl;
      setTimeout(() => setIsLoading(false), 1000);
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Browser toolbar */}
      <div className="bg-card border-b border-border p-2 space-y-2">
        {/* Navigation buttons and URL bar */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={goBack}
              disabled={historyIndex >= history.length - 1}
              className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={goForward}
              disabled={historyIndex <= 0}
              className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={refresh}
              disabled={!currentUrl}
              className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={goHome}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1">
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="Enter URL or search..."
                className="w-full pl-9 pr-4 py-2 bg-muted rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              {isLoading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-hidden">
        {showHomePage ? (
          <div className="h-full overflow-auto p-4 bg-gradient-to-b from-background to-muted/30">
            {/* Search header */}
            <div className="text-center py-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
                <Globe className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-cyber-blue bg-clip-text text-transparent">
                CyberBrowser
              </h1>
              <p className="text-muted-foreground text-sm mt-1">Explore project demos</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setActiveTab('frequent')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'frequent' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                <Star className="w-4 h-4 inline mr-2" />
                Frequently Visited
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'history' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                <Clock className="w-4 h-4 inline mr-2" />
                History
              </button>
            </div>

            {/* Frequently visited */}
            {activeTab === 'frequent' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {frequentlyVisited.map((site, i) => (
                  <button
                    key={i}
                    onClick={() => navigateTo(site.url, site.title)}
                    className="p-4 bg-card rounded-xl border border-border hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all group"
                  >
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      {site.favicon}
                    </div>
                    <p className="text-sm font-medium truncate">{site.title}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {new URL(site.url).hostname}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {/* History */}
            {activeTab === 'history' && (
              <div className="space-y-2">
                {history.length > 0 ? (
                  history.map((item, i) => (
                    <button
                      key={i}
                      onClick={() => navigateTo(item.url, item.title)}
                      className="w-full p-3 bg-card rounded-xl border border-border hover:border-primary/50 transition-all flex items-center gap-3 text-left"
                    >
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-lg">
                        {item.favicon || '🌐'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{item.url}</p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatTime(item.visitedAt)}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No browsing history yet</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="h-full relative">
            {/* Loading overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Loading...</p>
                </div>
              </div>
            )}
            
            {/* iframe for external content */}
            <iframe
              ref={iframeRef}
              src={currentUrl}
              className="w-full h-full border-0"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              title="Browser content"
              onLoad={() => setIsLoading(false)}
              onError={() => setIsLoading(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
