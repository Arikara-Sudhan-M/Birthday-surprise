import React, { useRef, useMemo, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { motion } from "framer-motion";
import { Fireflies } from "./Shared3DElements";

// Stylized sitting 3D character component with laughing & gesturing animation
function SittingPerson({ color, hairColor, personIdx, surpriseTriggered }) {
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const bodyRef = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Laughing bobbing/vibration logic (shaking slightly)
    const laughOffset = Math.sin(time * 8.0 + personIdx * 2.3) * 0.012;
    
    if (bodyRef.current) {
      bodyRef.current.position.y = 0.45 + laughOffset;
      // Slanted shoulder sway
      bodyRef.current.rotation.z = Math.sin(time * 2.0 + personIdx) * 0.02;
    }
    
    if (headRef.current) {
      headRef.current.position.y = 0.85 + laughOffset * 1.5;
      // Head turning (looking left/right at other friends)
      headRef.current.rotation.y = Math.sin(time * 1.2 + personIdx * 1.8) * 0.25;
      // Laughing head nod
      headRef.current.rotation.x = 0.05 + Math.sin(time * 8.0 + personIdx * 2.3) * 0.04;
    }

    // Arm gesturing (speaking motions)
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = Math.PI / 4 + Math.sin(time * 3.0 + personIdx) * 0.15;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = Math.PI / 4 + Math.cos(time * 3.5 + personIdx) * 0.15;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Hips / Bottom sitting */}
      <mesh castShadow position={[0, 0.22, 0.05]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      {/* Torso/Body */}
      <group ref={bodyRef} position={[0, 0.45, 0.0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.18, 0.16, 0.42, 12]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
        
        {/* Collar/Gold details */}
        <mesh position={[0, 0.22, 0.0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.03, 12]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* Left Upper Leg (Thigh) - pointing forward */}
      <mesh castShadow position={[-0.14, 0.22, 0.24]} rotation={[Math.PI / 2.1, 0, 0.08]}>
        <cylinderGeometry args={[0.07, 0.06, 0.45, 8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      
      {/* Right Upper Leg (Thigh) - pointing forward */}
      <mesh castShadow position={[0.14, 0.22, 0.24]} rotation={[Math.PI / 2.1, 0, -0.08]}>
        <cylinderGeometry args={[0.07, 0.06, 0.45, 8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      {/* Left Lower Leg (Calf) - hanging down */}
      <mesh castShadow position={[-0.16, 0.03, 0.48]} rotation={[0.06, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.05, 0.38, 8]} />
        <meshStandardMaterial color="#111111" roughness={0.8} />
      </mesh>
      
      {/* Right Lower Leg (Calf) - hanging down */}
      <mesh castShadow position={[0.16, 0.03, 0.48]} rotation={[0.06, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.05, 0.38, 8]} />
        <meshStandardMaterial color="#111111" roughness={0.8} />
      </mesh>

      {/* Left Arm shoulder and arm */}
      <group position={[-0.22, 0.52, 0.02]} ref={leftArmRef} rotation={[Math.PI / 4, 0, -0.1]}>
        <mesh castShadow position={[0, -0.15, 0.05]}>
          <cylinderGeometry args={[0.055, 0.045, 0.38, 8]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      </group>
      
      {/* Right Arm shoulder and arm */}
      <group position={[0.22, 0.52, 0.02]} ref={rightArmRef} rotation={[Math.PI / 4, 0, 0.1]}>
        <mesh castShadow position={[0, -0.15, 0.05]}>
          <cylinderGeometry args={[0.055, 0.045, 0.38, 8]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      </group>

      {/* Head Group */}
      <group ref={headRef} position={[0, 0.85, 0.0]}>
        {/* Skin head */}
        <mesh castShadow>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#fcd5b4" roughness={0.4} />
        </mesh>
        
        {/* Hair cap */}
        <mesh position={[0, 0.06, -0.04]} scale={[1.05, 1.05, 1.02]}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color={hairColor} roughness={0.9} />
        </mesh>

        {/* Happy Smiling closed eyes */}
        <mesh position={[-0.05, 0.03, 0.12]} rotation={[0.2, 0.3, 0]}>
          <boxGeometry args={[0.03, 0.01, 0.01]} />
          <meshBasicMaterial color="#111" />
        </mesh>
        <mesh position={[0.05, 0.03, 0.12]} rotation={[0.2, -0.3, 0]}>
          <boxGeometry args={[0.03, 0.01, 0.01]} />
          <meshBasicMaterial color="#111" />
        </mesh>

        {/* Big Laughing Open Mouth */}
        <mesh position={[0, -0.04, 0.125]} rotation={[0.1, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.015, 8]} rotation={[Math.PI/2, 0, 0]} />
          <meshBasicMaterial color="#7a0913" />
        </mesh>
      </group>
    </group>
  );
}

export default function FriendshipRoom() {
  const lineRef = useRef();
  const particleGroupRef = useRef();
  const chestLidRef = useRef();

  const [surpriseTriggered, setSurpriseTriggered] = useState(false);
  const [activeSpeech, setActiveSpeech] = useState({ personIdx: 0, text: "Hey Priyanka! Tap the surprise box on the table! 🎁" });

  // Chair coordinates (forming a triangle)
  const seatPositions = useMemo(() => [
    new THREE.Vector3(-2.4, 0, -2),  // VJ (idx 0)
    new THREE.Vector3(2.4, 0, -2),   // Deepi (idx 1)
    new THREE.Vector3(0, 0, 1.5)     // Siva Priyanka (idx 2)
  ], []);

  const friendNames = ["VJ", "Deepi", "Siva Priyanka"];

  // Create sparkles particle data flowing between chairs
  const sparkCount = 60;
  const sparks = useMemo(() => {
    const data = [];
    for (let i = 0; i < sparkCount; i++) {
      data.push({
        seatFrom: Math.floor(Math.random() * 3),
        progress: Math.random(),
        speed: Math.random() * 0.4 + 0.2,
        offset: new THREE.Vector3(
          (Math.random() - 0.5) * 0.2,
          (Math.random() - 0.5) * 0.2 + 1.6,
          (Math.random() - 0.5) * 0.2
        )
      });
    }
    return data;
  }, []);

  const tempObj = new THREE.Object3D();

  // Dialog loop for friends chatting
  useEffect(() => {
    const dialogs = [
      { personIdx: 0, text: "Haha Priyanka! You should have seen Amma's reaction when we planned this! 😂" },
      { personIdx: 1, text: "Omg yes! Priyanka, you are the absolute best teacher! 💖" },
      { personIdx: 2, text: "Hahaha! You guys are making me laugh so hard! 😂" },
      { personIdx: 0, text: "This mansion is as wonderful as you are! 😄" },
      { personIdx: 1, text: "VJ, tell her about that tuition student's drawing! 🎒" },
      { personIdx: 2, text: "Aww, VJ and Deepi, you guys are my anchors! ❤️" }
    ];

    let currentIdx = 0;
    const interval = setInterval(() => {
      currentIdx = (currentIdx + 1) % dialogs.length;
      setActiveSpeech(dialogs[currentIdx]);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Animate sparkles along triangle edges
    if (particleGroupRef.current) {
      sparks.forEach((s, i) => {
        s.progress += s.speed * delta;
        if (s.progress > 1.0) {
          s.progress = 0;
          s.seatFrom = (s.seatFrom + 1) % 3;
        }

        const fromPos = seatPositions[s.seatFrom];
        const toPos = seatPositions[(s.seatFrom + 1) % 3];

        const currentPos = new THREE.Vector3().lerpVectors(fromPos, toPos, s.progress);
        const heightArc = Math.sin(s.progress * Math.PI) * 0.6;
        currentPos.y += heightArc;
        currentPos.add(s.offset);

        tempObj.position.copy(currentPos);
        const scale = 0.05 * (0.5 + Math.sin(time * 8 + i) * 0.3);
        tempObj.scale.set(scale, scale, scale);
        tempObj.updateMatrix();
        particleGroupRef.current.setMatrixAt(i, tempObj.matrix);
      });
      particleGroupRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Interpolate chest lid opening rotation
    if (chestLidRef.current) {
      const targetAngle = surpriseTriggered ? -Math.PI / 2.2 : 0;
      chestLidRef.current.rotation.x = THREE.MathUtils.lerp(
        chestLidRef.current.rotation.x,
        targetAngle,
        delta * 3.0
      );
    }
  });

  const handleChestClick = (e) => {
    e.stopPropagation();
    setSurpriseTriggered(true);
  };

  return (
    <group position={[60, 0, -20]}>
      {/* Lights */}
      <ambientLight intensity={0.2} color="#e3fafc" />
      <pointLight position={[0, 4.5, 0]} intensity={2.5} distance={15} color="#00ffff" decay={1.5} />
      <pointLight position={[0, 1.8, 0]} intensity={2.0} distance={8} color="#d4af37" decay={2} />

      {/* Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0f1916" roughness={0.1} metalness={0.7} />
      </mesh>

      {/* Wall Panel */}
      <mesh receiveShadow position={[0, 3, -6]}>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#142621" roughness={0.8} />
      </mesh>

      {/* Center Mahogany Coffee Table */}
      <group position={[0, 0, -0.2]}>
        <mesh castShadow position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.5, 12]} />
          <meshStandardMaterial color="#2d1a0c" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0, 0.5, 0]}>
          <cylinderGeometry args={[1.1, 1.1, 0.06, 24]} />
          <meshStandardMaterial color="#3d2310" roughness={0.2} metalness={0.1} />
        </mesh>

        {/* Special Surprise Golden Chest (Interactive) */}
        <group position={[0, 0.53, 0]} onClick={handleChestClick}>
          {/* Chest Base Box */}
          <mesh castShadow position={[0, 0.08, 0]}>
            <boxGeometry args={[0.35, 0.16, 0.24]} />
            <meshStandardMaterial color="#8c620d" metalness={0.8} roughness={0.2} />
          </mesh>

          {/* Chest Lid Box */}
          <group ref={chestLidRef} position={[0, 0.16, -0.12]}>
            <mesh castShadow position={[0, 0.04, 0.12]}>
              <boxGeometry args={[0.36, 0.08, 0.25]} />
              <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.15} />
            </mesh>
          </group>

          {/* Golden Key Lock Lockplate */}
          <mesh position={[0, 0.08, 0.125]}>
            <boxGeometry args={[0.06, 0.06, 0.01]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
          </mesh>

          {/* Internal Glow light when triggered */}
          {surpriseTriggered && (
            <pointLight position={[0, 0.2, 0]} intensity={3.0} distance={4} color="#ff3366" decay={1.5} />
          )}

          {/* Click visual hint */}
          {!surpriseTriggered && (
            <Html position={[0, 0.4, 0]} center distanceFactor={6.0}>
              <div className="px-3 py-1 rounded-md glass-panel border border-[#d4af37]/30 text-[8px] font-cinzel text-gold-gradient tracking-widest cursor-pointer whitespace-nowrap shadow-md animate-soft-float">
                🎁 Tap Surprise
              </div>
            </Html>
          )}

          {/* Holographic Friendship Surprise plaque */}
          {surpriseTriggered && (
            <Html 
              position={[0, 1.2, 0]} 
              center 
              distanceFactor={5.5}
              className="pointer-events-none select-none"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.8, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", damping: 15 }}
                className="w-72 p-5 rounded-2xl glass-panel border border-red-500/25 text-center shadow-xl relative"
              >
                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 text-xs">💖</div>
                <h4 className="font-cinzel text-[11px] text-gold-gradient tracking-[0.2em] font-bold mb-2">FRIENDS FOREVER</h4>
                <p className="font-montserrat text-[10px] font-light text-[#f5f0eb]/90 leading-relaxed">
                  "Siva Priyanka Devi, VJ, and Deepi: True friendship isn't about being inseparable, it's about being separated and nothing changes. You three are bonded for life! 💕"
                </p>
              </motion.div>
            </Html>
          )}
        </group>
      </group>

      {/* Connecting Laser/Sparkle Vector Lines in Triangle */}
      <line ref={lineRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[
              new Float32Array([
                -2.4, 2.1, -2,
                 2.4, 2.1, -2,
                 0,   2.1, 1.5,
                -2.4, 2.1, -2
              ]),
              3
            ]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#d4af37" transparent opacity={0.4} linewidth={2.5} />
      </line>

      {/* Render the Three Luxurious armchairs & Characters */}
      {seatPositions.map((pos, idx) => {
        // Face sitting direction: look inwards to the coffee table at (0, 0, -0.2)
        const targetDir = new THREE.Vector3(0, 0, -0.2).sub(pos).normalize();
        const rotY = Math.atan2(targetDir.x, targetDir.z);

        return (
          <group key={idx} position={pos.toArray()} rotation={[0, rotY, 0]}>
            {/* Carpet */}
            <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
              <planeGeometry args={[1.8, 1.8]} />
              <meshStandardMaterial color="#0f2b23" roughness={0.95} />
            </mesh>

            {/* Armchair Base Trim */}
            <mesh castShadow position={[0, 0.12, 0]}>
              <boxGeometry args={[1.05, 0.06, 1.05]} />
              <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
            </mesh>

            {/* Cushions */}
            <mesh castShadow position={[0, 0.28, 0]}>
              <boxGeometry args={[0.95, 0.26, 0.95]} />
              <meshStandardMaterial color="#10ac84" roughness={0.45} metalness={0.1} />
            </mesh>

            {/* Left Armrest */}
            <mesh castShadow position={[-0.48, 0.44, 0]}>
              <boxGeometry args={[0.15, 0.44, 0.95]} />
              <meshStandardMaterial color="#0d8c6b" roughness={0.45} metalness={0.1} />
            </mesh>

            {/* Right Armrest */}
            <mesh castShadow position={[0.48, 0.44, 0]}>
              <boxGeometry args={[0.15, 0.44, 0.95]} />
              <meshStandardMaterial color="#0d8c6b" roughness={0.45} metalness={0.1} />
            </mesh>

            {/* Backrest */}
            <mesh castShadow position={[0, 0.72, -0.4]} rotation={[0.08, 0, 0]}>
              <boxGeometry args={[0.95, 0.74, 0.15]} />
              <meshStandardMaterial color="#10ac84" roughness={0.45} metalness={0.1} />
            </mesh>

            <pointLight position={[0, 0.45, 0]} intensity={1.5} distance={3} color="#d4af37" decay={1.5} />

            {/* The Sitting Friend Model! */}
            <SittingPerson 
              color={idx === 0 ? "#2e86de" : idx === 1 ? "#ff4757" : "#ff9ff3"} // Blue: VJ, Red: Deepi, Pink: Priyanka
              hairColor={idx === 2 ? "#1e1e1e" : "#2d3436"}
              personIdx={idx}
              surpriseTriggered={surpriseTriggered}
            />

            {/* Name Billboard tag */}
            {!surpriseTriggered && (
              <Html 
                position={[0, 2.0, 0]} 
                center 
                distanceFactor={6}
                className="pointer-events-none select-none"
              >
                <div className="px-4 py-1.5 rounded-full glass-panel border border-[#d4af37]/30 text-center whitespace-nowrap shadow-lg">
                  <span className="font-cinzel text-xs font-semibold text-gold-gradient tracking-widest block">
                    {friendNames[idx]}
                  </span>
                  {friendNames[idx] === "Siva Priyanka" ? (
                    <span className="text-[7px] text-[#f5f0eb]/55 font-montserrat uppercase tracking-[0.2em] block mt-0.5">Birthday Girl</span>
                  ) : (
                    <span className="text-[7px] text-[#f5f0eb]/55 font-montserrat uppercase tracking-[0.2em] block mt-0.5">Friends Forever</span>
                  )}
                </div>
              </Html>
            )}

            {/* Speech Bubble Billboard */}
            {activeSpeech.personIdx === idx && !surpriseTriggered && (
              <Html 
                position={[0, 2.5, 0]} 
                center 
                distanceFactor={5.5}
                className="pointer-events-none select-none z-40"
              >
                <div className="relative bg-white/95 text-black px-4 py-2 rounded-2xl shadow-xl w-44 text-center text-[9px] font-montserrat leading-relaxed border border-[#d4af37]/20 font-medium">
                  {activeSpeech.text}
                  <div className="absolute -bottom-1 w-2.5 h-2.5 bg-white/95 rotate-45 border-r border-b border-[#d4af37]/10 left-1/2 transform -translate-x-1/2" />
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* Instanced Sparkle Particles */}
      <instancedMesh ref={particleGroupRef} args={[null, null, sparkCount]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color="#d4af37" transparent opacity={0.9} blending={THREE.AdditiveBlending} />
      </instancedMesh>

      <Fireflies count={20} color="#00d2d3" />
    </group>
  );
}
