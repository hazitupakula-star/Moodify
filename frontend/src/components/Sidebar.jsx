import { useState, useEffect } from 'react';
import { Home, Search, Library as LibraryIcon, Heart, Mic2, Music, Info } from 'lucide-react';
import { fetchFromSpotify } from '../spotify_v4';

export default function Sidebar({ activeView, setActiveView, token, onPlayTrack, onManualMood }) {
  const [playlists, setPlaylists] = useState([]);
  const [isVirtualMode, setIsVirtualMode] = useState(false);

  useEffect(() => {
    if (!token) return;
    async function loadPlaylists() {
      // The user requested to display actual working songs with pictures in the slidebar
      const res = await fetchFromSpotify('me/top/tracks?limit=15', token);
      if (res?._isVirtual || !res?.items) {
        setIsVirtualMode(true);
        // Resilient Sidebar Fallbacks
        setPlaylists([
          { id: "v1", name: "Moodify Radio", owner: "AI Station", type: 'playlist' },
          { id: "v2", name: "Daily Resilience", owner: "Moodify AI", type: 'playlist' }
        ]);
      } else {
        setIsVirtualMode(false);
        setPlaylists(res.items.filter(Boolean).map(t => ({
          id: t.id, 
          name: t.name, 
          img: t.album?.images?.[0]?.url, 
          owner: t.artists?.[0]?.name, 
          type: 'track',
          rawTrack: t
        })));
      }
    }
    loadPlaylists();
  }, [token]);

  const handlePlaylistClick = async (item) => {
    // If it's one of their actual top tracks that we loaded...
    if (item.type === 'track') {
      onPlayTrack({
        id: item.id,
        title: item.name,
        artist: item.owner,
        img: item.img,
        type: 'track'
      });
      return;
    }
    
    // Virtual fallback processing
    setActiveView('Library');
    const res = await fetchFromSpotify('me/top/tracks?limit=50', token);
    
    if (res && res.items && !res._isVirtual) {
      const tracks = res.items.filter(t => t && t.id).map(t => ({
        id: t.id, 
        title: t.name, 
        artist: t.artists[0]?.name, 
        img: t.album?.images[0]?.url, 
        type: 'track'
      }));
      
      if (tracks.length > 0) {
        onPlayTrack(tracks[Math.floor(Math.random() * Math.min(5, tracks.length))], tracks);
      }
    }
  };

  const NavItem = ({ name, icon: Icon, id }) => (
    <div onClick={() => {
      if (id === 'SearchInput') {
        setActiveView('Home');
        // Instantly focus the TopSearchBar input
        setTimeout(() => document.querySelector('input[placeholder*="Search"]')?.focus(), 100);
      } else {
        setActiveView(id);
      }
    }} className={`flex items-center group cursor-pointer transition-all duration-300 py-3 rounded-lg px-4 gap-4 ${activeView === id ? 'bg-[#282828] text-white shadow-lg' : 'text-[#b3b3b3] hover:text-white hover:bg-white/5'}`}>
      <Icon className={`w-6 h-6 ${activeView === id ? 'text-[#1DB954]' : ''}`} />
      <span className="font-bold text-sm tracking-tight">{name}</span>
    </div>
  );

  return (
    <div className="w-[300px] bg-black flex flex-col h-full hidden lg:flex gap-2 p-2 select-none border-r border-white/5 shadow-2xl">
      <div className="bg-[#121212] rounded-xl p-5 mb-1 shadow-inner">
        <div className="flex items-center gap-4 mb-8 cursor-pointer group px-1" onClick={() => setActiveView('Home')}>
          <div className="w-12 h-12 bg-[#1DB954] rounded-2xl flex items-center justify-center shadow-2xl">
            <Mic2 className="w-6 h-6 text-black" />
          </div>
          <div>
            <h1 className="text-white font-black text-2xl tracking-tighter uppercase italic">Moodify</h1>
            <p className="text-[#1DB954] text-[9px] font-black tracking-widest mt-1 opacity-80 uppercase leading-none">AI Network Active</p>
          </div>
        </div>
        <NavItem name="Home" icon={Home} id="Home" />
        <NavItem name="Search" icon={Search} id="SearchInput" />
        <NavItem name="Your Library" icon={LibraryIcon} id="Library" />
      </div>

      <div className="bg-[#121212] rounded-xl p-5 flex-1 overflow-hidden flex flex-col shadow-inner">
        <div onClick={() => setActiveView('Liked')} className={`flex items-center cursor-pointer transition-all duration-300 p-3 rounded-lg mb-4 group ${activeView === 'Liked' ? 'bg-white/10' : 'hover:bg-white/5'}`}>
          <div className="w-12 h-12 bg-gradient-to-br from-[#450af5] to-[#c4efd9] rounded-lg flex items-center justify-center mr-4 shadow-lg group-hover:scale-105 transition-transform"><Heart className="w-5 h-5 text-white fill-current" /></div>
          <div><p className="text-white text-sm font-bold truncate">Liked Songs</p><p className="text-[#b3b3b3] text-[10px] font-bold uppercase tracking-wider">Station</p></div>
        </div>

        <div className="flex-1 overflow-y-auto mt-2 space-y-1 pr-1 scrollbar-thin">
          {playlists.map((pl) => (
            <div key={pl.id} onClick={() => handlePlaylistClick(pl)} className="flex items-center cursor-pointer transition-all duration-200 p-2 rounded-lg hover:bg-white/5 group gap-4">
              <div className="w-12 h-12 bg-[#282828] rounded-lg flex items-center justify-center shadow-md">
                {pl.img ? <img src={pl.img} className="w-full h-full rounded-lg object-cover" /> : <Music className="w-5 h-5 text-[#b3b3b3]" />}
              </div>
              <div className="min-w-0"><p className="text-[#e5e5e5] text-sm font-bold truncate group-hover:text-white transition-colors uppercase tracking-tighter">{pl.name}</p><p className="text-[#b3b3b3] text-[10px] font-medium truncate uppercase tracking-widest">{pl.owner}</p></div>
            </div>
          ))}
        </div>

        {isVirtualMode && (
          <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex gap-2 items-center">
            <Info className="w-4 h-4 text-yellow-500" />
            <p className="text-white/40 text-[9px] font-bold uppercase tracking-widest leading-none">Resilient Network ACTIVE</p>
          </div>
        )}

        <div onClick={() => { localStorage.clear(); window.location.reload(); }} className="flex items-center text-red-400/60 hover:text-red-400 cursor-pointer transition-all py-2 px-2 rounded-md hover:bg-red-500/5 mt-3 border-t border-white/5 pt-3">
          <span className="text-xs font-bold uppercase tracking-widest">Sign Out</span>
        </div>
      </div>
    </div>
  );
}
