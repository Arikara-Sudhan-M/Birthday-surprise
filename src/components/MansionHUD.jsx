import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ROOMS_DATA } from "../data/roomData";
import { 
  IoVolumeHighOutline, 
  IoVolumeMuteOutline, 
  IoArrowBackOutline, 
  IoArrowForwardOutline,
  IoGiftOutline,
  IoMusicalNotesOutline
} from "react-icons/io5";
import soundController from "../sounds/SoundController";

export default function MansionHUD({ 
  currentScene, 
  onNextScene, 
  onPrevScene, 
  onShowLetter
}) {
  const [isMuted, setIsMuted] = useState(false);

  if (currentScene === 0) return null;

  const roomIndex = currentScene - 1;
  const currentRoom = ROOMS_DATA[roomIndex];

  if (!currentRoom) return null;

  const toggleMute = () => {
    if (isMuted) {
      soundController.unmute();
    } else {
      soundController.mute();
    }
    setIsMuted(!isMuted);
  };

  const isFinalRoom = currentScene === 6;

  // Floating Sidebar transition (from left)
  const cardVariants = {
    hidden: { opacity: 0, x: -60, scale: 0.95 },
    visible: { 
      opacity: 1, 
      x: 0, 
      scale: 1,
      transition: { 
        duration: 0.8, 
        ease: [0.16, 1, 0.3, 1] 
      }
    },
    exit: { 
      opacity: 0, 
      x: -40, 
      scale: 0.95,
      transition: { 
        duration: 0.4 
      }
    }
  };

  return (
    <div className="absolute inset-0 z-30 pointer-events-none flex flex-col justify-between p-6 sm:p-8 select-none">
      
      {/* Top Bar - Header and Audio toggle */}
      <div className="w-full flex justify-between items-center pointer-events-auto">
        <div className="flex flex-col">
          <span className="font-cinzel text-xs tracking-[0.2em] text-[#d4af37]">PRIYANKA'S BIRTHDAY</span>
          <span className="font-montserrat text-[9px] tracking-[0.15em] text-[#f5f0eb]/50 uppercase">
            {isFinalRoom ? "Celebration Hall" : `Room ${currentScene - 1} of 4: ${currentRoom.title}`}
          </span>
        </div>

        {/* Audio control button */}
        <button 
          onClick={toggleMute}
          className="w-10 h-10 rounded-full border border-[#d4af37]/20 flex items-center justify-center text-[#f5f0eb] hover:bg-[#d4af37]/10 transition-colors cursor-pointer glass-panel"
          title={isMuted ? "Unmute Audio" : "Mute Audio"}
        >
          {isMuted ? (
            <IoVolumeMuteOutline className="w-5 h-5 text-red-400" />
          ) : (
            <IoVolumeHighOutline className="w-5 h-5 text-[#d4af37]" />
          )}
        </button>
      </div>

      {/* Main HUD layout container */}
      <div className="w-full h-full flex flex-col justify-center sm:justify-start items-start pt-16 sm:pt-20">
        
        {/* Floating Left Sidebar Narration Card */}
        <div className="w-full max-w-sm sm:max-w-[360px] pointer-events-auto sm:my-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentScene}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-full glass-panel p-6 sm:p-8 rounded-2xl relative overflow-hidden flex flex-col justify-between max-h-[70vh] sm:max-h-[60vh] shadow-2xl"
            >
              {/* Decorative accent color line */}
              <div 
                className="absolute left-0 top-0 bottom-0 w-[4px]" 
                style={{ backgroundColor: currentRoom.accentColor || "#d4af37" }}
              />

              <div>
                {/* Title */}
                {currentRoom.subtitle ? (
                  <div className="mb-4">
                    <span className="font-cinzel text-[10px] tracking-[0.25em] text-[#d4af37] block mb-1">
                      {currentRoom.title.toUpperCase()}
                    </span>
                    <h2 className="font-cinzel text-2xl font-normal text-gold-gradient tracking-wide leading-tight">
                      {currentRoom.subtitle}
                    </h2>
                  </div>
                ) : (
                  <h3 className="font-cinzel text-lg text-gold-gradient font-light tracking-widest mb-4">
                    {currentRoom.title}
                  </h3>
                )}

                {/* Message text description */}
                <p className="font-montserrat text-xs sm:text-sm font-light text-[#f5f0eb]/85 leading-relaxed tracking-wide mb-6 max-h-[30vh] overflow-y-auto pr-1">
                  {currentRoom.message}
                </p>
              </div>

              {/* Navigation buttons inside sidebar */}
              <div className="flex justify-between items-center border-t border-[#d4af37]/10 pt-5">
                {/* Back button */}
                {currentScene > 1 ? (
                  <button
                    onClick={onPrevScene}
                    className="flex items-center gap-2 font-cinzel text-[10px] tracking-[0.2em] text-[#f5f0eb]/60 hover:text-[#f5f0eb] transition-colors cursor-pointer"
                  >
                    <IoArrowBackOutline className="w-3.5 h-3.5" /> BACK
                  </button>
                ) : (
                  <div className="w-10" />
                )}

                {/* Action / Next button */}
                {isFinalRoom ? (
                  <button
                    onClick={onShowLetter}
                    className="glass-button font-cinzel px-4 py-2 rounded-full text-[9px] tracking-[0.2em] font-medium cursor-pointer flex items-center gap-1.5 bg-[#d4af37]/10"
                  >
                    BROTHER'S LETTER <IoMusicalNotesOutline className="w-3.5 h-3.5 text-[#d4af37]" />
                  </button>
                ) : (
                  <button
                    onClick={() => onNextScene()}
                    className="glass-button font-cinzel px-4 py-2 rounded-full text-[9px] tracking-[0.2em] font-medium cursor-pointer flex items-center gap-1.5"
                  >
                    {currentScene === 1 ? "CONTINUE" : "NEXT ROOM"} <IoArrowForwardOutline className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Floating Bottom Tour Indicator (Desktop only) */}
      <div className="w-full flex justify-between items-center text-[10px] pointer-events-auto sm:px-2 pt-4 border-t border-[#d4af37]/5">
        <span className="text-[#f5f0eb]/30 font-montserrat tracking-widest uppercase">
          Mansion 3D Walkthrough
        </span>
        {!isFinalRoom && (
          <button
            onClick={() => onNextScene(6)}
            className="text-[#d4af37]/50 hover:text-[#d4af37] transition-colors font-cinzel tracking-widest cursor-pointer uppercase flex items-center gap-1"
          >
            Skip to Gift <IoGiftOutline className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
