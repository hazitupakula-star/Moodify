const CLIENT_ID = "5f3d9675d7724a798de982255af4eb5b";
const REDIRECT_URI = "http://127.0.0.1:5173";

const SCOPES = [
  "user-read-private",
  "user-read-email",
  "user-library-read",
  "user-read-recently-played",
  "playlist-read-private",
  "playlist-read-collaborative",
  "user-top-read",
  "user-read-playback-state",
  "user-modify-playback-state",
  "streaming"
].join(" ");

export const CURATED_MOODS = {
  "HAPPY": [
    { id: "h1", title: "Butta Bomma", artist: "Armaan Malik", img: "https://c.saavncdn.com/062/Buttabomma-Hindi-English-2022-20220923231751-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Butta%20Bomma.mp3" },
    { id: "h2", title: "Rowdy Baby", artist: "Dhanush", img: "https://c.saavncdn.com/461/Rowdy-Baby-Tamil-2018-20181116-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Rowdy%20Baby.mp3" },
    { id: "h3", title: "Kar Gayi Chull", artist: "Badshah", img: "https://c.saavncdn.com/131/Kapoor-Sons-Since-1921--Hindi-2016-20230206132437-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Kar%20Gayi%20Chull.mp3" }
  ],
  "SAD": [
    { id: "s1", title: "Channa Mereya", artist: "Arijit Singh", img: "https://c.saavncdn.com/257/Ae-Dil-Hai-Mushkil-Hindi-2016-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/India%20-%20Channa%20Mereya.mp3" },
    { id: "s2", title: "Bekhayali", artist: "Sachet Tandon", img: "https://c.saavncdn.com/836/Kabir-Singh-Hindi-2019-20190614075009-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Bekhayali.mp3" },
    { id: "s3", title: "Adiga Adiga", artist: "Sid Sriram", img: "https://c.saavncdn.com/137/Ninnu-Kori-Telugu-2017-20170613145417-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Adiga%20Adiga.mp3" }
  ],
  "CALM": [
    { id: "c1", title: "Tum Se Hi", artist: "Mohit Chauhan", img: "https://c.saavncdn.com/134/Jab-We-Met-Hindi-2007-20230206133041-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Tum%20Se%20Hi.mp3" },
    { id: "c2", title: "Samajavaragamana", artist: "Sid Sriram", img: "https://c.saavncdn.com/393/Ala-Vaikunthapurramuloo-Telugu-2019-20200110180424-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Samajavaragamana.mp3" },
    { id: "c3", title: "Kabira", artist: "Rekha Bhardwaj", img: "https://c.saavncdn.com/197/Yeh-Jawaani-Hai-Deewani-Hindi-2013-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Kabira.mp3" }
  ],
  "ENERGETIC": [
    { id: "e1", title: "Jai Ho", artist: "A.R. Rahman", img: "https://c.saavncdn.com/495/Slumdog-Millionaire-English-2008-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Jai%20Ho.mp3" },
    { id: "e2", title: "Zinda", artist: "Siddharth Mahadevan", img: "https://c.saavncdn.com/437/Bhaag-Milkha-Bhaag-Hindi-2013-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Zinda.mp3" },
    { id: "e3", title: "Aarambh Hai Prachand", artist: "Piyush Mishra", img: "https://c.saavncdn.com/178/Gulaal-Hindi-2009-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Aarambh.mp3" }
  ],
  "ANGRY": [
    { id: "a1", title: "Sultan", artist: "Sukhwinder Singh", img: "https://c.saavncdn.com/834/Sultan-Hindi-2016-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Sultan.mp3" },
    { id: "a2", title: "Dangal", artist: "Daler Mehndi", img: "https://c.saavncdn.com/100/Dangal-Hindi-2016-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Dangal.mp3" },
    { id: "a3", title: "Animal Whistle", artist: "Harshwardhan", img: "https://c.saavncdn.com/495/Animal-Hindi-2023-20231124191036-500x500.jpg", type: "track", audioUrl: "https://archive.org/download/india-channa-mereya/Animal.mp3" }
  ]
};

// --- PKCE Auth Methods ---
const generateRandomString = (length) => {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], "");
};

const sha256 = async (plain) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return window.crypto.subtle.digest('SHA-256', data);
};

