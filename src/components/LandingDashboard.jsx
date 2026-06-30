import React, { useEffect, useRef } from "react";
import { IoEnterOutline } from "react-icons/io5";

export default function LandingDashboard({ onEnterMansion }) {
  const canvasRef = useRef(null);

  // Animate golden background dust particles inside the landing page canvas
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

    // Create particles
    const particleCount = 45;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2 + 0.8,
        speedX: (Math.random() - 0.5) * 0.25,
        speedY: -Math.random() * 0.4 - 0.1, // rise slowly
        opacity: Math.random() * 0.5 + 0.2,
        decaySpeed: Math.random() * 0.005 + 0.002,
        phase: Math.random() * Math.PI
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw subtle background radial gradient
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 50,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.6
      );
      grad.addColorStop(0, "#16110d");
      grad.addColorStop(1, "#070504");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw and update particles
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.opacity = 0.2 + Math.sin(Date.now() * 0.001 * p.radius + p.phase) * 0.3;

        // Reset if offscreen or faded
        if (p.y < 0) {
          p.y = canvas.height;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < 0 || p.x > canvas.width) {
          p.speedX *= -1;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 175, 55, ${p.opacity})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#d4af37";
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 z-20 overflow-hidden flex flex-col justify-between items-center p-8 select-text cursor-default">

      {/* Dynamic Background Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />

      {/* Elegant Dual-Line Border Frame */}
      <div className="absolute inset-6 border border-[#d4af37]/15 pointer-events-none z-10 rounded-3xl" />
      <div className="absolute inset-[28px] border border-[#d4af37]/5 pointer-events-none z-10 rounded-[22px] hidden sm:block" />

      {/* Decorative Gold Leaf Corner Accents (Standard SVGs for luxury feel) */}
      <div className="absolute top-8 left-8 w-6 h-6 border-t border-l border-[#d4af37]/40 pointer-events-none z-10" />
      <div className="absolute top-8 right-8 w-6 h-6 border-t border-r border-[#d4af37]/40 pointer-events-none z-10" />
      <div className="absolute bottom-8 left-8 w-6 h-6 border-b border-l border-[#d4af37]/40 pointer-events-none z-10" />
      <div className="absolute bottom-8 right-8 w-6 h-6 border-b border-r border-[#d4af37]/40 pointer-events-none z-10" />

      {/* Top Header */}
      <div className="w-full flex justify-between items-center z-20 max-w-5xl">
        <span className="font-cinzel text-[9px] tracking-[0.35em] text-[#d4af37]/60 uppercase">A Brother's Gift</span>
        <span className="font-montserrat text-[8px] tracking-[0.25em] text-[#f5f0eb]/20 uppercase">Est. 2026</span>
      </div>

      {/* Centered Minimalist Portal Card */}
      <div className="w-full max-w-xl flex flex-col items-center justify-center text-center z-20 py-20">

        {/* Soft glowing backlight sphere */}
        <div className="absolute w-[360px] h-[360px] rounded-full bg-[#d4af37]/4 filter blur-[100px] pointer-events-none animate-pulse-slow" />

        {/* Small gold diamond ornament */}
        <div className="w-2.5 h-2.5 rotate-45 border border-[#d4af37]/40 mb-6 animate-spin-slow" />

        <span className="font-signature text-5xl sm:text-6xl text-gold-gradient block mb-4 animate-soft-float">
          Welcome
        </span>

        <h1 className="font-cinzel text-3xl sm:text-4xl lg:text-5xl font-extralight text-white tracking-[0.2em] mb-8 leading-tight select-none uppercase drop-shadow-lg">
          Siva Priyanka Devi
        </h1>

        {/* Thin elegant horizontal divider */}
        <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/40 to-transparent mb-8" />

        <p className="font-montserrat text-[10px] sm:text-xs font-light text-[#f5f0eb]/55 tracking-[0.3em] leading-relaxed max-w-sm mb-14 select-none uppercase">
          Step into a world built especially for you
        </p>

        <button
          onClick={onEnterMansion}
          className="px-10 py-3.5 rounded-full border border-[#d4af37]/25 hover:border-[#d4af37] text-white hover:text-black font-cinzel text-xs font-light tracking-[0.25em] hover:bg-[#d4af37] transition-all duration-1000 cursor-pointer flex items-center gap-2 hover:shadow-[0_0_30px_rgba(212,175,55,0.35)]"
        >
          ENTER THE MANSION <IoEnterOutline className="w-4 h-4" />
        </button>
      </div>



    </div>
  );
}
