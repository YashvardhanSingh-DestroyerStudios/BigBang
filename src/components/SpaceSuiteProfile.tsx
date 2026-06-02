import { useState, Dispatch, SetStateAction } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, 
  Settings, 
  Bookmark, 
  Orbit, 
  Ship, 
  Award, 
  Sparkles, 
  Save, 
  FileText,
  BadgeAlert,
  Bell,
  Cpu,
  Heart,
  LogOut
} from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType, auth } from "../lib/firebase";
import { signOut } from "firebase/auth";
import { CelestialProfile, SpacePost } from "../types";

interface SpaceSuiteProfileProps {
  userProfile: CelestialProfile;
  setUserProfile: Dispatch<SetStateAction<CelestialProfile>>;
  bookmarkedPosts: SpacePost[];
  onRemoveBookmark: (id: string) => void;
  onLogout: () => void;
}

export default function SpaceSuiteProfile({ 
  userProfile, 
  setUserProfile, 
  bookmarkedPosts, 
  onRemoveBookmark,
  onLogout
}: SpaceSuiteProfileProps) {
  const [activeSubTab, setActiveSubTab] = useState<"telemetry" | "yacht" | "bookmarks" | "settings">("telemetry");
  
  // Local edit states
  const [editedName, setEditedName] = useState(userProfile.name);
  const [editedTitle, setEditedTitle] = useState(userProfile.title);
  const [editedCitizenship, setEditedCitizenship] = useState(userProfile.citizenship);
  const [editedVessel, setEditedVessel] = useState(userProfile.vesselName);

  // Settings Toggles
  const [notifyTransit, setNotifyTransit] = useState(true);
  const [highEncryption, setHighEncryption] = useState(true);
  const [autoSaveTelemetry, setAutoSaveTelemetry] = useState(false);

  // Status state
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    const updatedProfile = {
      ...userProfile,
      name: editedName,
      title: editedTitle,
      citizenship: editedCitizenship,
      vesselName: editedVessel,
    };

    // 1. Update local React state instantly for snappy UI
    setUserProfile(updatedProfile);

    // 2. Persist to Firestore
    try {
      const userDocRef = doc(db, "users", userProfile.id);
      await setDoc(userDocRef, updatedProfile);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${userProfile.id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutClick = async () => {
    try {
      await signOut(auth);
      onLogout();
    } catch (err) {
      console.error("Failed to disconnect subspace session:", err);
    }
  };

  const titleOptions = [
    "Class I Celestial Baroness",
    "Grand Duke of Sol",
    "Mars Mining Viceroy",
    "Orbital Spacetime Architect",
    "Dyson Swarm Overseer",
    "Sector High Archon"
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-10">
      
      {/* Top Banner / Avatar suite */}
      <div className="relative glass-panel rounded-[28px] p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 overflow-hidden shadow-2xl bg-white/[0.03] border-white/10">
        
        {/* Background ambient stars circle glow */}
        <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-white/5 blur-3xl pointer-events-none" />
        <div className="absolute right-10 top-5 max-md:static max-md:my-2 max-md:mx-auto text-[9px] font-mono text-white/30 border border-white/10 rounded-full px-2.5 py-1 uppercase select-none w-fit shrink-0">
          PROFILE // COORDINATES SECURE
        </div>

        {/* Profile Avatar */}
        <div className="relative shrink-0 select-none">
          <div className="w-24 h-24 rounded-full p-1 border border-white/25 bg-white/5 flex items-center justify-center">
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <span className="absolute bottom-1 right-1 bg-white text-black p-1.5 rounded-full text-xs font-bold leading-none w-6 h-6 flex items-center justify-center border border-white/30 shadow-md animate-pulse">
            {userProfile.streak}
          </span>
        </div>

        {/* General Meta details */}
        <div className="flex-1 text-center md:text-left flex flex-col gap-2">
          <div className="flex flex-col md:flex-row md:items-center gap-2 max-md:justify-center">
            <h2 className="text-2xl font-serif italic text-white tracking-tight">{userProfile.name}</h2>
            <span className="text-[10px] font-mono bg-white/10 border border-white/15 text-white/80 px-3 py-1 rounded-full w-fit max-md:mx-auto">
              {userProfile.citizenship}
            </span>
          </div>
          
          <p className="text-[11px] font-mono text-white/40">
            Node ID: @{userProfile.username}  •  Coordinates: {userProfile.orbitalCoordinates}
          </p>
          
          <p className="text-xs text-white/70 font-sans mt-1">
            "{userProfile.title}"
          </p>

          {/* Quick badge indexes */}
          <div className="flex flex-wrap items-center gap-3 pt-3 max-md:justify-center text-[10px] font-mono text-white/40">
            <span className="flex items-center gap-1">
              <Orbit className="w-3.5 h-3.5 text-white/60" /> Celestial Grade: {userProfile.rating.toFixed(2)}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Ship className="w-3.5 h-3.5 text-white/60" /> Premium Vessel: {userProfile.vesselName}
            </span>
          </div>
        </div>
      </div>

      {/* Main interactive suite setup */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Left Hand: Controller tabs (Col span 1) */}
        <div className="lg:col-span-1 glass-panel rounded-[28px] p-4 flex flex-col gap-2 shadow-md bg-white/[0.03] border border-white/10">
          <div className="text-[9px] uppercase font-mono tracking-widest text-white/40 font-semibold px-2 border-b border-white/5 pb-2 mb-2">
             Settings
          </div>

          {[
            { id: "telemetry", label: "Edit Profile", icon: User },
            { id: "yacht", label: "Vessel Specs", icon: Ship },
            { id: "bookmarks", label: "Saved Bookmarks", icon: Bookmark, badge: bookmarkedPosts.length },
            { id: "settings", label: "Settings", icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            const isSubActive = activeSubTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`w-full flex items-center justify-between px-5 py-3 rounded-full transition-all border text-xs tracking-wider uppercase cursor-pointer ${
                  isSubActive 
                    ? "bg-white/10 border-white/15 text-white"
                    : "bg-transparent border-transparent text-white/40 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-white/50" />
                  {tab.label}
                </span>
                
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="bg-white/10 text-white/80 text-[9px] font-mono px-2 py-0.5 rounded-full border border-white/10">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="h-[1px] bg-white/5 my-2" />

          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center gap-2 px-5 py-3 rounded-full transition-all border border-transparent text-xs tracking-wider uppercase text-red-400/80 hover:text-red-400 hover:bg-red-500/5 hover:border-red-500/15 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-400/50" />
            Sever Core Link
          </button>
        </div>

        {/* Right Hand: Sub-control workspace (Col span 3) */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            
            {/* Tab: Telemetry (Profile Editing) */}
            {activeSubTab === "telemetry" && (
              <motion.div
                key="telemetry"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="glass-panel p-6 rounded-[28px] flex flex-col gap-6 shadow-md bg-white/[0.03] border border-white/10"
              >
                <div className="border-b border-white/5 pb-3">
                  <h3 className="text-md font-serif italic text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-white/70" /> Edit Profile
                  </h3>
                  <p className="text-[10px] text-white/40 font-mono mt-0.5">Update your profile info.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-medium text-white/40 uppercase">Public Name</label>
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-white focus:outline-none focus:border-white/30 transition-colors duration-300 font-sans"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-medium text-white/40 uppercase">Preferred Citizenship</label>
                    <input
                      type="text"
                      value={editedCitizenship}
                      onChange={(e) => setEditedCitizenship(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-white focus:outline-none focus:border-white/30 transition-colors duration-300 font-sans"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-[10px] font-mono font-medium text-white/40 uppercase">Rank Description</label>
                    <select
                      value={editedTitle}
                      onChange={(e) => setEditedTitle(e.target.value)}
                      className="bg-[#0b0a11]/90 border border-white/10 rounded-[14px] px-4 py-2.5 text-white focus:outline-none focus:border-white/30 transition-colors duration-300 font-sans"
                    >
                      {titleOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleSaveProfile}
                  className="bg-white/10 border border-white/15 text-white font-semibold text-xs tracking-wider uppercase rounded-full py-3 px-6 hover:bg-white/15 cursor-pointer w-fit transition-all duration-300 flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" /> Save Profile
                </button>
              </motion.div>
            )}

            {/* Tab: Space Yacht Specs (Simulation details) */}
            {activeSubTab === "yacht" && (
              <motion.div
                key="yacht"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="glass-panel p-6 rounded-[28px] flex flex-col gap-6 shadow-md bg-white/[0.03] border border-white/10"
              >
                <div className="border-b border-white/5 pb-3">
                  <h3 className="text-md font-serif italic text-white flex items-center gap-2">
                    <Ship className="w-4 h-4 text-white/70" /> Vehicle Specifications
                  </h3>
                  <p className="text-[10px] text-white/40 font-mono mt-0.5">Details of your active celestial vessel.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-medium text-white/40 uppercase">Vessel Name</label>
                    <input
                      type="text"
                      value={editedVessel}
                      onChange={(e) => setEditedVessel(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-white focus:outline-none focus:border-white/30 font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-mono font-medium text-white/40 uppercase block mb-1">Engine Rating</span>
                    <div className="bg-[#0b0a11]/90 p-3 rounded-full border border-white/10 text-xs text-white/80 font-serif italic">
                      Class-S Engine (0.98c velocity)
                    </div>
                  </div>
                </div>

                <div className="bg-white/[0.02] border border-white/10 rounded-[20px] p-4 flex gap-3.5 items-start mt-2">
                  <Award className="w-5 h-5 text-white/70 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-serif italic text-white/90">Transit Clearance</h4>
                    <p className="text-xs text-white/60 mt-1 font-sans leading-relaxed">
                      Cleared across all standard celestial sectors and local orbital zones.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleSaveProfile}
                  className="bg-white/10 border border-white/15 text-white font-semibold text-xs tracking-wider uppercase rounded-full py-3 px-6 hover:bg-white/15 cursor-pointer w-fit transition-all duration-300 flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" /> Save Vessel Specs
                </button>
              </motion.div>
            )}

            {/* Tab: Bookmarks (Custom ledger) */}
            {activeSubTab === "bookmarks" && (
              <motion.div
                key="bookmarks"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="glass-panel p-6 rounded-[28px] flex flex-col gap-6 shadow-md bg-white/[0.03] border border-white/10"
              >
                <div className="border-b border-white/5 pb-3">
                  <h3 className="text-md font-serif italic text-white flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-white/70" /> Saved Bookmarks
                  </h3>
                  <p className="text-[10px] text-white/40 font-mono mt-0.5">Archived posts and updates.</p>
                </div>

                {bookmarkedPosts.length === 0 ? (
                  <div className="text-center py-10 flex flex-col gap-3 items-center justify-center">
                    <Bookmark className="w-8 h-8 text-white/20 animate-pulse" />
                    <p className="text-xs text-white/40 font-mono">No stored broadcasts found.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {bookmarkedPosts.map((post) => (
                      <div 
                        key={post.id} 
                        className="bg-white/[0.02] border border-white/10 rounded-[20px] p-4 flex flex-col gap-3 relative hover:border-white/20 transition duration-300"
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-serif italic text-white/90">{post.author.name}</span>
                            <span className="text-[8px] font-mono text-white/40">@{post.author.username}</span>
                          </div>
                          
                          <button
                            onClick={() => onRemoveBookmark(post.id)}
                            className="text-[9px] uppercase tracking-wider font-mono text-white/40 hover:text-rose-400 cursor-pointer"
                          >
                            Remove Bookmark
                          </button>
                        </div>
                        <p className="text-xs text-white/75 font-sans leading-relaxed">
                          {post.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab: Settings */}
            {activeSubTab === "settings" && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="glass-panel p-6 rounded-[28px] flex flex-col gap-6 shadow-md bg-white/[0.03] border border-white/10"
              >
                <div className="border-b border-white/5 pb-3">
                  <h3 className="text-md font-serif italic text-white flex items-center gap-2">
                    <Settings className="w-4 h-4 text-white/70" /> Settings
                  </h3>
                  <p className="text-[10px] text-white/40 font-mono mt-0.5">Control your preferences and notification status.</p>
                </div>

                <div className="flex flex-col gap-4 text-xs font-sans">
                  {/* Toggle Notification */}
                  <div className="flex items-center justify-between p-3.5 bg-white/5 border border-white/10 rounded-[18px]">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold text-white/90 flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-white/60" /> Notifications
                      </span>
                      <span className="text-[10px] text-white/40 font-mono">Receive real-time alerts for active updates.</span>
                    </div>
                    <button
                      onClick={() => setNotifyTransit(!notifyTransit)}
                      className={`w-10 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                        notifyTransit ? "bg-white/40" : "bg-white/10"
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-black transition-transform ${
                        notifyTransit ? "translate-x-4" : "translate-x-0"
                      }`} />
                    </button>
                  </div>

                  {/* Toggle High Encryption */}
                  <div className="flex items-center justify-between p-3.5 bg-white/5 border border-white/10 rounded-[18px]">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold text-white/90 flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-white/60" /> Chat Encryption
                      </span>
                      <span className="text-[10px] text-white/40 font-mono">Enforce secure end-to-end encryption on messages.</span>
                    </div>
                    <button
                      onClick={() => setHighEncryption(!highEncryption)}
                      className={`w-10 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                        highEncryption ? "bg-white/40" : "bg-white/10"
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-black transition-transform ${
                        highEncryption ? "translate-x-4" : "translate-x-0"
                      }`} />
                    </button>
                  </div>

                  {/* Toggle Auto Save info */}
                  <div className="flex items-center justify-between p-3.5 bg-white/5 border border-white/10 rounded-[18px]">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold text-white/90 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-white/60" /> Automatic Archiving
                      </span>
                      <span className="text-[10px] text-white/40 font-mono">Keep automatic offline copies of discoveries logged.</span>
                    </div>
                    <button
                      onClick={() => setAutoSaveTelemetry(!autoSaveTelemetry)}
                      className={`w-10 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                        autoSaveTelemetry ? "bg-white/40" : "bg-white/10"
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-black transition-transform ${
                        autoSaveTelemetry ? "translate-x-4" : "translate-x-0"
                      }`} />
                    </button>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-[18px] p-4 text-[10px] font-mono text-white/60 flex items-center gap-2">
                  <BadgeAlert className="w-4 h-4 text-white/40" /> NOTE: Settings are synchronized securely to your local station profile.
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