const base64encode = (input) => {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

export const loginWithSpotify = async () => {
  try {
    const codeVerifier = generateRandomString(64);
    window.localStorage.setItem('code_verifier', codeVerifier);
    
    const hashed = await sha256(codeVerifier);
    const codeChallenge = base64encode(hashed);

    const scopeParam = encodeURIComponent(SCOPES);
    const authUrl = `https://accounts.spotify.com/authorize?client_id=${CLIENT_ID}&response_type=code&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=${scopeParam}&code_challenge_method=S256&code_challenge=${codeChallenge}&show_dialog=true`;
    
    window.location.href = authUrl;
  } catch (err) {
    alert("Startup Error: " + err.message);
  }
};

export const getCodeFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get('code');
};

export const exchangeCodeForTokenPKCE = async (code) => {
  const codeVerifier = localStorage.getItem('code_verifier');
  const payload = {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: REDIRECT_URI,
      code_verifier: codeVerifier,
    }),
  };

  const body = await fetch('https://accounts.spotify.com/api/token', payload);
  const response = await body.json();
  if (response.access_token) return response.access_token;
  throw new Error("Failed to exchange PKCE code");
};

// ─── Resilience: High-Fidelity Virtual Playback Fallbacks ───
// We have removed SoundHelix dummy tones to ensure only authentic Bollywood/Telugu music plays.
export const getFallbackUrl = (seed = "") => {
  // Always return the Channa Mereya preview as the ultimate fail-safe
  return "https://p.scdn.co/mp3-preview/ef8d5231c626eb452b694119d9b4db05128038d1";
};

// ─── Spotify API Fetch Helper ───
export async function fetchFromSpotify(endpoint, token) {
  if (!token) return null;

  try {
    // Use the Vite proxy /spotify-api to avoid CORS and ERR_CONNECTION_CLOSED issues
    const url = `/spotify-api/v1/${endpoint}`;
    console.log("📡 ML PIPELINE: Calling Spotify via Proxy:", url);
    const cleanToken = token?.replace(/^["']|["']$/g, '').trim();

    const res = await fetch(url, {
      headers: { 'Authorization': `Bearer ${cleanToken}` },
    });

    if (res.status === 401) {
      console.warn("🔑 Token expired/invalid. Redirecting...");
      localStorage.clear();
      loginWithSpotify();
      return null;
    }

    if (res.status === 403) {
      console.error("🚫 403 Forbidden: Potential Dev Mode Restriction.");
      return { _isVirtual: true, error: "403" };
    }

    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error("🔥 Fetch Error:", err.message);
    return null;
  }
}

// ─── Spotify Web Playback SDK ───
let playerInstance = null;
let currentDeviceId = null;

export function getDeviceId() { return currentDeviceId; }
export function getPlayer() { return playerInstance; }

export function initSpotifyPlayer(token, onReady, onStateChange) {
  return new Promise((resolve) => {
    if (!document.getElementById('spotify-sdk-script')) {
      const script = document.createElement('script');
      script.id = 'spotify-sdk-script';
      script.src = 'https://sdk.scdn.co/spotify-player.js';
      script.async = true;
      document.body.appendChild(script);
    }

    window.onSpotifyWebPlaybackSDKReady = () => {
      const player = new window.Spotify.Player({
        name: 'Moodify SDK Player',
        getOAuthToken: (cb) => cb(token),
        volume: 0.7,
      });

      player.addListener('ready', ({ device_id }) => {
        console.log('✅ SDK Ready:', device_id);
        currentDeviceId = device_id;
        playerInstance = player;
        if (onReady) onReady(device_id);
        resolve(device_id);
      });

      player.addListener('authentication_error', ({ message }) => {
        console.error('SDK Auth Error:', message);
      });

      player.addListener('account_error', ({ message }) => {
        console.warn('⚠️ Premium Account Required for SDK. Switching to Virtual Mode Fallback.');
      });

      player.addListener('player_state_changed', (state) => {
        if (onStateChange) onStateChange(state);
      });

      player.connect();
    };

    if (window.Spotify) window.onSpotifyWebPlaybackSDKReady();
  });
}

// ─── Play logic ───
export async function playTrackOnDevice(token, trackUri) {
  if (!currentDeviceId) return false;
  try {
    const url = `/spotify-api/v1/me/player/play?device_id=${currentDeviceId}`;
    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ uris: [trackUri] }),
    });
    return res.status === 204 || res.status === 200;
  } catch (err) {
    return false;
  }
}

export function disconnectPlayer() {
  if (playerInstance) {
    playerInstance.disconnect();
    playerInstance = null;
    currentDeviceId = null;
  }
}
