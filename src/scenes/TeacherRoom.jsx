import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { DustParticles } from "./Shared3DElements";

export default function TeacherRoom() {
  const bookRefs = useRef([]);
  const planeRefs = useRef([]);

  // Books data (positions and bobbing parameters)
  const booksCount = 6;
  const booksData = useMemo(() => {
    const data = [];
    const colors = ["#2c3e50", "#c0392b", "#d35400", "#16a085", "#8e44ad", "#27ae60"];
    for (let i = 0; i < booksCount; i++) {
      data.push({
        basePos: [
          (i - 2.5) * 1.6 + (Math.random() - 0.5) * 0.4,
          2.2 + Math.random() * 0.8,
          -1.5 + (Math.random() - 0.5) * 1.0
        ],
        speed: Math.random() * 1.2 + 0.8,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: Math.random() * 0.3 - 0.15,
        color: colors[i],
        scale: [0.6, 0.8, 0.15] // width, height, thickness
      });
    }
    return data;
  }, []);

  // Paper Airplanes data
  const planesCount = 3;
  const planesData = useMemo(() => {
    const data = [];
    for (let i = 0; i < planesCount; i++) {
      data.push({
        radius: 2.8 + i * 0.8,
        baseY: 2.5 + i * 0.5,
        speed: 0.8 - i * 0.15,
        phase: (i * Math.PI * 2) / 3
      });
    }
    return data;
  }, []);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Animate books bobbing and slow rotating
    booksData.forEach((b, i) => {
      const mesh = bookRefs.current[i];
      if (mesh) {
        mesh.position.y = b.basePos[1] + Math.sin(time * b.speed + b.phase) * 0.3;
        mesh.rotation.y = time * b.rotSpeed + b.phase;
        mesh.rotation.x = Math.sin(time * 0.4 + b.phase) * 0.15;
      }
    });

    // 2. Animate paper airplanes flying in smooth banked circles
    planesData.forEach((p, i) => {
      const mesh = planeRefs.current[i];
      if (mesh) {
        const theta = time * p.speed + p.phase;
        
        // Circular coordinates
        mesh.position.x = Math.cos(theta) * p.radius;
        mesh.position.z = Math.sin(theta) * p.radius - 1.5;
        // Sinusoidal wave height
        mesh.position.y = p.baseY + Math.sin(theta * 2) * 0.3;

        // Yaw orientation facing forward along circle tangent
        mesh.rotation.y = -theta + Math.PI;
        // Pitch facing slightly up/down based on vertical wave slope
        mesh.rotation.x = Math.cos(theta * 2) * 0.15;
        // Roll banking into the turn (centripetal tilt)
        mesh.rotation.z = -0.3;
      }
    });
  });

  return (
    <group position={[80, 0, -20]}>
      {/* Morning Sun Rays coming from top-left window */}
      <ambientLight intensity={0.25} color="#e6f2ff" />
      <directionalLight 
        position={[-8, 6, 4]} 
        intensity={2.5} 
        color="#fffaf0" // warm morning white
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[0, 4.5, -2]} intensity={1.2} distance={8} color="#ffd8a8" decay={1.5} />

      {/* Classroom Polished Wooden Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#3d2214" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Classroom Backboard Wall */}
      <mesh receiveShadow position={[0, 3, -6]}>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#2d2b29" roughness={0.8} />
      </mesh>

      {/* Blackboard in center wall */}
      <group position={[0, 3.2, -5.85]}>
        {/* Frame */}
        <mesh castShadow>
          <boxGeometry args={[6.2, 3.6, 0.1]} />
          <meshStandardMaterial color="#5c3d24" roughness={0.5} />
        </mesh>
        {/* Writing board */}
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[5.9, 3.3]} />
          <meshStandardMaterial color="#1e272c" roughness={0.9} />
        </mesh>

        {/* Floating Drawings / Equations inside blackboard */}
        <Html 
          position={[0, 0, 0.08]} 
          center 
          distanceFactor={5.5}
          transform
          className="pointer-events-none select-none"
        >
          <div className="w-[450px] text-center font-serif text-[#f5f0eb]/75 border-none p-4 flex flex-col justify-center items-center">
            <div className="text-[20px] font-cinzel text-[#d4af37] tracking-widest mb-2">Classroom 101</div>
            <div className="text-[12px] italic opacity-80 leading-relaxed font-light">
              "To teach is to touch a heart and shape a life."
            </div>
            {/* Simple Chalk Drawings representation */}
            <div className="flex gap-16 mt-4 opacity-50 text-[18px]">
              <span>✏️ A + B = C</span>
              <span>🍎 Amma = ❤️</span>
              <span>🎒 1, 2, 3...</span>
            </div>
          </div>
        </Html>
      </group>

      {/* Floating Animated Textbooks */}
      {booksData.map((b, idx) => (
        <group
          key={idx}
          position={b.basePos}
          ref={(el) => (bookRefs.current[idx] = el)}
        >
          {/* Main Book Block */}
          <mesh castShadow>
            <boxGeometry args={b.scale} />
            <meshStandardMaterial color={b.color} roughness={0.5} />
          </mesh>
          {/* Pages block (white stripe on edge) */}
          <mesh position={[0, 0, -0.08]}>
            <boxGeometry args={[b.scale[0] - 0.06, b.scale[1] - 0.04, 0.02]} />
            <meshStandardMaterial color="#fdfbf7" roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Floating Paper Airplanes (folded shape) */}
      {planesData.map((p, idx) => (
        <group
          key={idx}
          ref={(el) => (planeRefs.current[idx] = el)}
          scale={[0.6, 0.6, 0.6]}
        >
          {/* Procedural Paper Airplane wings */}
          {/* Left Wing */}
          <mesh castShadow rotation={[0.15, 0, -0.55]} position={[-0.2, 0, 0]}>
            <planeGeometry args={[0.45, 0.85]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          {/* Right Wing */}
          <mesh castShadow rotation={[0.15, 0, 0.55]} position={[0.2, 0, 0]}>
            <planeGeometry args={[0.45, 0.85]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          {/* Fuselage center fold */}
          <mesh castShadow rotation={[0, 0, 0]} position={[0, -0.05, 0.1]}>
            <coneGeometry args={[0.06, 0.9, 3]} />
            <meshStandardMaterial color="#e0e0e0" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Dust motes drifting in the morning sun beams */}
      <DustParticles count={50} size={0.06} speed={0.07} />
    </group>
  );
}
