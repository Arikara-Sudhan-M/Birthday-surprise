import React, { useRef, useEffect } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

// Import active rooms
import OutsideScene from "./OutsideScene";
import EntranceHall from "./EntranceHall";
import HeartRoom from "./HeartRoom";
import MothersRoom from "./MothersRoom";
import FriendshipRoom from "./FriendshipRoom";
import TeacherRoom from "./TeacherRoom";
import FinalRoom from "./FinalRoom";

import { DustParticles } from "./Shared3DElements";

// Camera positions and lookAt targets for each scene index
function getCameraSetup(sceneIndex, doorOpen) {
  // Outside
  if (sceneIndex === 0) {
    if (doorOpen) {
      return {
        pos: new THREE.Vector3(0, 2.3, -2.5), // fly through door
        look: new THREE.Vector3(0, 2.3, -10)
      };
    } else {
      return {
        pos: new THREE.Vector3(0, 2.2, 9), // far back path
        look: new THREE.Vector3(0, 2.2, 0)
      };
    }
  }
  
  // Inside Rooms (mapped along X axis at intervals of 20 units)
  // roomIndex = sceneIndex - 1
  const x = (sceneIndex - 1) * 20;
  
  if (sceneIndex === 6) {
    // Final Ballroom Celebration Room starting position (starts slow orbit inside CameraRig)
    return {
      pos: new THREE.Vector3(x, 2.2, -14.5),
      look: new THREE.Vector3(x, 2.0, -20.0)
    };
  }

  return {
    pos: new THREE.Vector3(x, 2.3, -14.5), // view from front, slightly higher
    look: new THREE.Vector3(x, 2.6, -20.0)  // look higher up to clear HUD panel
  };
}

function CameraRig({ currentScene, doorOpen }) {
  const { camera } = useThree();
  
  // Persistent look-at target vector for GSAP interpolation
  const lookTarget = useRef(new THREE.Vector3(0, 2.2, 0));

  // Sync camera position on scene changes
  useEffect(() => {
    const setup = getCameraSetup(currentScene, doorOpen);
    
    // Determine transition speed
    let duration = 2.4;
    let ease = "power2.inOut";

    if (currentScene === 0 && doorOpen) {
      // cinematic doors opening walkthrough transition
      duration = 3.5;
      ease = "power1.inOut";
    } else if (currentScene === 1) {
      // entry transition from outside
      duration = 2.8;
    }

    // Animate Position
    gsap.to(camera.position, {
      x: setup.pos.x,
      y: setup.pos.y,
      z: setup.pos.z,
      duration: duration,
      ease: ease,
      overwrite: "auto"
    });

    // Animate Look-At Target
    gsap.to(lookTarget.current, {
      x: setup.look.x,
      y: setup.look.y,
      z: setup.look.z,
      duration: duration,
      ease: ease,
      overwrite: "auto"
    });
  }, [currentScene, doorOpen, camera]);

  useFrame((state) => {
    // Continuous 360-degree orbital camera rotation for the Celebration Hall (Scene 6)
    if (currentScene === 6) {
      const time = state.clock.getElapsedTime() * 0.12; // slow orbit speed
      const xCenter = 100; // Room 6 coordinate on X-axis is 100
      const zCenter = -20;
      const radius = 5.2;

      camera.position.x = xCenter + Math.sin(time) * radius;
      camera.position.z = zCenter + Math.cos(time) * radius;
      camera.position.y = 2.4 + Math.sin(time * 2) * 0.35; // slightly higher orbit
      
      camera.lookAt(xCenter, 2.3, zCenter); // look higher up
    } else {
      // Normal lock to GSAP lookAt vector
      camera.lookAt(lookTarget.current);
    }
  });

  return null;
}

export default function MansionCanvas({ 
  currentScene, 
  doorOpen, 
  isWalking 
}) {
  return (
    <div className="w-full h-full absolute inset-0 z-0">
      <Canvas
        shadows
        camera={{ fov: 60, near: 0.1, far: 200, position: [0, 2.2, 9] }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.setClearColor("#060403");
        }}
      >
        {/* Global Mansion Fog for depth */}
        <fogExp2 attach="fog" color="#0b0705" density={0.035} />

        <CameraRig currentScene={currentScene} doorOpen={doorOpen} />

        {/* Global floating dust particles */}
        <DustParticles count={250} size={0.05} speed={0.04} />

        {/* Scene 0: Outside environment */}
        {currentScene === 0 && (
          <OutsideScene 
            doorOpen={doorOpen} 
            isWalking={isWalking} 
          />
        )}

        {/* Render all active rooms side-by-side in 3D coordinate space */}
        {currentScene > 0 && (
          <>
            <EntranceHall />
            <HeartRoom />
            <MothersRoom />
            <FriendshipRoom />
            <TeacherRoom />
            <FinalRoom />
          </>
        )}
      </Canvas>
    </div>
  );
}
