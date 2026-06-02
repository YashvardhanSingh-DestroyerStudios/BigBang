import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Terminal, Compass } from "lucide-react";

interface BigBangLoadingProps {
  onComplete: () => void;
}

interface Star {
  x: number;
  y: number;
  z: number;
  color: string;
  size: number;
}

export default function BigBangLoading({ onComplete }: BigBangLoadingProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [percent, setPercent] = useState(0);
  const [epochIndex, setEpochIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const epochs = [
    "I. THE SINGULARITY COALESCING",
    "II. SPECTRAL INFLATION COMMENCING",
    "III. ESTABLISHING QUANTUM ALIGNMENT",
    "IV. HARMONIZING ORBITAL FREQUENCIES",
    "V. SYNC COMPLETE // ENTERING PLATFORM"
  ];

  // Tick up the progress nicely for a premium, authentic calibration feel
  useEffect(() => {
    let currentPercent = 0;
    const interval = setInterval(() => {
      // Small random increments for a realistic telemetry feel
      const increment = Math.random() * 3 + 1;
      currentPercent = Math.min(100, currentPercent + increment);
      setPercent(parseFloat(currentPercent.toFixed(2)));

      // Align epoch textual stages to progress milestones
      if (currentPercent < 20) setEpochIndex(0);
      else if (currentPercent < 45) setEpochIndex(1);
      else if (currentPercent < 70) setEpochIndex(2);
      else if (currentPercent < 90) setEpochIndex(3);
      else setEpochIndex(4);

      if (currentPercent >= 100) {
        clearInterval(interval);
        // Start graceful fade out sequence
        setTimeout(() => {
          setIsExiting(true);
          setTimeout(() => {
            onComplete();
          }, 800); // Exiting animation duration
        }, 600); // Holding state
      }
    }, 85);

    return () => clearInterval(interval);
  }, [onComplete]);

  // Exquisite space starglide dust animation (Slow motion cinematic drift)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Star attributes
    const starCount = 180;
    const stars: Star[] = [];
    const colors = [
      "rgba(255, 255, 255, ", // Pure Star
      "rgba(223, 176, 69, ",   // Nebula Gold
      "rgba(147, 197, 253, ",  // Celestial Blue
      "rgba(196, 181, 253, "   // Nebula Purple
    ];

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * canvas.width - canvas.width / 2,
        y: Math.random() * canvas.height - canvas.height / 2,
        z: Math.random() * canvas.width,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 1.5 + 0.5
      });
    }

    let animId: number;
    const speed = 0.65; // High-end ultra-smooth slow glide

    const draw = () => {
      // Soft background tail for smooth cinematic trails
      ctx.fillStyle = "rgba(2, 2, 5, 0.12)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Radial dark elegant cinema vignette
      const vignette = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, canvas.width * 0.15,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.8
      );
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(1, 1, 3, 0.95)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      stars.forEach(s => {
        s.z -= speed;

        if (s.z <= 0) {
          s.z = canvas.width;
          s.x = Math.random() * canvas.width - canvas.width / 2;
          s.y = Math.random() * canvas.height - canvas.height / 2;
        }

        // Perspective mapping math
        const k = 150 / s.z;
        const px = s.x * k + cx;
        const py = s.y * k + cy;

        if (px >= 0 && px < canvas.width && py >= 0 && py < canvas.height) {
          const depthAlpha = Math.min(1, (1 - s.z / canvas.width) * 1.2);
          ctx.beginPath();
          ctx.arc(px, py, s.size * (1 + (canvas.width - s.z) / 400), 0, Math.PI * 2);
          ctx.fillStyle = `${s.color}${depthAlpha.toFixed(2)})`;
          ctx.fill();
        }
      });

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  // Title Animation variants for luxurious cinematic feeling
  const mainTitle = "BIG BANG";
  const letters = mainTitle.split("");

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={isExiting ? { opacity: 0, scale: 1.03 } : { opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
      className="fixed inset-0 bg-[#020205] select-none z-[9999] overflow-hidden flex flex-col items-center justify-between py-16 px-6"
    >
      {/* Background stardust stars */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block pointer-events-none" />

      {/* Cinematic Golden dust overlay mask */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(223,176,69,0.02),transparent_70%)] pointer-events-none" />

      {/* Extreme Fine Top telemetry line */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex justify-between items-center text-[9px] font-mono tracking-[0.25em] text-white/40">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
          ORBITAL RECORD // PLATFORM CALIBRATED
        </div>
        <div>
          SYS FREQ: 94.22 GHZ // LATENCY: 1.4MS
        </div>
      </div>

      {/* Hero Typography Centerpiece */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center justify-center flex-grow text-center">
        
        {/* Subtle, ambient floating badge above main title */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 0.5, y: 0 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="text-[9px] sm:text-[10px] uppercase font-mono tracking-[0.4em] text-white/50 mb-6 flex items-center gap-2 px-3 py-1 bg-white/[0.02] border border-white/5 rounded-full"
        >
          <Compass className="w-3.5 h-3.5 text-white/50 animate-orbit" />
          STELLAR LUMINOSITY NET // EST. 2026
        </motion.div>

        {/* The Million-Dollar Typography Entrance with letter-stagger and luxury glows */}
        <div className="relative py-4 select-none">
          {/* Subtle gold backlighting glare */}
          <div className="absolute inset-0 -top-10 bg-white/5 blur-[120px] rounded-full pointer-events-none" />

          <motion.h1 
            className="flex justify-center items-center font-serif text-[2.4rem] sm:text-7xl md:text-8xl lg:text-9xl font-light text-white overflow-hidden"
            initial="hidden"
            animate="visible"
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.08,
                  delayChildren: 0.2
                }
              }
            }}
          >
            {letters.map((char, index) => {
              if (char === " ") {
                return <span key={index} className="w-6 sm:w-12" />;
              }
              return (
                <motion.span
                  key={index}
                  className="inline-block relative cursor-default"
                  variants={{
                    hidden: { 
                      opacity: 0, 
                      y: 70, 
                      scale: 0.75,
                      filter: "blur(18px)",
                      rotateX: -45
                    },
                    visible: { 
                      opacity: 0.95, 
                      y: 0, 
                      scale: 1,
                      filter: "blur(0px)",
                      rotateX: 0,
                      transition: {
                        duration: 1.4,
                        ease: [0.16, 1, 0.3, 1] // Pristine premium cubic bezier curvature
                      }
                    }
                  }}
                  whileHover={{ 
                    scale: 1.12, 
                    color: "#dfb045",
                    textShadow: "0 0 40px rgba(223, 176, 69, 0.45)",
                    transition: { duration: 0.3 }
                  }}
                >
                  {char}
                </motion.span>
              );
            })}
          </motion.h1>

          {/* Symmetrical golden keyline sliding out under the typography */}
          <div className="w-full h-[1px] relative mt-8 flex justify-center items-center">
            <motion.div 
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
              className="h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent"
            />
            {/* Focal flare dot */}
            <motion.div 
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0, 2, 0] }}
              transition={{ delay: 1.2, duration: 1 }}
              className="absolute w-2 h-2 bg-white rounded-full shadow-[0_0_15px_#fff]"
            />
          </div>
        </div>

        {/* Dynamic epoch timeline text */}
        <div className="h-6 mt-6 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={epochIndex}
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 0.35, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
              transition={{ duration: 0.45 }}
              className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.35em] text-white/80"
            >
              {epochs[epochIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* High-Fidelity Loading Progress Footer */}
      <div className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center">
        
        {/* Modern, hairline slim horizontal progress track */}
        <div className="w-full h-[2px] bg-white/5 rounded-full overflow-hidden mb-3.5 relative">
          <motion.div
            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-blue-400 via-white to-amber-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Telemetry percentage display */}
        <div className="w-full flex justify-between items-center text-[10px] font-mono tracking-widest text-white/30">
          <div className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-white/20" />
            <span>COMMUNICATOR CALIBRATION</span>
          </div>
          <div className="text-white/60 font-medium">
            {percent.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Bypasser for premium rapid flow */}
      <button 
        onClick={onComplete}
        className="absolute bottom-6 right-6 z-[10000] cursor-pointer text-[9px] uppercase tracking-[0.4em] text-white/25 hover:text-white/70 transition-colors duration-400 font-mono flex items-center gap-1 px-3 py-1.5 border border-white/5 hover:border-white/10 rounded-full bg-white/[0.01] backdrop-blur-md"
      >
        <Sparkles className="w-3 h-3 text-white/30" /> Skip Intro
      </button>

    </motion.div>
  );
}
