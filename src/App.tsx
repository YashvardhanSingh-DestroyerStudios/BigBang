import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Atom, Terminal, SignalHigh, Radio } from "lucide-react";
import { SpacePost, CelestialProfile } from "./types";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./lib/firebase";

// Import custom views
import BigBangLoading from "./components/BigBangLoading";
import CelestialAuth from "./components/CelestialAuth";
import DynamicIslandNav from "./components/DynamicIslandNav";
import HomeFeed from "./components/HomeFeed";
import OrbitLoops from "./components/OrbitLoops";
import DiscoveryNetwork from "./components/DiscoveryNetwork";
import SubspaceMessages from "./components/SubspaceMessages";
import SpaceSuiteProfile from "./components/SpaceSuiteProfile";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("feed");
  const [posts, setPosts] = useState<SpacePost[]>([]);

  // User Profile Session
  const [userProfile, setUserProfile] = useState<CelestialProfile | null>(null);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Dynamic Ambient Stars Background Generator
  const starsCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Subscribe to Firebase Auth Session lifecycle
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setSessionUser(user);
        try {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserProfile(docSnap.data() as CelestialProfile);
          } else {
            // Will register profile from CelestialAuth shortly
            setUserProfile(null);
          }
        } catch (err) {
          console.error("Telemetry profiles synchronizing bypass failure:", err);
          setUserProfile(null);
        }
      } else {
        setSessionUser(null);
        setUserProfile(null);
      }
      setCheckingSession(false);
    });

    return () => unsubscribe();
  }, []);

  // Initialize Feed from server-side Express Gemini endpoint
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const response = await fetch("/api/space/generate-feed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
        const data = await response.json();
        if (data.posts) {
          setPosts(data.posts);
        }
      } catch (err) {
        console.error("Transmission line feed offline:", err);
      }
    };
    loadPosts();
  }, []);

  // Ambient rotating background stars sequence
  useEffect(() => {
    if (loading || !starsCanvasRef.current) return;

    const canvas = starsCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const stars: Array<{ x: number; y: number; size: number; alpha: number; speed: number }> = [];
    const starCount = 80;

    for (let s = 0; s < starCount; s++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.8 + 0.2,
        speed: Math.random() * 0.05 + 0.01
      });
    }

    let frameId: number;
    const renderBackground = () => {
      ctx.fillStyle = "#030303";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(139, 92, 246, 0.015)"; // subtle space station violet gas nebula aura
      ctx.beginPath();
      ctx.arc(canvas.width * 0.8, canvas.height * 0.2, Math.min(canvas.width, canvas.height) * 0.35, 0, Math.PI * 2);
      ctx.fill();

      stars.forEach(st => {
        // Soft twinkle oscillating alpha rhythm
        st.alpha += st.speed;
        if (st.alpha > 0.95 || st.alpha < 0.15) {
          st.speed = -st.speed;
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${st.alpha})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.size, 0, Math.PI * 2);
        ctx.fill();
      });

      frameId = requestAnimationFrame(renderBackground);
    };

    renderBackground();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, [loading]);

  // Bookmark toggling handlers
  const handleToggleBookmark = (id: string) => {
    if (!userProfile) return;
    setUserProfile((prev) => {
      if (!prev) return null;
      const isBookmarked = prev.bookmarks.includes(id);
      const nextBookmarks = isBookmarked
        ? prev.bookmarks.filter((bId) => bId !== id)
        : [...prev.bookmarks, id];
      return {
        ...prev,
        bookmarks: nextBookmarks
      };
    });
  };

  const getBookmarkedPosts = () => {
    if (!userProfile) return [];
    return posts.filter((p) => userProfile.bookmarks.includes(p.id));
  };

  return (
    <div className="relative w-full min-h-screen bg-[#020205] text-[#f8fafc] flex flex-col justify-between overflow-x-hidden selection:bg-white/10">
      
      {/* Background Starry Field Canvas */}
      <canvas ref={starsCanvasRef} className="fixed inset-0 w-full h-full block pointer-events-none z-0" />

      {/* Nebula glo layers from Frosted Glass theme */}
      <div className="fixed w-[600px] h-[600px] bg-blue-950/20 rounded-full -top-40 -left-40 blur-[140px] pointer-events-none z-0" />
      <div className="fixed w-[600px] h-[600px] bg-indigo-950/20 rounded-full bottom-0 right-0 blur-[140px] pointer-events-none z-0" />

      {/* Cinematic Big Bang Ignition wrapper */}
      {loading && (
        <BigBangLoading onComplete={() => setLoading(false)} />
      )}

      {/* Main UI Interface Wrapper */}
      {!loading && (
        <AnimatePresence mode="wait">
          {checkingSession ? (
            <motion.div 
              key="auth-sync"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 flex-grow flex flex-col items-center justify-center min-h-screen"
            >
              <Radio className="w-8 h-8 animate-bounce text-white/40 mb-3" />
              <span className="text-[10px] font-mono tracking-widest text-white/50 uppercase">Linking Quantum Subspace Node...</span>
            </motion.div>
          ) : !sessionUser || !userProfile ? (
            <motion.div
              key="auth-portal"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative z-10 flex-grow flex items-center justify-center min-h-screen"
            >
              <CelestialAuth onAuthSuccess={(profile) => {
                setUserProfile(profile);
                setSessionUser(auth.currentUser);
              }} />
            </motion.div>
          ) : (
            <motion.div 
              key="app-shell"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 flex-grow pb-32 flex flex-col justify-between min-h-screen"
            >
              {/* Subtle Top Utilities Rail */}
              <header className="w-full max-w-7xl mx-auto px-4 md:px-8 py-6 flex items-center justify-between z-40 relative">
                <div className="flex items-center gap-6">
                  <div className="text-2xl font-serif italic tracking-widest text-white select-none">ORBITAL</div>
                  <div className="h-4 w-[1px] bg-white/20 hidden sm:block"></div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-white/50 hidden sm:block">
                    Sector Status: <span className="text-emerald-400">Stable</span>
                  </div>
                </div>

                {/* Quick user badge info styling updated to match the fine detail specs */}
                <div className="flex items-center gap-6 text-[11px] uppercase tracking-widest text-white/70">
                  <div className="hidden md:flex items-center gap-2 font-mono text-white/40 text-[9px]">
                    <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)] animate-pulse"></div>
                    Connection Secure
                  </div>
                  <div className="bg-white/5 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 italic font-serif text-white/90 text-[10px] sm:text-xs">
                    Trappist-1 Sector
                  </div>
                </div>
              </header>

              {/* Core Navigation Views Content Container */}
              <main className="flex-grow flex items-stretch">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="w-full flex"
                  >
                    {activeTab === "feed" && (
                      <HomeFeed 
                        userProfile={userProfile}
                        posts={posts}
                        setPosts={setPosts}
                        onBookmark={handleToggleBookmark}
                        isBookmarked={(id) => userProfile.bookmarks.includes(id)}
                      />
                    )}

                    {activeTab === "loops" && (
                      <OrbitLoops />
                    )}

                    {activeTab === "discoveries" && (
                      <DiscoveryNetwork />
                    )}

                    {activeTab === "messages" && (
                      <SubspaceMessages />
                    )}

                    {activeTab === "profile" && (
                      <SpaceSuiteProfile 
                        userProfile={userProfile}
                        setUserProfile={setUserProfile as any}
                        bookmarkedPosts={getBookmarkedPosts()}
                        onRemoveBookmark={handleToggleBookmark}
                        onLogout={() => {
                          setSessionUser(null);
                          setUserProfile(null);
                        }}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </main>

              {/* Apple Dynamic Island Navigation Dock */}
              <DynamicIslandNav 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                unreadCount={2}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
