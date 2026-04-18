import { useState, useEffect } from "react";
import { Music, Loader2, Facebook, Apple, Smartphone, Mail, KeyRound, ChevronRight, ArrowLeft } from "lucide-react";
import { loginWithSpotify } from "../spotify_v4";

export default function Login({ onLogin }) {
  const [loadingMsg, setLoadingMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loginStep, setLoginStep] = useState("CHOICE"); // CHOICE, EMAIL, PHONE, OTP
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");

  const handleSpotifyLogin = () => {
    setLoadingMsg("Connecting to Spotify...");
    setIsLoading(true);
    setTimeout(() => {
      loginWithSpotify();
    }, 800);
  };

  const handleNextStep = (step) => {
    setLoginStep(step);
    setError("");
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const verifyOtp = () => {
    setIsLoading(true);
    setLoadingMsg("Verifying OTP...");
    setTimeout(() => {
      // In a real app, this would be a backend call.
      // Here, we'll proceed to the official Spotify OAuth to get the real token.
      loginWithSpotify();
    }, 1500);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-8 animate-fade-in">
        <div className="relative">
          <div className="w-24 h-24 border-[6px] border-[#1DB954]/20 border-t-[#1DB954] rounded-full animate-spin"></div>
          <div className="absolute inset-0 blur-2xl bg-[#1DB954]/20 animate-pulse"></div>
        </div>
        <div className="text-center">
          <p className="text-white font-black text-2xl tracking-tighter animate-pulse">{loadingMsg}</p>
          <p className="text-white/40 text-xs mt-2 uppercase tracking-widest font-bold">Secure AI Authentication</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-4 selection:bg-[#1DB954]/30">
      {/* Background Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#1DB954]/10 blur-[150px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-md bg-[#121212]/80 backdrop-blur-[40px] rounded-[40px] shadow-[0_40px_100px_rgba(0,0,0,0.9)] p-10 sm:p-14 border border-white/5 relative overflow-hidden z-10 transition-all duration-700">
        
        {/* Brand Header */}
        <div className="flex items-center justify-center mb-12 gap-3 animate-slide-up">
          <div className="bg-[#1DB954] p-3 rounded-2xl shadow-[0_0_30px_rgba(29,185,84,0.5)] transform hover:rotate-12 transition-transform">
            <Music className="w-8 h-8 text-black" />
          </div>
          <h1 className="text-white font-black text-4xl tracking-tighter italic">Moodify</h1>
        </div>

        {loginStep === "CHOICE" && (
          <div className="animate-slide-up space-y-6">
            <h2 className="text-white font-black text-center text-3xl mb-10 tracking-tight leading-none">
              Login to see your music
            </h2>
            <div className="space-y-3">
              <button
                onClick={() => handleNextStep("EMAIL")}
                className="w-full flex items-center justify-between bg-white/5 hover:bg-white/10 transition-all rounded-3xl py-5 px-8 text-sm font-bold text-white border border-white/5 group shadow-lg">
                <div className="flex items-center">
                  <Mail className="w-5 h-5 mr-4 text-[#1DB954]" />
                  <span>Continue with Email</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0" />
              </button>

              <button
                onClick={() => handleNextStep("PHONE")}
                className="w-full flex items-center justify-between bg-white/5 hover:bg-white/10 transition-all rounded-3xl py-5 px-8 text-sm font-bold text-white border border-white/5 group shadow-lg">
                <div className="flex items-center">
                  <Smartphone className="w-5 h-5 mr-4 text-[#1DB954]" />
                  <span>Continue with Phone</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0" />
              </button>

              <div className="py-4 flex items-center gap-4">
                <div className="h-[1px] flex-1 bg-white/5"></div>
                <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">OR</span>
                <div className="h-[1px] flex-1 bg-white/5"></div>
              </div>

              <button
                onClick={handleSpotifyLogin}
                className="w-full flex items-center justify-center bg-[#1DB954] hover:bg-[#1ed760] hover:scale-[1.02] active:scale-95 transition-all rounded-full py-5 px-8 text-xs font-black text-black shadow-[0_15px_30px_rgba(29,185,84,0.3)] uppercase tracking-widest">
                <Music className="w-5 h-5 mr-3" />
                <span>Log in with Spotify</span>
              </button>
            </div>
          </div>
        )}

        {(loginStep === "EMAIL" || loginStep === "PHONE") && (
          <div className="animate-slide-up">
            <button onClick={() => handleNextStep("CHOICE")} className="flex items-center text-white/40 hover:text-white transition-colors mb-8 group">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              <span className="text-xs font-bold uppercase tracking-widest">Back</span>
            </button>
            
            <h2 className="text-white font-black text-3xl mb-4 tracking-tighter leading-none">
              {loginStep === "EMAIL" ? "What's your email?" : "Phone number?"}
            </h2>
            <p className="text-white/40 text-sm mb-8 font-medium">We'll send you a secure login code.</p>

            <div className="space-y-6">
              <div className="relative group">
                {loginStep === "EMAIL" ? (
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-[#1DB954] transition-colors" />
                ) : (
                  <Smartphone className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-[#1DB954] transition-colors" />
                )}
                <input
                  type={loginStep === "EMAIL" ? "email" : "tel"}
                  value={loginStep === "EMAIL" ? email : phone}
                  onChange={(e) => loginStep === "EMAIL" ? setEmail(e.target.value) : setPhone(e.target.value)}
                  placeholder={loginStep === "EMAIL" ? "name@example.com" : "+1 (555) 000-0000"}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white outline-none focus:border-[#1DB954] focus:ring-1 focus:ring-[#1DB954]/50 transition-all font-medium"
                />
              </div>

              <button
                onClick={() => handleNextStep("OTP")}
                className="w-full bg-white text-black font-black py-5 rounded-full text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl">
                Send Code
              </button>
            </div>
          </div>
        )}

        {loginStep === "OTP" && (
          <div className="animate-slide-up text-center">
            <button onClick={() => handleNextStep(email ? "EMAIL" : "PHONE")} className="flex items-center text-white/40 hover:text-white transition-colors mb-8 group mx-auto">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              <span className="text-xs font-bold uppercase tracking-widest">Edit {email ? "Email" : "Phone"}</span>
            </button>

            <h2 className="text-white font-black text-3xl mb-4 tracking-tighter leading-none">Enter Code</h2>
            <p className="text-white/40 text-sm mb-10 font-medium">A 6-digit code was sent to {email || phone}</p>

            <div className="flex justify-between gap-2 mb-10">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  id={`otp-${idx}`}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  className="w-12 h-16 bg-white/5 border border-white/10 rounded-xl text-center text-2xl font-black text-[#1DB954] outline-none focus:border-[#1DB954] focus:ring-2 focus:ring-[#1DB954]/20 transition-all"
                />
              ))}
            </div>

            <button
              onClick={verifyOtp}
              disabled={otp.some(d => !d)}
              className="w-full bg-[#1DB954] text-black font-black py-5 rounded-full text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-[0_15px_30px_rgba(29,185,84,0.3)] disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed">
              Verify & Login
            </button>

            <p className="mt-8 text-white/20 text-xs font-bold">
              Didn't get a code? <span className="text-white/40 hover:text-white cursor-pointer underline transition-colors">Resend</span>
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-14 text-center border-t border-white/5 pt-8">
          <p className="text-white/20 text-[9px] font-black uppercase tracking-[0.3em] leading-relaxed">
            Secure Authentication · AI Security Powered
          </p>
        </div>
      </div>

      <style>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-slide-up { animation: slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in { animation: fade-in 0.8s ease-out forwards; }
      `}</style>
    </div>
  );
}
