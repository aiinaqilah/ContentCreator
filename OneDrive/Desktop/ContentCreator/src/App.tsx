import React, { useState, useEffect } from "react";
import logoUrl from "./assets/images/creator_sync_logo_1781845157459.jpg";
import { 
  INITIAL_BOOKMARKS, 
  INITIAL_FILES, 
  INITIAL_FOLDERS, 
  INITIAL_IDEAS 
} from "./components/MockData";
import { Bookmark, CreatorFile, Folder, ContentIdea } from "./types";
import InspirationBoard from "./components/InspirationBoard";
import AIAnalyst from "./components/AIAnalyst";
import PipelineKanban from "./components/PipelineKanban";
import SubscriptionTiers, { SubscriptionTierType } from "./components/SubscriptionTiers";
import LoginPage from "./components/LoginPage";
import { 
  Sparkles, 
  Layers, 
  TrendingUp, 
  FolderPlus, 
  Tv, 
  Calendar,
  AlertTriangle,
  Info,
  CreditCard,
  Crown,
  Zap,
  LogOut
} from "lucide-react";

export default function App() {
  // User Authentication State
  const [user, setUser] = useState<{ email: string; name: string; avatarUrl?: string } | null>(() => {
    const saved = localStorage.getItem("creatorsync_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Navigation tabs: 'inspiration' | 'analyst' | 'pipeline' | 'subscription'
  const [activeTab, setActiveTab] = useState<"inspiration" | "analyst" | "pipeline" | "subscription">("inspiration");
  
  // Subscription Tier state
  const [currentTier, setCurrentTier] = useState<SubscriptionTierType>(() => {
    const saved = localStorage.getItem("creator_tier");
    return (saved as SubscriptionTierType) || "free";
  });

  // Real-time local clock
  const [currentTime, setCurrentTime] = useState("");

  // Storage states with custom persistence fallback
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    const saved = localStorage.getItem("creator_bookmarks");
    return saved ? JSON.parse(saved) : INITIAL_BOOKMARKS;
  });

  const [files, setFiles] = useState<CreatorFile[]>(() => {
    const saved = localStorage.getItem("creator_files");
    return saved ? JSON.parse(saved) : INITIAL_FILES;
  });

  const [ideas, setIdeas] = useState<ContentIdea[]>(() => {
    const saved = localStorage.getItem("creator_ideas");
    return saved ? JSON.parse(saved) : INITIAL_IDEAS;
  });

  const [folders, setFolders] = useState<Folder[]>(() => {
    const saved = localStorage.getItem("creator_folders");
    return saved ? JSON.parse(saved) : INITIAL_FOLDERS;
  });
  const [activeFolderId, setActiveFolderId] = useState("all");

  // Write changes to persistence
  useEffect(() => {
    localStorage.setItem("creator_folders", JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem("creator_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem("creator_files", JSON.stringify(files));
  }, [files]);

  useEffect(() => {
    localStorage.setItem("creator_ideas", JSON.stringify(ideas));
  }, [ideas]);

  useEffect(() => {
    localStorage.setItem("creator_tier", currentTier);
  }, [currentTier]);

  // Realtime clock tic
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setCurrentTime(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Event callbacks
  const handleLoginSuccess = (loggedInUser: { email: string; name: string; avatarUrl?: string }) => {
    setUser(loggedInUser);
    localStorage.setItem("creatorsync_user", JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("creatorsync_user");
  };

  const handleAddBookmark = (newBookmark: Bookmark) => {
    setBookmarks(prev => [newBookmark, ...prev]);
  };

  const handleDeleteBookmark = (id: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== id));
  };

  const handleUpdateBookmark = (id: string, updatedBookmark: Partial<Bookmark>) => {
    setBookmarks(prev => prev.map(b => b.id === id ? { ...b, ...updatedBookmark } : b));
  };

  const handleAddFile = (newFile: CreatorFile) => {
    setFiles(prev => [newFile, ...prev]);
  };

  const handleDeleteFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleAddFolder = (newFolder: Folder) => {
    setFolders(prev => [...prev, newFolder]);
  };

  const handleDeleteFolder = (id: string) => {
    setFolders(prev => prev.filter(f => f.id !== id));
    if (activeFolderId === id) {
      setActiveFolderId("all");
    }
  };

  const handleUpdateFolder = (id: string, updatedFolder: Partial<Folder>) => {
    setFolders(prev => prev.map(f => f.id === id ? { ...f, ...updatedFolder } : f));
  };

  const handleLinkFileToBookmark = (fileId: string, bookmarkId: string) => {
    // Association state inside file
    setFiles(prev => prev.map(f => f.id === fileId ? { ...f, bookmarkId } : f));
    // Association state inside bookmark
    setBookmarks(prev => prev.map(b => {
      if (b.id === bookmarkId) {
        const currentFileIds = b.attachedFileIds || [];
        if (!currentFileIds.includes(fileId)) {
          return { ...b, attachedFileIds: [...currentFileIds, fileId] };
        }
      }
      return b;
    }));
  };

  // Convert single bookmark to script instantly with quick direct prompt targeting
  const handleGenerateScriptFromBookmark = async (bookmark: Bookmark) => {
    try {
      setActiveTab("pipeline");
      const response = await fetch("/api/ai/generate-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: bookmark.title,
          category: bookmark.category,
          seed: bookmark.notes || `Make a video inspired by this aesthetic: ${bookmark.title}`,
          platform: bookmark.platform !== "other" ? bookmark.platform : "reels"
        })
      });

      if (!response.ok) throw new Error();
      const data = await response.json();

      const scriptedIdea: ContentIdea = {
        id: "idea_" + Date.now(),
        title: data.title || `Formula: ${bookmark.title}`,
        description: data.description || `Inspiration blueprint scripted directly from: ${bookmark.title}`,
        platform: bookmark.platform !== "other" ? bookmark.platform : "reels",
        hook: data.hook,
        scriptOutline: data.scriptOutline,
        tags: data.tags || [...bookmark.tags, "adapt"],
        status: "scripting", // Shift straight toactive scripting column
        autoGenerated: true,
        sourceBookmarkIds: [bookmark.id],
        dateCreated: new Date().toISOString().split("T")[0]
      };

      setIdeas(prev => [scriptedIdea, ...prev]);
    } catch (err) {
      console.error(err);
      // fallback
      const scriptedIdea: ContentIdea = {
        id: "idea_" + Date.now(),
        title: `Script Draft: ${bookmark.title}`,
        description: `Direct outline converted from reference notes: "${bookmark.notes || 'No notes left.'}"`,
        platform: bookmark.platform !== "other" ? bookmark.platform : "reels",
        hook: `🎬 Visual: Zoom extreme and point. Voice: 'Stop duplicating standard setups. Try modifying...'`,
        scriptOutline: `🎬 Scene 1 (0-3s): Show the main focal point of original creator ${bookmark.username}. Speak Hook.\n🎬 Scene 2 (3-11s): Detail your recreation tip: ${bookmark.notes || 'Focus on rapid cuts.'}\n🎬 Scene 3 (11-15s): Call-to-action details: 'Share with a friend setting up their workstation!'`,
        tags: [...bookmark.tags, "quickdraft"],
        status: "scripting",
        autoGenerated: true,
        sourceBookmarkIds: [bookmark.id],
        dateCreated: new Date().toISOString().split("T")[0]
      };
      setIdeas(prev => [scriptedIdea, ...prev]);
    }
  };

  const handleAddGeneratedIdea = (newIdea: ContentIdea) => {
    setIdeas(prev => [newIdea, ...prev]);
  };

  const handleUpdateIdeaStatus = (id: string, newStatus: ContentIdea["status"]) => {
    setIdeas(prev => prev.map(i => i.id === id ? { ...i, status: newStatus } : i));
  };

  const handleUpdateIdeaContent = (id: string, updatedFields: Partial<ContentIdea>) => {
    setIdeas(prev => prev.map(i => i.id === id ? { ...i, ...updatedFields } : i));
  };

  const handleDeleteIdea = (id: string) => {
    setIdeas(prev => prev.filter(i => i.id !== id));
  };

  const handleAddManualIdea = (newIdea: ContentIdea) => {
    setIdeas(prev => [newIdea, ...prev]);
  };

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-900 selection:text-white">
      
      {/* EXQUISITE BENTO HEADER AND CLOCK BAR */}
      <header className="border-b border-slate-900 bg-slate-950/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Name */}
          <div className="flex items-center gap-3.5">
            <div className="h-10 overflow-hidden rounded-xl bg-white border border-slate-800 p-0.5 shadow-lg flex items-center transition-transform hover:scale-105 duration-250">
              <img
                src={logoUrl}
                alt="CreatorSync Logo"
                className="h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="hidden sm:block border-l border-slate-850 h-6 mx-0.5" />
            <div>
              <h1 className="text-sm font-extrabold text-slate-100 tracking-wider uppercase font-mono flex items-center gap-1.5">
                CreatorSync <span className="text-[9px] bg-indigo-950 text-indigo-400 px-1.5 py-0.5 rounded-md border border-indigo-500/20">Studio</span>
              </h1>
              <p className="text-[10px] text-emerald-400 font-bold font-mono tracking-tight font-sans">Organize your past, predict your future</p>
            </div>
          </div>

          {/* Time & Server status */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <button
              onClick={() => setActiveTab("subscription")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono font-bold capitalize transition-all duration-200 select-none cursor-pointer ${
                currentTier === "agency"
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20 shadow-md shadow-amber-500/5 animate-pulse"
                  : currentTier === "pro"
                  ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20 shadow-md shadow-indigo-500/5"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-350"
              }`}
              title="Click to manage subscription plan"
            >
              {currentTier === "agency" ? (
                <Crown className="w-3.5 h-3.5 text-amber-400" />
              ) : currentTier === "pro" ? (
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              ) : (
                <Zap className="w-3.5 h-3.5 text-slate-500" />
              )}
              <span>{currentTier} plan</span>
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="font-semibold">{currentTime || "00:00:00 PM"} Local</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full text-slate-300 flex items-center gap-1.5 shadow-sm">
              <span className="text-indigo-400 font-bold">AI</span>
              <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-full font-bold">Active</span>
            </div>

            {user && (
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 pl-2 pr-3 py-1 rounded-full text-slate-300 shadow-sm text-xs select-none">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-5 h-5 rounded-full object-cover bg-slate-850" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-indigo-950 text-indigo-400 font-bold flex items-center justify-center text-[10px] font-mono">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="font-semibold text-slate-250 text-[11px] font-mono">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="p-1 hover:text-red-400 text-slate-500 transition cursor-pointer flex items-center"
                  title="Sign out of CreatorSync"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* WORKSPACE NOTICE IF API KEY IS DEFAULT / MISSING */}
      {import.meta.env.VITE_GEMINI_API_KEY === "MY_GEMINI_API_KEY" && (
        <div className="bg-indigo-950/40 border-b border-indigo-900/30 py-2.5 px-4">
          <div className="max-w-7xl mx-auto flex items-center gap-2.5 text-xs text-indigo-300">
            <Info className="w-4 h-4 shrink-0 text-indigo-400" />
            <span>
              <strong>AI is running in demo mode.</strong> Add your <code>VITE_GEMINI_API_KEY</code> in your Render environment variables to enable live AI features.
            </span>
          </div>
        </div>
      )}

      {/* CORE WORKSPACE ENTRY CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-8">
        
        {/* TABS SWAPPER MODULE */}
        <div className="flex flex-wrap border-b border-slate-900 pb-px gap-1 sm:gap-2 justify-stretch">
          
          <button
            onClick={() => setActiveTab("inspiration")}
            id="tab-inspiration"
            className={`text-[10px] sm:text-xs uppercase font-extrabold px-3 sm:px-5 py-3 border-b-2 font-mono tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 flex-1 sm:flex-initial text-center whitespace-nowrap cursor-pointer ${
              activeTab === "inspiration"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Saved Links<span className="hidden md:inline"> & Files</span></span>
          </button>

          <button
            onClick={() => setActiveTab("analyst")}
            id="tab-analyst"
            className={`text-[10px] sm:text-xs uppercase font-extrabold px-3 sm:px-5 py-3 border-b-2 font-mono tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 flex-1 sm:flex-initial text-center whitespace-nowrap cursor-pointer ${
              activeTab === "analyst"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Trends<span className="hidden md:inline"> & Ideas</span></span>
          </button>

          <button
            onClick={() => setActiveTab("pipeline")}
            id="tab-pipeline"
            className={`text-[10px] sm:text-xs uppercase font-extrabold px-3 sm:px-5 py-3 border-b-2 font-mono tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 flex-1 sm:flex-initial text-center whitespace-nowrap cursor-pointer ${
              activeTab === "pipeline"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Pipeline ({ideas.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("subscription")}
            id="tab-subscription"
            className={`text-[10px] sm:text-xs uppercase font-extrabold px-3 sm:px-5 py-3 border-b-2 font-mono tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 flex-1 sm:flex-initial text-center whitespace-nowrap cursor-pointer ${
              activeTab === "subscription"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Plans</span>
          </button>

        </div>

        {/* WORKSPACE INNER TAB VIEWS */}
        <div>
          {activeTab === "inspiration" && (
            <InspirationBoard
              bookmarks={bookmarks}
              files={files}
              folders={folders}
              activeFolderId={activeFolderId}
              setActiveFolderId={setActiveFolderId}
              onAddBookmark={handleAddBookmark}
              onDeleteBookmark={handleDeleteBookmark}
              onUpdateBookmark={handleUpdateBookmark}
              onAddFile={handleAddFile}
              onDeleteFile={handleDeleteFile}
              onLinkFileToBookmark={handleLinkFileToBookmark}
              onGenerateScriptFromBookmark={handleGenerateScriptFromBookmark}
              ideas={ideas}
              onUpdateIdeaContent={handleUpdateIdeaContent}
              onAddIdea={handleAddManualIdea}
              onAddFolder={handleAddFolder}
              onDeleteFolder={handleDeleteFolder}
              onUpdateFolder={handleUpdateFolder}
            />
          )}

          {activeTab === "analyst" && (
            <AIAnalyst
              bookmarks={bookmarks}
              files={files}
              onAddGeneratedIdea={handleAddGeneratedIdea}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === "pipeline" && (
            <PipelineKanban
              ideas={ideas}
              onUpdateIdeaStatus={handleUpdateIdeaStatus}
              onUpdateIdeaContent={handleUpdateIdeaContent}
              onDeleteIdea={handleDeleteIdea}
              onAddManualIdea={handleAddManualIdea}
            />
          )}

          {activeTab === "subscription" && (
            <SubscriptionTiers
              currentTier={currentTier}
              onChangeTier={setCurrentTier}
              filesCount={files.length}
              bookmarksCount={bookmarks.length}
            />
          )}
        </div>

      </main>

      {/* SWISS/MODERN FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 font-mono">
            © 2026 CreatorSync Studio. Designed with modular Bento grids and robust typography pacing.
          </p>
          <div className="flex gap-4 text-xs font-mono text-slate-500">
            <span className="hover:text-slate-300 cursor-pointer">Security Protocol: SSL</span>
            <span>•</span>
            <span className="hover:text-slate-300 cursor-pointer text-indigo-400">API: gemini-2.0-flash</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
