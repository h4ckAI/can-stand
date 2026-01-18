import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music, List, Shuffle, Repeat } from 'lucide-react';

interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number;
  album?: string;
  color: string; // Gradient color for album art
}

const playlist: Song[] = [
  { id: '1', title: 'Cyber Dreams', artist: 'Neon Pulse', duration: 245, album: 'Digital Horizons', color: 'from-pink-500 via-purple-500 to-indigo-500' },
  { id: '2', title: 'Matrix Rain', artist: 'Code Breaker', duration: 198, album: 'Virtual Reality', color: 'from-green-400 via-emerald-500 to-teal-600' },
  { id: '3', title: 'Firewall Blues', artist: 'Hack Syndicate', duration: 312, album: 'Security Suite', color: 'from-blue-400 via-blue-500 to-purple-600' },
  { id: '4', title: 'Encrypted Heart', artist: 'Data Stream', duration: 267, album: 'Love in Binary', color: 'from-rose-400 via-pink-500 to-red-500' },
  { id: '5', title: 'Terminal Velocity', artist: 'Byte Runner', duration: 189, album: 'Speed of Light', color: 'from-yellow-400 via-orange-500 to-red-500' },
  { id: '6', title: 'Quantum Leap', artist: 'Photon Wave', duration: 234, album: 'Future Sounds', color: 'from-cyan-400 via-blue-500 to-indigo-600' },
  { id: '7', title: 'Silent Intrusion', artist: 'Shadow Protocol', duration: 298, album: 'Stealth Mode', color: 'from-slate-400 via-gray-500 to-zinc-700' },
  { id: '8', title: 'Digital Awakening', artist: 'Circuit Soul', duration: 256, album: 'Awakened', color: 'from-violet-400 via-purple-500 to-fuchsia-600' },
];

