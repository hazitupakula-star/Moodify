import { ExternalLink, Check, Sparkles } from "lucide-react";

export default function Premium() {
  return (
    <div className="flex-1 bg-[#121212] w-full relative pb-32 h-screen text-white overflow-hidden overflow-y-auto">
      {/* Massive Cinematic Header Gradient Section */}
      <div className="relative bg-gradient-to-br from-[#4A00E0] via-[#8E2DE2] to-[#121212] px-8 py-32 flex flex-col items-center text-center overflow-hidden">
        {/* Glow & Sparkle Effects */}
        <div className="absolute top-0 left-0 w-full h-full bg-white/5 blur-[120px] pointer-events-none mix-blend-overlay" />
        <div className="absolute -top-[20%] -left-[10%] w-96 h-96 bg-purple-500/30 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center">
            <span className="flex items-center gap-2 bg-black/40 border border-white/20 text-white/90 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase mb-8 backdrop-blur-md shadow-2xl">
               <Sparkles className="w-4 h-4 text-purple-400" />
               Limited Time Offer
            </span>

            <h1 className="text-[48px] md:text-[72px] font-black leading-[1.1] tracking-tighter max-w-5xl mb-6 drop-shadow-2xl">
              Listen without limits.<br/>Try 2 months of <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-200 to-pink-200">Premium Standard</span> for ₹199.
            </h1>
            
            <p className="text-xl md:text-2xl font-semibold mb-12 tracking-wide text-purple-100 drop-shadow-lg">
              Only ₹199/month after. Cancel anytime.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
              <button className="bg-white text-black font-black text-[15px] tracking-widest uppercase rounded-full px-12 py-4 hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] transition-all duration-300">
                Try 2 months for ₹199
              </button>
              <button className="bg-transparent border-2 border-white/80 text-white font-black text-[15px] tracking-widest uppercase rounded-full px-12 py-4 hover:scale-105 hover:bg-white/10 transition-all duration-300">
                View all plans
              </button>
            </div>
            
            <p className="text-[11px] mt-8 text-white/70 max-w-3xl font-medium tracking-wide">
              ₹199 for 2 months, then ₹199 per month after. Offer only available if you haven't tried Premium before. <span className="underline cursor-pointer hover:text-white transition-colors">Terms apply.</span>
            </p>
        </div>
      </div>

      {/* Plans Section */}
      <div className="bg-[#121212] py-24 px-4 md:px-8 flex flex-col items-center relative">
        <h2 className="text-[36px] md:text-[48px] font-black text-center tracking-tighter mb-6 max-w-3xl leading-[1.2]">
          Choose the Premium plan that's right for you.
        </h2>
        <p className="text-white/60 text-xl mb-16 text-center max-w-2xl font-medium leading-relaxed">
          Listen to the podcasts and ad-free music you want, when you want.
          Pay in various ways. Cancel anytime.
        </p>

        {/* Payment Methods Mock */}
        <div className="flex flex-wrap gap-3 mb-6 bg-[#181818] p-5 rounded-2xl shadow-xl justify-center items-center border border-white/5">
             <div className="bg-white px-5 py-2.5 rounded text-black font-black italic text-sm shadow-sm transition-transform hover:scale-105 cursor-pointer">BHIM UPI</div>
             <div className="bg-white px-4 py-2.5 rounded text-indigo-700 font-bold text-sm shadow-sm transition-transform hover:scale-105 cursor-pointer">Pe</div>
             <div className="bg-white px-5 py-2.5 rounded text-blue-500 font-bold text-sm shadow-sm transition-transform hover:scale-105 cursor-pointer">G Pay</div>
             <div className="bg-white px-4 py-2.5 rounded text-sky-500 font-black italic text-sm shadow-sm transition-transform hover:scale-105 cursor-pointer">Paytm</div>
        </div>
        <p className="text-sm font-bold text-white/50 underline hover:text-white transition-colors cursor-pointer mb-20 tracking-wide">+ 6 more</p>

        {/* Plan Cards Grid */}
        <div className="w-full max-w-sm relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-green-500 to-[#1DB954] rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-[#282828] rounded-2xl p-8 shadow-2xl border border-white/10 hover:border-[#1DB954] transition-colors duration-300 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center p-1.5 shadow-sm">
                 <img src="https://upload.wikimedia.org/wikipedia/commons/2/26/Spotify_logo_with_text.svg" className="w-full h-full object-cover filter invert grayscale" />
              </div>
              <span className="font-extrabold tracking-tight text-white/90">Premium</span>
            </div>
            
            <h3 className="text-4xl font-black text-[#1DB954] mb-3 tracking-tighter">Lite</h3>
            <p className="text-white/80 text-base mb-8 pb-8 border-b border-white/10 font-bold tracking-wide">₹139 / month</p>
            
            <ul className="flex flex-col gap-6 mb-12">
              <li className="flex gap-4 items-start">
                 <div className="mt-1.5"><div className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"/></div>
                 <span className="text-base font-semibold text-white/90">1 Lite account</span>
              </li>
              <li className="flex gap-4 items-start">
                 <div className="mt-1.5"><div className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"/></div>
                 <span className="text-base font-semibold text-white/90">High audio quality (up to ~160kbps)</span>
              </li>
              <li className="flex gap-4 items-start">
                 <div className="mt-1.5"><div className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"/></div>
                 <span className="text-base font-semibold text-white/90">Cancel anytime</span>
              </li>
            </ul>
            
            <button className="w-full bg-[#1DB954] hover:bg-[#1ed760] hover:scale-[1.02] active:scale-95 transition-all duration-300 text-black font-black tracking-widest uppercase rounded-full py-4 mt-auto text-[15px] shadow-[0_0_20px_rgba(29,185,84,0.3)]">
              Get Premium Lite
            </button>
            <p className="text-[11px] text-center text-white/40 mt-5 underline cursor-pointer hover:text-white uppercase tracking-widest font-bold">Terms apply.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
