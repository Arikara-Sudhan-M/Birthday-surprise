import React, { useState } from "react";
import LoadingScreen from "./components/LoadingScreen";
import MansionHUD from "./components/MansionHUD";
import LetterOverlay from "./components/LetterOverlay";
import MansionCanvas from "./scenes/MansionCanvas";
import soundController from "./sounds/SoundController";
import LandingDashboard from "./components/LandingDashboard";

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentScene, setCurrentScene] = useState(0); // 0 = Outside, 1 = Entrance Hall, etc.
  const [doorOpen, setDoorOpen] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const [showApproachButton, setShowApproachButton] = useState(true);
  const [isLetterOpen, setIsLetterOpen] = useState(false);

  // Walk toward the mansion door and transition inside
  const handleApproach = () => {
    setShowApproachButton(false);
    setIsWalking(true);

    // Play background music immediately when enter is clicked
    soundController.startPianoMusic();

    // Play footstep sounds periodically
    let stepCount = 0;
    const stepInterval = setInterval(() => {
      if (stepCount < 5) {
        soundController.playFootstep();
        stepCount++;
      } else {
        clearInterval(stepInterval);
      }
    }, 750);

    // 1.8 seconds: Camera is at door, start door opening
    setTimeout(() => {
      setDoorOpen(true);
      soundController.playDoorCreak();
    }, 1800);

    // 4.2 seconds: Camera has entered through golden rays, load entrance hall
    setTimeout(() => {
      clearInterval(stepInterval);
      setCurrentScene(1); // Set to Entrance Hall
      setIsWalking(false);
      
      // Stop ambient wind
      soundController.stopWind(2.0);
    }, 4500);
  };

  const handleNextScene = (targetIdx = null) => {
    if (targetIdx !== null) {
      setCurrentScene(targetIdx);
      return;
    }
    if (currentScene < 6) {
      setCurrentScene((prev) => prev + 1);
    }
  };

  const handlePrevScene = () => {
    if (currentScene > 1) {
      setCurrentScene((prev) => prev - 1);
    }
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#060403] select-none text-[#f5f0eb]">
      
      {/* 3D Canvas Scene Render */}
      {!isLoading && (
        <MansionCanvas
          currentScene={currentScene}
          doorOpen={doorOpen}
          isWalking={isWalking}
        />
      )}

      {/* Loading Screen */}
      {isLoading && (
        <LoadingScreen onEnter={() => setIsLoading(false)} />
      )}

      {/* Cinematic Welcome Landing Dashboard (Outside Mansion Scene 0) */}
      {!isLoading && currentScene === 0 && showApproachButton && (
        <LandingDashboard onEnterMansion={handleApproach} />
      )}

      {/* HUD Navigation Overlay */}
      {!isLoading && currentScene > 0 && (
        <MansionHUD
          currentScene={currentScene}
          onNextScene={handleNextScene}
          onPrevScene={handlePrevScene}
          onShowLetter={() => setIsLetterOpen(true)}
        />
      )}

      {/* Sibling Letter Overlay */}
      <LetterOverlay
        isOpen={isLetterOpen}
        onClose={() => setIsLetterOpen(false)}
      />
    </div>
  );
}
