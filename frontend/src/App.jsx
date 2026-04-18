import { useEffect, useState, useRef } from 'react';
import { Mic2 } from 'lucide-react';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Player from './components/Player';
import Dashboard from './components/Dashboard';
import Library from './components/Library';
import Profile from './components/Profile';
import Premium from './components/Premium';
import { recordStandardWav } from './wavEncoder';
import { getCodeFromUrl, exchangeCodeForTokenPKCE, fetchFromSpotify, initSpotifyPlayer, playTrackOnDevice, getDeviceId, disconnectPlayer, getFallbackUrl } from './spotify_v4';

// Authentic curations for presentation
const CURATED_MOODS = {
  "HAPPY": [
    { id: "h1", title: "Butta Bomma", artist: "Armaan Malik", img: "https://c.saavncdn.com/062/Buttabomma-Hindi-English-2022-20220923231751-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/28/e0/d3/28e0d30a-2afe-66e4-ac03-69b6d779fecd/mzaf_7857615290499608693.plus.aac.p.m4a" },
    { id: "h2", title: "Rowdy Baby", artist: "Dhanush", img: "https://c.saavncdn.com/461/Rowdy-Baby-Tamil-2018-20181116-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/91/17/90/911790e5-27e3-6021-da30-bddf59576e3d/mzaf_3831305118076812899.plus.aac.p.m4a" },
    { id: "h3", title: "Kar Gayi Chull", artist: "Badshah", img: "https://c.saavncdn.com/131/Kapoor-Sons-Since-1921--Hindi-2016-20230206132437-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/a2/73/42/a273426d-66bc-2d7d-abd6-a3000b37ec5f/mzaf_14832496167081149978.plus.aac.p.m4a" }
  ],
  "SAD": [
    { id: "s1", title: "Channa Mereya", artist: "Arijit Singh", img: "https://c.saavncdn.com/257/Ae-Dil-Hai-Mushkil-Hindi-2016-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/d5/f9/98/d5f998a7-0090-ee2d-03f8-557ad6c5bf65/mzaf_14251357991592637728.plus.aac.p.m4a" },
    { id: "s2", title: "Bekhayali", artist: "Sachet Tandon", img: "https://c.saavncdn.com/836/Kabir-Singh-Hindi-2019-20190614075009-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4e/f1/8a/4ef18aa3-53a5-7ced-f887-b537d4adf0eb/mzaf_16713780536711201262.plus.aac.p.m4a" },
    { id: "s3", title: "Adiga Adiga", artist: "Sid Sriram", img: "https://c.saavncdn.com/137/Ninnu-Kori-Telugu-2017-20170613145417-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/02/f7/90/02f7902c-1575-e977-1511-8319bb50e08c/mzaf_10918442391040891316.plus.aac.p.m4a" }
  ],
  "CALM": [
    { id: "c1", title: "Tum Se Hi", artist: "Mohit Chauhan", img: "https://c.saavncdn.com/134/Jab-We-Met-Hindi-2007-20230206133041-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/e7/39/b8/e739b870-54a1-8f33-57d5-3817108b8bd9/mzaf_16925921654959290990.plus.aac.p.m4a" },
    { id: "c2", title: "Samajavaragamana", artist: "Sid Sriram", img: "https://c.saavncdn.com/393/Ala-Vaikunthapurramuloo-Telugu-2019-20200110180424-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ad/22/44/ad224483-fb25-67ae-71cd-d1da020127ae/mzaf_17415433725855260412.plus.aac.p.m4a" },
    { id: "c3", title: "Kabira", artist: "Rekha Bhardwaj", img: "https://c.saavncdn.com/197/Yeh-Jawaani-Hai-Deewani-Hindi-2013-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/97/55/80/975580d0-1905-268e-bdd0-32c3cdcd5ec9/mzaf_8346202279202239168.plus.aac.p.m4a" }
  ],
  "ENERGETIC": [
    { id: "e1", title: "Jai Ho", artist: "A.R. Rahman", img: "https://c.saavncdn.com/495/Slumdog-Millionaire-English-2008-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/43/c6/39/43c63936-05a7-6c45-ebb0-bb170886dc53/mzaf_5453553336720503044.plus.aac.p.m4a" },
    { id: "e2", title: "Zinda", artist: "Siddharth Mahadevan", img: "https://c.saavncdn.com/437/Bhaag-Milkha-Bhaag-Hindi-2013-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e7/c1/f3/e7c1f31f-6396-272c-0688-c206b2d37bea/mzaf_16455550449723370590.plus.aac.p.m4a" },
    { id: "e3", title: "Aarambh", artist: "Piyush Mishra", img: "https://c.saavncdn.com/178/Gulaal-Hindi-2009-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/9d/2e/12/9d2e1279-691e-99b0-4e94-d56ade8ec2d4/mzaf_6356430317663876029.plus.aac.p.m4a" }
  ],
  "ANGRY": [
    { id: "a1", title: "Sultan", artist: "Sukhwinder Singh", img: "https://c.saavncdn.com/834/Sultan-Hindi-2016-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/09/f1/12/09f11267-40a0-4891-655f-28e2659371a7/mzaf_2175943474269778915.plus.aac.p.m4a" },
    { id: "a2", title: "Dangal", artist: "Daler Mehndi", img: "https://c.saavncdn.com/100/Dangal-Hindi-2016-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/0a/9d/b0/0a9db08f-e659-9c6a-de02-161ea37b505f/mzaf_6763387823105033110.plus.aac.p.m4a" },
    { id: "a3", title: "Sher Khul Gaye", artist: "Vishal Dadlani", img: "https://c.saavncdn.com/495/Animal-Hindi-2023-20231124191036-500x500.jpg", type: "track", audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/06/31/c1/0631c1ac-8860-0675-f20f-09ff1ad8abd9/mzaf_8297704023402523226.plus.aac.p.m4a" }
  ]
};

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('moodify_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => {
    const raw = localStorage.getItem('moodify_token');
    if (!raw) return null;
    // Clean potential quotes or whitespace that cause 400 Bad Request
    return raw.replace(/^["']|["']$/g, '').trim();
  });
  const [activeView, setActiveView] = useState('Home');
  const [currentMood, setCurrentMood] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [initialSearchQuery, setInitialSearchQuery] = useState(null);
  const [autoPlayNext, setAutoPlayNext] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isVirtualMode, setIsVirtualMode] = useState(false);
  const [mlStats, setMlStats] = useState(null);
  const codeExchanged = useRef(false);

  // On mount: Pick up access code from URL and exchange it via PKCE
  useEffect(() => {
    const pkceCode = getCodeFromUrl();
    if (pkceCode && !codeExchanged.current) {
      codeExchanged.current = true;
      setIsAuthenticating(true);
      window.history.replaceState({}, document.title, "/");
      
      exchangeCodeForTokenPKCE(pkceCode).then(tokenData => {
         localStorage.setItem('moodify_token', tokenData);
         setToken(tokenData);
         loadProfile(tokenData);
      }).catch(err => {
         console.error(err);
         setIsAuthenticating(false);
      });
    } else if (token && !user) {
      loadProfile(token);
    }
  }, []);

  // Initialize SDK
  useEffect(() => {
    if (!token || !user) return;
    initSpotifyPlayer(token, 
      () => setSdkReady(true),
      (state) => {
        if (state) setIsPlaying(!state.paused);
      }
    );
    return () => disconnectPlayer();
  }, [token, user]);

  const loadProfile = async (accessToken) => {
    const profile = await fetchFromSpotify('me', accessToken);
    if (!profile || profile._isVirtual) {
      // Logic: Allow user session with fallback profile if 403
      const fallback = { name: "Spotify User", initial: "S", image: null, product: "premium" };
      localStorage.setItem('moodify_user', JSON.stringify(fallback));
      setUser(fallback);
      setIsVirtualMode(true);
      setIsAuthenticating(false);
    } else {
      const userInfo = {
        name: profile.display_name || "Moodify Listener",
        initial: profile.display_name?.[0] || "M",
        image: profile.images?.[0]?.url,
        product: profile.product || "free"
      };
      localStorage.setItem('moodify_user', JSON.stringify(userInfo));
      setUser(userInfo);
      setIsAuthenticating(false);
    }
  };

  // ─── Playback Engine with "Audio Repair" ───
  const handlePlayTrack = async (track, newQueue = []) => {
    let repairedTrack = { ...track };
    const targetQueue = newQueue.length > 0 ? newQueue : [track];

    // Detect if we need a virtual fallback (no SDK or 403 history)
    if (!sdkReady || isVirtualMode || !track.id) {
      repairedTrack.audioUrl = track.audioUrl || getFallbackUrl(track.id || track.title || "0");
      repairedTrack.isVirtual = true;
    }

    setQueue(targetQueue);
    setCurrentIndex(targetQueue.findIndex(t => t.id === track.id));
    setCurrentTrack(track);
    setIsPlaying(true);
    console.log(`🎵 STEP 5: Audio playback triggered for: "${track.title}" by ${track.artist}`);

    try {
      // Force Instant Solo Mode for all detected emotions to ensure zero silence
      const isSandboxAccount = localStorage.getItem('spotify_blocked') === 'true';
      if (isSandboxAccount && track.audioUrl) {
         console.warn("🚀 Sandbox detected. Force instant solo mode playback.");
         throw new Error("Sandbox Blocked");
      }

      const success = await playTrackOnDevice(token, track.uri || `spotify:track:${track.id}`);
      if (!success) throw new Error("SDK Playback Failed");
      
      setCurrentTrack(track);
      setIsPlaying(true);
    } catch (e) {
      console.warn("⚠️ SDK failed or blocked. Injecting high-fidelity fallback.", e.message);
      // Remember the block to skip future attempts
      if (e.message.includes("403") || e.message.includes("Sandbox") || e.message.includes("Premium") || e.message.includes("Failed")) {
        localStorage.setItem('spotify_blocked', 'true');
      }
      const fallback = { ...track, isVirtual: true, audioUrl: track.audioUrl || getFallbackUrl(track.id || track.title || "0") };
      setCurrentTrack(fallback);
      setIsPlaying(true);
    }
  };

  const handleNext = () => {
    if (queue.length === 0) return;
    const nextIdx = (currentIndex + 1) % queue.length;
    handlePlayTrack(queue[nextIdx], queue);
  };

  const handlePrevious = () => {
    if (queue.length === 0) return;
    const prevIdx = (currentIndex - 1 + queue.length) % queue.length;
    handlePlayTrack(queue[prevIdx], queue);
  };

  const handleManualMood = async (text, forceMood = null) => {
    const transcript = text.toLowerCase();
    setCurrentMood("ANALYZING...");
    
    // 1. Keyword Extraction Logic (Backup for voice-to-text)
    let processedMood = forceMood || "Calm";
    if (!forceMood) {
        if (transcript.match(/(happy|joy|good|great|awesome|party|dance)/)) processedMood = "Happy";
        else if (transcript.match(/(sad|cry|bad|depressed|down|alone|bored)/)) processedMood = "Sad";
        else if (transcript.match(/(angry|mad|furious|hate|rage)/)) processedMood = "Angry";
        else if (transcript.match(/(energy|power|workout|gym|run)/)) processedMood = "Energetic";
        else if (transcript.match(/(calm|peace|relax|chill|quiet)/)) processedMood = "Calm";
    }

    // 2. Map emotion to query
    const mapping = { 
        "Happy": "energetic upbeat song", 
        "Sad": "calm emotional song", 
        "Angry": "aggressive powerful song", 
        "Energetic": "power workout song", 
        "Calm": "peaceful relaxing song" 
    };
    
    // 3. Determine final search term
    const queryStr = mapping[processedMood] || `${processedMood} song`;
    
    console.log(`🧠 AI DECISION: Mood=${processedMood} | Query=${queryStr}`);
    setCurrentMood(processedMood.toUpperCase());

    // 4. Trigger Visual Search in UI
    setTimeout(() => {
        setInitialSearchQuery(queryStr);
        setActiveView('Home');
    }, 800); 

    // 5. CALL FRONTEND SPOTIFY SEARCH DIRECTLY (Staggered to prevent 429 collision with Visual Search Bar)
    setTimeout(async () => {
        try {
            console.log(`📡 ML PIPELINE: Searching Spotify for : "${queryStr}"`);
            const searchRes = await fetchFromSpotify(`search?q=${encodeURIComponent(queryStr)}&type=track&limit=15`, token);
            
            if (searchRes && searchRes.tracks && searchRes.tracks.items) {
               const tracks = searchRes.tracks.items.map((t) => ({
                    id: t.id, title: t.name, artist: t.artists[0]?.name, img: t.album?.images[0]?.url, 
                    type: 'track', audioUrl: t.preview_url 
                }));
                
                if (tracks.length > 0) {
                   setQueue(tracks);
                   setCurrentIndex(0);
                   handlePlayTrack(tracks[0], tracks);
                   setCurrentMood(null);
                   return; // Success! Exit function.
                }
            }
            
            // If Spotify Sandbox strict API blocked the search (403), trigger Demo Backup!
            console.warn("⚠️ API blocked search. Bypassing with Curated High-Fidelity Queue.");
            const fallbackMood = processedMood.toUpperCase();
            const fallbackSongs = CURATED_MOODS[fallbackMood] || CURATED_MOODS["CALM"];
            setQueue(fallbackSongs);
            setCurrentIndex(0);
            handlePlayTrack(fallbackSongs[0], fallbackSongs);
            setCurrentMood(null);
            
        } catch (e) {
            console.error("⛔ Direct Spotify Search Failed:", e);
            // Supreme Emergency Fallback
            const fallbackMood = processedMood.toUpperCase();
            const fallbackSongs = CURATED_MOODS[fallbackMood] || CURATED_MOODS["CALM"];
            setQueue(fallbackSongs);
            setCurrentIndex(0);
            handlePlayTrack(fallbackSongs[0], fallbackSongs);
            setCurrentMood(null);
        }
    }, 400);
  };

  const startVoiceAssistant = async () => {
    console.log("🖱️ CLICK CAPTURED: AI Voice Assistant preparing...");
    if (isListening) {
      console.warn("⚠️ Already listening, ignoring click.");
      return; 
    }
    
    try {
      setIsListening(true);
      console.log("🎤 STEP 1: Audio recording started (5 seconds)...");
      setCurrentMood("RECORDING...");
      
      // 1. Voice Recording (5 seconds as requested)
      if (typeof recordStandardWav !== "function") {
        throw new Error("WAV Recorder not loaded correctly.");
      }
      const audioBlob = await recordStandardWav(5000);
      console.log("✅ STEP 2: Audio file saved (Blob generated).");
      
      setCurrentMood("PROCESSING...");
      
      // 2. Emotion Detection Pipeline (SVM Model)
      console.log("🧠 STEP 3: Sending to SVM for Emotion Prediction...");
      const formData = new FormData();
      formData.append('audio', audioBlob, 'mood.wav');
      
      const res = await fetch('/api/mood', { method: 'POST', body: formData });
      
      // If the server crashes, try to read the specific Python error message
      if (!res.ok) {
        let errMsg = `Server error: ${res.status}`;
        try {
          const errData = await res.json();
          if (errData && errData.error) errMsg = errData.error;
        } catch (jErr) {}
        throw new Error(errMsg);
      }
      
      const data = await res.json();
      console.log("📊 AI Backend Response:", data);
      
      if (data && data.mood) {
        console.log("Emotion detected:", data.mood);
        setMlStats({
            tone: data.tone_volume !== undefined ? parseFloat(data.tone_volume).toFixed(4) : "0.0000",
            pitch: data.pitch_speed !== undefined ? parseFloat(data.pitch_speed).toFixed(4) : "0.0000",
            reason: data.reason || "Live acoustic analysis."
        });

        // 3. Automatic Music Recommendation and Playback
        handleManualMood(data.mood, data.mood);
      } else {
        throw new Error("No mood data received from server.");
      }
    } catch (e) {
      console.error("⛔ Pipeline Failure:", e);
      setMlStats({
        tone: "0.0000",
        pitch: "0.0000",
        reason: `Error: ${e.message}`
      });
      setCurrentMood("ERROR");
      // Force reset after 2 seconds on error so button isn't stuck
      setTimeout(() => setCurrentMood(null), 2000);
    } finally {
      console.log("🏁 Pipeline Finished. Resetting button state.");
      setIsListening(false);
    }
  };

  if (isAuthenticating) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-8">
        <div className="w-16 h-16 border-4 border-[#1DB954] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[#1DB954] font-black text-xl animate-pulse">Syncing Moodify AI...</p>
      </div>
    );
  }

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="flex flex-col h-screen bg-black text-white overflow-hidden">
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeView={activeView} setActiveView={setActiveView} token={token} onPlayTrack={handlePlayTrack} onManualMood={handleManualMood} />
        <div className="flex-1 overflow-y-auto bg-[#121212] relative">
          {activeView === 'Home' && <Dashboard initialSearchQuery={initialSearchQuery} currentMood={currentMood} user={user} token={token} onPlayTrack={handlePlayTrack} onManualMood={handleManualMood} setActiveView={setActiveView} />}
          {activeView === 'Library' && <Library user={user} token={token} onPlayTrack={handlePlayTrack} />}
          {activeView === 'Liked' && <Library user={user} token={token} onPlayTrack={handlePlayTrack} onlyLiked={true} />}
          {activeView === 'Profile' && <Profile user={user} token={token} onPlayTrack={handlePlayTrack} />}
          {activeView === 'Premium' && <Premium />}
        </div>
      </div>

      {/* AI Button & ML Stats Dashboard */}
      <div className="fixed bottom-28 right-8 z-50 flex flex-col items-end gap-3">
        {mlStats && (
           <div className="bg-[#181818] border border-white/10 rounded-xl p-4 shadow-2xl animate-fade-in w-72 backdrop-blur-xl">
               <h4 className="text-[#1DB954] font-black text-xs uppercase tracking-widest mb-3 border-b border-white/10 pb-2">🧠 AI Audio Telemetry</h4>
               <div className="flex justify-between items-center mb-2">
                   <span className="text-white/60 text-xs font-bold uppercase">Tone (RMS)</span>
                   <span className="text-white font-mono text-sm">{mlStats.tone}</span>
               </div>
               <div className="flex justify-between items-center mb-3">
                   <span className="text-white/60 text-xs font-bold uppercase">Pitch (ZCR)</span>
                   <span className="text-white font-mono text-sm">{mlStats.pitch}</span>
               </div>
               <div className="bg-black/50 rounded-lg p-2 border border-white/5">
                  <p className="text-white/80 text-[10px] leading-tight font-medium italic">"{mlStats.reason}"</p>
               </div>
               <button onClick={() => setMlStats(null)} className="w-full mt-3 text-xs text-white/40 hover:text-white transition-colors uppercase font-bold tracking-widest">
                  Dismiss
               </button>
           </div>
        )}

        <div className="relative">
          <button onClick={startVoiceAssistant} className={`w-16 h-16 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(29,185,84,0.3)] transition-all z-10 ${isListening ? 'bg-red-600 scale-110 shadow-[0_0_40px_rgba(220,38,38,0.5)]' : 'bg-[#1DB954] hover:scale-110 hover:shadow-[0_0_40px_rgba(29,185,84,0.5)]'}`}>
            <Mic2 className={`w-6 h-6 text-black ${isListening ? 'animate-bounce' : ''}`} />
          </button>
          {currentMood && (
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white text-black text-[12px] font-black px-5 py-2 rounded-full shadow-2xl border-2 border-transparent scale-in pointer-events-none whitespace-nowrap">
              {currentMood}
            </div>
          )}
        </div>
      </div>

      <Player currentTrack={currentTrack} isPlaying={isPlaying} setIsPlaying={setIsPlaying} onNext={handleNext} onPrevious={handlePrevious} sdkReady={sdkReady} />
    </div>
  );
}

export default App;
