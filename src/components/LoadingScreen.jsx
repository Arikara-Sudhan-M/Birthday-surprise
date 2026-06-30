import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import soundController from "../sounds/SoundController";

export default function LoadingScreen({ onEnter }) {
  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const canvasRef = useRef(null);

  // Simulate asset loading
  useEffect(() => {
    const duration = 4000; // 4 seconds load time
    const intervalTime = 40;
    const steps = duration / intervalTime;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const nextProgress = Math.min(Math.round((currentStep / steps) * 100), 100);
      setProgress(nextProgress);

      if (nextProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => setIsLoaded(true), 600);
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, []);

  // Background Golden Dust Particle Wave animation on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Particles array
    const particles = [];
    const particleCount = 75;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2.2 + 0.5,
        speedX: Math.random() * 0.4 - 0.2,
        speedY: -(Math.random() * 0.6 + 0.2),
        alpha: Math.random() * 0.7 + 0.1,
        waveFrequency: Math.random() * 0.02 + 0.005,
        waveAmplitude: Math.random() * 15 + 5,
        baseX: Math.random() * canvas.width
      });
    }

    let time = 0;
    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Luxury background gradient
      const bgGrad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 50,
        canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height)
      );
      bgGrad.addColorStop(0, "#120b08");
      bgGrad.addColorStop(1, "#050302");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Render gold particles
      particles.forEach((p) => {
        p.y += p.speedY;
        p.baseX += p.speedX;
        // Apply wave behavior
        p.x = p.baseX + Math.sin(time * p.waveFrequency * 100) * p.waveAmplitude;

        // Reset particle if it floats off top of screen
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.baseX = Math.random() * canvas.width;
          p.x = p.baseX;
        }

        // Draw particle with golden glowing color
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#d4af37";
        ctx.fillStyle = `rgba(212, 175, 55, ${p.alpha})`;
        ctx.fill();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleStart = () => {
    // Unlock Audio Context on first interaction
    soundController.init();
    soundController.startWind();
    onEnter();
  };

  const loadingMessages = [
    "Carving the stone pathways...",
    "Lighting the lanterns...",
    "Unfolding the rooms of memories...",
    "Polishing the chandeliers...",
    "Preparing a special place..."
  ];

  const currentMessageIndex = Math.min(
    Math.floor((progress / 100) * loadingMessages.length),
    loadingMessages.length - 1
  );

  return (
    <div className="absolute inset-0 z-50 overflow-hidden flex flex-col justify-center items-center select-none">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Frame border layout to look premium */}
      <div className="absolute inset-8 border border-[#d4af37]/15 pointer-events-none z-10 hidden sm:block">
        <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-[#d4af37]/60" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-[#d4af37]/60" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-[#d4af37]/60" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-[#d4af37]/60" />
      </div>

      <div className="relative z-20 w-full max-w-lg px-8 text-center flex flex-col items-center">
        <AnimatePresence mode="wait">
          {!isLoaded ? (
            <motion.div
              key="loading-ui"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full flex flex-col items-center"
            >
              <h2 className="font-cinzel text-2xl tracking-[0.25em] text-[#d4af37] mb-2 font-light">
                THE MANSION OF PRIYANKA
              </h2>
              <div className="h-[1px] w-32 bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent mb-12" />

              {/* Progress Ring */}
              <div className="relative w-36 h-36 flex items-center justify-center mb-8">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="64"
                    className="stroke-[#d4af37]/10"
                    strokeWidth="1.5"
                    fill="transparent"
                  />
                  <motion.circle
                    cx="72"
                    cy="72"
                    r="64"
                    className="stroke-[#d4af37]"
                    strokeWidth="2.5"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 64}
                    strokeDashoffset={2 * Math.PI * 64 * (1 - progress / 100)}
                    transition={{ ease: "easeInOut" }}
                  />
                </svg>
                <div className="absolute font-cinzel text-xl text-gold-gradient font-light">
                  {progress}%
                </div>
              </div>

              {/* Loading Narrative Message */}
              <motion.p
                key={currentMessageIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 0.85, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="font-montserrat text-sm tracking-[0.15em] text-[#f5f0eb] font-light h-6"
              >
                {loadingMessages[currentMessageIndex]}
              </motion.p>
            </motion.div>
          ) : (
            <motion.div
              key="ready-ui"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, cubicBezier: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 1 }}
              >
                <h1 className="font-cinzel text-4xl sm:text-5xl font-light text-gold-gradient tracking-[0.2em] mb-4">
                  SIVA PRIYANKA DEVI
                </h1>
                <p className="font-playfair italic text-lg sm:text-xl text-[#f5f0eb]/75 tracking-wider mb-10">
                  Your magical mansion is ready.
                </p>
              </motion.div>

              <motion.button
                onClick={handleStart}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="glass-button font-cinzel px-8 py-3 rounded-full text-sm tracking-[0.25em] font-medium cursor-pointer"
              >
                ENTER MANSION
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
