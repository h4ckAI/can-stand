import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';

interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number; // in seconds
  album?: string;
}

const playlist: Song[] = [
  { id: '1', title: 'Cyber Dreams', artist: 'Neon Pulse', duration: 245, album: 'Digital Horizons' },
  { id: '2', title: 'Matrix Rain', artist: 'Code Breaker', duration: 198, album: 'Virtual Reality' },
  { id: '3', title: 'Firewall Blues', artist: 'Hack Syndicate', duration: 312, album: 'Security Suite' },
  { id: '4', title: 'Encrypted Heart', artist: 'Data Stream', duration: 267, album: 'Love in Binary' },
  { id: '5', title: 'Terminal Velocity', artist: 'Byte Runner', duration: 189, album: 'Speed of Light' },
  { id: '6', title: 'Quantum Leap', artist: 'Photon Wave', duration: 234, album: 'Future Sounds' },
  { id: '7', title: 'Silent Intrusion', artist: 'Shadow Protocol', duration: 298, album: 'Stealth Mode' },
  { id: '8', title: 'Digital Awakening', artist: 'Circuit Soul', duration: 256, album: 'Awakened' },
];

export function MusicPlayer() {
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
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
    setCurrentSongIndex((prev) => (prev + 1) % playlist.length);
    setCurrentTime(0);
  };

  const prevSong = () => {
    setCurrentSongIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
    setCurrentTime(0);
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

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="h-full bg-black rounded-lg overflow-hidden flex flex-col font-mono text-white">
      {/* Header */}
      <div className="bg-gray-800 p-3 text-center">
        <div className="flex items-center justify-center gap-2">
          <Music className="w-5 h-5" />
          <span className="text-sm font-bold">iPod Classic</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col p-4">
        {showPlaylist ? (
          /* Playlist View */
          <div className="flex-1">
            <h2 className="text-lg font-bold mb-4 text-center">Playlist</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {playlist.map((song, index) => (
                <button
                  key={song.id}
                  onClick={() => selectSong(index)}
                  className={`w-full text-left p-2 rounded ${
                    index === currentSongIndex
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-700'
                  }`}
                >
                  <div className="font-medium truncate">{song.title}</div>
                  <div className="text-sm text-gray-300 truncate">{song.artist}</div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Now Playing View */
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <div className="mb-6">
              <div className="w-32 h-32 bg-gray-700 rounded-lg flex items-center justify-center mb-4">
                <Music className="w-16 h-16 text-gray-400" />
              </div>
              <h2 className="text-xl font-bold mb-1">{currentSong.title}</h2>
              <p className="text-gray-400 mb-2">{currentSong.artist}</p>
              {currentSong.album && (
                <p className="text-sm text-gray-500">{currentSong.album}</p>
              )}
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-xs mb-4">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(currentSong.duration)}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${(currentTime / currentSong.duration) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4 mb-4">
              <button onClick={prevSong} className="p-2 hover:bg-gray-700 rounded-full">
                <SkipBack className="w-6 h-6" />
              </button>
              <button
                onClick={togglePlay}
                className="p-3 bg-blue-600 hover:bg-blue-700 rounded-full"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <button onClick={nextSong} className="p-2 hover:bg-gray-700 rounded-full">
                <SkipForward className="w-6 h-6" />
              </button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-2 w-full max-w-xs">
              <button onClick={toggleMute} className="p-1">
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="flex-1"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer Controls */}
      <div className="bg-gray-800 p-3 flex justify-center gap-4">
        <button
          onClick={() => setShowPlaylist(!showPlaylist)}
          className={`px-4 py-2 rounded ${showPlaylist ? 'bg-blue-600' : 'hover:bg-gray-700'}`}
        >
          {showPlaylist ? 'Now Playing' : 'Playlist'}
        </button>
      </div>
    </div>
  );
}