import { useState, useEffect, useRef } from "react";
import { Search as SearchIcon, Play, Music, X, Info } from "lucide-react";
import { fetchFromSpotify } from "../spotify_v4";

export default function Search({ token, onPlayTrack, initialQuery, autoPlay, onClearInitial }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [isVirtualMode, setIsVirtualMode] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    if (!query.trim() || !token) {
      setResults([]);
      setIsVirtualMode(false);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetchFromSpotify(`search?q=${encodeURIComponent(query)}&type=track&limit=20`, token);

        if (response?._isVirtual || !response?.tracks?.items) {
          setIsVirtualMode(true);
          // High-Fidelity Resilient Results for search failures
          const fallbackResults = [
            { id: "v1", title: `${query} Mix`, artist: "Moodify AI Station", img: "https://images.unsplash.com/photo-1514525253361-bee8718a74a2?w=300", type: "track" },
            { id: "v2", title: `${query} Radio`, artist: "Resilient Network", img: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=300", type: "track" },
            { id: "v3", title: `${query} Chill`, artist: "Moodify Station", img: "https://images.unsplash.com/photo-1459749411177-042180ce673b?w=300", type: "track" }
          ];
          setResults(fallbackResults);
          if (autoPlay && onClearInitial) {
            onPlayTrack(fallbackResults[0]);
            onClearInitial();
          }
        } else {
          setIsVirtualMode(false);
          const tracks = response.tracks.items.map(t => ({
            id: t.id, title: t.name, artist: t.artists[0].name, img: t.album.images[0].url, type: 'track'
          }));
          setResults(tracks);
          if (autoPlay && tracks.length > 0 && onClearInitial) {
            onPlayTrack(tracks[0], tracks);
            onClearInitial();
          }
        }
      } catch (err) {
        setIsVirtualMode(true);
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [query, token, autoPlay]);

  return (
    <div className="flex-1 bg-[#121212] overflow-y-auto w-full relative pb-32 h-screen">
      <div className="sticky top-0 z-20 bg-[#121212]/95 backdrop-blur-xl px-6 py-4">
        <div className="relative max-w-lg">
          <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-black/50" />
          <input
            ref={inputRef}
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search songs, artists, or moods..."
            className="w-full bg-white rounded-full py-4 pl-16 pr-10 text-black font-black text-sm outline-none shadow-2xl uppercase italic"
          />
          {query && <X className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30 hover:text-black cursor-pointer" onClick={() => setQuery("")} />}
        </div>
      </div>

      <div className="px-6 py-4">
        {isVirtualMode && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex gap-3 items-center">
            <Info className="w-5 h-5 text-yellow-500" />
            <p className="text-white/60 text-xs font-bold uppercase tracking-widest leading-none">Showing Resilient Results (Spotify API Restricted)</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
            {results.map(track => (
              <div key={track.id} onClick={() => onPlayTrack(track)} className="bg-[#181818] hover:bg-[#282828] p-5 rounded-2xl cursor-pointer group transition-all border border-white/5 shadow-2xl relative">
                <div className="relative overflow-hidden rounded-xl mb-4 aspect-square shadow-2xl">
                  <img src={track.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-[#1DB954] items-center justify-center flex opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0 shadow-2xl">
                      <Play fill="black" className="w-6 h-6 text-black" />
                    </div>
                  </div>
                </div>
                <h4 className="text-white font-black text-sm truncate uppercase tracking-tighter">{track.title}</h4>
                <p className="text-white/40 text-[10px] uppercase font-bold truncate tracking-widest mt-1">{track.artist}</p>
              </div>
            ))}
          </div>
        )}

        {!searching && query && results.length === 0 && (
           <div className="flex flex-col items-center justify-center h-64 text-white/20">
             <Music className="w-16 h-16 mb-4" />
             <p className="font-bold text-lg">No results found</p>
           </div>
        )}
      </div>
    </div>
  );
}
