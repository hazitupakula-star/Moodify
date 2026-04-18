import { useState, useEffect, useRef } from "react";
import { Search as SearchIcon, X, Play, Music } from "lucide-react";
import { fetchFromSpotify } from "../spotify_v4";

export default function TopSearchBar({ initialSearchQuery, token, onPlayTrack }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ top: null, tracks: [] });
  const [isOpen, setIsOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const dropdownRef = useRef(null);
 
  // ─── Sync with AI Assistant ───
  useEffect(() => {
    if (initialSearchQuery) {
      setQuery(initialSearchQuery);
      setIsOpen(true);
    }
  }, [initialSearchQuery]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim() || !token) {
      setResults({ top: null, tracks: [] });
      setIsOpen(false);
      return;
    }

    const fetchSearch = setTimeout(async () => {
      setSearching(true);
      setIsOpen(true);
      try {
        const response = await fetchFromSpotify(`search?q=${encodeURIComponent(query)}&type=track&limit=5`, token);

        if (response?._isVirtual || !response?.tracks?.items) {
          // Resilient Search Dropdown Fallback
          const fallback = [
            { id: "v9", title: `${query} Station`, artist: "Moodify AI", img: "https://images.unsplash.com/photo-1514525253361-bee8718a74a2?w=300", type: "track" }
          ];
          setResults({ top: fallback[0], tracks: [] });
        } else {
          const tracks = response.tracks.items.map(t => ({
            id: t.id, title: t.name, artist: t.artists[0].name, img: t.album.images[0].url, type: 'track'
          }));
          setResults({ top: tracks[0], tracks: tracks.slice(1) });
        }
      } catch (err) {
        setResults({ top: null, tracks: [] });
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(fetchSearch);
  }, [query, token]);

  const handlePlay = (item) => {
    setIsOpen(false);
    onPlayTrack(item);
  };

  return (
    <div className="relative w-full max-w-lg" ref={dropdownRef}>
      <div className="relative group">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-white transition-colors" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
          placeholder="Search songs, artists, moods..."
          className="w-full bg-[#242424] hover:bg-[#2a2a2a] focus:bg-[#242424] text-white rounded-full py-2.5 pl-11 pr-10 text-xs font-black uppercase tracking-widest outline-none border border-transparent focus:border-white/10 transition-all shadow-xl italic"
        />
        {query && <X className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 hover:text-white cursor-pointer" onClick={() => { setQuery(""); setIsOpen(false); }} />}
      </div>

      {isOpen && query && (
        <div className="absolute top-12 left-0 w-full min-w-[320px] bg-[#1a1a1a] border border-white/5 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {searching ? (
             <div className="p-4 text-center text-[10px] font-black uppercase tracking-widest text-white/20">Syncing AI...</div>
          ) : results.top ? (
            <div className="p-2 space-y-1">
               <div onClick={() => handlePlay(results.top)} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer group transition-colors">
                 <img src={results.top.img} className="w-10 h-10 rounded-lg object-cover shadow-lg" />
                 <div className="flex-1 min-w-0">
                   <p className="text-white text-[11px] font-black uppercase tracking-tighter truncate">{results.top.title}</p>
                   <p className="text-white/40 text-[9px] font-bold uppercase tracking-widest truncate">{results.top.artist}</p>
                 </div>
                 <Play className="w-4 h-4 text-[#1DB954] fill-[#1DB954] opacity-0 group-hover:opacity-100 transition-opacity" />
               </div>
               {results.tracks.map(t => (
                 <div key={t.id} onClick={() => handlePlay(t)} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer group transition-colors">
                   <img src={t.img} className="w-10 h-10 rounded-lg object-cover" />
                   <div className="flex-1 min-w-0">
                     <p className="text-white text-[11px] font-black uppercase tracking-tighter truncate">{t.title}</p>
                     <p className="text-white/40 text-[9px] font-bold uppercase tracking-widest truncate">{t.artist}</p>
                   </div>
                 </div>
               ))}
            </div>
          ) : (
            <div className="p-4 text-center text-[10px] font-black uppercase tracking-widest text-white/10">No matches found</div>
          )}
        </div>
      )}
    </div>
  );
}
