import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  Play, 
  Pause, 
  Speaker, 
  Volume2, 
  VolumeX, 
  Sparkles,
  RefreshCw,
  Orbit,
  ArrowLeft
} from "lucide-react";
import { SpaceReel } from "../types";

export default function OrbitLoops() {
  const [loops, setLoops] = useState<SpaceReel[]>([
    {
      id: "l1",
      title: "Approaching Titan's Molten Methane Coasts",
      creator: {
        name: "Lady Stella Vance",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
        coordinates: "SAT-TTN-Z9"
      },
      visualTheme: "Nebula",
      likes: 1240,
      commentsCount: 89,
      shares: 310,
      duration: 15,
      description: "Cruising 500 meters above the pristine orange shorelines of Ligeia Mare on Titan. Methane currents are stunning tonight.",
      ambientSound: "Deep Sonar"
    },
    {
      id: "l2",
      title: "Hyper-drive Compression Test (Class-S Engine)",
      creator: {
        name: "Baron von Cassian",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
        coordinates: "SOL-WARP-S3"
      },
      visualTheme: "Blackhole",
      likes: 3820,
      commentsCount: 156,
      shares: 890,
      duration: 20,
      description: "Bending spacetime coordinates. Watch carefully how starlight shifts into a blueshift ring just before the jump.",
      ambientSound: "Quantum Hum"
    },
    {
      id: "l3",
      title: "Speculative Mining Laser Diagnostics (Psyche)",
      creator: {
        name: "V Viceroy Marcus",
        avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
        coordinates: "AST-16P-M2"
      },
      visualTheme: "RingDust",
      likes: 932,
      commentsCount: 42,
      shares: 110,
      duration: 12,
      description: "Harmonizing our heavy thermal pulse lasers with Asteroid Psyche's cobalt resonant grid. Beautiful laser waves.",
      ambientSound: "Thermal Whine"
    },
    {
      id: "l4",
      title: "Ambient Sunset from Elysium Yacht Deck",
      creator: {
        name: "Nirvana Travel Corp",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        coordinates: "EARTH-ORB-EY9"
      },
      visualTheme: "Supernova",
      likes: 2190,
      commentsCount: 112,
      shares: 450,
      duration: 18,
      description: "Our weekly slow orbit sunset ritual. Seeing Africa light up as twilight sweeps the Atlantic. Absolute perfection.",
      ambientSound: "Gravity Drift"
    }
  ]);

  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Web Audio Synth Variables
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Canvas Drawing for Reels Vector Simulations
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const activeReel = loops.find((l) => l.id === activeReelId) || null;

  // Sound Engine Setup (Synthesizer to generate real synth ambient cosmic sound!)
  const startSynth = (themeType: string) => {
    if (!soundEnabled) return;
    try {
      // Lazy load AudioContext
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      // Stop previous osc if running
      stopSynth();

      // Setup Oscillator
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gainNode = ctx.createGain();

      // Configure frequencies based on galactic theme
      if (themeType === "Blackhole") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(65, ctx.currentTime); // Low gravity hum
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(150, ctx.currentTime);
      } else if (themeType === "Nebula") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(110, ctx.currentTime); // Soft drone
        filter.type = "peaking";
        filter.frequency.setValueAtTime(300, ctx.currentTime);
      } else if (themeType === "RingDust") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(400, ctx.currentTime);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(85, ctx.currentTime);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(250, ctx.currentTime);
      }

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      gainNode.gain.setValueAtTime(0.001, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.04, ctx.currentTime + 1.5); // Sweet volume scale

      // Add soft cosmic vibrato
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.5, ctx.currentTime); // 0.5hz
      lfoGain.gain.setValueAtTime(8, ctx.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      lfo.start();
      osc.start();

      oscillatorRef.current = osc;
      filterRef.current = filter;
      gainNodeRef.current = gainNode;
    } catch (e) {
      console.error("Audio Context initialization failed:", e);
    }
  };

  const stopSynth = () => {
    try {
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
        oscillatorRef.current = null;
      }
    } catch (e) {}
  };

  // Toggle play/pause
  const togglePlay = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    if (!nextState) {
      stopSynth();
    } else if (activeReel) {
      startSynth(activeReel.visualTheme);
    }
  };

  // Handle sparking (likes) inside loop
  const handleSparkReel = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    setLoops((prev) =>
      prev.map((l) => {
        if (l.id === id) {
          const sparkState = !l.isSparked;
          return {
            ...l,
            likes: sparkState ? l.likes + 1 : l.likes - 1,
            isSparked: sparkState
          };
        }
        return l;
      })
    );
  };

  // Render High Quality Orbit and Gravitational simulations on <canvas>
  useEffect(() => {
    if (!activeReelId || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const handleResize = () => {
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth || 400;
        canvas.height = canvas.parentElement.clientHeight || 600;
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    let tick = 0;
    const draw = () => {
      ctx.fillStyle = "rgba(4, 4, 6, 0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      tick += 0.012;

      if (activeReel?.visualTheme === "Blackhole") {
        // Render gravitational lensing warp lines
        const maxRadius = Math.min(cx, cy) * 0.85;
        ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
        ctx.lineWidth = 1;

        for (let r = 30; r < maxRadius; r += 15) {
          const lensWarp = Math.sin(tick + r * 0.05) * 12;
          ctx.beginPath();
          ctx.arc(cx, cy, r + lensWarp, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw central event horizon
        const grad = ctx.createRadialGradient(cx, cy, 5, cx, cy, 32);
        grad.addColorStop(0, "rgba(0, 0, 0, 1)");
        grad.addColorStop(0.8, "rgba(5, 5, 8, 1)");
        grad.addColorStop(1, "rgba(223, 176, 69, 0.65)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 32, 0, Math.PI * 2);
        ctx.fill();

        // Gravitational disk matter rings
        ctx.strokeStyle = "rgba(223, 176, 69, 0.75)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 75, 18, Math.PI / 6 + Math.sin(tick * 0.5) * 0.1, 0, Math.PI * 2);
        ctx.stroke();
      } 
      else if (activeReel?.visualTheme === "Nebula") {
        // Render swirling colored gas grids
        ctx.strokeStyle = "rgba(139, 92, 246, 0.3)";
        ctx.lineWidth = 1;
        const spacing = 25;

        for (let x = 0; x < canvas.width; x += spacing) {
          ctx.beginPath();
          for (let y = 0; y < canvas.height; y += 8) {
            const shift = Math.sin(tick + y * 0.02 + x * 0.02) * 14;
            if (y === 0) ctx.moveTo(x + shift, y);
            else ctx.lineTo(x + shift, y);
          }
          ctx.stroke();
        }

        // Star gas flares
        ctx.fillStyle = "rgba(34, 211, 238, 0.8)";
        for (let s = 0; s < 5; s++) {
          const starX = cx + Math.sin(tick + s) * 90;
          const starY = cy + Math.cos(tick*0.8 + s) * 90;
          ctx.beginPath();
          ctx.arc(starX, starY, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } 
      else if (activeReel?.visualTheme === "RingDust") {
        // Render rotating Saturn-like rings
        ctx.strokeStyle = "rgba(223, 176, 69, 0.15)";
        ctx.lineWidth = 1;
        
        // Sphere
        ctx.beginPath();
        ctx.arc(cx, cy, 55, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(16, 16, 24, 0.95)";
        ctx.fill();
        ctx.stroke();

        // 3D Rings
        const rCount = 12;
        for (let r = 0; r < rCount; r++) {
          const radiusX = 90 + r * 7;
          const radiusY = 22 + r * 2;
          ctx.strokeStyle = `rgba(223, 176, 69, ${0.4 - r * 0.02})`;
          ctx.beginPath();
          ctx.ellipse(cx, cy, radiusX, radiusY, Math.PI / 8, 0, Math.PI * 2);
          ctx.stroke();
        }
      } 
      else if (activeReel?.visualTheme === "Supernova") {
        // Spark expansion grid
        const points = 16;
        ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
        ctx.lineWidth = 1.2;

        for (let p = 0; p < points; p++) {
          const angle = (p / points) * Math.PI * 2 + tick * 0.2;
          const innerR = 40 + Math.sin(tick * 3 + p) * 12;
          const outerR = 120 + Math.cos(tick * 2 + p) * 20;

          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
          ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
          ctx.stroke();
        }
      }

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    animationFrameRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [activeReelId, activeReel?.visualTheme]);

  // Handle active stream transitions
  const launchReel = (reelId: string) => {
    setActiveReelId(reelId);
    setIsPlaying(true);
    const target = loops.find((l) => l.id === reelId);
    if (target) {
      setTimeout(() => {
        startSynth(target.visualTheme);
      }, 100);
    }
  };

  const closeReel = () => {
    stopSynth();
    setActiveReelId(null);
  };

  // Handle mute toggling
  const handleToggleSound = (e: MouseEvent) => {
    e.stopPropagation();
    const nextSound = !soundEnabled;
    setSoundEnabled(nextSound);
    if (nextSound && isPlaying && activeReel) {
      setTimeout(() => startSynth(activeReel.visualTheme), 50);
    } else {
      stopSynth();
    }
  };

  // Clean-up Synth when leaving view
  useEffect(() => {
    return () => stopSynth();
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-10">
      
      {/* Header Segment */}
      <div>
        <span className="text-xs uppercase tracking-[0.3em] font-mono text-white/50 font-semibold flex items-center gap-1.5 mb-1.5">
          <Orbit className="w-4 h-4 text-white animate-spin" /> Loops // Live
        </span>
        <h1 className="text-3xl md:text-4xl font-serif italic tracking-tight text-white mb-2">
          Loops
        </h1>
        <p className="text-xs text-white/40 font-sans max-w-xl leading-relaxed">
          Synthesized ambient audio and soundscapes. Select a loop to enable audio.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!activeReelId ? (
          /* Grid of beautiful high-class space loop covers */
          <motion.div
            key="grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {loops.map((reel) => {
              // Custom colors based on visual themes for backgrounds
              const borderTheme = "hover:border-white/30";
              const accentLight = reel.visualTheme === "Blackhole" ? "via-cyan-500/5" : reel.visualTheme === "Nebula" ? "via-violet-500/5" : "via-white/5";

              return (
                <div
                  key={reel.id}
                  onClick={() => launchReel(reel.id)}
                  // Conforming entirely to the same border-radius, 28px
                  className={`glass-panel border-white/10 group relative p-5 rounded-[28px] cursor-pointer transition-all duration-500 hover:y-[-4px] flex flex-col justify-between h-[360px] overflow-hidden bg-white/[0.03] ${borderTheme}`}
                >
                  {/* Subtle pulsing background gradients */}
                  <div className={`absolute inset-0 bg-gradient-to-b from-transparent ${accentLight} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />

                  {/* Top Creator row */}
                  <div className="flex items-center gap-2 relative z-10">
                    <img 
                      src={reel.creator.avatar} 
                      alt={reel.creator.name} 
                      className="w-7 h-7 rounded-full border border-white/10" 
                    />
                    <div>
                      <h4 className="text-[11px] font-serif italic text-white/90">{reel.creator.name}</h4>
                      <p className="text-[8px] font-mono text-white/40 leading-none">@{reel.creator.coordinates}</p>
                    </div>
                    <span className="ml-[auto] text-[8px] font-mono border border-white/10 text-white/70 px-2 py-0.5 rounded-full bg-white/5">
                      {reel.visualTheme}
                    </span>
                  </div>

                  {/* Dynamic central rotating vector outline */}
                  <div className="flex items-center justify-center my-6 h-32 relative z-10 select-none">
                    <div className="w-20 h-20 rounded-full border border-white/5 flex items-center justify-center group-hover:border-white/20 transition-all duration-700 scale-95 group-hover:scale-105">
                      {reel.visualTheme === "Blackhole" && (
                        <div className="w-10 h-10 rounded-full bg-[#020205] border border-cyan-500/80 animate-pulse glow-cyan" />
                      )}
                      {reel.visualTheme === "Nebula" && (
                        <div className="w-12 h-12 rounded-full border border-dashed border-violet-500/80 animate-spin" style={{ animationDuration: "12s" }} />
                      )}
                      {reel.visualTheme === "RingDust" && (
                        <div className="w-14 h-4 border border-white/40 rounded-full rotate-[20deg] animate-pulse" />
                      )}
                      {reel.visualTheme === "Supernova" && (
                        <div className="w-8 h-8 rounded-full border border-white/30 bg-white/5 flex items-center justify-center">
                          <Sparkles className="w-4 h-4 text-white/80 animate-bounce" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Title & Stats */}
                  <div className="relative z-10 flex flex-col gap-2">
                    <h3 className="font-serif italic text-sm text-white/90 tracking-tight leading-snug group-hover:text-white transition-colors duration-300">
                      {reel.title}
                    </h3>
                    
                    <div className="flex items-center justify-between text-[10px] font-mono text-white/40 pt-2 border-t border-white/5">
                      <button 
                        onClick={(e) => handleSparkReel(reel.id, e)}
                        className={`flex items-center gap-1 hover:text-rose-400 cursor-pointer ${reel.isSparked ? "text-rose-500" : ""}`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${reel.isSparked ? "fill-rose-500 stroke-rose-500" : ""}`} />
                        <span>{reel.likes}</span>
                      </button>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        <span>{reel.commentsCount}</span>
                      </span>
                      <span className="text-[9px] uppercase tracking-wider text-white/30 group-hover:text-white/70 transition-colors">
                        Expand Loop
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        ) : (
          /* Active Cinematic Loop Player Space (Full block) */
          <motion.div
            key="active"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: 15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto"
          >
            {/* Simulation Deck Panel - Col span 2 */}
            <div className="lg:col-span-2 glass-panel p-1 rounded-[28px] bg-white/[0.02] border border-white/15 flex flex-col items-center justify-center min-h-[460px] relative overflow-hidden text-center shadow-2xl">
              
              {/* Actual vector simulation canvas draws here */}
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block bg-[#020205]/40" />

              {/* Close Button back to Grid */}
              <button
                onClick={closeReel}
                className="absolute top-4 left-4 z-20 cursor-pointer p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 text-white transition-all duration-300"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {/* Audio controller and mute trigger */}
              <button
                onClick={handleToggleSound}
                className="absolute top-4 right-4 z-20 cursor-pointer p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/15 text-white transition-all duration-300 flex items-center gap-2 text-xs font-mono px-3"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-white animate-pulse" />
                    <span className="text-[10px] text-white font-semibold font-serif italic">Hum Active</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-white/40" />
                    <span className="text-[10px] text-white/40">Click to Audio</span>
                  </>
                )}
              </button>

              {/* Central Player controls overlay */}
              <div className="relative z-10 flex flex-col items-center gap-4">
                <button
                  onClick={togglePlay}
                  className="w-16 h-16 rounded-full glass-panel border-white/20 bg-white/10 flex items-center justify-center text-white hover:bg-white/20 hover:scale-105 active:scale-95 duration-300 cursor-pointer shadow-lg"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 fill-white stroke-none" />
                  ) : (
                    <Play className="w-6 h-6 fill-white translate-x-0.5 stroke-none" />
                  )}
                </button>
                <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-white/40 pointer-events-none">
                  {isPlaying ? "COMPRESSING SPACE-WAVE" : "ENGINES HALTED"}
                </span>
              </div>

              {/* Bottom active coordinates telemetry band */}
              <div className="absolute bottom-4 inset-x-4 bg-white/5 border border-white/10 backdrop-blur-md px-4 py-2 flex justify-between items-center text-[9px] font-mono text-white/40 rounded-[14px]">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>TRANSMISSION SOURCE: {activeReel.creator.coordinates}</span>
                </div>
                <span>THEME SOUND: {activeReel.ambientSound}</span>
              </div>
            </div>

            {/* Sidebar with descriptors/interactions (Col span 1) */}
            <div className="glass-panel p-6 rounded-[28px] bg-white/[0.03] border border-white/10 flex flex-col justify-between shadow-xl">
              
              {/* Creator details */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={activeReel.creator.avatar}
                    alt={activeReel.creator.name}
                    className="w-10 h-10 rounded-full object-cover border border-white/10"
                  />
                  <div>
                    <h3 className="text-sm font-serif italic text-white/90">{activeReel.creator.name}</h3>
                    <p className="text-[9px] font-mono text-white/40">Coordinate index: {activeReel.creator.coordinates}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mt-2">
                  <h2 className="text-lg font-serif italic text-white/95 tracking-tight leading-tight">
                    {activeReel.title}
                  </h2>
                  <p className="text-xs text-white/70 leading-relaxed font-sans mt-1">
                    {activeReel.description}
                  </p>
                </div>
              </div>

              {/* Active social metrics details */}
              <div className="flex flex-col gap-4 border-t border-white/5 pt-5 mt-4">
                <div className="flex justify-between items-center text-xs font-mono text-white/75 gap-2">
                  <button 
                    onClick={(e) => handleSparkReel(activeReel.id, e)}
                    className={`flex items-center gap-2 p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 w-[47%] justify-center transition-all ${
                      activeReel.isSparked ? "text-rose-400 border-rose-500/30" : ""
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${activeReel.isSparked ? "fill-rose-400 stroke-rose-400" : ""}`} />
                    <span>{activeReel.likes} Sparks</span>
                  </button>

                  <button 
                    className="flex items-center gap-2 p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 w-[47%] justify-center transition-all text-white"
                  >
                    <Share2 className="w-4 h-4 text-white/70" />
                    <span>{activeReel.shares} Relays</span>
                  </button>
                </div>

                <div className="bg-white/[0.02] rounded-[20px] block p-4 border border-white/5">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-white/40 block mb-2">
                     Orbital Comments ({activeReel.commentsCount})
                  </span>
                  
                  {/* Small stack of premium logs */}
                  <div className="flex flex-col gap-2.5">
                    <div className="text-[11px] leading-tight">
                      <span className="text-white/80 font-serif italic block">Archon Zephryus</span>
                      <span className="text-white/60">Class S carbon shielding coordinates are ideal for our fleet regatta. Send telemetry.</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={closeReel}
                  className="w-full text-center py-2 bg-white/5 hover:bg-white/10 border border-white/15 rounded-full text-xs font-mono uppercase tracking-widest text-white/60 hover:text-white"
                >
                  Return to Grid
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
