import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { Fireflies } from "./Shared3DElements";

// Stylized standing Princess character in center of Entrance Lobby
function PrincessCharacter() {
  const groupRef = useRef();
  const headRef = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    // Gentle breathing vertical float
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 1.5) * 0.015;
    }
    // Slow head sway looking around
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(time * 0.8) * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 2]}> {/* Stands centered on the red carpet */}
      {/* 1. Grand Princess Gown Skirt */}
      <mesh castShadow position={[0, 0.38, 0]}>
        <coneGeometry args={[0.38, 0.8, 20]} />
        <meshStandardMaterial color="#ff7675" roughness={0.5} /> {/* Rose pink gown */}
      </mesh>
      
      {/* Upper bodice */}
      <mesh castShadow position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.12, 0.15, 0.28, 16]} />
        <meshStandardMaterial color="#ff7675" roughness={0.5} />
      </mesh>

      {/* Gold waistbelt sash */}
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.03, 16]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* 2. Skin Head */}
      <group ref={headRef} position={[0, 1.15, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#fcd5b4" roughness={0.4} />
        </mesh>
        
        {/* Long black hair */}
        <mesh position={[0, 0.05, -0.02]} scale={[1.05, 1.05, 1.05]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#2d3436" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.15, -0.06]} scale={[0.9, 1.5, 0.6]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#2d3436" roughness={0.8} />
        </mesh>

        {/* Happy Smiling closed eyes */}
        <mesh position={[-0.05, 0.02, 0.11]} rotation={[0.2, 0.3, 0]}>
          <boxGeometry args={[0.025, 0.008, 0.008]} />
          <meshBasicMaterial color="#111" />
        </mesh>
        <mesh position={[0.05, 0.02, 0.11]} rotation={[0.2, -0.3, 0]}>
          <boxGeometry args={[0.025, 0.008, 0.008]} />
          <meshBasicMaterial color="#111" />
        </mesh>

        {/* Smile */}
        <mesh position={[0, -0.04, 0.115]}>
          <cylinderGeometry args={[0.015, 0.015, 0.008, 8]} rotation={[Math.PI / 2, 0, 0]} />
          <meshBasicMaterial color="#7a0913" />
        </mesh>

        {/* Shimmering Gold Crown/Tiara */}
        <group position={[0, 0.12, 0.02]} rotation={[-0.1, 0, 0]}>
          <mesh>
            <torusGeometry args={[0.075, 0.01, 8, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.1} />
          </mesh>
          <mesh position={[0, 0.04, 0.05]} rotation={[0.2, 0, 0]}>
            <coneGeometry args={[0.012, 0.08, 4]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.1} />
          </mesh>
          <mesh position={[-0.04, 0.03, 0.04]} rotation={[0.2, 0, 0.3]}>
            <coneGeometry args={[0.01, 0.06, 4]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.1} />
          </mesh>
          <mesh position={[0.04, 0.03, 0.04]} rotation={[0.2, 0, -0.3]}>
            <coneGeometry args={[0.01, 0.06, 4]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.1} />
          </mesh>
        </group>
      </group>

      {/* 3. Arms gently folded */}
      <mesh castShadow position={[-0.15, 0.88, 0.08]} rotation={[0.5, 0.4, -0.3]}>
        <cylinderGeometry args={[0.045, 0.035, 0.28, 8]} />
        <meshStandardMaterial color="#ff7675" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0.15, 0.88, 0.08]} rotation={[0.5, -0.4, 0.3]}>
        <cylinderGeometry args={[0.045, 0.035, 0.28, 8]} />
        <meshStandardMaterial color="#ff7675" roughness={0.5} />
      </mesh>

      {/* Glowing greeting bubble above tiara */}
      <Html position={[0, 1.55, 0]} center distanceFactor={5.0} className="pointer-events-none select-none z-40">
        <div className="px-3 py-1.5 rounded-full glass-panel border border-[#d4af37]/30 text-[8px] font-cinzel text-gold-gradient font-bold tracking-widest text-center shadow-lg whitespace-nowrap animate-soft-float">
          Welcome Siva Priyanka Devi 👑✨
        </div>
      </Html>
    </group>
  );
}

