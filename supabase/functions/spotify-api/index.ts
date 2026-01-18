// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const SPOTIFY_CLIENT_ID = Deno.env.get('SPOTIFY_CLIENT_ID')
const SPOTIFY_CLIENT_SECRET = Deno.env.get('SPOTIFY_CLIENT_SECRET')
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')

const supabase = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!)

interface SpotifyTokens {
  access_token: string
  refresh_token: string
  expires_at: number
}

async function refreshAccessToken(refreshToken: string): Promise<string> {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`)}`
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    })
  })

  if (!response.ok) {
    throw new Error('Failed to refresh token')
  }

  const data = await response.json()
  return data.access_token
}

async function getValidAccessToken(userId: string): Promise<string> {
  const { data: user, error } = await supabase.auth.admin.getUserById(userId)

  if (error || !user.user_metadata?.spotify_tokens) {
    throw new Error('No Spotify tokens found')
  }

  const tokens: SpotifyTokens = user.user_metadata.spotify_tokens
  let accessToken = tokens.access_token

  // Check if token is expired or will expire in next 5 minutes
  if (Date.now() >= tokens.expires_at - 300000) {
    accessToken = await refreshAccessToken(tokens.refresh_token)

    // Update stored token
    await supabase.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...user.user_metadata,
        spotify_tokens: {
          ...tokens,
          access_token: accessToken,
          expires_at: Date.now() + 3600000 // 1 hour
        }
      }
    })
  }

  return accessToken
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders
    })
  }

  try {
    const url = new URL(req.url)
    const endpoint = url.pathname.replace('/functions/v1/spotify-api', '')

    // Get user from auth header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header')
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error } = await supabase.auth.getUser(token)

    if (error || !user) {
      throw new Error('Invalid user')
    }

    const accessToken = await getValidAccessToken(user.id)

    // Route to different Spotify API endpoints
    let spotifyUrl = 'https://api.spotify.com/v1'

    switch (endpoint) {
      case '/me':
        spotifyUrl += '/me'
        break
      case '/currently-playing':
        spotifyUrl += '/me/player/currently-playing'
        break
      case '/recently-played':
        spotifyUrl += '/me/player/recently-played?limit=10'
        break
      case '/top-artists':
        spotifyUrl += '/me/top/artists?limit=10&time_range=short_term'
        break
      case '/top-tracks':
        spotifyUrl += '/me/top/tracks?limit=10&time_range=short_term'
        break
      case '/playlists':
        spotifyUrl += '/me/playlists?limit=20'
        break
      default:
        throw new Error('Unknown endpoint')
    }

    const response = await fetch(spotifyUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    })

    if (!response.ok) {
      throw new Error(`Spotify API error: ${response.status}`)
    }

    const data = await response.json()

    return new Response(JSON.stringify(data), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    })
  }
})
