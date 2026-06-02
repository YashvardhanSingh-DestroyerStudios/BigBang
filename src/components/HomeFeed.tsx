import { useState, useEffect, Dispatch, SetStateAction } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Rocket, 
  Send, 
  Sparkles, 
  RefreshCw, 
  Heart, 
  MessageSquare, 
  TrendingUp, 
  Flame, 
  Maximize2,
  Bookmark,
  Share2,
  Atom,
  ChevronDown
} from "lucide-react";
import { SpacePost, SpaceComment, CelestialProfile } from "../types";

interface HomeFeedProps {
  userProfile: CelestialProfile;
  posts: SpacePost[];
  setPosts: Dispatch<SetStateAction<SpacePost[]>>;
  onBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
}

export default function HomeFeed({ userProfile, posts, setPosts, onBookmark, isBookmarked }: HomeFeedProps) {
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [userPostPrompt, setUserPostPrompt] = useState("");
  const [generatingCustomFeed, setGeneratingCustomFeed] = useState(false);

  // Default Categories
  const categories = ["All", "Orbital", "DeepSpace", "AsteroidMining", "Quantum"];

  // Custom Interstellar Trends
  const trends = [
    { tag: "#Helium3Speculative", category: "Solar Economy", premiumRank: "Vessel IV Clearances" },
    { tag: "#KeplerElysiumEstates", category: "Orbital Real Estate", premiumRank: "Class I Aristocrat Only" },
    { tag: "#PsycheMiningDividends", category: "Belt Yields", premiumRank: "Sovereign Viceroy Only" },
    { tag: "#WarpDriveRegatta2026", category: "Elite Racing", premiumRank: "Sub-orbital Licensed" },
    { tag: "#GravityWaveHarnessing", category: "Quantum Physics", premiumRank: "High-Grid Syndicate" },
  ];

  // Post Submission Handler
  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;

    const userPostId = `p_user_${Date.now()}`;
    const userCreatedPost: SpacePost = {
      id: userPostId,
      author: {
        name: userProfile.name,
        username: userProfile.username,
        avatar: userProfile.avatar,
        citizenship: userProfile.citizenship,
        badgeColor: "#DFB045",
      },
      content: newPostContent,
      timestamp: "Just now",
      likes: 1,
      reposts: 0,
      category: "Orbital",
      comments: [],
      isLikedByUser: true,
    };

    // Prepend user post
    setPosts(prev => [userCreatedPost, ...prev]);
    const currentPostContent = newPostContent;
    setNewPostContent("");

    // Simulate an elite space citizen automatically replying to user broadcast
    setTimeout(async () => {
      try {
        const response = await fetch("/api/space/generate-comment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ postContent: currentPostContent, userComment: "Celestial transmit status update" }),
        });
        const data = await response.json();
        if (data.comment) {
          setPosts(prev => prev.map(p => {
            if (p.id === userPostId) {
              return {
                ...p,
                comments: [...p.comments, data.comment]
              };
            }
            return p;
          }));
        }
      } catch (err) {
        console.error("Failed to generate simulated comment:", err);
      }
    }, 3500);
  };

  // Trigger server-side generation of premium space feed utilizing active theme input
  const triggerGeneratePremiumFeed = async () => {
    setGeneratingCustomFeed(true);
    try {
      const res = await fetch("/api/space/generate-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userPrompt: userPostPrompt }),
      });
      const data = await res.json();
      if (data.posts && data.posts.length > 0) {
        setPosts(data.posts);
        setUserPostPrompt("");
      }
    } catch (e) {
      console.error("Interstellar feed wave error:", e);
    } finally {
      setGeneratingCustomFeed(false);
    }
  };

  // Spark Action (Like)
  const handleLike = (id: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === id) {
        const isLiked = !p.isLikedByUser;
        return {
          ...p,
          likes: isLiked ? p.likes + 1 : p.likes - 1,
          isLikedByUser: isLiked
        };
      }
      return p;
    }));
  };

  // Warp Action (Repost)
  const handleRepost = (id: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === id) {
        const isReposted = !p.isRepostedByUser;
        return {
          ...p,
          reposts: isReposted ? p.reposts + 1 : p.reposts - 1,
          isRepostedByUser: isReposted
        };
      }
      return p;
    }));
  };

  // Add Comment Handler
  const handleAddComment = async (postId: string) => {
    if (!newCommentText.trim()) return;

    const userComment: SpaceComment = {
      id: `c_user_${Date.now()}`,
      authorName: userProfile.name,
      authorUsername: userProfile.username,
      authorAvatar: userProfile.avatar,
      content: newCommentText,
      timestamp: "Just now",
    };

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [...p.comments, userComment]
        };
      }
      return p;
    }));

    const textToPass = newCommentText;
    const postToReference = posts.find(p => p.id === postId);
    setNewCommentText("");

    // Automatically trigger orbital vip answer
    if (postToReference) {
      setTimeout(async () => {
        try {
          const res = await fetch("/api/space/generate-comment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ postContent: postToReference.content, userComment: textToPass }),
          });
          const data = await res.json();
          if (data.comment) {
            setPosts(prev => prev.map(p => {
              if (p.id === postId) {
                return {
                  ...p,
                  comments: [...p.comments, data.comment]
                };
              }
              return p;
            }));
          }
        } catch (e) {
          console.error("Error fetching simulation response", e);
        }
      }, 3000);
    }
  };

  // Filter posts based on Category
  const filteredPosts = selectedCategory === "All" 
    ? posts 
    : posts.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-10">
      
      {/* Upper Status Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.3em] font-mono text-white/50 font-semibold flex items-center gap-1.5 mb-1.5">
            <Atom className="w-4 h-4 text-white animate-spin" /> Stellar Grid // Feed
          </span>
          <h1 className="text-3xl md:text-4xl font-serif italic tracking-tight text-white mb-2">
            The Chronicle
          </h1>
          <p className="text-xs text-white/30 font-mono">
            Holographic feed synchronized. Orbit coordinates: {userProfile.orbitalCoordinates}
          </p>
        </div>

        {/* Dynamic theme prompter to query Gemini dynamically */}
        <div className="w-full md:w-auto flex items-center gap-2">
          <input
            type="text"
            placeholder="Enter topic (e.g. Dyson Swarm)..."
            value={userPostPrompt}
            onChange={(e) => setUserPostPrompt(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-full px-4 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30 transition-colors duration-300 w-full md:w-60 font-sans"
          />
          <button
            onClick={triggerGeneratePremiumFeed}
            disabled={generatingCustomFeed}
            className="bg-white/10 border border-white/10 text-white px-4 py-2 text-xs tracking-wider uppercase font-display rounded-full hover:bg-white/20 transition-all duration-300 cursor-pointer disabled:opacity-50 shrink-0 flex items-center gap-2 font-serif italic"
          >
            {generatingCustomFeed ? "Generating..." : "Query"}
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-white/70" />
          </button>
        </div>
      </div>

      {/* Main Dual Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Left Column: Post Creator & Stream - Occupies 3 out of 4 cols */}
        <div className="lg:col-span-3 flex flex-col gap-8">
          
          {/* Subspace Broadcast Transmitter */}
          <div className="glass-panel p-6 rounded-[28px] transition-all duration-300 hover:border-white/20 shadow-lg relative bg-white/[0.03]">
            <div className="absolute top-4 right-4 text-[10px] uppercase font-mono text-white/40 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
              Broadcast thoughts
            </div>

            <div className="flex gap-4">
              <img 
                src={userProfile.avatar} 
                alt={userProfile.name} 
                className="w-10 h-10 rounded-full border border-white/15 object-cover shrink-0" 
              />
              <div className="flex-1 flex flex-col gap-3">
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="What's happening in your sector?..."
                  className="w-full bg-transparent border-0 resize-none outline-none text-sm text-zinc-100 placeholder-zinc-500 h-20 pt-1 leading-relaxed"
                  maxLength={400}
                />
                
                <div className="flex justify-between items-center pt-2 border-t border-white/5">
                  <div className="text-[10px] text-zinc-500 font-mono">
                    {newPostContent.length}/400 Characters
                  </div>
                  <button
                    onClick={handleCreatePost}
                    disabled={!newPostContent.trim()}
                    className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-5 py-2 text-xs tracking-wider uppercase font-display font-semibold rounded-full active:scale-95 transition-all duration-300 cursor-pointer disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5 shadow-md font-serif italic"
                  >
                    <Send className="w-3 h-3" /> Broadcast
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Luxury Minimalist Category Filters */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 text-xs font-display tracking-widest uppercase rounded-full transition-all duration-300 border cursor-pointer ${
                  selectedCategory === cat 
                    ? "bg-white/10 text-white border-white/20" 
                    : "bg-white/[0.02] text-white/40 border-white/5 hover:text-white/80"
                }`}
              >
                {cat === "All" ? "Unified Net" : cat}
              </button>
            ))}
          </div>

          {/* Posts Feed */}
          <div className="flex flex-col gap-6">
            <AnimatePresence mode="popLayout">
              {filteredPosts.map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="glass-panel p-6 rounded-[28px] hover:border-white/20 transition-all duration-300 group flex flex-col gap-4 relative shadow-lg bg-white/[0.03]"
                >
                  {/* Category Accent Indicator */}
                  <span className="absolute top-6 right-6 text-[9px] uppercase tracking-widest font-mono text-white/40 border border-white/10 rounded-full px-2 py-0.5">
                    {post.category}
                  </span>

                  {/* Author Line */}
                  <div className="flex items-center gap-3">
                    <img
                      src={post.author.avatar}
                      alt={post.author.name}
                      className="w-10 h-10 rounded-full object-cover border border-white/10"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-serif italic text-white/90">{post.author.name}</h3>
                        <span 
                          className="text-[9px] font-mono px-2 py-0.5 rounded-full border leading-none shrink-0 border-white/10 text-white/60"
                        >
                          {post.author.citizenship}
                        </span>
                      </div>
                      <p className="text-[10px] font-mono text-white/40 mt-0.5">
                        @{post.author.username} • {post.timestamp}
                      </p>
                    </div>
                  </div>

                  {/* Body Content */}
                  <p className="text-white/80 text-sm leading-relaxed font-sans pr-16">
                    {post.content}
                  </p>

                  {/* Grid of Dynamic Actions */}
                  <div className="flex items-center gap-6 pt-3 mt-1 border-t border-white/5 text-white/40 text-xs font-mono select-none">
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center gap-1.5 cursor-pointer transition-colors duration-300 group/btn ${
                        post.isLikedByUser ? "text-rose-500" : "hover:text-rose-400"
                      }`}
                    >
                      <Heart className={`w-4 h-4 transition-transform duration-300 active:scale-150 ${post.isLikedByUser ? "fill-rose-500 stroke-rose-500" : ""}`} />
                      <span>{post.likes}</span>
                    </button>

                    <button
                      onClick={() => handleRepost(post.id)}
                      className={`flex items-center gap-1.5 cursor-pointer transition-colors duration-300 group/btn ${
                        post.isRepostedByUser ? "text-emerald-500" : "hover:text-emerald-400"
                      }`}
                    >
                      <RefreshCw className={`w-3.5 h-3.5 transition-transform duration-300 ${post.isRepostedByUser ? "rotate-180" : ""}`} />
                      <span>{post.reposts}</span>
                    </button>

                    <button
                      onClick={() => setActiveCommentPostId(activeCommentPostId === post.id ? null : post.id)}
                      className="flex items-center gap-1.5 hover:text-plasma-blue cursor-pointer transition-colors duration-300"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.comments.length}</span>
                    </button>

                    <button
                      onClick={() => onBookmark(post.id)}
                      className={`ml-auto flex items-center gap-1 transition-colors duration-300 ${
                        isBookmarked(post.id) ? "text-gold-accent font-semibold" : "hover:text-gold-accent"
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked(post.id) ? "fill-gold-accent stroke-gold-accent" : ""}`} />
                      <span className="hidden sm:inline text-[10px] tracking-widest uppercase font-display">
                        {isBookmarked(post.id) ? "Saved" : "Save"}
                      </span>
                    </button>
                  </div>

                  {/* Comments Block Drawer */}
                  {activeCommentPostId === post.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col gap-4 border-t border-zinc-900/50 pt-4 mt-2 overflow-hidden"
                    >
                      {/* Sub-list of comments */}
                      {post.comments.length > 0 && (
                        <div className="flex flex-col gap-3 py-2">
                          {post.comments.map(comment => (
                            <div key={comment.id} className="flex gap-3 bg-white/[0.02] p-3 rounded-[16px] border border-white/5">
                              <img
                                src={comment.authorAvatar}
                                alt={comment.authorName}
                                className="w-7 h-7 rounded-full object-cover shrink-0 border border-white/10"
                              />
                              <div className="flex-1">
                                <div className="flex max-sm:flex-col sm:items-center justify-between">
                                  <span className="text-xs font-serif italic text-white/95">{comment.authorName}</span>
                                  <span className="text-[9px] font-mono text-white/40">@{comment.authorUsername} • {comment.timestamp}</span>
                                </div>
                                <p className="text-xs text-white/70 mt-1 font-sans">{comment.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add comment entry */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Write a comment..."
                          value={newCommentText}
                          onChange={(e) => setNewCommentText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleAddComment(post.id);
                          }}
                          className="bg-white/5 border border-white/10 rounded-full px-4 py-2 text-xs text-white placeholder-white/30 outline-none focus:border-white/25 transition-colors duration-300 flex-1 font-sans"
                        />
                        <button
                          onClick={() => handleAddComment(post.id)}
                          disabled={!newCommentText.trim()}
                          className="bg-white/15 border border-white/10 text-white font-semibold text-xs rounded-full px-4 py-2 hover:bg-white/25 cursor-pointer transition-all duration-300 disabled:opacity-30"
                        >
                          Reply
                        </button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
               ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Interstellar Luxury trends & metrics (breathing spacer) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-[28px] bg-white/[0.03] border border-white/10 flex flex-col gap-6 shadow-md">
            <div>
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-4">Trending</h3>
              <div className="space-y-4">
                {trends.map((trObj, i) => (
                  <div key={i} className="flex flex-col gap-1.5 pb-3 border-b border-white/5 last:border-0 last:pb-0">
                    <span className="text-xs sm:text-sm text-white/95 font-serif italic break-all leading-snug">
                      {trObj.tag}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest">{trObj.category}</span>
                      <span className="text-[8px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded-full text-white/50 font-mono whitespace-nowrap">
                        {trObj.premiumRank}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-[20px] p-4 text-center flex flex-col gap-2.5">
              <div className="text-[9px] uppercase font-mono tracking-widest text-white/40">
                Starlight Status
              </div>
              <p className="text-[11px] font-sans text-white/60 leading-relaxed">
                Your premium rating is <span className="text-white font-bold animate-pulse">8.92</span> (Class I). All systems cleared.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
