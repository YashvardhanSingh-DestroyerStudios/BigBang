import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Rocket, 
  Tv, 
  Sparkles, 
  MessageSquare, 
  User, 
  Compass, 
  ShieldAlert, 
  Volume2,
  SignalHigh
} from "lucide-react";

interface DynamicIslandNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unreadCount?: number;
}

export default function DynamicIslandNav({ activeTab, setActiveTab, unreadCount = 2 }: DynamicIslandNavProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isLockedOpen, setIsLockedOpen] = useState(false);
  const [islandState, setIslandState] = useState<"compact" | "expanded" | "notification" >("compact");
  const [recentNotification, setRecentNotification] = useState<string | null>(null);

  // Trigger a simulated sub-space transmission notification shortly after loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setRecentNotification("Sub-space quantum ping:Trappist-1 Viceroy connected.");
      setIslandState("notification");
      
      // Auto return to compact after 4.5 seconds
      const returnTimer = setTimeout(() => {
        setIslandState("compact");
        setRecentNotification(null);
      }, 4500);
      return () => clearTimeout(returnTimer);
    }, 15000);

    return () => clearTimeout(timer);
  }, []);

  // Sync state based on hover or lock
  useEffect(() => {
    if (islandState === "notification") return;
    if (isHovered || isLockedOpen) {
      setIslandState("expanded");
    } else {
      setIslandState("compact");
    }
  }, [isHovered, isLockedOpen, islandState]);

  // Tab definitions
  const tabs = [
    { id: "feed", label: "Feed", icon: Rocket },
    { id: "loops", label: "Loops", icon: Tv },
    { id: "discoveries", label: "Discoveries", icon: Compass },
    { id: "messages", label: "Messages", icon: MessageSquare, badge: unreadCount },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <>
      {/* Absolute trigger area at the bottom of the screen to reveal the bar */}
      <div 
        className="fixed bottom-0 left-0 right-0 h-24 z-[9990] flex items-end justify-center pb-5"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="w-full max-w-xl px-4 flex justify-center">
          
          <motion.div
            layout
            transition={{ 
              type: "spring", 
              stiffness: 260, 
              damping: 24 
            }}
            onClick={(e) => {
              if (islandState === "compact" || islandState === "notification") {
                setIsLockedOpen(true);
                e.stopPropagation();
              }
            }}
            // Style conforms to exact same rounding radius 9999px glass-island throughout as specified
            className="glass-island px-3 sm:px-4 py-3 text-white flex items-center justify-between pointer-events-auto rounded-full select-none shadow-2xl relative overflow-hidden cursor-pointer"
            style={{
              width: islandState === "compact" ? "200px" : islandState === "notification" ? "min(420px, calc(100vw - 32px))" : "100%",
              height: "56px",
            }}
          >
            {/* Background luxury particle sheen */}
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent" />

            <AnimatePresence mode="wait">
              {islandState === "compact" && (
                <motion.div
                  key="compact"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full flex items-center justify-between text-white font-display text-xs tracking-[0.15em]"
                >
                  <div className="flex items-center gap-2 font-serif italic text-white/90">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-ping" />
                    <span>ORBITAL</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-white/50 text-[10px] font-mono border border-white/10 rounded-full px-2 py-0.5">
                    <SignalHigh className="w-3 h-3 text-emerald-400 animate-pulse" />
                    SECURE
                  </div>
                </motion.div>
              )}

              {islandState === "notification" && (
                <motion.div
                  key="notification"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 text-white/80 font-display font-medium min-w-0 flex-1">
                    <ShieldAlert className="w-4 h-4 animate-bounce text-white/80 shrink-0" />
                    <span className="truncate text-white/90 text-[11px] font-mono leading-tight">
                      {recentNotification}
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-white bg-white/10 rounded-full px-2 py-0.5 border border-white/20 shrink-0">
                    BEACON
                  </span>
                </motion.div>
              )}

              {islandState === "expanded" && (
                <motion.div
                  key="expanded"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="w-full flex items-center justify-around gap-1"
                >
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    return (
                      <button
                        key={tab.id}
                        onClick={(e) => {
                          setActiveTab(tab.id);
                          setIsLockedOpen(false);
                          e.stopPropagation();
                        }}
                        className="relative flex flex-col items-center justify-center py-1 px-1.5 sm:px-3 md:px-3.5 rounded-full transition-all duration-300 cursor-pointer group"
                      >
                        {/* Tab active dynamic bubble pill background */}
                        {isActive && (
                          <motion.div
                            layoutId="activeTabPill"
                            className="absolute inset-0 bg-white/10 border border-white/15 rounded-full z-0"
                            transition={{ type: "spring", stiffness: 220, damping: 20 }}
                          />
                        )}

                        <div className="relative z-10 flex flex-col items-center gap-0.5">
                          <Icon 
                            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:scale-110 ${
                              isActive ? "text-white" : "text-white/40 group-hover:text-white/80"
                            }`} 
                          />
                          <span 
                            className={`text-[8px] sm:text-[9px] tracking-widest uppercase transition-all duration-300 font-medium ${
                              isActive ? "text-white font-serif italic" : "text-white/40 group-hover:text-white/70"
                            }`}
                          >
                            {tab.label}
                          </span>
                        </div>

                        {/* Custom status circle */}
                        {tab.badge ? (
                          <span className="absolute -top-1 -right-0.5 sm:right-2 bg-blue-500 text-[8px] sm:text-[9px] font-mono font-bold w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full flex items-center justify-center text-white border border-[#020205]">
                            {tab.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
      
      {/* Small floating tooltip instruction when navigation is hidden */}
      <AnimatePresence>
        {!isHovered && !isLockedOpen && islandState === "compact" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-16 left-0 right-0 text-center pointer-events-none text-[9px] uppercase tracking-[0.3em] font-mono text-white/40 animate-pulse animate-twinkle px-4"
          >
            Hover bottom or tap to open Celestial Dock
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
