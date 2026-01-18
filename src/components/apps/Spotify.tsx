import React, { useState, useEffect } from 'react';
import { Music, ExternalLink, Play, Pause, SkipForward, SkipBack, User, LogOut, RefreshCw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ name: string }>;
  album: {
    name: string;
    images: Array<{ url: string }>;
  };
  external_urls: {
    spotify: string;
  };
}

interface CurrentlyPlaying {
  item: SpotifyTrack;
  is_playing: boolean;
  progress_ms: number;
  duration_ms: number;
}

interface Playlist {
  id: string;
  name: string;
  description: string;
  images: Array<{ url: string }>;
  tracks: {
    total: number;
  };
  external_urls: {
    spotify: string;
  };
}

export function Spotify() {
  const { user, isAuthenticated } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [currentlyPlaying, setCurrentlyPlaying] = useState<CurrentlyPlaying | null>(null);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEmbed, setShowEmbed] = useState(false);

  const SPOTIFY_CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
  const playlistId = '60vcmgMT7KymVzcmdYEZj4';

  useEffect(() => {
    if (isAuthenticated && user?.user_metadata?.spotify_tokens) {
      setIsConnected(true);
      fetchCurrentlyPlaying();
      fetchPlaylists();
    }
  }, [isAuthenticated, user]);

  const connectSpotify = () => {
    if (!SPOTIFY_CLIENT_ID) {
      setError('Spotify Client ID not configured');
      return;
    }

    const scopes = [
      'user-read-currently-playing',
      'user-read-recently-played',
      'user-top-read',
      'playlist-read-private',
      'user-read-playback-state',
      'user-modify-playback-state'
    ].join(' ');

    const authUrl = `https://accounts.spotify.com/authorize?` +
      new URLSearchParams({
        client_id: SPOTIFY_CLIENT_ID,
        response_type: 'code',
        redirect_uri: `${SUPABASE_URL}/functions/v1/spotify-auth`,
        scope: scopes,
        state: user?.id || ''
      });

    window.open(authUrl, 'spotify-auth', 'width=500,height=600');
  };

  const fetchCurrentlyPlaying = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('spotify-api/currently-playing', {
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      });

      if (error) throw error;
      setCurrentlyPlaying(data);
    } catch (err) {
      console.error('Failed to fetch currently playing:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlaylists = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.functions.invoke('spotify-api/playlists', {
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      });

      if (error) throw error;
      setPlaylists(data.items || []);
    } catch (err) {
      console.error('Failed to fetch playlists:', err);
    }
  };

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!isAuthenticated) {
    return (
      <div className="h-full flex flex-col bg-[#121212] items-center justify-center p-8 text-center">
        <div className="w-16 h-16 bg-[#1DB954] rounded-full flex items-center justify-center mb-6">
          <Music className="w-8 h-8 text-black" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Sign In Required</h2>
        <p className="text-gray-400 mb-6 max-w-sm">
          Please sign in to your account to connect Spotify and access your music.
        </p>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="h-full flex flex-col bg-[#121212]">
        {/* Header */}
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1DB954] rounded-full flex items-center justify-center">
              <Music className="w-5 h-5 text-black" />
            </div>
            <div>
              <h2 className="font-bold text-white">Spotify</h2>
              <p className="text-xs text-gray-400">{showEmbed ? 'Playlist' : 'Not Connected'}</p>
            </div>
          </div>
          <button
            onClick={() => setShowEmbed(!showEmbed)}
            className={`p-2 rounded-lg transition-colors ${
              showEmbed 
                ? 'bg-[#1DB954] text-black' 
                : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
            }`}
            title={showEmbed ? "Show Connect" : "Show Playlist"}
          >
            <Music className="w-4 h-4" />
          </button>
        </div>

        {showEmbed ? (
          /* Embedded Playlist */
          <div className="flex-1 p-4">
            <div className="h-full rounded-lg overflow-hidden">
              <iframe
                title="Spotify Embed: Recommendation Playlist"
                src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`}
                width="100%"
                height="100%"
                style={{ minHeight: '360px' }}
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
              />
            </div>
          </div>
        ) : (
          /* Connect Content */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-48 h-48 rounded-lg bg-gradient-to-br from-[#1a1a1a] to-[#282828] flex items-center justify-center mb-6 shadow-xl">
              <Music className="w-20 h-20 text-gray-600" />
            </div>

            <h3 className="text-xl font-bold text-white mb-1">Connect Spotify</h3>
            <p className="text-gray-400 mb-6 max-w-sm">
              Link your Spotify account to display your currently playing track, playlists, and more.
            </p>

            {error && (
              <div className="mb-4 p-3 bg-red-500/20 text-red-400 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              onClick={connectSpotify}
              className="flex items-center gap-2 px-6 py-3 bg-[#1DB954] text-black rounded-full font-semibold hover:bg-[#1ed760] transition-colors"
            >
              <Music className="w-4 h-4" />
              Connect Spotify
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#121212]">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#1DB954] rounded-full flex items-center justify-center">
            <Music className="w-5 h-5 text-black" />
          </div>
          <div>
            <h2 className="font-bold text-white">Spotify</h2>
            <p className="text-xs text-gray-400">{showEmbed ? 'Playlist' : 'Connected'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEmbed(!showEmbed)}
            className={`p-2 rounded-lg transition-colors ${
              showEmbed 
                ? 'bg-[#1DB954] text-black' 
                : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
            }`}
            title={showEmbed ? "Show Library" : "Show Playlist"}
          >
            <Music className="w-4 h-4" />
          </button>
          <button
            onClick={fetchCurrentlyPlaying}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showEmbed ? (
        /* Embedded Playlist */
        <div className="flex-1 p-4">
          <div className="h-full rounded-lg overflow-hidden">
            <iframe
              title="Spotify Embed: Recommendation Playlist"
              src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`}
              width="100%"
              height="100%"
              style={{ minHeight: '360px' }}
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          </div>
        </div>
      ) : (
        <>
          {/* Currently Playing */}
          <div className="px-4 pb-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-3">NOW PLAYING</h3>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-6 h-6 text-gray-400 animate-spin" />
              </div>
            ) : currentlyPlaying?.item ? (
              <div className="bg-[#1a1a1a] rounded-lg p-4">
                <div className="flex items-center gap-4">
                  <img
                    src={currentlyPlaying.item.album.images[0]?.url}
                    alt={currentlyPlaying.item.album.name}
                    className="w-16 h-16 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white truncate">{currentlyPlaying.item.name}</h4>
                    <p className="text-sm text-gray-400 truncate">
                      {currentlyPlaying.item.artists.map(a => a.name).join(', ')}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{currentlyPlaying.item.album.name}</p>
                  </div>
                  <a
                    href={currentlyPlaying.item.external_urls.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <div className="mt-4">
                  <div className="w-full bg-gray-700 rounded-full h-1">
                    <div
                      className="bg-[#1DB954] h-1 rounded-full"
                      style={{
                        width: `${(currentlyPlaying.progress_ms / currentlyPlaying.duration_ms) * 100}%`
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{formatTime(currentlyPlaying.progress_ms)}</span>
                    <span>{formatTime(currentlyPlaying.duration_ms)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[#1a1a1a] rounded-lg p-8 text-center">
                <Music className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Nothing playing right now</p>
              </div>
            )}
          </div>

          {/* Playlists */}
          <div className="flex-1 px-4 pb-4 overflow-hidden">
            <h3 className="text-sm font-semibold text-gray-400 mb-3">YOUR PLAYLISTS</h3>
            <div className="space-y-2 overflow-y-auto max-h-full">
              {playlists.map((playlist) => (
                <div key={playlist.id} className="flex items-center gap-3 p-3 bg-[#1a1a1a] rounded-lg hover:bg-[#282828] transition-colors">
                  <img
                    src={playlist.images[0]?.url || '/placeholder-playlist.png'}
                    alt={playlist.name}
                    className="w-12 h-12 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate">{playlist.name}</h4>
                    <p className="text-xs text-gray-400">{playlist.tracks.total} songs</p>
                  </div>
                  <a
                    href={playlist.external_urls.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
