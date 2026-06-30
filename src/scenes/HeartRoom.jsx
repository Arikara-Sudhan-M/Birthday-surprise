import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { FloatingHearts } from "./Shared3DElements";

export default function HeartRoom() {
  const heartRef = useRef();

  useFrame((state) => {
    if (!heartRef.current) return;
    const time = state.clock.getElapsedTime();
    heartRef.current.rotation.y = time * 0.4;
    heartRef.current.position.y = 2.0 + Math.sin(time * 1.5) * 0.15;
  });

  return (
    <group position={[20, 0, -20]}>
      {/* Rose Ambient & Spotlights */}
      <ambientLight intensity={0.25} color="#ffb8b8" />
      <pointLight position={[0, 4, 0]} intensity={3} distance={10} color="#ff4757" decay={1.5} />
      <spotLight 
        position={[0, 7, 0]} 
        intensity={2.5} 
        distance={12} 
        color="#ff6b8b" 
        angle={Math.PI / 4} 
        penumbra={0.5} 
      />

      {/* Room Structure */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#1a0c10" roughness={0.15} metalness={0.6} />
      </mesh>
      
      {/* Wall Panels */}
      <mesh receiveShadow position={[0, 3, -6]}>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#2d1218" roughness={0.7} />
      </mesh>

      {/* Central Floating Golden/Pink Heart (Big Focus Point) */}
      <group ref={heartRef} position={[0, 2, -2]} scale={[0.5, 0.5, 0.5]}>
        {/* Draw a gorgeous stylized wireframe or solid heart mesh using a custom curve torus or procedural mesh */}
        <mesh castShadow>
          <torusGeometry args={[1.5, 0.25, 16, 100]} />
          <meshStandardMaterial color="#ff4757" roughness={0.1} metalness={0.8} />
        </mesh>
        
        {/* Extra glowing core */}
        <mesh>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshBasicMaterial color="#ff6b8b" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* Columns (to look like a mansion room) */}
      <mesh position={[-5, 3, -5]} castShadow>
        <cylinderGeometry args={[0.2, 0.25, 6, 16]} />
        <meshStandardMaterial color="#3d1d24" roughness={0.4} />
      </mesh>
      <mesh position={[5, 3, -5]} castShadow>
        <cylinderGeometry args={[0.2, 0.25, 6, 16]} />
        <meshStandardMaterial color="#3d1d24" roughness={0.4} />
      </mesh>

      {/* Rising Floating Hearts Particle System */}
      <FloatingHearts count={25} />
    </group>
  );
}
