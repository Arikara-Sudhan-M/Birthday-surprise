import React, { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FINAL_LETTER } from "../data/roomData";
import { IoCloseOutline } from "react-icons/io5";
import confetti from "canvas-confetti";

export default function LetterOverlay({ isOpen, onClose }) {
  const containerRef = useRef(null);

  const handleConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.65 },
      colors: ["#d4af37", "#aa7c11", "#f3e5ab", "#ffffff", "#ff6b8b"]
    });
  };

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { duration: 0.8 } 
    },
    exit: { 
      opacity: 0,
      transition: { duration: 0.4, delay: 0.1 } 
    }
  };

  const letterVariants = {
    hidden: { opacity: 0, y: 100, scale: 0.9, rotateX: 10 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1, 
      rotateX: 0,
      transition: { 
        type: "spring",
        damping: 25,
        stiffness: 75,
        duration: 1.2
      } 
    },
    exit: { 
      opacity: 0, 
      y: 50, 
      scale: 0.95,
      transition: { duration: 0.4 } 
    }
  };

  const textContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.5
      }
    }
  };

  const paragraphVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 0.85, 
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={containerRef}
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="absolute inset-0 z-40 bg-black/85 backdrop-blur-md flex justify-center items-center overflow-y-auto p-4 sm:p-8 select-text cursor-default"
        >
          {/* Scrollable Letter Container */}
          <motion.div
            variants={letterVariants}
            className="relative w-full max-w-2xl glass-panel bg-gradient-to-b from-[#18120e] to-[#0c0806] border border-[#d4af37]/25 p-8 sm:p-12 rounded-3xl shadow-2xl flex flex-col items-center my-auto max-h-[85vh] overflow-y-auto"
            style={{ perspective: 1000 }}
          >
            {/* Elegant Corner Decorative Ornaments */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t border-l border-[#d4af37]/40 rounded-tl" />
            <div className="absolute top-4 right-4 w-6 h-6 border-t border-r border-[#d4af37]/40 rounded-tr" />
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b border-l border-[#d4af37]/40 rounded-bl" />
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b border-r border-[#d4af37]/40 rounded-br" />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 w-9 h-9 rounded-full border border-[#d4af37]/20 flex items-center justify-center text-[#f5f0eb]/70 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              title="Close Letter"
            >
              <IoCloseOutline className="w-5 h-5" />
            </button>

            {/* Letter Emblem Header */}
            <div className="flex flex-col items-center mb-6">
              <span className="font-cinzel text-[10px] tracking-[0.3em] text-[#d4af37]/60 block mb-2">FOR MY DEAR SISTER</span>
              <div className="w-12 h-[1px] bg-[#d4af37]/30" />
            </div>

            {/* Letter Content */}
            <motion.div 
              variants={textContainerVariants}
              className="w-full flex flex-col font-playfair font-light text-[#f5f0eb] leading-relaxed text-sm sm:text-base space-y-5 text-justify max-w-xl"
            >
              {/* Greeting */}
              <motion.div 
                variants={paragraphVariants}
                className="font-cinzel text-base sm:text-lg text-gold-gradient tracking-wide text-left font-normal"
              >
                {FINAL_LETTER.greeting}
              </motion.div>

              {/* Paragraphs */}
              {FINAL_LETTER.paragraphs.map((p, idx) => (
                <motion.p 
                  key={idx} 
                  variants={paragraphVariants}
                  className="indent-6"
                >
                  {p}
                </motion.p>
              ))}

              {/* Sign off */}
              <motion.div 
                variants={paragraphVariants}
                className="pt-6 text-right flex flex-col items-end"
              >
                <span className="text-xs tracking-wider text-[#f5f0eb]/60 uppercase block font-montserrat">With all my love,</span>
                <span className="font-signature text-3xl text-gold-gradient tracking-wide mt-1 block">
                  {FINAL_LETTER.closing}
                </span>
              </motion.div>
            </motion.div>

            {/* Bottom Letter Action */}
            <motion.button
              onClick={handleConfetti}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2, duration: 0.6 }}
              className="mt-8 px-6 py-2 rounded-full border border-[#d4af37]/30 font-cinzel text-[10px] tracking-widest text-[#d4af37] hover:bg-[#d4af37]/15 transition-all cursor-pointer uppercase"
            >
              🎉 Spark Joy
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
