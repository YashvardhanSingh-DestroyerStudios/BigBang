import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, 
  MapPin, 
  ShieldAlert, 
  Sparkles, 
  Network, 
  Activity, 
  TrendingUp, 
  Zap,
  RefreshCw,
  Award
} from "lucide-react";
import { DiscoveryBreakthrough } from "../types";

export default function DiscoveryNetwork() {
  const [breakthroughs, setBreakthroughs] = useState<DiscoveryBreakthrough[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [loadingBreakthroughs, setLoadingBreakthroughs] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Categories
  const categories = ["All", "Anomaly", "Biosignatures", "Astrophysics", "Xenology", "Resource"];

  // Canvas Ref for drawing holographic signal waves
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);

  // Initial local loading
  useEffect(() => {
    fetchBreakthroughs();
  }, []);

  const fetchBreakthroughs = async () => {
    setLoadingBreakthroughs(true);
    try {
      const res = await fetch("/api/space/breakthroughs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filterCategory: selectedCategory }),
      });
      const data = await res.json();
      if (data.breakthroughs) {
        setBreakthroughs(data.breakthroughs);
      }
    } catch (e) {
      console.error("Transmission breach reading exception:", e);
    } finally {
      setLoadingBreakthroughs(false);
    }
  };

  // Re-fetch when filter category changes
  useEffect(() => {
    fetchBreakthroughs();
  }, [selectedCategory]);

  // Holographic Signal Draw Animation
  useEffect(() => {
    if (!expandedId || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const handleResize = () => {
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth || 300;
        canvas.height = 70;
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    let frame = 0;
    const drawGridWave = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame++;

      // Draw subtle backing grid line
      ctx.strokeStyle = "rgba(223, 176, 69, 0.05)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      // Draw active quantum oscillator curve
      ctx.strokeStyle = "rgba(34, 211, 238, 0.75)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();

      for (let x = 0; x < canvas.width; x++) {
        const angle = (x / canvas.width) * Math.PI * 8 + frame * 0.08;
        const amplitude = Math.sin(frame * 0.02) * 15 + 10;
        const y = canvas.height / 2 + Math.sin(angle) * amplitude * Math.cos(x * 0.01);
        
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      animRef.current = requestAnimationFrame(drawGridWave);
    };

    animRef.current = requestAnimationFrame(drawGridWave);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [expandedId]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-10">
      
      {/* Header Grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-white/5 pb-6">
        <div>
          <span className="text-xs uppercase tracking-[0.3em] font-mono text-white/50 font-semibold flex items-center gap-1.5 mb-1.5">
            <Compass className="w-4 h-4 text-white animate-spin" /> Science Updates // Live
          </span>
          <h1 className="text-3xl md:text-4xl font-serif italic tracking-tight text-white mb-2">
            Discoveries
          </h1>
          <p className="text-xs text-white/40 font-sans max-w-xl leading-relaxed">
            Scientific breakthroughs and space logs documented by our global explorer network.
          </p>
        </div>

        {/* Generate triggers */}
        <button
          onClick={fetchBreakthroughs}
          disabled={loadingBreakthroughs}
          className="bg-white/10 border border-white/15 text-white rounded-full px-5 py-2.5 text-xs uppercase tracking-widest hover:bg-white/15 transition-all duration-300 disabled:opacity-40 cursor-pointer flex items-center gap-2 font-mono"
        >
          {loadingBreakthroughs ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Updating...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" /> Update Feed
            </>
          )}
        </button>
      </div>

      {/* Categories Filter Selector */}
      <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 text-xs tracking-widest uppercase rounded-full border transition-all duration-300 cursor-pointer ${
              selectedCategory === cat 
                ? "bg-white/10 border-white/15 text-white" 
                : "bg-transparent border-white/5 text-white/40 hover:text-white/80"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Discovery grid representation */}
      <div className="flex flex-col gap-6">
        <AnimatePresence mode="popLayout">
          {breakthroughs.map((disc) => {
            const isExpanded = expandedId === disc.id;
            
            // Set indicator pill accent color
            const accentColor = disc.category === "Anomaly" ? "text-amber-300 border-amber-500/20" 
                              : disc.category === "Resource" ? "text-cyan-300 border-cyan-400/20" 
                              : disc.category === "Biosignatures" ? "text-emerald-300 border-emerald-400/20"
                              : "text-violet-300 border-violet-400/20";

            return (
              <motion.div
                key={disc.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.4 }}
                className="glass-panel p-6 rounded-[28px] bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all duration-300 shadow-md flex flex-col gap-5 relative overflow-hidden"
              >
                {/* Background decorative holographic map pin icon */}
                <Compass className="absolute right-6 -bottom-4 w-32 h-32 text-white/[0.02] pointer-events-none" />

                {/* Cover info */}
                <div className="flex max-md:flex-col justify-between items-start gap-4">
                  <div className="flex-1 flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[9px] uppercase font-mono border px-2 py-0.5 rounded-full ${accentColor}`}>
                        {disc.category}
                      </span>
                      <span className="text-[10px] font-mono text-white/40 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-white/30" /> Sector: {disc.coordinates}
                      </span>
                    </div>

                    <h3 className="text-xl font-serif italic text-white tracking-tight leading-snug group-hover:text-white transition-colors duration-200">
                      {disc.title}
                    </h3>

                    <p className="text-white/70 text-sm font-sans leading-relaxed">
                      {disc.description}
                    </p>
                  </div>

                  {/* Quick-spec tag */}
                  {disc.valueEstimation && (
                    <div className="bg-white/5 border border-white/10 rounded-[20px] p-4 text-center min-w-[140px] shadow-sm max-md:w-full">
                      <span className="text-[9px] uppercase font-mono tracking-widest text-white/40 block">Estimated Value</span>
                      <span className="text-md font-serif italic text-white mt-1 block tracking-tight">
                        {disc.valueEstimation}
                      </span>
                      <span className="text-[8px] font-mono text-emerald-400 mt-1 block">Approved</span>
                    </div>
                  )}
                </div>

                {/* Additional metrics reveal */}
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-white/5 pt-5 flex flex-col gap-5"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                      {/* Technical block */}
                      <div className="flex flex-col gap-1 px-4 py-3 bg-white/5 border border-white/10 rounded-[18px]">
                        <span className="text-[9px] font-mono uppercase text-white/40 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-white/40" /> Tech Unlock Requirements
                        </span>
                        <span className="font-serif italic text-white/90 mt-1">{disc.techUnlock}</span>
                      </div>

                      {/* Status block */}
                      <div className="flex flex-col gap-1 px-4 py-3 bg-white/5 border border-white/10 rounded-[18px]">
                        <span className="text-[9px] font-mono uppercase text-white/40 flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-white/40" /> Security Verification
                        </span>
                        <span className="font-serif italic text-white/90 mt-1">{disc.status}</span>
                      </div>

                      {/* Date block */}
                      <div className="flex flex-col gap-1 px-4 py-3 bg-white/5 border border-white/10 rounded-[18px]">
                        <span className="text-[9px] font-mono uppercase text-white/40 flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-white/40" /> Logged Chrono
                        </span>
                        <span className="font-serif italic text-white/90 mt-1">{disc.dateStr}</span>
                      </div>
                    </div>

                    {/* Oscillating Quantum wave preview (beautiful dynamic telemetry) */}
                    <div>
                      <span className="text-[9px] uppercase font-mono tracking-widest text-white/40 block mb-2">
                        Quantum Waveform Signature Metrics // {disc.quantumSignatures}
                      </span>
                      <div className="bg-white/5 border border-white/10 p-3 rounded-[20px] flex items-center justify-center">
                        <canvas ref={canvasRef} className="w-full block" />
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Toggle Footer button */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : disc.id)}
                  className="w-full text-center py-2 bg-white/5 border border-white/10 rounded-full text-[10px] font-mono uppercase tracking-widest text-white/40 hover:text-white transition-all duration-300 cursor-pointer"
                >
                  {isExpanded ? "Minimize Telemetry File" : "Decrypt Quantum Telemetry"}
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

    </div>
  );
}
