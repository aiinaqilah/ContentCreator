import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Music, 
  Play, 
  Pause, 
  Search, 
  SlidersHorizontal, 
  Check, 
  Copy, 
  Sparkles, 
  Clock, 
  Flame, 
  Disc, 
  Volume2,
  Headphones,
  Sliders,
  Maximize2,
  FolderOpen,
  ArrowRight,
  TrendingUp,
  Tag,
  AlertCircle
} from "lucide-react";
import { ContentIdea } from "../types";

export interface TrendingSound {
  id: string;
  title: string;
  artist: string;
  platform: "tiktok" | "reels" | "youtube";
  bpm: number;
  trendIntensity: number; // e.g. 480 representing +480%
  videoCount: string; // e.g. "1.8M"
  duration: string;
  mood: "Hype" | "Aesthetic Lofi" | "Synthwave" | "Chill" | "Cinematic";
  tags: string[];
  vibeDescription: string;
}

interface TrendingMusicProps {
  ideas: ContentIdea[];
  onUpdateIdeaContent: (id: string, updatedFields: Partial<ContentIdea>) => void;
  onAddIdea?: (newIdea: ContentIdea) => void;
}

const INITIAL_TRENDS: TrendingSound[] = [
  {
    id: "sound_1",
    title: "Starlight Oasis",
    artist: "Astro Drift",
    platform: "reels",
    bpm: 112,
    trendIntensity: 430,
    videoCount: "1.4M",
    duration: "0:28",
    mood: "Aesthetic Lofi",
    tags: ["vlog", "soft-transition", "morning-routine"],
    vibeDescription: "Dreamy organic keys mixed with cozy retro grain. Inspires relaxing aesthetics, workspace setups, and deep-focus unboxings."
  },
  {
    id: "sound_2",
    title: "Cyberpunk Horizon",
    artist: "Neon Shift",
    platform: "tiktok",
    bpm: 134,
    trendIntensity: 680,
    videoCount: "3.2M",
    duration: "0:15",
    mood: "Synthwave",
    tags: ["gaming", "dynamic-cut", "beatdrop"],
    vibeDescription: "High-octane synth bass with retro futuristic beats. Best suited for desk tours, ultimate tech builds, and high-contrast night loops."
  },
  {
    id: "sound_3",
    title: "Phonk Overloading",
    artist: "DJ Shadowbeat",
    platform: "tiktok",
    bpm: 128,
    trendIntensity: 890,
    videoCount: "4.5M",
    duration: "0:21",
    mood: "Hype",
    tags: ["drift", "gym-motivation", "unboxing"],
    vibeDescription: "Aggressive cowbells and deep sub frequencies. Explodes in workout clips, glow-ups, high-intensity transition cuts, and car vlogs."
  },
  {
    id: "sound_4",
    title: "Sunset Coffee",
    artist: "Lofi Cuddle",
    platform: "youtube",
    bpm: 78,
    trendIntensity: 180,
    videoCount: "680k",
    duration: "0:45",
    mood: "Chill",
    tags: ["tutorial", "aesthetic", "aesthetic-vlog"],
    vibeDescription: "Melancholic acoustic guitar strings and vinyl noise. Crafted for cozy cooking tutorials, slow-paced diaries, and quiet programming sessions."
  },
  {
    id: "sound_5",
    title: "Ascending Echoes",
    artist: "Orchestra Nova",
    platform: "reels",
    bpm: 90,
    trendIntensity: 310,
    videoCount: "1.1M",
    duration: "0:30",
    mood: "Cinematic",
    tags: ["storytime", "cinematic", "epic-transition"],
    vibeDescription: "Grand celestial string crescendos. Amplifies emotional narrative vlogs, profound quotes, storytelling hooks, or panoramic nature drones."
  },
  {
    id: "sound_6",
    title: "Pixel Party Bounce",
    artist: "Chiptune Club",
    platform: "youtube",
    bpm: 132,
    trendIntensity: 240,
    videoCount: "820k",
    duration: "0:12",
    mood: "Hype",
    tags: ["comedy", "reaction", "quick-cut"],
    vibeDescription: "Bouncy vintage 8-bit retro gaming loops. Perfect for satisfying transitions, funny meme stories, text bubble animations, and fail compilations."
  },
  {
    id: "sound_7",
    title: "Elysium Whispers",
    artist: "Chrome Kid",
    platform: "reels",
    bpm: 118,
    trendIntensity: 520,
    videoCount: "2.1M",
    duration: "0:24",
    mood: "Aesthetic Lofi",
    tags: ["ootd", "aesthetic", "skincare"],
    vibeDescription: "Sophisticated futuristic lounge pads and airy jazz beats. Perfect for outfit rotations, minimalist beauty routines, and design showcases."
  }
];

