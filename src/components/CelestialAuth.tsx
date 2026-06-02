import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  auth, 
  db, 
  handleFirestoreError, 
  OperationType 
} from "../lib/firebase";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut
} from "firebase/auth";
import { doc, getDoc, setDoc, getDocFromServer } from "firebase/firestore";
import { 
  Sparkles, 
  Orbit, 
  Radio, 
  Fingerprint, 
  Mail, 
  Lock, 
  User, 
  Compass, 
  ChevronRight,
  ShieldCheck,
  Globe
} from "lucide-react";
import { CelestialProfile } from "../types";

// Premium avatars representing different cosmic factions
const FACTION_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", // Architect
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150", // Commander
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150", // Xenobiologist
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150"  // Pioneer
];

// Aesthetic sector choices
const STELLAR_SECTORS = [
  { id: "kepler", label: "Kepler Alliance Baron", rank: "Class I Citizen", vessel: "Kepler Solar Voyager", coordinates: "KEP-ORB-2292" },
  { id: "mars", label: "Mars Syndicate Viceroy", rank: "Class II Director", vessel: "Astra Phobos Cruiser", coordinates: "MARS-SYN-9041" },
  { id: "titan", label: "Triton Ring Cartographer", rank: "Class I Specialist", vessel: "Stardust Eclipse", coordinates: "TRITON-BELT-004" },
  { id: "quantum", label: "Quantum Dyson Researcher", rank: "Class I Scientist", vessel: "Planck Singularity Drive", coordinates: "DYSON-RES-4412" }
];

interface CelestialAuthProps {
  onAuthSuccess: (profile: CelestialProfile) => void;
}

