import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, VolumeX, Music } from "lucide-react";
import { getPlayer } from "../spotify_v4";

export default function Player({ currentTrack, isPlaying, setIsPlaying, onNext, onPrevious, sdkReady }) {
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);

  // ─── Resilience Handle ───
  useEffect(() => {
    if (!currentTrack || !audioRef.current) return;
    
    // Reset state for new track
    setPosition(0);
    setProgress(0);
    
    if (currentTrack.isVirtual) {
      console.log("🔊 PLAYER: Loading Solo Mode Asset:", currentTrack.audioUrl);
      audioRef.current.src = currentTrack.audioUrl;
      audioRef.current.load();
      audioRef.current.volume = volume / 100;
      
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.warn("🔇 PLAYER: Playback failed, retrying...", error);
            // Retry after a short delay if it's a first-interaction issue
            setTimeout(() => audioRef.current.play(), 500);
          });
        }
      }
    } else {
      // Force kill HTML5 audio if switching back to Premium SDK tracks
      audioRef.current.pause();
      audioRef.current.src = "";
    }
  }, [currentTrack?.id, currentTrack?.audioUrl, isPlaying]);

  // ─── Stuck Detection Logic ───
  useEffect(() => {
    if (!isPlaying || !currentTrack?.isVirtual || !audioRef.current) return;
    
    const checkStuck = setInterval(() => {
      if (audioRef.current.paused && isPlaying) {
        console.warn("🔄 PLAYER: Detected silence/stuck state. Forcing play...");
        audioRef.current.play().catch(e => console.error("❌ PLAYER: Recovery failed:", e));
      }
    }, 2000);
    
    return () => clearInterval(checkStuck);
  }, [isPlaying, currentTrack]);

  // Sync Logic
  useEffect(() => {
    const player = getPlayer();
    if (currentTrack?.isVirtual || !player || !sdkReady) return;

    const interval = setInterval(async () => {
      const state = await player.getCurrentState();
      if (state) {
        setPosition(state.position);
        setDuration(state.duration);
        setProgress(state.duration > 0 ? (state.position / state.duration) * 100 : 0);
      }
    }, 800);
    return () => clearInterval(interval);
  }, [sdkReady, currentTrack]);

  const togglePlay = () => {
    const player = getPlayer();
    if (currentTrack?.isVirtual && audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsPlaying(!isPlaying);
    } else if (player) {
      player.togglePlay();
    }
  };

  const formatTime = (ms) => {
    if (!ms || isNaN(ms)) return "0:00";
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-[100px] fixed bottom-0 w-full z-50 px-8 flex items-center justify-between border-t border-white/5 bg-[#181818] shadow-2xl backdrop-blur-xl">
      <audio 
        ref={audioRef} 
        onTimeUpdate={() => {
          if (currentTrack?.isVirtual) {
            setPosition(audioRef.current.currentTime * 1000);
            setDuration(audioRef.current.duration * 1000);
            setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
          }
        }}
        onEnded={onNext}
      />

      {/* Track Info */}
      <div className="flex items-center w-[30%] gap-4 animate-elegant">
        {currentTrack ? (
          <>
            <img src={currentTrack.img} className="w-16 h-16 rounded-xl object-cover shadow-2xl" alt="cover" />
            <div className="overflow-hidden">
              <h4 className="text-white text-sm font-black truncate">{currentTrack.title}</h4>
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest truncate">{currentTrack.artist}</p>
              {currentTrack.isVirtual && (
                <span className="text-[#1DB954] text-[8px] font-black uppercase tracking-widest mt-1 inline-block border border-[#1DB954]/20 px-1.5 py-0.5 rounded">Resilient Mode</span>
              )}
            </div>
          </>
        ) : (
          <div className="text-white/20 font-black text-xs uppercase tracking-widest flex items-center gap-2">
            <Music className="w-4 h-4" /> Ready to play
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center flex-1 max-w-lg">
        <div className="flex items-center gap-8 mb-4">
          <SkipBack onClick={onPrevious} className="w-5 h-5 text-gray-400 hover:text-white transition cursor-pointer fill-current" />
          <button 
            onClick={togglePlay}
            className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-xl"
          >
            {isPlaying ? <Pause fill="black" className="w-5 h-5 text-black" /> : <Play fill="black" className="w-5 h-5 text-black ml-1" />}
          </button>
          <SkipForward onClick={onNext} className="w-5 h-5 text-gray-400 hover:text-white transition cursor-pointer fill-current" />
        </div>

        {/* Scrubber */}
        <div className="w-full flex items-center gap-3">
          <span className="text-[10px] text-white/30 font-black w-10 text-right">{formatTime(position)}</span>
          <div className="h-1.5 flex-1 bg-white/5 rounded-full relative overflow-hidden">
            <div className="h-full bg-[#1DB954] transition-all" style={{ width: `${progress}%` }}></div>
          </div>
          <span className="text-[10px] text-white/30 font-black w-10">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="w-[30%] flex justify-end items-center gap-4">
        {isMuted ? <VolumeX className="w-5 h-5 text-white/30" /> : <Volume2 className="w-5 h-5 text-white/30" />}
        <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-white/40" style={{ width: `${volume}%` }}></div>
        </div>
      </div>
    </div>
  );
}