export default function EntranceHall() {
  const pillarXOffsets = [-7.9, 7.9];
  const pillarZPositions = [-6, -2, 2, 6];

  return (
    <group position={[0, 0, -20]}>
      {/* Lights */}
      <ambientLight intensity={0.25} color="#f5f0eb" />
      
      {/* Chandelier point light */}
      <pointLight position={[0, 5, 0]} intensity={3.5} distance={15} color="#d4af37" decay={1.5} castShadow />
      
      {/* Side Sconces */}
      <pointLight position={[-7.5, 3.2, 0]} intensity={2.0} distance={8} color="#ffa502" decay={1.5} />
      <pointLight position={[7.5, 3.2, 0]} intensity={2.0} distance={8} color="#ffa502" decay={1.5} />

      {/* Main stairs spotlight */}
      <spotLight 
        position={[0, 6, -3.5]} 
        intensity={5.0} 
        distance={14} 
        color="#fff5e6" 
        angle={Math.PI / 3.5} 
        penumbra={0.7} 
        castShadow
      />

      {/* Reflective Dark Marble Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial 
          color="#0d0b0a" 
          roughness={0.04} 
          metalness={0.92} 
        />
      </mesh>

      {/* Crimson Red Carpet Runner */}
      <group position={[0, 0.01, 2]}>
        <mesh receiveShadow>
          <boxGeometry args={[2.8, 0.01, 12]} />
          <meshStandardMaterial color="#800f19" roughness={0.8} />
        </mesh>
        <mesh position={[-1.42, 0.005, 0]}>
          <boxGeometry args={[0.04, 0.012, 12]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[1.42, 0.005, 0]}>
          <boxGeometry args={[0.04, 0.012, 12]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* Princess Model standing in the center */}
      <PrincessCharacter />

      {/* Left Wall with Sconce and Art Frame */}
      <group position={[-8, 0, 0]}>
        <mesh receiveShadow position={[0, 4, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[16, 8]} />
          <meshStandardMaterial color="#1a1411" roughness={0.85} />
        </mesh>
        <mesh position={[0.1, 3.2, 0]} castShadow>
          <boxGeometry args={[0.06, 0.4, 0.06]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} />
        </mesh>
        <mesh position={[0.18, 3.4, 0]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshBasicMaterial color="#ffcc66" />
        </mesh>
        
        <group position={[0.1, 4.0, -2]} rotation={[0, Math.PI / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.2, 1.6, 0.08]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[2.0, 1.4]} />
            <meshStandardMaterial color="#0a0604" roughness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Right Wall with Sconce and Art Frame */}
      <group position={[8, 0, 0]}>
        <mesh receiveShadow position={[0, 4, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[16, 8]} />
          <meshStandardMaterial color="#1a1411" roughness={0.85} />
        </mesh>
        <mesh position={[-0.1, 3.2, 0]} castShadow>
          <boxGeometry args={[0.06, 0.4, 0.06]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} />
        </mesh>
        <mesh position={[-0.18, 3.4, 0]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshBasicMaterial color="#ffcc66" />
        </mesh>
        
        <group position={[-0.1, 4.0, 2]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.2, 1.6, 0.08]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[2.0, 1.4]} />
            <meshStandardMaterial color="#0a0604" roughness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Back Wall */}
      <mesh receiveShadow position={[0, 4, -8]}>
        <boxGeometry args={[16, 8, 0.4]} />
        <meshStandardMaterial color="#1a1411" roughness={0.85} />
      </mesh>

      {/* Vertical wall gold accents */}
      {pillarZPositions.map((z, idx) => (
        <group key={idx}>
          <mesh position={[pillarXOffsets[0] + 0.1, 4, z]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 8, 12]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.15} />
          </mesh>
          <mesh position={[pillarXOffsets[1] - 0.1, 4, z]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 8, 12]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.15} />
          </mesh>
        </group>
      ))}

      {/* Staircase gold Columns */}
      <group position={[-5.2, 0, -5.5]}>
        <mesh position={[0, 0.15, 0]} castShadow><boxGeometry args={[0.7, 0.3, 0.7]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <mesh position={[0, 4.0, 0]} castShadow><cylinderGeometry args={[0.22, 0.25, 7.7, 16]} /><meshStandardMaterial color="#1a1411" roughness={0.5} /></mesh>
        <mesh position={[0, 7.8, 0]} castShadow><boxGeometry args={[0.65, 0.2, 0.65]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
      </group>
      <group position={[5.2, 0, -5.5]}>
        <mesh position={[0, 0.15, 0]} castShadow><boxGeometry args={[0.7, 0.3, 0.7]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <mesh position={[0, 4.0, 0]} castShadow><cylinderGeometry args={[0.22, 0.25, 7.7, 16]} /><meshStandardMaterial color="#1a1411" roughness={0.5} /></mesh>
        <mesh position={[0, 7.8, 0]} castShadow><boxGeometry args={[0.65, 0.2, 0.65]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
      </group>

      {/* Lobby Tables */}
      <group position={[-5.2, 0, 1.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[1.5, 0.06, 0.6]} />
          <meshStandardMaterial color="#4a2a16" roughness={0.4} />
        </mesh>
        <mesh position={[-0.65, 0.19, -0.22]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.38, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <mesh position={[0.65, 0.19, -0.22]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.38, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <mesh position={[-0.65, 0.19, 0.22]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.38, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <mesh position={[0.65, 0.19, 0.22]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.38, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <group position={[0, 0.41, 0]}>
          <mesh position={[0, 0.18, 0]} castShadow><cylinderGeometry args={[0.08, 0.1, 0.32, 12]} /><meshStandardMaterial color="#fcfbfa" roughness={0.1} /></mesh>
          <mesh position={[0, 0.35, 0]}><sphereGeometry args={[0.1, 8, 8]} /><meshStandardMaterial color="#ffffff" roughness={0.2} /></mesh>
          <pointLight position={[0, 0.45, 0]} intensity={0.5} distance={3} color="#ffe5cc" />
        </group>
      </group>

      <group position={[5.2, 0, 1.2]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[1.5, 0.06, 0.6]} />
          <meshStandardMaterial color="#4a2a16" roughness={0.4} />
        </mesh>
        <mesh position={[-0.65, 0.19, -0.22]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.38, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <mesh position={[0.65, 0.19, -0.22]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.38, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <mesh position={[-0.65, 0.19, 0.22]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.38, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <mesh position={[0.65, 0.19, 0.22]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.38, 8]} /><meshStandardMaterial color="#d4af37" metalness={0.8} /></mesh>
        <group position={[0, 0.41, 0]}>
          <mesh position={[0, 0.18, 0]} castShadow><cylinderGeometry args={[0.08, 0.1, 0.32, 12]} /><meshStandardMaterial color="#fcfbfa" roughness={0.1} /></mesh>
          <mesh position={[0, 0.35, 0]}><sphereGeometry args={[0.1, 8, 8]} /><meshStandardMaterial color="#ffffff" roughness={0.2} /></mesh>
          <pointLight position={[0, 0.45, 0]} intensity={0.5} distance={3} color="#ffe5cc" />
        </group>
      </group>

      {/* Grand Chandelier */}
      <group position={[0, 5, 0]}>
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 1.2, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.08, 24, 1, true]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} side={2} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const angle = (i / 8) * Math.PI * 2;
          const x = Math.sin(angle) * 1.2;
          const z = Math.cos(angle) * 1.2;
          return (
            <group key={i} position={[x, -0.9, z]}>
              <mesh>
                <sphereGeometry args={[0.08, 8, 8]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
              </mesh>
              <mesh position={[0, -0.15, 0]}>
                <coneGeometry args={[0.04, 0.2, 4]} />
                <meshBasicMaterial color="#d4af37" transparent opacity={0.7} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Staircase */}
      <group position={[0, 0, -6]}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((step) => {
          const width = 10 - step * 1.0;
          const height = 0.25;
          const depth = 0.6;
          const y = step * height + height / 2;
          const z = -step * depth;
          return (
            <mesh key={step} position={[0, y, z]} castShadow receiveShadow>
              <boxGeometry args={[width, height, depth]} />
              <meshStandardMaterial color="#2d2621" roughness={0.5} metalness={0.2} />
            </mesh>
          );
        })}
      </group>

      <Fireflies count={20} color="#ffa502" />
    </group>
  );
}
