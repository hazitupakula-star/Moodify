import { useState, useEffect } from "react";
import { Play, Music, Heart, Info } from "lucide-react";
import { fetchFromSpotify } from "../spotify_v4";

export default function Library({ user, token, onPlayTrack, onlyLiked = false }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isVirtualMode, setIsVirtualMode] = useState(false);

  useEffect(() => {
    if (!token) return;

    async function loadLibrary() {
      setLoading(true);
      try {
        const [playlistRes, tracksRes] = await Promise.all([
          fetchFromSpotify('me/playlists?limit=20', token),
          fetchFromSpotify('me/top/tracks?limit=30', token)
        ]);

        if (playlistRes?._isVirtual || tracksRes?._isVirtual) {
          setIsVirtualMode(true);
          // Resilient Library Fallbacks
          const fallbackTracks = [
            { id: "v5", title: "Liked Station 1", artist: "Moodify AI", img: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=300", type: "track" },
            { id: "v6", title: "Liked Station 2", artist: "Moodify AI", img: "https://images.unsplash.com/photo-1459749411177-042180ce673b?w=300", type: "track" },
            { id: "v7", title: "Liked Station 3", artist: "Moodify AI", img: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300", type: "track" }
          ];
          setItems(fallbackTracks);
        } else {
          setIsVirtualMode(false);
          const topTracks = (tracksRes?.items || []).map(t => ({
            id: t.id, title: t.name, artist: t.artists[0]?.name, img: t.album?.images[0]?.url, type: 'track'
          }));

          const collections = (playlistRes?.items || []).map(p => ({
            id: p.id, title: p.name, artist: `By ${p.owner.display_name}`, img: p.images?.[0]?.url, type: 'playlist'
          }));

          setItems(onlyLiked ? topTracks : [...topTracks, ...collections]);
        }
      } catch (err) {
        setIsVirtualMode(true);
      } finally {
        setLoading(false);
      }
    }
    loadLibrary();
  }, [token, onlyLiked]);

  return (
    <div className="flex-1 bg-[#121212] overflow-y-auto w-full relative pb-32 h-screen p-8 animate-elegant">
      <div className="flex items-center gap-6 mb-12 pt-4">
        <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-3xl font-black text-white shadow-2xl border border-white/5 ${onlyLiked ? 'bg-gradient-to-br from-[#450af5] to-[#c4efd9]' : 'bg-[#1DB954]'}`}>
          {onlyLiked ? <Heart fill="white" className="w-10 h-10" /> : (user?.initial || "M")}
        </div>
        <div>
          <h1 className="text-6xl font-black text-white tracking-tighter uppercase leading-none">
            {onlyLiked ? 'Liked Songs' : 'Library'}
          </h1>
          <p className="text-[#1db954] text-xs font-black tracking-widest mt-2 uppercase opacity-80">
            {isVirtualMode ? "Resilient Mode Active" : "Spotify Sync Active"}
          </p>
        </div>
      </div>

      {isVirtualMode && (
        <div className="mb-10 p-5 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex gap-4 items-center">
          <Info className="w-6 h-6 text-yellow-500" />
          <p className="text-white/60 text-xs font-bold uppercase tracking-widest leading-none">Showing Moodify Backup Library (API restricted)</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64 text-white/10 font-black animate-pulse uppercase tracking-[0.5em]">Synchronizing...</div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-white/20 uppercase font-black tracking-widest italic opacity-50">Nothing here yet</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
          {items.map(item => (
            <div key={item.id} onClick={() => onPlayTrack(item)} className="group bg-[#181818] hover:bg-[#232323] p-5 rounded-2xl cursor-pointer transition-all border border-white/5 shadow-2xl relative">
              <div className="relative overflow-hidden rounded-xl mb-4 shadow-2xl aspect-square">
                <img src={item.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#1db954] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0">
                    <Play fill="black" className="w-6 h-6 text-black ml-1" />
                  </div>
                </div>
              </div>
              <h3 className="font-black text-white text-base mb-1 truncate tracking-tighter uppercase">{item.title}</h3>
              <p className="text-white/40 text-[10px] font-bold truncate uppercase tracking-widest">{item.artist}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
