import React, { useRef, useMemo, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { Candle } from "./Shared3DElements";

// Stylized sitting character for Mother's Room
function SittingCharacter({ color, hairColor, isMother, personIdx, skinColor = "#fcd5b4" }) {
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const bodyRef = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Slow conversational breathing/nodding
    const talkOffset = Math.sin(time * 2.2 + personIdx * 1.5) * 0.01;
    
    if (bodyRef.current) {
      bodyRef.current.position.y = 0.45 + talkOffset;
    }
    
    if (headRef.current) {
      headRef.current.position.y = 0.85 + talkOffset * 1.3;
      // Nod head slightly while talking
      headRef.current.rotation.x = 0.05 + Math.sin(time * 3.0 + personIdx) * 0.04;
      // Sway head left/right
      headRef.current.rotation.y = Math.sin(time * 0.8 + personIdx) * 0.08;
    }

    // Arm gesturing
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = Math.PI / 4 + Math.sin(time * 2.5 + personIdx) * 0.12;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = Math.PI / 4 + Math.cos(time * 2.0 + personIdx) * 0.12;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Bottom hips */}
      <mesh castShadow position={[0, 0.22, 0.05]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      {/* Torso */}
      <group ref={bodyRef} position={[0, 0.45, 0.0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.18, 0.16, 0.42, 12]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
        
        {/* Collar border */}
        <mesh position={[0, 0.21, 0.0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.02, 12]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* Thighs (Upper Legs) */}
      <mesh castShadow position={[-0.13, 0.22, 0.24]} rotation={[Math.PI / 2.1, 0, 0.06]}>
        <cylinderGeometry args={[0.07, 0.06, 0.45, 8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0.13, 0.22, 0.24]} rotation={[Math.PI / 2.1, 0, -0.06]}>
        <cylinderGeometry args={[0.07, 0.06, 0.45, 8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      {/* Calves (Lower Legs) */}
      <mesh castShadow position={[-0.15, 0.03, 0.48]}>
        <cylinderGeometry args={[0.06, 0.05, 0.38, 8]} />
        <meshStandardMaterial color="#111111" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0.15, 0.03, 0.48]}>
        <cylinderGeometry args={[0.06, 0.05, 0.38, 8]} />
        <meshStandardMaterial color="#111111" roughness={0.8} />
      </mesh>

      {/* Arms */}
      <group position={[-0.22, 0.52, 0.02]} ref={leftArmRef} rotation={[Math.PI / 4, 0, -0.08]}>
        <mesh castShadow position={[0, -0.15, 0.05]}>
          <cylinderGeometry args={[0.05, 0.045, 0.38, 8]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      </group>
      <group position={[0.22, 0.52, 0.02]} ref={rightArmRef} rotation={[Math.PI / 4, 0, 0.08]}>
        <mesh castShadow position={[0, -0.15, 0.05]}>
          <cylinderGeometry args={[0.05, 0.045, 0.38, 8]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      </group>

      {/* Head */}
      <group ref={headRef} position={[0, 0.85, 0.0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.4} />
        </mesh>
        
        {/* Hair shape */}
        <mesh position={[0, 0.05, -0.03]} scale={[1.05, 1.05, 1.02]}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color={hairColor} roughness={0.8} />
        </mesh>

        {/* Mother's hair bun or Priyanka's back hair */}
        {isMother ? (
          <mesh position={[0, 0.08, -0.11]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
        ) : (
          <mesh position={[0, -0.06, -0.06]} scale={[1.05, 1.2, 0.8]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color={hairColor} roughness={0.8} />
          </mesh>
        )}

        {/* Eyes (happy curves) */}
        <mesh position={[-0.05, 0.03, 0.12]} rotation={[0.2, 0.3, 0]}>
          <boxGeometry args={[0.025, 0.008, 0.008]} />
          <meshBasicMaterial color="#111" />
        </mesh>
        <mesh position={[0.05, 0.03, 0.12]} rotation={[0.2, -0.3, 0]}>
          <boxGeometry args={[0.025, 0.008, 0.008]} />
          <meshBasicMaterial color="#111" />
        </mesh>

        {/* Mouth */}
        <mesh position={[0, -0.04, 0.125]}>
          <cylinderGeometry args={[0.018, 0.018, 0.01, 8]} rotation={[Math.PI / 2, 0, 0]} />
          <meshBasicMaterial color="#7a0913" />
        </mesh>
      </group>
    </group>
  );
}

export default function MothersRoom() {
  const fireParticlesRef = useRef();
  const flowerRefs = useRef([]);

  const [activeSpeech, setActiveSpeech] = useState({ personIdx: 0, text: "Priyanka, my dear child... Amma is looking at some marriage alliances for you. 💍" });

  const dialogs = [
    { personIdx: 0, text: "Priyanka, my dear child... Amma is looking at some marriage alliances for you. 💍" },
    { personIdx: 1, text: "Amma, please, there is no hurry! Let me focus on my classes first. 😊" },
    { personIdx: 0, text: "I just want to see you happy and settled in a beautiful family. ❤️" },
    { personIdx: 1, text: "I know, Amma. Your blessings are all I need. I will make you proud! 🥰" }
  ];

  // Dialog cycle timer
  useEffect(() => {
    let currentIdx = 0;
    const interval = setInterval(() => {
      currentIdx = (currentIdx + 1) % dialogs.length;
      setActiveSpeech(dialogs[currentIdx]);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Fire particles count and logic
  const fireCount = 30;
  const [firePos, fireSpeeds] = useMemo(() => {
    const pos = new Float32Array(fireCount * 3);
    const spd = new Float32Array(fireCount * 3);
    for (let i = 0; i < fireCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 1.2;
      pos[i * 3 + 1] = Math.random() * 0.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.6 - 3.8;

      spd[i * 3] = (Math.random() - 0.5) * 0.2;
      spd[i * 3 + 1] = Math.random() * 0.8 + 0.4;
      spd[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    return [pos, spd];
  }, []);

  // Flowers blooming list
  const flowers = useMemo(() => {
    const data = [];
    for (let i = 0; i < 8; i++) {
      data.push({
        pos: [
          (i - 3.5) * 1.2 + (Math.random() - 0.5) * 0.3,
          0,
          -1.5 + (Math.random() - 0.5) * 0.5
        ],
        scale: Math.random() * 0.25 + 0.15,
        color: ["#ffa502", "#ff6b81", "#2ed573", "#ff4757"][Math.floor(Math.random() * 4)],
        phase: Math.random() * Math.PI
      });
    }
    return data;
  }, []);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Animate Fireplace particles
    if (fireParticlesRef.current) {
      const positions = fireParticlesRef.current.geometry.attributes.position.array;
      for (let i = 0; i < fireCount; i++) {
        positions[i * 3 + 1] += fireSpeeds[i * 3 + 1] * delta;
        positions[i * 3] += fireSpeeds[i * 3] * delta;
        
        if (positions[i * 3 + 1] > 1.8) {
          positions[i * 3 + 1] = Math.random() * 0.3;
          positions[i * 3] = (Math.random() - 0.5) * 1.2;
        }
      }
      fireParticlesRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // 2. Sway blooming flowers
    flowerRefs.current.forEach((mesh, idx) => {
      if (mesh) {
        const flower = flowers[idx];
        const sway = Math.sin(time * 1.5 + flower.phase) * 0.08;
        mesh.rotation.z = sway;
        mesh.rotation.x = sway * 0.5;
        
        const scaleVal = flower.scale * (1.0 + Math.sin(time * 1.2 + flower.phase) * 0.05);
        mesh.scale.set(scaleVal, scaleVal, scaleVal);
      }
    });
  });

  return (
    <group position={[40, 0, -20]}>
      {/* Lights */}
      <ambientLight intensity={0.2} color="#ffeaa7" />
      <pointLight position={[0, 1.2, -3.8]} intensity={2.8} distance={10} color="#ff7f50" decay={1.2} />
      <pointLight position={[0, 2.5, -2]} intensity={1.5} distance={8} color="#ffa502" decay={1.5} />

      {/* Wood Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#402313" roughness={0.5} />
      </mesh>

      {/* Rug */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.5]}>
        <planeGeometry args={[5, 4.5]} />
        <meshStandardMaterial color="#6b2a24" roughness={0.8} />
      </mesh>

      {/* Dinner Table & Chairs with Mother & Priyanka */}
      <group position={[0, 0, -0.5]}>
        {/* Table Top */}
        <mesh castShadow position={[0, 0.72, 0]}>
          <boxGeometry args={[2.2, 0.08, 1.4]} />
          <meshStandardMaterial color="#542e17" roughness={0.3} metalness={0.1} />
        </mesh>
        {/* Legs */}
        <mesh castShadow position={[-0.9, 0.36, -0.5]}><cylinderGeometry args={[0.04, 0.04, 0.72, 8]} /><meshStandardMaterial color="#30190a" /></mesh>
        <mesh castShadow position={[0.9, 0.36, -0.5]}><cylinderGeometry args={[0.04, 0.04, 0.72, 8]} /><meshStandardMaterial color="#30190a" /></mesh>
        <mesh castShadow position={[-0.9, 0.36, 0.5]}><cylinderGeometry args={[0.04, 0.04, 0.72, 8]} /><meshStandardMaterial color="#30190a" /></mesh>
        <mesh castShadow position={[0.9, 0.36, 0.5]}><cylinderGeometry args={[0.04, 0.04, 0.72, 8]} /><meshStandardMaterial color="#30190a" /></mesh>

        {/* Small Tea Cup */}
        <mesh castShadow position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.08, 0.06, 0.12, 12]} />
          <meshStandardMaterial color="#f0ede6" roughness={0.2} />
        </mesh>

        {/* Left Chair - Mother sits here */}
        <group position={[-1.4, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh castShadow position={[0, 0.42, 0]}>
            <boxGeometry args={[0.48, 0.05, 0.48]} />
            <meshStandardMaterial color="#542e17" />
          </mesh>
          <mesh castShadow position={[0, 0.21, -0.2]}><cylinderGeometry args={[0.02, 0.02, 0.42, 8]} /><meshStandardMaterial color="#30190a" /></mesh>
          <mesh castShadow position={[0, 0.21, 0.2]}><cylinderGeometry args={[0.02, 0.02, 0.42, 8]} /><meshStandardMaterial color="#30190a" /></mesh>
          <mesh castShadow position={[0, 0.72, -0.2]}>
            <boxGeometry args={[0.48, 0.6, 0.05]} />
            <meshStandardMaterial color="#30190a" />
          </mesh>
          
          {/* Mother Character Sitting */}
          <SittingCharacter 
            color="#b33939" // Saree Red
            hairColor="#2c3e50" // dark grey/black
            isMother={true}
            personIdx={0}
          />

          {/* Dialog bubble */}
          {activeSpeech.personIdx === 0 && (
            <Html position={[0, 2.5, 0]} center distanceFactor={5.5} className="pointer-events-none select-none z-40">
              <div className="relative bg-white/95 text-black px-4 py-2 rounded-2xl shadow-xl w-44 text-center text-[9px] font-montserrat leading-relaxed border border-[#ffa502]/20 font-medium">
                {activeSpeech.text}
                <div className="absolute -bottom-1 w-2.5 h-2.5 bg-white/95 rotate-45 border-r border-b border-[#ffa502]/10 left-1/2 transform -translate-x-1/2" />
              </div>
            </Html>
          )}
        </group>

        {/* Right Chair - Priyanka (Daughter) sits here */}
        <group position={[1.4, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh castShadow position={[0, 0.42, 0]}>
            <boxGeometry args={[0.48, 0.05, 0.48]} />
            <meshStandardMaterial color="#542e17" />
          </mesh>
          <mesh castShadow position={[0, 0.21, -0.2]}><cylinderGeometry args={[0.02, 0.02, 0.42, 8]} /><meshStandardMaterial color="#30190a" /></mesh>
          <mesh castShadow position={[0, 0.21, 0.2]}><cylinderGeometry args={[0.02, 0.02, 0.42, 8]} /><meshStandardMaterial color="#30190a" /></mesh>
          <mesh castShadow position={[0, 0.72, -0.2]}>
            <boxGeometry args={[0.48, 0.6, 0.05]} />
            <meshStandardMaterial color="#30190a" />
          </mesh>

          {/* Priyanka Character Sitting */}
          <SittingCharacter 
            color="#ffb8b8" // Pink Dress
            hairColor="#2f3640" // dark black
            isMother={false}
            personIdx={1}
          />

          {/* Dialog bubble */}
          {activeSpeech.personIdx === 1 && (
            <Html position={[0, 2.5, 0]} center distanceFactor={5.5} className="pointer-events-none select-none z-40">
              <div className="relative bg-white/95 text-black px-4 py-2 rounded-2xl shadow-xl w-44 text-center text-[9px] font-montserrat leading-relaxed border border-[#ffa502]/20 font-medium">
                {activeSpeech.text}
                <div className="absolute -bottom-1 w-2.5 h-2.5 bg-white/95 rotate-45 border-r border-b border-[#ffa502]/10 left-1/2 transform -translate-x-1/2" />
              </div>
            </Html>
          )}
        </group>
      </group>

      {/* Fireplace Hearth Structure */}
      <group position={[0, 0, -4.5]}>
        <mesh position={[0, 2.0, -0.4]} castShadow><boxGeometry args={[4.5, 4.0, 0.6]} /><meshStandardMaterial color="#4a423b" roughness={0.9} /></mesh>
        <mesh position={[-1.8, 1.5, 0.2]} castShadow><boxGeometry args={[0.6, 3.0, 0.8]} /><meshStandardMaterial color="#2e2723" roughness={0.8} /></mesh>
        <mesh position={[1.8, 1.5, 0.2]} castShadow><boxGeometry args={[0.6, 3.0, 0.8]} /><meshStandardMaterial color="#2e2723" roughness={0.8} /></mesh>
        <mesh position={[0, 3.1, 0.4]} castShadow><boxGeometry args={[4.8, 0.35, 1.0]} /><meshStandardMaterial color="#513a28" roughness={0.6} /></mesh>
        
        <mesh position={[0, 0.15, 0.7]} rotation={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.12, 0.12, 1.8, 12]} /><meshStandardMaterial color="#1f1510" roughness={0.9} /></mesh>
        <mesh position={[0.2, 0.28, 0.5]} rotation={[0, -0.3, 0.1]} castShadow><cylinderGeometry args={[0.09, 0.09, 1.6, 12]} /><meshStandardMaterial color="#1f1510" roughness={0.9} /></mesh>
      </group>

      {/* Fire Particles */}
      <points ref={fireParticlesRef}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[firePos, 3]} /></bufferGeometry>
        <pointsMaterial color="#ff5f00" size={0.22} transparent opacity={0.8} sizeAttenuation blending={THREE.AdditiveBlending} />
      </points>

      <Candle position={[-1.5, 3.3, -4.0]} />
      <Candle position={[1.5, 3.3, -4.0]} />

      {/* Blooming Flowers */}
      {flowers.map((fl, idx) => (
        <group key={idx} position={fl.pos} ref={(el) => (flowerRefs.current[idx] = el)}>
          <mesh castShadow position={[0, 0.4, 0]}><cylinderGeometry args={[0.02, 0.03, 0.8, 8]} /><meshStandardMaterial color="#2ed573" roughness={0.7} /></mesh>
          <mesh position={[0, 0.8, 0]}><sphereGeometry args={[0.15, 16, 16]} /><meshStandardMaterial color={fl.color} roughness={0.3} /></mesh>
          <mesh position={[0, 0.8, 0]} rotation={[Math.PI/2, 0, 0]}><torusGeometry args={[0.18, 0.08, 8, 16]} /><meshStandardMaterial color={fl.color} roughness={0.3} /></mesh>
        </group>
      ))}
    </group>
  );
}