export function MusicPlayer() {
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const currentSong = playlist[currentSongIndex];

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= currentSong.duration) {
            nextSong();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, currentSongIndex, currentSong.duration]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const nextSong = () => {
    if (shuffle) {
      const randomIndex = Math.floor(Math.random() * playlist.length);
      setCurrentSongIndex(randomIndex);
    } else {
      setCurrentSongIndex((prev) => (prev + 1) % playlist.length);
    }
    setCurrentTime(0);
  };

  const prevSong = () => {
    if (currentTime > 3) {
      setCurrentTime(0);
    } else {
      setCurrentSongIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
      setCurrentTime(0);
    }
  };

  const selectSong = (index: number) => {
    setCurrentSongIndex(index);
    setCurrentTime(0);
    setIsPlaying(true);
    setShowPlaylist(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    setCurrentTime(Math.floor(percent * currentSong.duration));
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="h-full bg-gradient-to-b from-zinc-900 via-zinc-950 to-black rounded-2xl overflow-hidden flex flex-col">
      {/* iPod-style chrome bezel effect */}
      <div className="absolute inset-0 rounded-2xl pointer-events-none" style={{
        background: 'linear-gradient(145deg, rgba(255,255,255,0.1) 0%, transparent 50%)',
      }} />
      
      {showPlaylist ? (
        /* Playlist View */
        <div className="flex-1 flex flex-col p-4 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">Library</h2>
            <button 
              onClick={() => setShowPlaylist(false)}
              className="text-primary text-sm font-medium"
            >
              Now Playing
            </button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1 scrollbar-hide">
            {playlist.map((song, index) => (
              <button
                key={song.id}
                onClick={() => selectSong(index)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                  index === currentSongIndex
                    ? 'bg-primary/20 border border-primary/30'
                    : 'hover:bg-white/5'
                }`}
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${song.color} flex items-center justify-center shadow-lg`}>
                  <Music className="w-5 h-5 text-white/80" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className={`font-medium truncate ${index === currentSongIndex ? 'text-primary' : 'text-white'}`}>
                    {song.title}
                  </div>
                  <div className="text-sm text-zinc-400 truncate">{song.artist}</div>
                </div>
                <span className="text-xs text-zinc-500">{formatTime(song.duration)}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Now Playing View - iPod Style */
        <div className="flex-1 flex flex-col">
          {/* Album Art Section */}
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="relative">
              {/* Glow effect */}
              <div className={`absolute inset-0 bg-gradient-to-br ${currentSong.color} blur-3xl opacity-30 scale-150`} />
              
              {/* Album art */}
              <div className={`relative w-48 h-48 md:w-56 md:h-56 rounded-2xl bg-gradient-to-br ${currentSong.color} shadow-2xl flex items-center justify-center overflow-hidden`}>
                <div className="absolute inset-0 bg-black/10" />
                <Music className="w-20 h-20 text-white/60" />
                
                {/* Vinyl record overlay effect */}
                {isPlaying && (
                  <div className="absolute inset-4 rounded-full border-2 border-white/10 animate-spin" style={{ animationDuration: '3s' }}>
                    <div className="absolute inset-1/3 rounded-full bg-black/30" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Song Info */}
          <div className="px-6 text-center">
            <h2 className="text-xl font-bold text-white truncate">{currentSong.title}</h2>
            <p className="text-primary/80 font-medium">{currentSong.artist}</p>
            {currentSong.album && (
              <p className="text-sm text-zinc-500">{currentSong.album}</p>
            )}
          </div>

          {/* Progress Bar */}
          <div className="px-6 py-4">
            <div 
              className="w-full h-1.5 bg-zinc-800 rounded-full cursor-pointer overflow-hidden"
              onClick={handleProgressClick}
            >
              <div
                className={`h-full bg-gradient-to-r ${currentSong.color} rounded-full transition-all duration-200`}
                style={{ width: `${(currentTime / currentSong.duration) * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-zinc-500 mt-1.5">
              <span>{formatTime(currentTime)}</span>
              <span>-{formatTime(currentSong.duration - currentTime)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="px-6 pb-4">
            <div className="flex items-center justify-center gap-6">
              <button 
                onClick={() => setShuffle(!shuffle)}
                className={`p-2 rounded-full transition-all ${shuffle ? 'text-primary' : 'text-zinc-400 hover:text-white'}`}
              >
                <Shuffle className="w-5 h-5" />
              </button>
              
              <button 
                onClick={prevSong} 
                className="p-2 text-white hover:scale-110 transition-transform active:scale-95"
              >
                <SkipBack className="w-8 h-8 fill-current" />
              </button>
              
              <button
                onClick={togglePlay}
                className={`w-16 h-16 rounded-full bg-gradient-to-br ${currentSong.color} flex items-center justify-center shadow-lg hover:scale-105 transition-transform active:scale-95`}
              >
                {isPlaying ? (
                  <Pause className="w-8 h-8 text-white fill-current" />
                ) : (
                  <Play className="w-8 h-8 text-white fill-current ml-1" />
                )}
              </button>
              
              <button 
                onClick={nextSong} 
                className="p-2 text-white hover:scale-110 transition-transform active:scale-95"
              >
                <SkipForward className="w-8 h-8 fill-current" />
              </button>
              
              <button 
                onClick={() => setRepeat(!repeat)}
                className={`p-2 rounded-full transition-all ${repeat ? 'text-primary' : 'text-zinc-400 hover:text-white'}`}
              >
                <Repeat className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Volume & Playlist Toggle */}
          <div className="px-6 pb-6 flex items-center gap-4">
            <button onClick={toggleMute} className="text-zinc-400 hover:text-white transition-colors">
              {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const newVolume = parseFloat(e.target.value);
                  setVolume(newVolume);
                  setIsMuted(newVolume === 0);
                }}
                className="w-full h-1 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg"
                style={{
                  background: `linear-gradient(to right, hsl(var(--primary)) ${(isMuted ? 0 : volume) * 100}%, rgb(39 39 42) ${(isMuted ? 0 : volume) * 100}%)`
                }}
              />
            </div>
            <button 
              onClick={() => setShowPlaylist(true)}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}