export default function TrendingMusic({ 
  ideas, 
  onUpdateIdeaContent,
  onAddIdea 
}: TrendingMusicProps) {
  const [sounds] = useState<TrendingSound[]>(INITIAL_TRENDS);
  
  // Audios Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState<"all" | "tiktok" | "reels" | "youtube">("all");
  const [selectedMood, setSelectedMood] = useState<"all" | "Hype" | "Aesthetic Lofi" | "Synthwave" | "Chill" | "Cinematic">("all");
  const [selectedIntensity, setSelectedIntensity] = useState<"all" | "explosive" | "rising">("all");

  // Simulated Player state
  const [activeTrackId, setActiveTrackId] = useState<string | null>("sound_1");
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(35); // 0 to 100
  const [speedModifier, setSpeedModifier] = useState<"normal" | "spedup" | "slowed" | "nightcore">("normal");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Linking properties
  const [selectedIdeaIdForLink, setSelectedIdeaIdForLink] = useState<string>("");
  const [newIdeaTitle, setNewIdeaTitle] = useState("");
  const [showDirectCreatorPanel, setShowDirectCreatorPanel] = useState(false);

  // Simulated VU meter bars
  const [eqHeights, setEqHeights] = useState<number[]>([15, 25, 40, 20, 10, 30, 45, 15, 25, 50, 35, 15, 30, 10, 20]);

  const activeTrack = sounds.find(s => s.id === activeTrackId) || sounds[0];

  // Simulated playback interval
  useEffect(() => {
    let playTimer: any = null;
    let eqTimer: any = null;

    if (isPlaying) {
      // Progress increment
      playTimer = setInterval(() => {
        setPlaybackProgress(prev => {
          if (prev >= 100) {
            return 0; // Loop around
          }
          const speedStep = 
            speedModifier === "spedup" ? 2.5 : 
            speedModifier === "nightcore" ? 3.5 : 
            speedModifier === "slowed" ? 1.2 : 1.8;
          return Math.min(100, prev + speedStep);
        });
      }, 350);

      // Audio Spectrum Visualizer pulse
      eqTimer = setInterval(() => {
        setEqHeights(prev => prev.map(() => Math.floor(Math.random() * 50) + 12));
      }, 120);
    } else {
      clearInterval(playTimer);
      clearInterval(eqTimer);
      // Decay visualizer bars down
      setEqHeights(prev => prev.map(h => Math.max(10, h - 5)));
    }

    return () => {
      clearInterval(playTimer);
      clearInterval(eqTimer);
    };
  }, [isPlaying, speedModifier]);

  // Hook up initial selector ideas when ideas change
  useEffect(() => {
    if (ideas && ideas.length > 0 && !selectedIdeaIdForLink) {
      setSelectedIdeaIdForLink(ideas[0].id);
    }
  }, [ideas]);

  const handleTogglePlay = (trackId: string) => {
    if (activeTrackId === trackId) {
      setIsPlaying(!isPlaying);
    } else {
      setActiveTrackId(trackId);
      setIsPlaying(true);
      setPlaybackProgress(0);
    }
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleCopyTag = (tagName: string) => {
    navigator.clipboard.writeText(`#${tagName}`);
    triggerToast(`Hashtag #${tagName} copied to clipboard!`);
  };

  // Speed descriptions for display
  const getSpeedDsc = () => {
    switch (speedModifier) {
      case "spedup":
        return "Sped-Up Trend (+1.25x) — Amplifies high-retention energy and sudden cuts.";
      case "slowed":
        return "Slowed & Reverb (0.8x) — Produces premium cinematic mood or moody aesthetic luxury.";
      case "nightcore":
        return "Nightcore Hyper (+1.4x) — Best suited for energetic gaming, memes, and chaotic transitions.";
      default:
        return "Standard Soundtrack (1.0x) — Clean studio fidelity.";
    }
  };

  // Link selected sound directly to user pipeline ideas
  const handleLinkToPipeline = () => {
    if (!activeTrack) return;
    
    // Format modifier pitch text
    let modificationText = "";
    if (speedModifier === "spedup") modificationText = " (Sped-Up Viral Cut)";
    if (speedModifier === "slowed") modificationText = " (Slowed & Reverb Aesthetic Mix)";
    if (speedModifier === "nightcore") modificationText = " (Nightcore High-Pitch Remix)";

    const completeSoundtrackText = `🎵 [Audio Sync: "${activeTrack.title}" by ${activeTrack.artist}${modificationText}]`;

    if (selectedIdeaIdForLink) {
      const targetIdea = ideas.find(i => i.id === selectedIdeaIdForLink);
      if (targetIdea) {
        // Prepend to script outline
        const updatedOutline = `${completeSoundtrackText}\n\n${targetIdea.scriptOutline}`;
        onUpdateIdeaContent(targetIdea.id, {
          scriptOutline: updatedOutline,
          tags: [...new Set([...targetIdea.tags, ...activeTrack.tags, "audio-sync"])]
        });
        triggerToast(`Sound soundtrack linked successfully to script: "${targetIdea.title}"!`);
      }
    } else {
      // No active script or want custom setup - trigger creation of new script draft!
      if (onAddIdea) {
        const generatedIdea: ContentIdea = {
          id: "idea_" + Date.now(),
          title: `Trend Concept: ${activeTrack.title}`,
          description: `Viral draft curated around the trending track "${activeTrack.title}" (${activeTrack.videoCount} uses).`,
          platform: activeTrack.platform,
          hook: `🎬 Speaker stands still while background transition pops to the tempo. Voiceover: 'Stop scrolling if you want to fix your ${activeTrack.tags[0] || "setup"}...'`,
          scriptOutline: `${completeSoundtrackText}\n\n🎬 Intended Flow: Synchronize scene switches on the beat drop. Highlight 3 quick steps in rhythmic pacing. Add overlay templates.`,
          tags: [...activeTrack.tags, "sync-vibe", "trending"],
          status: "concept",
          autoGenerated: true,
          dateCreated: new Date().toISOString().split("T")[0]
        };
        onAddIdea(generatedIdea);
        setSelectedIdeaIdForLink(generatedIdea.id);
        triggerToast(`Created new script concept incorporating "${activeTrack.title}"!`);
      } else {
        triggerToast("Please create a script draft in the Pipeline Kanban page first.");
      }
    }
  };

  const handleCreateNewIdeaOnTheFly = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdeaTitle.trim() || !onAddIdea) return;

    let modificationText = "";
    if (speedModifier === "spedup") modificationText = " (Sped-Up Cut)";
    if (speedModifier === "slowed") modificationText = " (Slowed & Reverb Mix)";

    const generatedIdea: ContentIdea = {
      id: "idea_" + Date.now(),
      title: newIdeaTitle,
      description: `Aesthetic short script utilizing trending audio "${activeTrack.title}"`,
      platform: activeTrack.platform,
      hook: `🎬 [Intro Beat synchronized] Start with a high-energy focal frame.`,
      scriptOutline: `🎵 [Background Audio: "${activeTrack.title}" by ${activeTrack.artist}${modificationText}]\n\n🎬 Scene 1 (0-4s): Capture attention on the beat rise.\n🎬 Scene 2 (4-11s): Transition on the snare. Speak content.\n🎬 Scene 3 (11-15s): Call-to-action on the closing loop.`,
      tags: [...activeTrack.tags, "direct-sync"],
      status: "concept",
      autoGenerated: true,
      dateCreated: new Date().toISOString().split("T")[0]
    };

    onAddIdea(generatedIdea);
    setNewIdeaTitle("");
    setShowDirectCreatorPanel(false);
    setSelectedIdeaIdForLink(generatedIdea.id);
    triggerToast(`Added custom script prototype "${generatedIdea.title}"!`);
  };

  // Perform Filtering
  const filteredSounds = sounds.filter(sound => {
    const matchesSearch = sound.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      sound.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sound.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      
    const matchesPlatform = selectedPlatform === "all" || sound.platform === selectedPlatform;
    const matchesMood = selectedMood === "all" || sound.mood === selectedMood;
    
    let matchesIntensity = true;
    if (selectedIntensity === "explosive") {
      matchesIntensity = sound.trendIntensity >= 500;
    } else if (selectedIntensity === "rising") {
      matchesIntensity = sound.trendIntensity < 500 && sound.trendIntensity >= 200;
    }

    return matchesSearch && matchesPlatform && matchesMood && matchesIntensity;
  });

  const renderPlatformBadge = (platform: "tiktok" | "reels" | "youtube") => {
    switch (platform) {
      case "tiktok":
        return <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-black border border-slate-800 text-white font-bold">TikTok</span>;
      case "reels":
        return <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-gradient-to-tr from-purple-600 via-pink-500 to-yellow-500 text-white font-bold">Reel</span>;
      default:
        return <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-red-600 text-white font-bold">Shorts</span>;
    }
  };

  return (
    <div id="trending-music-section" className="space-y-6">
      
      {/* Toast Alert Popup */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-indigo-600 text-white border border-indigo-500 rounded-2xl px-5 py-3 text-xs font-mono font-bold shadow-2xl flex items-center gap-2.5"
          >
            <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP HEADER & ANALYTICS BAR */}
      <div className="bg-slate-900 border border-slate-850 p-6 rounded-3xl relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest font-extrabold shadow-sm">
              <TrendingUp className="w-3.5 h-3.5" /> Live Viral Index Active
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-100 tracking-tight font-sans">
              Trending Sounds & Audio Suite
            </h2>
            <p className="text-xs text-slate-400 font-mono leading-relaxed max-w-xl">
              Curation indices computed from regional short-form platforms. Apply speed changes, simulate live tempo frequencies, and link background sounds directly into active pipeline outlines.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-slate-950/60 p-3.5 border border-slate-850 rounded-2xl shrink-0 text-left">
            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold block">HOT INDEX RATE</span>
              <span className="text-lg font-black text-rose-500 font-mono">+890% Max</span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold block">INTEGRATION STATUS</span>
              <span className="text-xs text-indigo-400 font-bold font-mono">Real-Time Core</span>
            </div>
          </div>
        </div>
      </div>

      {/* CONTROLS BARS: FILTERS */}
      <div className="bg-slate-900/60 border border-slate-850 p-5 rounded-3xl space-y-4">
        
        {/* Row 1: Search & Platform filter & Intensity */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          
          {/* Quick Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search trending sound titles, authors or vibe tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 pl-10 pr-4 py-3 rounded-2xl border border-slate-800 focus:outline-none focus:border-indigo-500 transition font-mono placeholder-slate-600"
            />
          </div>

          {/* Platform Switches */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-805 rounded-2xl select-none text-xs font-mono font-bold shrink-0">
            <button
              onClick={() => setSelectedPlatform("all")}
              className={`px-3 py-1.5 rounded-xl transition ${
                selectedPlatform === "all" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-slate-205"
              }`}
            >
              All platforms
            </button>
            <button
              onClick={() => setSelectedPlatform("tiktok")}
              className={`px-3 py-1.5 rounded-xl transition ${
                selectedPlatform === "tiktok" ? "bg-black border border-slate-800 text-white" : "text-slate-400 hover:text-slate-205"
              }`}
            >
              TikTok
            </button>
            <button
              onClick={() => setSelectedPlatform("reels")}
              className={`px-3 py-1.5 rounded-xl transition ${
                selectedPlatform === "reels" ? "bg-gradient-to-tr from-purple-600 to-pink-500 text-white" : "text-slate-400 hover:text-slate-205"
              }`}
            >
              Instagram
            </button>
            <button
              onClick={() => setSelectedPlatform("youtube")}
              className={`px-3 py-1.5 rounded-xl transition ${
                selectedPlatform === "youtube" ? "bg-red-650 text-white" : "text-slate-400 hover:text-slate-205"
              }`}
            >
              Shorts
            </button>
          </div>

        </div>

        {/* Row 2: Mood categories & Intensity Filter */}
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-900/60 pt-4">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-extrabold mr-1">Vibe Category:</span>
          
          {(["all", "Hype", "Aesthetic Lofi", "Synthwave", "Chill", "Cinematic"] as const).map((mood) => (
            <button
              key={mood}
              onClick={() => setSelectedMood(mood)}
              className={`text-xs font-mono font-medium px-3.5 py-1.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                selectedMood === mood
                  ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400 font-bold"
                  : "bg-slate-950/40 border-slate-850 text-slate-450 hover:text-slate-200 hover:border-slate-800"
              }`}
            >
              {mood === "all" ? "All Vibes" : mood}
            </button>
          ))}

          {/* Intensity toggler */}
          <div className="ml-auto inline-flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-850 rounded-2xl shrink-0 select-none text-[11px] font-mono">
            <button
              onClick={() => setSelectedIntensity("all")}
              className={`px-3 py-1.5 rounded-xl transition font-bold cursor-pointer ${
                selectedIntensity === "all" ? "bg-slate-800 text-slate-200" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              All Indices
            </button>
            <button
              onClick={() => setSelectedIntensity("explosive")}
              className={`px-3 py-1.5 rounded-xl transition font-bold flex items-center gap-1 cursor-pointer ${
                selectedIntensity === "explosive" ? "bg-rose-955 border border-rose-500/20 text-rose-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-rose-500" /> Explosive (+500%)
            </button>
            <button
              onClick={() => setSelectedIntensity("rising")}
              className={`px-3 py-1.5 rounded-xl transition font-bold cursor-pointer ${
                selectedIntensity === "rising" ? "bg-indigo-955 text-indigo-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Rising (+200%)
            </button>
          </div>

        </div>

      </div>

      {/* CORE WORKSPACE CONTENT: SPLIT SCREEN (Playing Track / Customizer Control Board vs Music List) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COMPONENT COLUMN (5/12): THE EXPANDED ACTIVE MUSIC MIXER DECK */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-6 shadow-xl sticky top-4">
          
          <div className="flex items-center justify-between border-b border-slate-850 pb-4">
            <h3 className="text-xs uppercase font-extrabold font-mono text-slate-400 tracking-wider flex items-center gap-1.5">
              <Disc className={`w-4 h-4 text-indigo-400 ${isPlaying ? "animate-spin" : ""}`} /> ACTIVE AUDIO MIX DECK
            </h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase bg-slate-950 px-2 py-1 rounded-full border border-slate-800">
              Fidelity: 48kHz
            </span>
          </div>

          {/* Main Visual Vinyl/Cover Frame */}
          <div className="bg-slate-950 rounded-2xl p-5 border border-slate-850 relative overflow-hidden group">
            
            {/* Visual Equalizer Bars Pulsating Beats */}
            <div className="absolute inset-0 flex items-end justify-center gap-[4px] px-8 py-4 opacity-10 bg-slate-950/20 pointer-events-none">
              {eqHeights.map((ht, idx) => (
                <div 
                  key={idx} 
                  style={{ height: `${ht}%` }} 
                  className="w-1.5 bg-gradient-to-t from-indigo-500 via-rose-500 to-indigo-500 rounded-full transition-all duration-100 ease-out"
                />
              ))}
            </div>

            <div className="relative z-10 flex flex-col items-center text-center space-y-4 py-3">
              
              {/* Spinning Disc visualizer */}
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 rounded-full flex items-center justify-center shadow-2xl relative border-2 border-slate-805 overflow-hidden group-hover:scale-105 transition-all duration-300">
                  
                  {/* Outer audio lines */}
                  <div className={`absolute inset-1.5 border border-dashed border-indigo-500/25 rounded-full ${isPlaying ? "animate-spin" : ""}`} style={{ animationDuration: "12s" }} />
                  <div className={`absolute inset-4 border border-indigo-500/10 rounded-full ${isPlaying ? "animate-spin" : ""}`} style={{ animationDuration: "6s" }} />

                  {/* Audio Icon placeholder */}
                  <Music className="w-8 h-8 text-indigo-400" />
                </div>
                
                {/* Simulated playing status indicator badge */}
                {isPlaying && (
                  <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-white border border-slate-950 p-1 rounded-full text-xs shadow animate-pulse">
                    <Check className="w-3.5 h-3.5 font-extrabold" />
                  </span>
                )}
              </div>

              <div>
                <div className="flex items-center justify-center gap-2">
                  <h4 className="text-base font-extrabold text-slate-100 uppercase tracking-tight line-clamp-1">{activeTrack.title}</h4>
                  {renderPlatformBadge(activeTrack.platform)}
                </div>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{activeTrack.artist} • {activeTrack.bpm} BPM</p>
                
                {/* Active Sound Tags */}
                <div className="flex flex-wrap justify-center gap-1.5 mt-3">
                  {activeTrack.tags.map((tag, i) => (
                    <button
                      key={i}
                      onClick={() => handleCopyTag(tag)}
                      className="text-[10px] font-mono text-indigo-300 bg-indigo-950/40 border border-indigo-900/45 px-2 py-0.5 rounded-full hover:bg-indigo-900/60 transition group flex items-center gap-1"
                      title="Copy Hashtag shortcut"
                    >
                      <span>#{tag}</span>
                      <Copy className="w-2.5 h-2.5 text-indigo-500 group-hover:text-indigo-300" />
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* SPEED / MODIFIER PILOT PANEL */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" /> SPEED & PITCH MODIFIER
              </label>
              <span className="text-[10px] font-mono text-amber-400 uppercase font-black tracking-widest bg-amber-950/20 border border-amber-900/25 px-2 py-0.5 rounded">
                Remix Vibe Generator
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-850">
              {[
                { id: "normal", label: "Studio (1x)" },
                { id: "spedup", label: "Sped Up" },
                { id: "slowed", label: "Slow & Reverb" },
                { id: "nightcore", label: "Nightcore" }
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setSpeedModifier(opt.id as any);
                    triggerToast(`Sound set to ${opt.label} modification.`);
                  }}
                  className={`py-2 text-[10px] font-mono font-bold rounded-xl transition text-center cursor-pointer ${
                    speedModifier === opt.id
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Live modification description */}
            <p className="text-[10px] text-slate-500 font-mono italic px-1 flex items-start gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
              <span>{getSpeedDsc()}</span>
            </p>
          </div>

          {/* MASTER TIMELINE DECK PLAYER */}
          <div className="bg-slate-950/60 border border-slate-850/80 p-4 rounded-2xl space-y-3">
            
            {/* Waveform timeline preview */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0:{(Math.floor((playbackProgress * 15) / 100)).toString().padStart(2, '0')}</span>
                <span>Active Duration: {activeTrack.duration}</span>
              </div>
              
              {/* Simulated timeline seek slider */}
              <div 
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const pct = Math.round((x / rect.width) * 100);
                  setPlaybackProgress(pct);
                }}
                className="h-2 bg-slate-800 rounded-full overflow-hidden relative cursor-pointer group"
              >
                <div 
                  className="bg-indigo-500 h-full rounded-full transition-all duration-300 relative" 
                  style={{ width: `${playbackProgress}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full scale-0 group-hover:scale-100 transition-all" />
                </div>
              </div>
            </div>

            {/* Audio Action row */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-10 h-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg shadow-indigo-600/20 transform active:scale-95"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 font-extrabold fill-current" />
                  ) : (
                    <Play className="w-4 h-4 font-extrabold fill-current ml-0.5" />
                  )}
                </button>
                <div>
                  <p className="text-xs font-mono font-extrabold text-slate-200 uppercase">
                    {isPlaying ? "Simulating Streaming Feed" : "Ready to Stream"}
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Trend Intensity: <span className="text-emerald-400 font-bold">+{activeTrack.trendIntensity}% spike</span>
                  </p>
                </div>
              </div>

              {/* Video usage indicator */}
              <div className="text-right font-mono text-slate-400">
                <p className="text-[10px] text-slate-500">CURATED REACH</p>
                <p className="text-xs font-bold text-slate-200 flex items-center gap-1">
                  <Headphones className="w-3.5 h-3.5 text-indigo-400" /> {activeTrack.videoCount} active videos
                </p>
              </div>
            </div>

          </div>

          {/* ACTIVE SYNC TO PIPELINE LOADER */}
          <div className="border-t border-slate-800 pt-5 space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-extrabold flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-indigo-400" /> SYNC TO SCRIPT PIPELINE
              </label>
              <p className="text-[10px] text-slate-405 font-mono">
                Inject this configured audio track as the recommended sound theme directly into any script concept workspace.
              </p>
            </div>

            {showDirectCreatorPanel ? (
              <form onSubmit={handleCreateNewIdeaOnTheFly} className="space-y-3 bg-slate-950 p-3.5 rounded-2xl border border-slate-850">
                <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Quick Script Blueprint Title:</p>
                <input
                  type="text"
                  placeholder="e.g. Minimalist Keyboard Review Setup Draft"
                  value={newIdeaTitle}
                  onChange={(e) => setNewIdeaTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  required
                />
                <div className="flex gap-2 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setShowDirectCreatorPanel(false)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 py-2 rounded-xl text-slate-350 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 py-2 rounded-xl text-white font-bold cursor-pointer"
                  >
                    Confirm & Sync
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-2.5">
                {ideas && ideas.length > 0 ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={selectedIdeaIdForLink}
                      onChange={(e) => setSelectedIdeaIdForLink(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-805 rounded-2xl p-3 text-xs text-slate-250 font-mono focus:outline-none focus:border-indigo-500"
                    >
                      {ideas.map((idea) => (
                        <option key={idea.id} value={idea.id} className="bg-slate-900 text-slate-200">
                          🎯 {idea.title} ({idea.status})
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleLinkToPipeline}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold px-4 py-3 rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/15"
                    >
                      Sync Now <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center p-3 bg-slate-950 rounded-2xl border border-slate-850">
                    <p className="text-[10px] text-slate-500 font-mono">No scripts are currently drafted inside your pipeline kanban.</p>
                  </div>
                )}

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setShowDirectCreatorPanel(true)}
                    className="text-[10px] text-indigo-400 hover:text-indigo-305 font-mono underline font-bold focus:outline-none cursor-pointer"
                  >
                    + Draft entirely new script around this sound from scratch
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* RIGHT MUSIC LIST COLUMN (7/12): COMPREHENSIVE FILTERED SCROLLER INDEX */}
        <div className="lg:col-span-7 space-y-4">
          
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs uppercase font-extrabold font-mono text-slate-550 tracking-wider">
              SUGGESTED MUSIC CATALOG ({filteredSounds.length} TRACKS FOUND)
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">
              Ordered by viral spike momentum
            </span>
          </div>

          <div className="space-y-3">
            {filteredSounds.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/30 border border-slate-850 rounded-3xl">
                <Music className="w-12 h-12 text-slate-705 mx-auto mb-3" />
                <p className="text-xs font-mono text-slate-400 uppercase font-bold">No tracks match your current active filters</p>
                <p className="text-[11px] text-slate-550 max-w-xs mx-auto mt-1 font-mono leading-relaxed">
                  Try clearing the search query bar or resetting the platform and style category matrices to include wider margins.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedPlatform("all");
                    setSelectedMood("all");
                    setSelectedIntensity("all");
                  }}
                  className="mt-4 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-350 px-4 py-2 rounded-xl border border-slate-750"
                >
                  CLEAR ALL ACTIVE SUITE FILTERS
                </button>
              </div>
            ) : (
              filteredSounds.map((item) => {
                const isSelected = activeTrackId === item.id;
                const isSelectedPlaying = isSelected && isPlaying;

                return (
                  <div
                    key={item.id}
                    className={`border rounded-2xl p-4.5 transition-all duration-200 cursor-pointer text-left ${
                      isSelected 
                        ? "border-indigo-550 bg-slate-900/80 shadow-md ring-2 ring-indigo-500/5"
                        : "border-slate-800bg-slate-950/40 bg-slate-950 hover:border-slate-700 hover:bg-slate-900/30"
                    }`}
                    onClick={() => {
                      setActiveTrackId(item.id);
                      setPlaybackProgress(0);
                    }}
                  >
                    <div className="flex flex-col sm:flex-row items-start gap-4 sm:justify-between">
                      
                      {/* Play Action Container */}
                      <div className="flex items-start gap-3.5 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePlay(item.id);
                          }}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                            isSelectedPlaying
                              ? "bg-rose-600 hover:bg-rose-500 text-white shadow shadow-rose-600/10"
                              : "bg-slate-800 hover:bg-slate-700 text-indigo-400 hover:text-indigo-300"
                          }`}
                        >
                          {isSelectedPlaying ? (
                            <Pause className="w-3.5 h-3.5 fill-current" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          )}
                        </button>

                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-sm font-extrabold text-slate-100 font-sans tracking-tight truncate">{item.title}</span>
                            <span className="text-xs text-slate-400 font-mono truncate">by {item.artist}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-mono pt-1">
                            {renderPlatformBadge(item.platform)}
                            <span className="text-slate-450 bg-slate-900 border border-slate-800/80 px-2 py-0.5 rounded-xl font-bold">
                              🎹 {item.mood}
                            </span>
                            <span className="text-slate-500">⏱️ {item.duration}</span>
                            <span className="text-slate-500">🎯 {item.bpm} BPM</span>
                          </div>
                        </div>
                      </div>

                      {/* Right metadata badge */}
                      <div className="text-left sm:text-right font-mono shrink-0 w-full sm:w-auto pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-900 flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2">
                        <span className="text-[9px] font-bold text-emerald-400 block tracking-widest bg-emerald-950/20 border border-emerald-900/25 px-2.5 py-1 rounded-full select-none">
                          +{item.trendIntensity}% WEEKLY
                        </span>
                        <span className="text-[10px] text-slate-450 block">
                          Uses: {item.videoCount}
                        </span>
                      </div>

                    </div>

                    {/* Vibe and specific suggestions if selected */}
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-3.5 pt-3.5 border-t border-slate-800 space-y-2 text-xs font-mono overflow-hidden"
                      >
                        <p className="text-slate-400 leading-relaxed">
                          <strong className="text-slate-200">Creative Vibe Blueprint:</strong> {item.vibeDescription}
                        </p>
                        
                        <div className="flex flex-wrap gap-1.5 items-center">
                          <span className="text-[10px] text-slate-500 font-bold uppercase shrink-0">Vibe triggers:</span>
                          {item.tags.map((tg, i) => (
                            <span key={i} className="text-[10px] text-indigo-400 font-bold bg-indigo-950/30 border border-indigo-900/20 px-2 py-0.5 rounded-full">
                              #{tg}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}

                  </div>
                );
              })
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