export default function CelestialAuth({ onAuthSuccess }: CelestialAuthProps) {
  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");
  
  // Credentials
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [selectedSector, setSelectedSector] = useState(STELLAR_SECTORS[0].id);
  const [avatarIndex, setAvatarIndex] = useState(0);

  // Status
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successText, setSuccessText] = useState<string | null>(null);

  // Validate connection utility on initial link
  const testFirebaseConnection = async () => {
    try {
      await getDocFromServer(doc(db, "test", "connection"));
    } catch (err) {
      if (err instanceof Error && err.message.includes("the client is offline")) {
        console.error("Firebase state is currently offline.");
      }
    }
  };

  // Setup user record in Firestore
  const createOrRetrieveUserProfile = async (uid: string, defaults: { name: string; email: string }) => {
    const userDocRef = doc(db, "users", uid);
    let userSnap;
    try {
      userSnap = await getDoc(userDocRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    }

    if (userSnap && userSnap.exists()) {
      return userSnap.data() as CelestialProfile;
    } else {
      // Setup pristine luxury coordinates profile
      const sectorObj = STELLAR_SECTORS.find(s => s.id === selectedSector) || STELLAR_SECTORS[0];
      const usernameGenerated = defaults.email.split("@")[0] + "_" + Math.floor(Math.random() * 90 + 10);
      
      const newProfile: CelestialProfile = {
        id: uid,
        name: defaults.name || fullName || "Vanguard Pioneer",
        username: usernameGenerated,
        avatar: FACTION_AVATARS[avatarIndex],
        title: sectorObj.label,
        rank: sectorObj.rank,
        rating: parseFloat((Math.random() * 1.4 + 8.5).toFixed(2)), // VIP 8.50 - 9.90 rating
        orbitalCoordinates: sectorObj.coordinates + "." + Math.floor(Math.random() * 900 + 100) + "X",
        vesselName: sectorObj.vessel,
        citizenship: sectorObj.label.split(" ").slice(0, 2).join(" ") || "Class I Citizen",
        streak: 1,
        bookmarks: []
      };

      try {
        await setDoc(userDocRef, newProfile);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}`);
      }

      return newProfile;
    }
  };

  // Google Authentication Single Sign-on
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorText(null);
    setSuccessText(null);
    await testFirebaseConnection();

    try {
      const provider = new GoogleAuthProvider();
      // Enforce custom clean parameters
      provider.setCustomParameters({
        prompt: "select_account"
      });
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        setSuccessText("BIO-LINK SECURED. RETRIEVING CITIZENSHIP HOLOGRAM...");
        const profile = await createOrRetrieveUserProfile(result.user.uid, {
          name: result.user.displayName || "",
          email: result.user.email || ""
        });
        onAuthSuccess(profile);
      }
    } catch (err: any) {
      console.error("Google Auth error:", err);
      if (err.code === "auth/popup-closed-by-user") {
        setErrorText("Biometric link canceled: The authorization transmission window was closed before selection.");
      } else if (err.code === "auth/operation-not-allowed") {
        setErrorText("Biometric Google login protocol is offline. Please ensure Google Auth is enabled under Authentication > Sign-in method in your Firebase Console.");
      } else {
        setErrorText(err.message || "Failed to establish biometric google uplink.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Traditional sign in
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorText("Resonance signature mismatch: please specify both email and password.");
      return;
    }
    setLoading(true);
    setErrorText(null);
    setSuccessText(null);
    await testFirebaseConnection();

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result.user) {
        setSuccessText("RESONANCE SECURE. SYNCING PROFILE CORES...");
        const profile = await createOrRetrieveUserProfile(result.user.uid, {
          name: "",
          email: result.user.email || ""
        });
        onAuthSuccess(profile);
      }
    } catch (err: any) {
      console.error("Email login failure:", err);
      if (err.code === "auth/operation-not-allowed") {
        setErrorText("Traditional Email/Password protocol is offline. You must enable the Email/Password provider under Authentication > Sign-in method in your Firebase console.");
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        setErrorText("Security signature declined. Sync key code incorrect or unrecognized.");
      } else if (err.code === "auth/invalid-email") {
        setErrorText("Invalid anchor format. Please provide a valid email structure.");
      } else {
        setErrorText(err.message || "Uplink synchronization protocol failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Traditional registration / sign up
  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !fullName) {
      setErrorText("Pioneer record missing required credentials (Name, Email, Password).");
      return;
    }
    if (password.length < 6) {
      setErrorText("Encryption Key weak: passcode must be at least 6 characters.");
      return;
    }

    setLoading(true);
    setErrorText(null);
    setSuccessText(null);
    await testFirebaseConnection();

    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (result.user) {
        setSuccessText("CITIZEN ARCHIVE INITIALIZED. GENERATING QUANTUM ID...");
        const profile = await createOrRetrieveUserProfile(result.user.uid, {
          name: fullName,
          email: email
        });
        onAuthSuccess(profile);
      }
    } catch (err: any) {
      console.error("Registration failure:", err);
      if (err.code === "auth/operation-not-allowed") {
        setErrorText("Traditional Email/Password registration is offline. Please enable the Email/Password provider under Authentication > Sign-in method in your Firebase console.");
      } else if (err.code === "auth/email-already-in-use") {
        setErrorText("This sub-space resonance node is already archived. Resonate your sync key instead.");
      } else if (err.code === "auth/invalid-email") {
        setErrorText("Invalid anchor format. Please provide a valid email structure.");
      } else {
        setErrorText(err.message || "Failed to catalog citizenship records.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Selected Sector details helper
  const activeSectorObj = STELLAR_SECTORS.find(s => s.id === selectedSector) || STELLAR_SECTORS[0];

  return (
    <div className="w-full max-w-lg mx-auto px-4 relative z-20 py-12 flex flex-col justify-center min-h-[85vh]">
      
      {/* Outer Halo Decorative Circle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full border border-white/[0.02] pointer-events-none z-0 rotate-180 animate-pulse animate-[spin_120s_linear_infinite]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] rounded-full border border-white/[0.04] border-dashed pointer-events-none z-0 animate-[spin_60s_linear_infinite]" />

      <div className="relative z-10 text-center mb-8">
        <div className="mx-auto w-12 h-12 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center mb-4 text-white shadow-[0_0_15px_rgba(255,255,255,0.05)]">
          <Orbit className="w-5 h-5 animate-[spin_8s_linear_infinite]" />
        </div>
        <h1 className="text-3xl font-serif italic text-white tracking-widest uppercase mb-2 select-none">
          ORBITAL
        </h1>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-white/40">
          Privé Celestial Network // Subspace Link
        </p>
      </div>

      {/* Main glass controller container */}
      <motion.div 
        layout
        className="glass-panel rounded-[28px] border border-white/10 bg-white/[0.02] backdrop-blur-xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col gap-6"
      >
        {/* Step Selector Tab Pills */}
        <div className="flex bg-white/[0.02] border border-white/5 p-1 rounded-full text-[10px] uppercase font-mono tracking-widest text-[#f8fafc]/50 relative">
          <button 
            type="button"
            onClick={() => { setActiveTab("signin"); setErrorText(null); }}
            className={`w-1/2 py-2.5 px-4 rounded-full transition-all duration-300 relative z-10 font-medium ${activeTab === "signin" ? "text-white font-bold" : "hover:text-white/80"}`}
          >
            Resonate Sync Key
            {activeTab === "signin" && (
              <motion.div 
                layoutId="activeAuthTab" 
                className="absolute inset-0 bg-white/[0.06] rounded-full border border-white/10 -z-10 shadow-inner" 
              />
            )}
          </button>
          <button 
            type="button"
            onClick={() => { setActiveTab("signup"); setErrorText(null); }}
            className={`w-1/2 py-2.5 px-4 rounded-full transition-all duration-300 relative z-10 font-medium ${activeTab === "signup" ? "text-white font-bold" : "hover:text-white/80"}`}
          >
            Acquire Citizenship
            {activeTab === "signup" && (
              <motion.div 
                layoutId="activeAuthTab" 
                className="absolute inset-0 bg-white/[0.06] rounded-full border border-white/10 -z-10 shadow-inner" 
              />
            )}
          </button>
        </div>

        {/* Dynamic transition for forms */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-5"
          >
            {/* Status indicators */}
            {errorText && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-[18px] p-3.5 text-[10px] font-mono text-red-400 text-left flex gap-2.5 items-start">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                <p className="leading-relaxed">DIAGNOSTIC STATUS // {errorText.toUpperCase()}</p>
              </div>
            )}

            {successText && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-[18px] p-3.5 text-[10px] font-mono text-emerald-400 text-left flex gap-2.5 items-start animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <p className="leading-relaxed">COSMIC NETWORK UPLINK // {successText}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={activeTab === "signin" ? handleEmailSignIn : handleEmailSignUp} className="flex flex-col gap-4">
              {activeTab === "signup" && (
                <>
                  {/* Full Name */}
                  <div className="relative">
                    <label className="text-[9px] font-mono tracking-wider text-white/40 uppercase block mb-1.5 px-1.5">Citizen Full Name</label>
                    <div className="relative">
                      <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                      <input 
                        type="text" 
                        required
                        disabled={loading}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Commander Arthur Pendelton"
                        className="w-full bg-white/[0.02] border border-white/5 hover:border-white/10 focus:border-white/20 rounded-full py-3.5 pl-12 pr-6 text-xs text-white placeholder-white/30 outline-none transition-all duration-300 font-sans"
                      />
                    </div>
                  </div>

                  {/* Faction and Archetype selectors */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-[9px] font-mono tracking-wider text-white/40 uppercase block mb-1.5 px-1.5">Designated Sector</label>
                      <select
                        disabled={loading}
                        value={selectedSector}
                        onChange={(e) => setSelectedSector(e.target.value)}
                        className="w-full bg-[#0a0a0f] border border-white/5 hover:border-white/10 focus:border-white/20 rounded-full py-3 px-4 text-[10px] text-white/80 font-sans outline-none cursor-pointer"
                      >
                        {STELLAR_SECTORS.map(s => (
                          <option key={s.id} value={s.id} className="bg-[#0b0a11]">
                            {s.label.split(" ")[0]} Federation
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] font-mono tracking-wider text-white/40 uppercase block mb-1.5 px-1.5">Selected Avatar</label>
                      <div className="flex gap-1.5 items-center justify-between bg-[#0a0a0f] pl-3 pr-1.5 py-1.5 rounded-full border border-white/5">
                        <img 
                          src={FACTION_AVATARS[avatarIndex]} 
                          alt="Hologram avatar" 
                          className="w-6 h-6 rounded-full border border-white/20 object-cover" 
                        />
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => setAvatarIndex((prev) => (prev + 1) % FACTION_AVATARS.length)}
                          className="text-[9px] uppercase font-mono tracking-widest text-white/50 px-3 py-1 hover:text-white transition-colors cursor-pointer"
                        >
                          Cycle
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Aesthetic feedback preview */}
                  <div className="p-3.5 bg-white/[0.01] border border-white/5 rounded-[18px] text-[9px] font-mono text-white/40 text-left leading-relaxed">
                    <div className="text-white/60 mb-0.5 uppercase tracking-wider flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5 text-white/50" /> Archetype Telemetry Vector
                    </div>
                    Citizenship: <span className="text-white/80">{activeSectorObj.label}</span> // Vessel: <span className="text-white/80">{activeSectorObj.vessel}</span> // Launch Signal Anchor: <span className="text-white/80">{activeSectorObj.coordinates}</span>
                  </div>
                </>
              )}

              {/* Email */}
              <div className="relative">
                <label className="text-[9px] font-mono tracking-wider text-white/40 uppercase block mb-1.5 px-1.5">Subspace Email Anchor</label>
                <div className="relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input 
                    type="email" 
                    required
                    disabled={loading}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@stellar-node.com"
                    className="w-full bg-white/[0.02] border border-white/5 hover:border-white/10 focus:border-white/20 rounded-full py-3.5 pl-12 pr-6 text-xs text-white placeholder-white/30 outline-none transition-all duration-300 font-sans"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="relative">
                <label className="text-[9px] font-mono tracking-wider text-white/40 uppercase block mb-1.5 px-1.5">Authentication Passcode</label>
                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input 
                    type="password" 
                    required
                    disabled={loading}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/[0.02] border border-white/5 hover:border-white/10 focus:border-white/20 rounded-full py-3.5 pl-12 pr-6 text-xs text-white placeholder-white/30 outline-none transition-all duration-300 font-sans"
                  />
                </div>
              </div>

              {/* Action trigger button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-white/10 hover:bg-white/15 border border-white/10 text-white font-semibold text-xs px-6 py-3.5  rounded-full cursor-pointer transition-all duration-300 flex items-center justify-center gap-2.5 uppercase tracking-widest mt-2 hover:shadow-[0_0_15px_rgba(255,255,255,0.05)] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Radio className="w-3.5 h-3.5 animate-spin text-white/60 shrink-0" />
                    Connecting Subspace Orbit...
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeTab === "signin" ? "Resonate Security Sync" : "Deploy Citizenship Code"}</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </AnimatePresence>

        {/* Divider line design with starlight sparkle */}
        <div className="flex items-center gap-3 w-full">
          <div className="h-[1px] bg-white/10 flex-grow" />
          <div className="text-[8px] tracking-[0.3em] font-mono uppercase text-[#f8fafc]/30 flex items-center gap-1 select-none font-bold">
            <Sparkles className="w-2.5 h-2.5 animate-pulse text-[#f8fafc]/40" />
            Biometric Linkage
          </div>
          <div className="h-[1px] bg-white/10 flex-grow" />
        </div>

        {/* Google Biometric Uplink Single Sign On Option */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="w-full bg-[#0a0a0f] border border-white/5 rounded-full px-5 py-3.5 hover:bg-white/[0.03] transition-all duration-300 flex items-center justify-between gap-3 text-xs text-white/90 hover:shadow-[0_0_10px_rgba(255,255,255,0.03)] cursor-pointer disabled:opacity-50"
        >
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="font-semibold tracking-wider text-[10px] sm:text-xs">ESTABLISH GOOGLE BIOMETRIC UPLINK</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-white/30 shrink-0" />
        </button>

        <div className="text-[9px] font-mono text-center text-white/30 leading-relaxed max-w-[280px] mx-auto">
          Security protocol handled via Google OAuth & encrypted TLS channels. Unauthorized access triggers sector lockdown.
        </div>
      </motion.div>
    </div>
  );
}
