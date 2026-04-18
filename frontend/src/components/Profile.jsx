import { useState, useEffect } from "react";
import { Play } from "lucide-react";
import { fetchFromSpotify } from "../spotify_v4";

export default function Profile({ user, token, onPlayTrack }) {
  const [topTracks, setTopTracks] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    async function loadData() {
      setLoading(true);
      try {
        const [tracksRes, playlistsRes, artistsRes] = await Promise.all([
          fetchFromSpotify('me/top/tracks?limit=4&time_range=short_term', token),
          fetchFromSpotify('me/playlists?limit=5', token),
          fetchFromSpotify('me/top/artists?limit=5', token)
        ]);

        // Safely map Top Tracks
        if (tracksRes?.items && tracksRes.items.length > 0) {
          setTopTracks(tracksRes.items.map((t, idx) => ({
            id: t.id,
            index: idx + 1,
            title: t.name,
            artist: t.artists.map(a => a.name).join(", "),
            album: t.album.name,
            duration: formatTime(t.duration_ms),
            img: t.album.images[0]?.url,
            rawItem: t
          })));
        } else {
            // Fallback to real search if 403 API restriction
            const searchRes = await fetchFromSpotify('search?q=telugu+blockbuster+songs&type=track&limit=4', token);
            if (searchRes?.tracks?.items) {
               setTopTracks(searchRes.tracks.items.map((t, idx) => ({
                  id: t.id, index: idx + 1, title: t.name, artist: t.artists.map(a => a.name).join(", "),
                  album: t.album.name, duration: formatTime(t.duration_ms), img: t.album.images[0]?.url, rawItem: t
               })));
            }
        }

        // Safely map Playlists
        if (playlistsRes?.items && playlistsRes.items.length > 0 && !playlistsRes._isVirtual) {
          setPlaylists(playlistsRes.items.filter(Boolean).map(pl => ({
            id: pl.id, title: pl.name, owner: pl.owner.display_name, img: pl.images?.[0]?.url || "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300"
          })));
        } else {
             const plSearch = await fetchFromSpotify('search?q=telugu+hits&type=playlist&limit=5', token);
             if (plSearch?.playlists?.items) {
                 setPlaylists(plSearch.playlists.items.map(pl => ({
                     id: pl.id, title: pl.name, owner: pl.owner.display_name, img: pl.images?.[0]?.url
                 })));
             }
        }

        // Safely map Following (Top Artists)
        if (artistsRes?.items && artistsRes.items.length > 0) {
          setFollowing(artistsRes.items.map(a => ({
            id: a.id, name: a.name, type: "Artist", img: a.images?.[0]?.url
          })));
        } else {
            const artSearch = await fetchFromSpotify('search?q=telugu+singers+hindi&type=artist&limit=5', token);
            if (artSearch?.artists?.items) {
               setFollowing(artSearch.artists.items.map(a => ({
                 id: a.id, name: a.name, type: "Artist", img: a.images?.[0]?.url
               })));
            }
        }

      } catch (err) {
        console.error("Profile view error", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [token]);

  const formatTime = (ms) => {
    if (!ms) return "0:00";
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(0);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className="flex-1 bg-[#121212] overflow-y-auto w-full relative pb-32 h-screen text-white">
      {/* Massive Profile Header */}
      <div className="bg-gradient-to-b from-[#3E3E3E] to-[#121212] pt-24 px-8 pb-8 flex items-end gap-6 shadow-2xl z-0 border-b border-white/5">
        <div className="w-[230px] h-[230px] rounded-full shadow-2xl overflow-hidden flex-shrink-0 bg-[#282828] flex items-center justify-center">
            {user?.image ? (
               <img src={user.image} className="w-full h-full object-cover" />
            ) : (
               <div className="w-full h-full bg-[#1DB954] flex items-center justify-center text-7xl font-black text-black">
                 {user?.initial || "U"}
               </div>
            )}
        </div>
        <div className="flex flex-col gap-2 relative top-2">
            <p className="text-sm font-bold tracking-widest drop-shadow-md">Profile</p>
            <h1 className="text-[96px] font-black leading-none tracking-tighter drop-shadow-2xl">
              {user?.name || "User"}
            </h1>
            <p className="text-white/60 text-sm mt-3 font-semibold drop-shadow-md">11 Public Playlists • 18 Followers • 15 Following</p>
        </div>
      </div>

      <div className="px-8 mt-6 relative z-10">
          
        {/* Top Tracks List View */}
        {topTracks.length > 0 && (
            <div className="mb-14">
               <h2 className="text-2xl font-black mb-6 tracking-tight">Top tracks this month <span className="text-sm font-normal text-white/50 ml-3 hidden md:inline">Only visible to you</span></h2>
               <div className="flex flex-col gap-1 w-full max-w-5xl">
                   {topTracks.map(track => (
                       <div 
                         key={track.id} 
                         onClick={() => onPlayTrack({ id: track.id, type: 'track' })}
                         className="flex items-center gap-4 px-4 py-3 hover:bg-white/10 rounded-md transition-colors cursor-pointer group"
                       >
                           <span className="text-white/60 font-medium w-4 text-center group-hover:hidden">{track.index}</span>
                           <Play className="w-4 h-4 text-white hidden group-hover:block shrink-0" fill="white" />
                           
                           <img src={track.img} className="w-10 h-10 object-cover rounded shadow flex-shrink-0" />
                           
                           <div className="flex flex-col flex-1 min-w-0 pr-4">
                               <p className="text-white font-bold text-base truncate">{track.title}</p>
                               <p className="text-white/60 text-sm hover:underline cursor-pointer truncate">{track.artist}</p>
                           </div>
                           
                           <div className="hidden md:flex flex-1 text-white/60 text-sm hover:underline cursor-pointer items-center pr-4 truncate">
                               {track.album}
                           </div>

                           <div className="text-white/60 text-sm font-medium pr-4 w-12 text-right">
                               {track.duration}
                           </div>
                       </div>
                   ))}
               </div>
            </div>
        )}

        {/* Public Playlists Grid */}
        {playlists.length > 0 && (
            <div className="mb-14">
               <h2 className="text-2xl font-black mb-6 tracking-tight">Public Playlists</h2>
               <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
                 {playlists.map(pl => (
                     <div key={pl.id} className="bg-[#181818] hover:bg-[#282828] p-4 rounded-xl cursor-pointer group transition-all">
                       <div className="relative overflow-hidden rounded-md mb-4 aspect-square shadow-xl">
                         <img src={pl.img} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                       </div>
                       <h4 className="text-white font-bold text-sm truncate mb-1">{pl.title}</h4>
                       <p className="text-white/60 text-xs truncate">By {pl.owner}</p>
                     </div>
                 ))}
               </div>
            </div>
        )}

        {/* Following Artists Circular Grid */}
        {following.length > 0 && (
            <div className="mb-14">
               <h2 className="text-2xl font-black mb-6 tracking-tight">Following</h2>
               <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mb-20">
                 {following.map(art => (
                     <div key={art.id} className="bg-[#181818] hover:bg-[#282828] p-4 rounded-xl cursor-pointer group transition-all flex flex-col items-center text-center">
                       <div className="relative overflow-hidden rounded-full mb-4 w-32 h-32 shadow-xl">
                         <img src={art.img} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                       </div>
                       <h4 className="text-white font-bold text-base truncate w-full">{art.name}</h4>
                       <p className="text-white/60 text-xs uppercase font-medium mt-1 tracking-widest">{art.type}</p>
                     </div>
                 ))}
               </div>
            </div>
        )}

      </div>
    </div>
  );
}
