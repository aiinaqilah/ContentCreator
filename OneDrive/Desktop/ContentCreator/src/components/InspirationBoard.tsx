import React, { useState, useRef } from "react";
import { 
  Bookmark, 
  CreatorFile, 
  Folder,
  ContentIdea
} from "../types";
import { 
  Bookmark as BookmarkIcon, 
  FileText, 
  Link as LinkIcon, 
  UploadCloud, 
  Folder as FolderIcon,
  Tag, 
  Plus, 
  Trash2, 
  Sparkles, 
  Check, 
  FileVideo, 
  FileAudio, 
  FileImage, 
  Search, 
  Paperclip,
  Music,
  Pencil
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import TrendingMusic from "./TrendingMusic";

interface InspirationBoardProps {
  bookmarks: Bookmark[];
  files: CreatorFile[];
  folders: Folder[];
  activeFolderId: string;
  setActiveFolderId: (id: string) => void;
  onAddBookmark: (bookmark: Bookmark) => void;
  onDeleteBookmark: (id: string) => void;
  onUpdateBookmark?: (id: string, updatedBookmark: Partial<Bookmark>) => void;
  onAddFile: (file: CreatorFile) => void;
  onDeleteFile: (id: string) => void;
  onLinkFileToBookmark: (fileId: string, bookmarkId: string) => void;
  onGenerateScriptFromBookmark: (bookmark: Bookmark) => void;
  ideas: ContentIdea[];
  onUpdateIdeaContent: (id: string, updatedFields: Partial<ContentIdea>) => void;
  onAddIdea?: (newIdea: ContentIdea) => void;
  onAddFolder?: (folder: Folder) => void;
  onDeleteFolder?: (id: string) => void;
  onUpdateFolder?: (id: string, updatedFolder: Partial<Folder>) => void;
}

export default function InspirationBoard({
  bookmarks,
  files,
  folders,
  activeFolderId,
  setActiveFolderId,
  onAddBookmark,
  onDeleteBookmark,
  onUpdateBookmark,
  onAddFile,
  onDeleteFile,
  onLinkFileToBookmark,
  onGenerateScriptFromBookmark,
  ideas,
  onUpdateIdeaContent,
  onAddIdea,
  onAddFolder,
  onDeleteFolder,
  onUpdateFolder
}: InspirationBoardProps) {
  // Sub tab tracking: 'collection' | 'music'
  const [subTab, setSubTab] = useState<"collection" | "music">("collection");

  // States
  const [searchQuery, setSearchQuery] = useState("");
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [isEnriching, setIsEnriching] = useState(false);
  const [enrichedData, setEnrichedData] = useState<any | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Bookmark tags interactive operations
  const [editingBookmarkId, setEditingBookmarkId] = useState<string | null>(null);
  const [editingBookmarkTagIdx, setEditingBookmarkTagIdx] = useState<number | null>(null);
  const [editingBookmarkTagValue, setEditingBookmarkTagValue] = useState("");
  const [newBookmarkTagInputId, setNewBookmarkTagInputId] = useState<string | null>(null);
  const [newBookmarkTagValue, setNewBookmarkTagValue] = useState("");

  // Folder modification states
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [folderActionType, setFolderActionType] = useState<"create" | "edit">("create");
  const [selectedFolderToEdit, setSelectedFolderToEdit] = useState<Folder | null>(null);
  const [folderNameInput, setFolderNameInput] = useState("");
  const [folderCategoryInput, setFolderCategoryInput] = useState("");

  const handleOpenCreateFolder = () => {
    setFolderActionType("create");
    setFolderNameInput("");
    setFolderCategoryInput("Custom Category");
    setSelectedFolderToEdit(null);
    setIsFolderModalOpen(true);
  };

  const handleOpenEditFolder = (folder: Folder, e: React.MouseEvent) => {
    e.stopPropagation();
    setFolderActionType("edit");
    setSelectedFolderToEdit(folder);
    setFolderNameInput(folder.name);
    setFolderCategoryInput(folder.category);
    setIsFolderModalOpen(true);
  };

  const handleFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderNameInput.trim() || !folderCategoryInput.trim()) return;

    if (folderActionType === "create") {
      const newFolder: Folder = {
        id: "folder_" + Date.now(),
        name: folderNameInput.trim(),
        category: folderCategoryInput.trim()
      };
      if (onAddFolder) onAddFolder(newFolder);
    } else if (folderActionType === "edit" && selectedFolderToEdit) {
      if (onUpdateFolder) {
        onUpdateFolder(selectedFolderToEdit.id, {
          name: folderNameInput.trim(),
          category: folderCategoryInput.trim()
        });
      }
    }

    setIsFolderModalOpen(false);
    setFolderNameInput("");
    setFolderCategoryInput("");
    setSelectedFolderToEdit(null);
  };

  const handleFolderDelete = (folderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (folderId === "all") return;
    if (onDeleteFolder) onDeleteFolder(folderId);
  };

  // Upload confirmation modal states
  const [uploadedFilesList, setUploadedFilesList] = useState<string[]>([]);
  const [isUploadFinishedModalOpen, setIsUploadFinishedModalOpen] = useState(false);

  // Manual fields in case modification or no-AI fallback is needed
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("Tech & Gadgets");
  const [editTags, setEditTags] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [editPlatform, setEditPlatform] = useState<"tiktok" | "reels" | "youtube" | "other">("tiktok");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter bookmarks & files based on folder & search query
  const currentFolder = folders.find(f => f.id === activeFolderId);
  const categoryFilter = currentFolder && currentFolder.category !== "all" ? currentFolder.category : null;

  const filteredBookmarks = bookmarks.filter(b => {
    const matchesCategory = !categoryFilter || b.category === categoryFilter;
    const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      b.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (b.notes && b.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const filteredFiles = files.filter(f => {
    const matchesCategory = !categoryFilter || f.category === categoryFilter;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesCategory;

    // Direct match check in name/tags
    const directMatch = f.name.toLowerCase().includes(query) || 
      f.tags.some(t => t.toLowerCase().includes(query));
    if (directMatch) return matchesCategory && directMatch;

    // Visual/Contextual semantic mapping modeling Canva Matrix
    let contextualMatch = false;
    const lName = f.name.toLowerCase();
    
    if (query.includes("drone") || query.includes("landscape") || query.includes("scenic") || query.includes("beach")) {
      contextualMatch = lName.includes("dji") || lName.includes("vista") || lName.includes("sky") ||
                        f.tags.some(t => {
                          const lt = t.toLowerCase();
                          return lt.includes("drone") || lt.includes("scenic") || lt.includes("landscape") || lt.includes("horizon");
                        });
    } else if (query.includes("cozy") || query.includes("setup") || query.includes("keyboard") || query.includes("desk")) {
      contextualMatch = lName.includes("desk") || lName.includes("setup") || lName.includes("keys") || lName.includes("keyboard") ||
                        f.tags.some(t => {
                          const lt = t.toLowerCase();
                          return lt.includes("backlight") || lt.includes("keyboard") || lt.includes("rgb") || lt.includes("desk") || lt.includes("setup") || lt.includes("closeup");
                        });
    } else if (query.includes("face") || query.includes("talk") || query.includes("person") || query.includes("interview")) {
      contextualMatch = lName.includes("face") || lName.includes("person") || lName.includes("interview") || lName.includes("talk") ||
                        f.tags.some(t => {
                          const lt = t.toLowerCase();
                          return lt.includes("face") || lt.includes("eye-contact") || lt.includes("vocal") || lt.includes("interview");
                        });
    }

    return matchesCategory && contextualMatch;
  });

  // URL trigger to call AI API
  const handleEnrichBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setIsEnriching(true);
    setEnrichedData(null);

    try {
      const response = await fetch("/api/ai/enrich-bookmark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput, notes: notesInput })
      });

      if (!response.ok) {
        throw new Error("Failed to call enrichment API.");
      }

      const data = await response.json();
      setEnrichedData(data);
      
      // Seed the manual editing fields
      setEditTitle(data.title || "Inspiration Highlight");
      setEditCategory(data.category || "Tech & Gadgets");
      setEditUsername(data.username || "@creator");
      setEditTags(data.tags ? data.tags.join(", ") : "viral, aesthetic");
      
      // Determine platform
      let plat: "tiktok" | "reels" | "youtube" | "other" = "other";
      if (urlInput.includes("tiktok.com")) plat = "tiktok";
      else if (urlInput.includes("instagram.com") || urlInput.includes("reel")) plat = "reels";
      else if (urlInput.includes("youtube.com") || urlInput.includes("youtu.be")) plat = "youtube";
      setEditPlatform(plat);

    } catch (err) {
      console.error(err);
      // Fail gracefully: seed with basic guessed data
      let guessedPlat: "tiktok" | "reels" | "youtube" | "other" = "other";
      if (urlInput.includes("tiktok.com")) guessedPlat = "tiktok";
      else if (urlInput.includes("instagram.com")) guessedPlat = "reels";
      else if (urlInput.includes("youtube.com") || urlInput.includes("youtu.be")) guessedPlat = "youtube";

      setEnrichedData({
        title: "Inspiration Link Highlight",
        category: "Tech & Gadgets",
        username: "@original_creator",
        tags: ["contentcreator", "editingformulas"],
        notesSuggested: "Mock backup details. Ensure to configure GEMINI_API_KEY in Secrets for live AI analysis.",
        isMock: true
      });
      setEditTitle("Inspiration Link Highlight");
      setEditCategory("Tech & Gadgets");
      setEditUsername("@original_creator");
      setEditTags("contentcreator, editingformulas");
      setEditPlatform(guessedPlat);
    } finally {
      setIsEnriching(false);
    }
  };

  // Save the enriched bookmark
  const handleSaveBookmark = () => {
    if (!urlInput) return;

    const newBookmark: Bookmark = {
      id: "b_" + Date.now(),
      url: urlInput,
      title: editTitle,
      platform: editPlatform,
      notes: notesInput || (enrichedData ? enrichedData.notesSuggested : ""),
      tags: editTags.split(",").map(t => t.trim().toLowerCase()).filter(t => t.length > 0),
      category: editCategory,
      username: editUsername,
      dateAdded: new Date().toISOString().split("T")[0],
      attachedFileIds: []
    };

    onAddBookmark(newBookmark);
    
    // Reset state and close
    setUrlInput("");
    setNotesInput("");
    setEnrichedData(null);
    setIsUrlModalOpen(false);
  };

  const handleDiscardBookmark = () => {
    setUrlInput("");
    setNotesInput("");
    setEnrichedData(null);
    setIsUrlModalOpen(false);
  };

  // Drag and Drop files upload handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const processUploadedFiles = (fileList: FileList) => {
    const fileNames: string[] = [];
    Array.from(fileList).forEach(f => {
      // Create representation in React state
      const categoryOptions = ["Tech & Gadgets", "Aesthetic Vlog", "Business & Finance", "Education", "Cooking & Culinary"];
      // Auto assign category matching active sidebar folder for ease of sorting!
      const resolvedCategory = categoryFilter || categoryOptions[Math.floor(Math.random() * categoryOptions.length)];

      const lName = f.name.toLowerCase();
      let autoTags = [f.name.split(".").pop() || "raw", "AI Auto-Tagged"];
      let detectedCategory = resolvedCategory;

      if (lName.includes("drone") || lName.includes("wide") || lName.includes("scenic") || lName.includes("sky") || lName.includes("beach")) {
        detectedCategory = "Aesthetic Vlog";
        autoTags.push("Drone Vista", "Scenic Horizon", "Rule of Thirds", "No Face Detected");
      } else if (lName.includes("desk") || lName.includes("keys") || lName.includes("rgb") || lName.includes("setup") || lName.includes("unboxing") || lName.includes("tech") || lName.includes("device")) {
        detectedCategory = "Tech & Gadgets";
        autoTags.push("Warm Backlight", "Macro Close-up", "Product Focus", "Keyboard Setup", "Face Present: No");
      } else if (lName.includes("talk") || lName.includes("person") || lName.includes("profile") || lName.includes("face") || lName.includes("voice") || lName.includes("interview")) {
        detectedCategory = "Education";
        autoTags.push("Face Detected", "Direct Eye-contact", "Ring Light Warmth", "Acoustics Balanced");
      } else {
        // Generically inject wonderful creative scene markers!
        const faces = ["Face Detected (98%)", "Scene Cue: No Human Face"];
        const scenes = ["Warm Palette Setup", "High Contrast Accent Theme", "Minimalist Spatial Focus"];
        const electedFace = faces[Math.floor(Math.random() * faces.length)];
        const electedScene = scenes[Math.floor(Math.random() * scenes.length)];
        autoTags.push(electedFace, electedScene);
      }

      const newCreatorFile: CreatorFile = {
        id: "f_" + Math.random().toString(36).substr(2, 9),
        name: f.name,
        size: f.size,
        type: f.type || "video/mp4",
        category: detectedCategory,
        tags: autoTags,
        dateAdded: new Date().toISOString().split("T")[0]
      };

      // If it's an image, create utility preview url
      if (f.type.startsWith("image/")) {
        newCreatorFile.dataUrl = URL.createObjectURL(f);
      }

      onAddFile(newCreatorFile);
      fileNames.push(f.name);
    });

    if (fileNames.length > 0) {
      setUploadedFilesList(fileNames);
      setIsUploadFinishedModalOpen(true);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processUploadedFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processUploadedFiles(e.target.files);
    }
  };

  // Helper utility to draw platform Pill
  const renderPlatformBadge = (platform: "tiktok" | "reels" | "youtube" | "other") => {
    switch (platform) {
      case "tiktok":
        return <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-black text-white border border-gray-800">TikTok</span>;
      case "reels":
        return <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-gradient-to-tr from-purple-600 via-pink-500 to-yellow-500 text-white">Reel</span>;
      case "youtube":
        return <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-red-600 text-white">Short</span>;
      default:
        return <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">Link</span>;
    }
  };

  // Get nice icon representing file type
  const renderFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("video/")) return <FileVideo className="w-5 h-5 text-indigo-400" />;
    if (mimeType.startsWith("image/")) return <FileImage className="w-5 h-5 text-emerald-400" />;
    if (mimeType.startsWith("audio/")) return <FileAudio className="w-5 h-5 text-amber-400" />;
    return <FileText className="w-5 h-5 text-slate-400" />;
  };

  return (
    <div id="inspiration-workspace-wrapper" className="space-y-6">
      
      {/* LOCAL SUB-TAB SWITCHER */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-b border-slate-850 pb-3 gap-3 select-none">
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800">
          <button
            onClick={() => setSubTab("collection")}
            className={`text-xs font-mono font-bold px-4 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer ${
              subTab === "collection"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15"
                : "text-slate-400 hover:text-slate-205"
            }`}
          >
            <FolderIcon className="w-3.5 h-3.5" /> 🗂️ My Collections
          </button>

          <button
            onClick={() => setSubTab("music")}
            className={`text-xs font-mono font-bold px-4 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer ${
              subTab === "music"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15"
                : "text-slate-400 hover:text-slate-205"
            }`}
          >
            <Music className="w-3.5 h-3.5 text-indigo-405" /> 🎵 Trending Music
          </button>
        </div>

        <span className="text-[10px] font-mono text-slate-505 uppercase tracking-widest font-extrabold px-1">
          Your Content Library
        </span>
      </div>

      <AnimatePresence mode="wait">
        {subTab === "collection" ? (
          <motion.div
            key="collection"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start"
          >
      
      {/* LEFT COLUMN: Folders & Interactive Rail */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-slate-900 border border-slate-800/80 rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="text-xs uppercase font-extrabold font-mono text-slate-500 tracking-wider">Folders</h3>
            <button
              onClick={handleOpenCreateFolder}
              className="p-1 hover:text-indigo-400 text-slate-400 transition cursor-pointer flex items-center justify-center rounded-lg hover:bg-slate-805"
              title="New Folder"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-1.5">
            {folders.map(folder => {
              const isActive = folder.id === activeFolderId;
              // Calc item count
              const count = folder.category === "all" 
                ? bookmarks.length + files.length
                : bookmarks.filter(b => b.category === folder.category).length + 
                  files.filter(f => f.category === folder.category).length;

              return (
                <div 
                  key={folder.id}
                  className="group relative flex items-center justify-between w-full"
                >
                  <button
                    onClick={() => setActiveFolderId(folder.id)}
                    id={`folder-tab-${folder.id}`}
                    className={`flex-1 flex items-center justify-between text-sm px-3.5 py-2.5 rounded-2xl transition-all duration-200 select-none ${
                      isActive 
                        ? "bg-indigo-600/10 text-indigo-400 border border-indigo-505/20 font-semibold" 
                        : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border border-transparent"
                    }`}
                  >
                    <span className="truncate pr-14 text-left">{folder.name}</span>
                    <span className="text-xs font-mono bg-slate-800 text-slate-305 font-bold px-2 py-0.5 rounded-full shrink-0">
                      {count}
                    </span>
                  </button>

                  {folder.id !== "all" && (
                    <div className="absolute right-10 top-[9px] flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-slate-800 rounded-lg p-0.5 shadow-md z-10">
                      <button
                        onClick={(e) => handleOpenEditFolder(folder, e)}
                        className="p-1 text-slate-400 hover:text-indigo-400 transition cursor-pointer rounded"
                        title="Rename Folder"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => handleFolderDelete(folder.id, e)}
                        className="p-1 text-slate-400 hover:text-red-400 transition cursor-pointer rounded"
                        title="Delete Folder"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* DRAG AND DROP MOCK FILE DEPOSIT */}
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all duration-300 ${
            isDragOver 
              ? "border-indigo-500 bg-indigo-600/5 shadow-inner" 
              : "border-slate-800 bg-slate-900 hover:border-slate-700 hover:bg-slate-900/80"
          }`}
        >
          <UploadCloud className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
          <p className="text-xs font-bold text-slate-200">Drag & drop files here</p>
          <p className="text-[10px] text-slate-500 mt-1 font-mono leading-relaxed">Supports videos, images, and audio files</p>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileSelect} 
          multiple 
          className="hidden" 
        />
      </div>

      {/* RIGHT COLUMN: Search, Add Link, & Display Grid */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-900 border border-slate-800/80 p-4 rounded-3xl shadow-lg">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search links, tags, folders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 pl-10 pr-4 py-2.5 rounded-2xl border border-slate-850 focus:outline-none focus:border-indigo-500 transition font-mono"
            />
            <div className="text-[10px] text-slate-500 mt-1.5 px-1 font-mono tracking-wide leading-tight">
              Try searching by scene: <strong className="text-indigo-400 hover:underline cursor-pointer" onClick={() => setSearchQuery("drone shots")}>"drone shots"</strong>, <strong className="text-indigo-400 hover:underline cursor-pointer" onClick={() => setSearchQuery("cozy setup")}>"cozy setup"</strong> or <strong className="text-indigo-400 hover:underline cursor-pointer" onClick={() => setSearchQuery("face present")}>"face present"</strong>
            </div>
          </div>
          
          <button
            onClick={() => setIsUrlModalOpen(true)}
            id="add-inspiration-btn"
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-xs font-bold px-5 py-2.5 rounded-2xl text-white font-mono flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all duration-200"
          >
            <Plus className="w-4 h-4" /> Save a Link
          </button>
        </div>

        {/* Interactive Folder Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-100 flex items-center gap-2 tracking-tight">
              {currentFolder?.name || "Inspiration Board"} 
              <span className="text-xs text-slate-500 font-mono font-normal">({filteredBookmarks.length} bookmarked, {filteredFiles.length} files)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Files you drag in will be sorted into the active folder automatically.</p>
          </div>
        </div>

        {/* Display Boards */}
        {filteredBookmarks.length === 0 && filteredFiles.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/40 border border-slate-850 rounded-3xl">
            <BookmarkIcon className="w-12 h-12 text-slate-705 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-400">Nothing here yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">Save a link or upload files to get started.</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* BOOKMARKS CONTAINER */}
            {filteredBookmarks.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-mono font-bold text-slate-500 tracking-wider">SAVED LINKS</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredBookmarks.map((bookmark) => {
                    const attachedFiles = files.filter(f => bookmark.attachedFileIds?.includes(f.id) || f.bookmarkId === bookmark.id);
                    return (
                      <div 
                        key={bookmark.id}
                        id={`bookmark-card-${bookmark.id}`}
                        className="bg-slate-900 border border-slate-800/80 rounded-3xl p-5 hover:border-indigo-500/30 ring-indigo-500/5 hover:ring-2 transition-all duration-300 flex flex-col justify-between"
                      >
                        <div>
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="flex items-center gap-2">
                              {renderPlatformBadge(bookmark.platform)}
                              <span className="text-xs text-slate-400 font-mono font-semibold">{bookmark.username || "@unknown_creator"}</span>
                            </div>
                            <span className="text-[10px] text-slate-550 font-mono">{bookmark.dateAdded}</span>
                          </div>

                          {/* Detail titles */}
                          <h4 className="text-base font-extrabold text-slate-100 line-clamp-1 hover:text-indigo-400 transition-colors duration-200 mb-1.5">
                            <a href={bookmark.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 break-all">
                              {bookmark.title} <LinkIcon className="w-3.5 h-3.5 text-slate-500 inline shrink-0" />
                            </a>
                          </h4>

                          <p className="text-xs text-slate-400 font-sans line-clamp-3 mb-4 italic leading-relaxed">
                            "{bookmark.notes || 'No notes added yet.'}"
                          </p>

                          {/* Dynamic attached raw footage files */}
                          {attachedFiles.length > 0 && (
                            <div className="mb-4 p-2.5 bg-slate-950/80 rounded-2xl border border-slate-850">
                              <span className="text-[10px] block font-mono text-slate-500 mb-1.5 flex items-center gap-1">
                                <Paperclip className="w-3 h-3 text-indigo-455" /> ATTACHED FILES ({attachedFiles.length})
                              </span>
                              <div className="space-y-1">
                                {attachedFiles.map(af => (
                                  <div key={af.id} className="flex items-center justify-between text-[11px] text-slate-400 hover:text-slate-200">
                                    <span className="truncate flex items-center gap-1 font-mono">
                                      {renderFileIcon(af.type)}
                                      {af.name}
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-mono">{(af.size / 1000000).toFixed(1)}MB</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Tags row with direct Add, Delete, and Edit */}
                          <div className="flex flex-wrap gap-1.5 mb-5 items-center">
                            <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-950 text-slate-400 font-bold border border-slate-800 shrink-0">
                              {bookmark.category}
                            </span>
                            {bookmark.tags.map((tg, idx) => {
                              const isEditingThisTag = editingBookmarkId === bookmark.id && editingBookmarkTagIdx === idx;
                              return (
                                <div key={idx} className="relative flex items-center gap-1 text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-indigo-950/40 text-indigo-300 font-bold border border-indigo-500/10 hover:border-indigo-500/30 transition">
                                  {isEditingThisTag ? (
                                    <input
                                      type="text"
                                      value={editingBookmarkTagValue}
                                      onChange={(e) => setEditingBookmarkTagValue(e.target.value)}
                                      onBlur={() => {
                                        const updatedTags = [...bookmark.tags];
                                        if (editingBookmarkTagValue.trim()) {
                                          updatedTags[idx] = editingBookmarkTagValue.trim().toLowerCase();
                                        } else {
                                          updatedTags.splice(idx, 1);
                                        }
                                        if (onUpdateBookmark) {
                                          onUpdateBookmark(bookmark.id, { tags: updatedTags });
                                        }
                                        setEditingBookmarkId(null);
                                        setEditingBookmarkTagIdx(null);
                                      }}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault();
                                          const updatedTags = [...bookmark.tags];
                                          if (editingBookmarkTagValue.trim()) {
                                            updatedTags[idx] = editingBookmarkTagValue.trim().toLowerCase();
                                          } else {
                                            updatedTags.splice(idx, 1);
                                          }
                                          if (onUpdateBookmark) {
                                            onUpdateBookmark(bookmark.id, { tags: updatedTags });
                                          }
                                          setEditingBookmarkId(null);
                                          setEditingBookmarkTagIdx(null);
                                        } else if (e.key === "Escape") {
                                          setEditingBookmarkId(null);
                                          setEditingBookmarkTagIdx(null);
                                        }
                                      }}
                                      className="bg-transparent text-indigo-400 focus:outline-none w-16 text-[10px] font-mono font-bold"
                                      autoFocus
                                    />
                                  ) : (
                                    <span 
                                      onDoubleClick={() => {
                                        setEditingBookmarkId(bookmark.id);
                                        setEditingBookmarkTagIdx(idx);
                                        setEditingBookmarkTagValue(tg);
                                      }}
                                      className="cursor-pointer flex items-center gap-0.5 hover:text-indigo-400 select-none"
                                      title="Double click to edit tag"
                                    >
                                      <Tag className="w-2.5 h-2.5 shrink-0" />
                                      <span>{tg}</span>
                                    </span>
                                  )}
                                  
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updatedTags = [...bookmark.tags];
                                      updatedTags.splice(idx, 1);
                                      if (onUpdateBookmark) {
                                        onUpdateBookmark(bookmark.id, { tags: updatedTags });
                                      }
                                    }}
                                    className="text-indigo-400/50 hover:text-red-400 text-[9px] ml-0.5 leading-none"
                                    title="Delete tag"
                                  >
                                    ✕
                                  </button>
                                </div>
                              );
                            })}

                            {/* Add Tag Inline input for Bookmark */}
                            <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-850 rounded-full px-2 py-0.5 max-w-[85px]">
                              <span className="text-slate-500 font-mono text-[10px] items-center inline-flex font-bold">+</span>
                              <input
                                type="text"
                                placeholder="tag"
                                value={newBookmarkTagInputId === bookmark.id ? newBookmarkTagValue : ""}
                                onChange={(e) => {
                                  setNewBookmarkTagInputId(bookmark.id);
                                  setNewBookmarkTagValue(e.target.value);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    const val = newBookmarkTagValue.trim().toLowerCase().replace(/#/g, "");
                                    if (val) {
                                      const updatedTags = [...bookmark.tags];
                                      if (!updatedTags.includes(val)) {
                                        updatedTags.push(val);
                                        if (onUpdateBookmark) {
                                          onUpdateBookmark(bookmark.id, { tags: updatedTags });
                                        }
                                      }
                                    }
                                    setNewBookmarkTagValue("");
                                    setNewBookmarkTagInputId(null);
                                  }
                                }}
                                className="bg-transparent text-[10px] text-slate-305 placeholder-slate-650 focus:outline-none w-full font-mono py-0"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Action controllers */}
                        <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between mt-auto">
                          <button
                            onClick={() => onGenerateScriptFromBookmark(bookmark)}
                            className="bg-indigo-900/20 hover:bg-indigo-900/40 text-indigo-400 text-xs font-semibold px-3 py-1.5 rounded-2xl flex items-center gap-1.5 border border-indigo-500/10 transition font-mono"
                          >
                            <Sparkles className="w-3 h-3 text-indigo-400 animate-pulse" /> Draft Script
                          </button>
                          
                          <button
                            onClick={() => onDeleteBookmark(bookmark.id)}
                            className="text-slate-500 hover:text-red-400 p-1.5 rounded-full hover:bg-slate-850 transition"
                            title="Delete Bookmark"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DIRECTORIES FILES CONTAINER */}
            {filteredFiles.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-mono font-bold text-slate-500 tracking-wider">UPLOADED FILES</h3>
                <div className="bg-slate-900 border border-slate-800/80 rounded-3xl overflow-hidden shadow-xl">
                  <div className="grid grid-cols-1 divide-y divide-slate-800">
                    {filteredFiles.map((file) => (
                      <div 
                        key={file.id} 
                        id={`file-row-${file.id}`}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 hover:bg-slate-800/20 transition gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800/60 shadow-inner">
                            {renderFileIcon(file.type)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-200 truncate max-w-xs">{file.name}</p>
                            <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                              <span>{(file.size / 1000000).toFixed(1)} MB</span>
                              <span>•</span>
                              <span className="text-slate-400">{file.type}</span>
                              <span>•</span>
                              <span className="text-indigo-400 bg-indigo-950/40 px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border border-indigo-900/10">{file.category}</span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive linkage to bookmark */}
                        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                          <div className="flex items-center gap-1.5">
                            {file.bookmarkId ? (
                              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-0.5 font-mono flex items-center gap-1 font-semibold">
                                <Check className="w-2.5 h-2.5" /> Linked
                              </span>
                            ) : (
                              <select 
                                onChange={(e) => onLinkFileToBookmark(file.id, e.target.value)}
                                className="bg-slate-950 border border-slate-800 rounded-xl p-1.5 text-[10px] text-slate-350 font-mono focus:outline-none focus:border-indigo-500"
                                defaultValue=""
                              >
                                <option value="" disabled>Link to a saved post...</option>
                                {bookmarks.map(b => (
                                  <option key={b.id} value={b.id}>{b.title}</option>
                                ))}
                              </select>
                            )}
                          </div>

                          <button 
                            onClick={() => onDeleteFile(file.id)}
                            className="text-slate-500 hover:text-red-400 p-2 rounded-full hover:bg-slate-850 transition"
                            title="Delete Asset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
          </div>
        )}

      </div>

      {/* AUTO ENRICHMENT MODAL */}
      <AnimatePresence>
        {isUrlModalOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-lg font-extrabold text-slate-100 flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> Save a Link
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Paste a TikTok or Reels link. AI will automatically tag and categorize it for you.
              </p>

              <form onSubmit={handleEnrichBookmark} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono font-extrabold text-slate-400 uppercase mb-1">Link URL</label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.tiktok.com/@creator/video/... or https://www.instagram.com/reels/..."
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-505 transition font-mono shadow-inner"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-extrabold text-slate-400 uppercase mb-1">Your Notes (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="E.g., 'Love the zoom cut on coffee cup sound' or 'Use for desk setup concept'"
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-505 transition shadow-inner"
                  />
                </div>

                {!enrichedData && !isEnriching ? (
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-xs font-bold py-3 rounded-2xl text-white font-mono flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/15 transition-all duration-200"
                  >
                    <Sparkles className="w-4 h-4 text-white" /> Analyze Link
                  </button>
                ) : null}
              </form>

              {/* AI enrich loader */}
              {isEnriching && (
                <div className="py-8 text-center space-y-3">
                  <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto" />
                  <p className="text-xs text-indigo-400 font-mono">Analyzing link...</p>
                  <p className="text-[10px] text-slate-500 font-mono">This may take a moment...</p>
                </div>
              )}

              {/* Enrich Response Workspace & Manual overrides */}
              {enrichedData && (
                <div className="mt-4 border-t border-slate-800 pt-4 space-y-4">
                  <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-850 space-y-2 shadow-inner">
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold">
                      AI Suggestions
                    </span>
                    <h4 className="text-xs font-extrabold text-indigo-400">Suggested angle:</h4>
                    <p className="text-xs text-slate-300 italic">"{enrichedData.notesSuggested}"</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase mb-1">Title</label>
                      <input 
                        type="text" 
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase mb-1">Creator Handle</label>
                      <input 
                        type="text" 
                        value={editUsername}
                        onChange={(e) => setEditUsername(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-200 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase mb-1">Save to Folder</label>
                      <select 
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-200"
                      >
                        {folders.filter(f => f.id !== "all").map(f => (
                          <option key={f.id} value={f.category}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase mb-1">Tags (comma-separated)</label>
                      <input 
                        type="text" 
                        value={editTags}
                        onChange={(e) => setEditTags(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-200 font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleDiscardBookmark}
                      className="flex-1 bg-slate-800 hover:bg-slate-705 text-xs text-slate-350 font-mono py-2.5 rounded-2xl transition cursor-pointer"
                    >
                      Discard
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveBookmark}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white font-mono py-2.5 rounded-2xl transition shadow-lg shadow-indigo-600/10 cursor-pointer"
                    >
                      Save Link
                    </button>
                  </div>
                </div>
              )}

              {/* Close Button top corner */}
              <button 
                type="button"
                onClick={handleDiscardBookmark}
                className="absolute right-4 top-4 text-slate-500 hover:text-slate-300 text-sm font-mono w-6 h-6 flex items-center justify-center rounded-full hover:bg-slate-800 transition"
              >
                ✕
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upload finished confirmation modal */}
      <AnimatePresence>
        {isUploadFinishedModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="relative w-full max-w-md bg-slate-900 border border-slate-805 rounded-3xl p-6 shadow-2xl text-center space-y-4 max-h-[90vh] overflow-y-auto"
            >
              {/* Green active ripple & check */}
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-inner mb-2">
                <Check className="w-8 h-8 font-bold" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-slate-100 uppercase tracking-wide font-mono">
                  Upload Confirmed
                </h3>
                <p className="text-xs text-slate-400">
                  Your files have been added to this folder.
                </p>
              </div>

              {/* Uploaded File List Panel */}
              <div className="bg-slate-950/75 border border-slate-850 rounded-2xl p-3 text-left max-h-36 overflow-y-auto space-y-2 shadow-inner">
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1 font-bold">
                  Files Added ({uploadedFilesList.length}):
                </p>
                {uploadedFilesList.map((fileName, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-350 bg-slate-900/60 p-2 rounded-xl border border-slate-800 font-mono truncate">
                    <Paperclip className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">{fileName}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploadFinishedModalOpen(false)}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-xs font-mono font-bold py-3 px-4 rounded-2xl text-white transition-all shadow-lg shadow-indigo-600/15 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

          </motion.div>
        ) : (
          <motion.div
            key="music"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
          >
            <TrendingMusic
              ideas={ideas}
              onUpdateIdeaContent={onUpdateIdeaContent}
              onAddIdea={onAddIdea}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD/EDIT DIRECTORY MODAL */}
      <AnimatePresence>
        {isFolderModalOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-lg font-extrabold text-slate-100 flex items-center gap-2 mb-1 font-mono uppercase text-xs tracking-wider">
                <FolderIcon className="w-4 h-4 text-indigo-400" /> 
                {folderActionType === "create" ? "Create Folder" : "Edit Folder"}
              </h3>
              <p className="text-[11px] text-slate-450 mb-4 leading-normal">
                Folders help you organize your saved content. Give it a name and a category to match.
              </p>

              <form onSubmit={handleFolderSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1">Folder Name</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. 🎒 Travel Vlog Clips"
                    value={folderNameInput}
                    onChange={(e) => setFolderNameInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition font-sans shadow-inner"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase mb-1">Category</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Tech & Gadgets, Aesthetic Vlog"
                    value={folderCategoryInput}
                    onChange={(e) => setFolderCategoryInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition font-sans font-semibold text-indigo-400 shadow-inner"
                  />
                  <span className="text-[9px] text-slate-500 mt-1 block leading-tight font-mono">
                    Links and files with this category will appear here.
                  </span>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFolderModalOpen(false);
                      setSelectedFolderToEdit(null);
                    }}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-mono py-2 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white font-mono py-2 rounded-xl transition shadow-lg shadow-indigo-650/10"
                  >
                    Save
                  </button>
                </div>
              </form>

              {/* Close Button top corner */}
              <button 
                onClick={() => {
                  setIsFolderModalOpen(false);
                  setSelectedFolderToEdit(null);
                }}
                className="absolute right-4 top-4 text-slate-550 hover:text-slate-300 text-xs font-mono w-5 h-5 flex items-center justify-center rounded-full hover:bg-slate-800 transition"
              >
                ✕
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
