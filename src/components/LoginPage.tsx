import { useState } from "react";
import { 
  Mail, 
  Lock, 
  Sparkles, 
  ArrowRight, 
  User, 
  Video, 
  Chrome, 
  Github, 
  Layers, 
  ShieldCheck, 
  Eye, 
  EyeOff,
  Flame,
  Clock,
  Zap,
  Star
} from "lucide-react";
import { motion } from "motion/react";

interface LoginPageProps {
  onLoginSuccess: (user: { email: string; name: string; avatarUrl?: string }) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setError("Please key in your email address or username.");
      return;
    }

    const isAdminLogin = normalizedEmail.toLowerCase() === "admin" && password === "1234";

    if (!isAdminLogin) {
      if (!password || password.length < 5) {
        setError("Password must have at least 5 characters.");
        return;
      }
    }

    if (isRegistering && !name) {
      setError("Please tell us your creator alias (Name).");
      return;
    }

    setIsLoading(true);

    // Simulate database lookup / creation keying off localStorage
    setTimeout(() => {
      setIsLoading(false);
      
      let resolvedName = isRegistering ? name : normalizedEmail.split("@")[0];
      if (normalizedEmail.toLowerCase() === "admin") {
        resolvedName = "Admin Creator";
      }
      
      // Save simulated credentials
      const savedAccounts = JSON.parse(localStorage.getItem("creatorsync_accounts") || "[]");
      
      if (!isAdminLogin) {
        if (isRegistering) {
          // Sign-up flow
          const exists = savedAccounts.some((acc: any) => acc.email.toLowerCase() === normalizedEmail.toLowerCase());
          if (exists) {
            setError("This email is already registered. Try logging in!");
            return;
          }
          
          savedAccounts.push({ email: normalizedEmail, name: resolvedName, password });
          localStorage.setItem("creatorsync_accounts", JSON.stringify(savedAccounts));
        } else {
          // Sign-in flow
          const exists = savedAccounts.find((acc: any) => acc.email.toLowerCase() === normalizedEmail.toLowerCase());
          
          // Let them log in automatically if it is a new local test, or validate if password matches
          if (exists && exists.password !== password) {
            setError("Incorrect credential password. Try again or login as test.");
            return;
          }
        }
      }

      onLoginSuccess({
        email: normalizedEmail,
        name: resolvedName,
        avatarUrl: normalizedEmail.toLowerCase() === "admin" 
          ? "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80" 
          : `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(resolvedName)}`
      });
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
      
      {/* Visual Ambient Grid / Orbs background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_40%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(16,185,129,0.12),transparent_40%)] pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/25 to-transparent pointer-events-none" />

      {/* Brand Header */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl overflow-hidden bg-white border border-slate-800 p-0.5 shadow-lg flex items-center">
            <img
              src="/src/assets/images/creator_sync_logo_1781845157459.jpg"
              alt="CreatorSync Logo"
              className="h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <span className="text-sm font-extrabold tracking-wider text-slate-100 uppercase font-mono">
              CreatorSync <span className="text-[9px] bg-indigo-950 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20">Studio</span>
            </span>
            <p className="text-[9px] text-emerald-400 font-bold font-mono tracking-tight lowercase">
              organize your past, predict your future
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
          <span className="flex items-center gap-1.5 bg-slate-900 border border-slate-850 px-3 py-1 rounded-full text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            V3.5 Engine Ready
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-900/40 border border-slate-850/80 p-6 sm:p-8 rounded-3xl backdrop-blur-xl shadow-2xl relative">
          
          {/* Left Hero Column */}
          <div className="lg:col-span-6 space-y-6 lg:pr-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20 text-xs font-mono font-bold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>THE MISSING MIDDLE SOLUTION</span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl font-black font-sans tracking-tight text-white leading-tight">
              Predict your <span className="text-indigo-400 bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">future velocity</span> using raw past assets
            </h1>

            <p className="text-xs sm:text-sm text-slate-350 leading-relaxed max-w-md mx-auto lg:mx-0">
              Unlike classical storage boxes or timeline editors, CreatorSync scans visual backlog, auto-categorizes scene features, and instantly pairs clips with active internet trending sounds.
            </p>

            {/* Micro Feature badges */}
            <div className="grid grid-cols-2 gap-3.5 pt-2 max-w-md mx-auto lg:mx-0">
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-850 text-left space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] font-mono uppercase font-black tracking-wider">SECURE SYNC</span>
                </div>
                <p className="text-[10px] text-slate-450 font-mono leading-tight">Instant local fallback identity encryption.</p>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-850 text-left space-y-1">
                <div className="flex items-center gap-1.5 text-indigo-400">
                  <Flame className="w-4 h-4 shrink-0 animate-pulse" />
                  <span className="text-[10px] font-mono uppercase font-black tracking-wider">TRENDING PAIR</span>
                </div>
                <p className="text-[10px] text-slate-450 font-mono leading-tight">Matches old footage with viral metadata loops.</p>
              </div>
            </div>


          </div>

          {/* Right Column Auth Form */}
          <div className="lg:col-span-6 bg-slate-950 border border-slate-850 p-6 sm:p-8 rounded-2.5xl shadow-xl space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-white">
                {isRegistering ? "Unleash Creator Velocity" : "Welcome back, Creator"}
              </h2>
              <p className="text-xs text-slate-450 mt-1">
                {isRegistering 
                  ? "Access auto-categorization and smart contextual search instantly." 
                  : "Sign in to start organizing your footage archives against virality cycles."}
              </p>
            </div>

            {/* Error banner */}
            {error && (
              <div className="bg-red-950/30 border border-red-500/20 text-red-400 text-xs px-3.5 py-2.5 rounded-xl font-mono leading-relaxed">
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegistering && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-450 uppercase font-black tracking-wider">Creator Alias Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. John Jon"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-850 hover:border-slate-800 focus:border-indigo-500 text-xs px-10 py-3 rounded-xl focus:outline-none transition text-slate-100 font-mono"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-450 uppercase font-black tracking-wider">Email or Username</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="creator@creatorsync.com or 'admin'"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-850 hover:border-slate-800 focus:border-indigo-500 text-xs px-10 py-3 rounded-xl focus:outline-none transition text-slate-100 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-450 uppercase font-black tracking-wider">Security Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-850 hover:border-slate-800 focus:border-indigo-500 text-xs px-10 py-3 rounded-xl focus:outline-none transition text-slate-100 font-mono"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-2.5 p-1 hover:text-slate-200 text-slate-500 transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Login / Setup trigger buttons */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3 rounded-xl transition duration-150 flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Synchronizing Core...</span>
                  </>
                ) : (
                  <>
                    <span>{isRegistering ? "Register Creator Account" : "Access Workspace Studio"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="border-t border-slate-850/60 pt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setIsRegistering(!isRegistering);
                }}
                className="text-xs text-slate-400 hover:text-indigo-400 transition cursor-pointer font-mono"
              >
                {isRegistering 
                  ? "Already have an account? Sign in here" 
                  : "New to the Studio? Register free account here"}
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* Footer copyright */}
      <footer className="py-6 border-t border-slate-900 max-w-7xl mx-auto w-full px-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
        <span>© 2026 CreatorSync. Organize your past, predict your future</span>
        <div className="flex items-center gap-4 font-mono">
          <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Identity Protected</span>
          <span className="text-slate-600">|</span>
          <span>Terms & Agreement</span>
        </div>
      </footer>

    </div>
  );
}
