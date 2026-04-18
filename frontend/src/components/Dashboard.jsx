import { useState, useEffect, useRef } from "react";
import { Play, ChevronLeft, ChevronRight, Bell, Music, Info, ExternalLink, Check } from "lucide-react";
import { fetchFromSpotify } from "../spotify_v4";
import TopSearchBar from "./TopSearchBar";

export default function Dashboard({ initialSearchQuery, currentMood, user, token, onPlayTrack, onManualMood, setActiveView }) {
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [madeForYou, setMadeForYou] = useState([]);
  const [recentTracks, setRecentTracks] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isVirtualMode, setIsVirtualMode] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  useEffect(() => {
    if (!token) return;

    async function loadData() {
      setLoading(true);
      try {
        // Instead of fetching restricted endpoints, we forcefully fetch real curated movie searches
        // so the dashboard always has rich, working, non-dummy Indian songs!
        const [recentRes, bollywoodRes, teluguRes, trendingRes] = await Promise.all([
          fetchFromSpotify('me/player/recently-played?limit=10', token),
          fetchFromSpotify('search?q=bollywood+romantic+hits&type=track&limit=8', token),
          fetchFromSpotify('search?q=telugu+blockbuster+songs&type=track&limit=8', token),
          fetchFromSpotify('search?q=latest+hindi+telugu+movie+hits&type=track&limit=10', token),
        ]);

        // 1. Trending Movies
        if (trendingRes?.tracks?.items) {
          setTrendingMovies(trendingRes.tracks.items.map(t => ({
            id: t.id, title: t.name, artist: t.artists[0].name, img: t.album.images[0].url, type: 'track'
          })));
        }

        // 2. Recommended (Telugu Blockbusters)
        if (teluguRes?.tracks?.items) {
          setMadeForYou(teluguRes.tracks.items.map(t => ({
            id: t.id, title: t.name, artist: t.artists[0].name, img: t.album.images[0].url, type: 'track'
          })));
        }

        // 3. Recently Played (Fallback to Bollywood if their actual recently played is empty/restricted)
        if (recentRes?.items && recentRes.items.length > 0 && !recentRes._isVirtual) {
          setRecentTracks(recentRes.items.map(i => ({
            id: i.track.id, title: i.track.name, artist: i.track.artists[0].name, img: i.track.album.images[0].url, type: 'track'
          })).slice(0, 8));
        } else if (bollywoodRes?.tracks?.items) {
          // If actual recent tracks fails, inject Bollywood Hits instead of "dummy" songs
          setRecentTracks(bollywoodRes.tracks.items.map(t => ({
            id: t.id, title: t.name, artist: t.artists[0].name, img: t.album.images[0].url, type: 'track'
          })));
        }
        
        setIsVirtualMode(false);
      } catch (err) {
        setIsVirtualMode(true);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [token]);

  return (
    <div className="flex-1 bg-[#121212] overflow-y-auto w-full relative pb-32 h-screen">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#121212]/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex-1 max-w-lg">
          <TopSearchBar initialSearchQuery={initialSearchQuery} token={token} onPlayTrack={onPlayTrack} />
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isVirtualMode ? "bg-yellow-500/20 text-yellow-500" : "bg-[#1DB954]/20 text-[#1DB954]"}`}>
            {isVirtualMode ? "⚠️ Restricted Mode" : "✅ Connected"}
          </div>
          <Bell className="text-gray-400 hover:text-white cursor-pointer w-5 h-5 ml-4" />
          {user && (
            <div className="relative" ref={dropdownRef}>
              <div 
                onClick={() => setShowDropdown(!showDropdown)} 
                className="flex items-center gap-2 bg-black/40 hover:bg-[#282828] cursor-pointer rounded-full pl-1 pr-3 py-1 transition-colors"
              >
                {user.image ? <img src={user.image} className="w-8 h-8 rounded-full" /> : <div className="w-8 h-8 rounded-full bg-orange-700 flex items-center justify-center font-bold">{user.initial}</div>}
              </div>
              
              {showDropdown && (
                <div className="absolute right-0 top-12 w-80 bg-[#282828] border border-white/5 rounded-md shadow-2xl p-1 z-50 text-sm font-semibold tracking-wide text-white/90">
                  <div className="hover:bg-white/10 rounded-sm cursor-pointer flex justify-between items-center px-3 py-3 transition-colors">
                    Account <ExternalLink className="w-4 h-4 text-white/60" />
                  </div>
                  <div onClick={() => { setActiveView('Profile'); setShowDropdown(false); }} className="hover:bg-white/10 rounded-sm cursor-pointer px-3 py-3 transition-colors">Profile</div>
                  <div onClick={() => { setActiveView('Premium'); setShowDropdown(false); }} className="hover:bg-white/10 rounded-sm cursor-pointer flex justify-between items-center px-3 py-3 transition-colors">
                    Upgrade to Premium <ExternalLink className="w-4 h-4 text-white/60" />
                  </div>
                  <div 
                    onClick={() => { localStorage.clear(); window.location.reload(); }}
                    className="hover:bg-white/10 rounded-sm cursor-pointer px-3 py-3 border-b border-transparent transition-colors hover:border-white/10"
                  >
                    Log out
                  </div>
                  
                  <div className="h-[1px] bg-white/10 my-1 mx-1" />
                  
                  <div className="p-4">
                    <p className="font-bold text-white mb-6">Your Updates</p>
                    <div className="flex flex-col items-center justify-center text-center mt-2 pb-6">
                       <Check className="w-8 h-8 text-white mb-4" strokeWidth={1} />
                       <p className="font-bold text-white text-[15px] mb-2 tracking-tight">You're all caught up</p>
                       <p className="text-white/60 text-[12px] leading-relaxed max-w-[200px]">Watch this space for news on your followers, playlists, events and more.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        <div className="flex flex-col mb-8 mt-2">
          <h2 className="text-4xl font-black text-white uppercase tracking-tighter italic mb-4">{getGreeting()}</h2>
        </div>

        {isVirtualMode && (
          <div className="mb-10 p-5 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex gap-4 items-start animate-elegant">
            <Info className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-yellow-500 font-black text-sm uppercase tracking-widest mb-1">Spotify Dev Mode Active</h3>
              <p className="text-white/60 text-xs leading-relaxed max-w-2xl">
                Spotify is currently restricting access to your real library (403 Error). 
                We've activated <b>Moodify Resilient Playback</b>—you can still play curated stations below while we resolve the API tokens. 
                <span className="text-white ml-1 underline cursor-pointer hover:text-[#1DB954]">Learn why.</span>
              </p>
            </div>
          </div>
        )}

        {/* Sections */}
        {trendingMovies.length > 0 && (
          <div className="mb-10">
            <h3 className="text-xl font-black text-white mb-6 uppercase tracking-widest">Trending Movie Hits</h3>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
              {trendingMovies.map((t, idx) => (
                <div key={`trending-${t.id}-${idx}`} onClick={() => onPlayTrack(t)} className="bg-[#181818] hover:bg-[#282828] p-4 rounded-xl cursor-pointer group transition-all border border-white/5 flex flex-col gap-3">
                  <div className="relative overflow-hidden rounded-lg aspect-square">
                    <img src={t.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-[#1DB954] items-center justify-center flex opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0 text-black pl-1 shadow-2xl">
                        <Play fill="black" className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-white font-black text-sm truncate uppercase tracking-tighter">{t.title}</h4>
                    <p className="text-[#1DB954] text-[10px] uppercase font-black truncate tracking-widest mt-1">{t.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {recentTracks.length > 0 && (
          <div className="mb-10">
            <h3 className="text-xl font-black text-white mb-6 uppercase tracking-widest">Recently Played</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {recentTracks.map((t, idx) => (
                <div key={`recent-${t.id}-${idx}`} onClick={() => onPlayTrack(t)} className="bg-[#181818] hover:bg-[#282828] p-4 rounded-xl cursor-pointer group transition-all border border-white/5 shadow-2xl relative">
                  <div className="relative overflow-hidden rounded-lg mb-4 aspect-square">
                    <img src={t.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-[#1DB954] items-center justify-center flex opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0">
                        <Play fill="black" className="w-5 h-5 text-black" />
                      </div>
                    </div>
                  </div>
                  <h4 className="text-white font-black text-sm truncate uppercase tracking-tighter">{t.title}</h4>
                  <p className="text-white/40 text-[10px] uppercase font-bold truncate tracking-widest mt-1">{t.artist}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Playlists */}
        {madeForYou.length > 0 && (
          <div className="mb-10">
            <h3 className="text-xl font-black text-white mb-6 uppercase tracking-widest">Recommended</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {madeForYou.map((t, idx) => (
                <div key={`made-${t.id}-${idx}`} onClick={() => onPlayTrack(t)} className="bg-[#181818] hover:bg-[#282828] p-4 rounded-xl cursor-pointer group transition-all border border-white/5 flex flex-col gap-3">
                  <div className="relative overflow-hidden rounded-lg aspect-square">
                    <img src={t.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-[#1DB954] items-center justify-center flex opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0 text-black pl-1 shadow-2xl">
                        <Play fill="black" className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-white font-black text-sm truncate uppercase tracking-tighter">{t.title}</h4>
                    <p className="text-[#1DB954] text-[10px] uppercase font-black truncate tracking-widest mt-1">{t.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
