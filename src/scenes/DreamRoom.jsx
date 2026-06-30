import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { Fireflies } from "./Shared3DElements";

export default function DreamRoom() {
  const starsRef = useRef();
  const cloudRefs = useRef([]);
  const wishRefs = useRef([]);
  const shootingStarRef = useRef();

  // Cloud geometries data
  const cloudCount = 4;
  const cloudData = useMemo(() => [
    { basePos: [-3.5, 3.8, -4], scale: [1.8, 1.0, 1.2], speed: 0.15 },
    { basePos: [3.5, 4.2, -3], scale: [2.0, 1.2, 1.4], speed: -0.12 },
    { basePos: [-1.2, 4.5, -5], scale: [2.2, 1.3, 1.5], speed: 0.18 },
    { basePos: [1.8, 3.5, -2.5], scale: [1.5, 0.8, 1.1], speed: -0.1 }
  ], []);

  // Wishes data
  const wishes = [
    { text: "✨ Happiness", color: "#ffa502", speed: 0.35, phase: 0 },
    { text: "💫 Success", color: "#1e90ff", speed: 0.3, phase: 1.2 },
    { text: "🕊️ Peace", color: "#2ed573", speed: 0.25, phase: 2.5 },
    { text: "🍀 Good Health", color: "#ff6b8b", speed: 0.28, phase: 3.8 },
    { text: "❤️ Endless Smiles", color: "#ffa502", speed: 0.32, phase: 5.0 }
  ];

  const wishPositions = useMemo(() => {
    return wishes.map((w, idx) => ({
      ...w,
      baseX: (idx - 2.0) * 2.2 + (Math.random() - 0.5) * 0.4,
      startY: Math.random() * 3 + 0.5,
      baseZ: -1.5 + (Math.random() - 0.5) * 1.5
    }));
  }, []);

  // Twinkling stars data
  const starCount = 85;
  const starData = useMemo(() => {
    const data = [];
    for (let i = 0; i < starCount; i++) {
      data.push({
        pos: [
          (Math.random() - 0.5) * 14,
          2.5 + Math.random() * 4.5,
          -5.5 + (Math.random() - 0.5) * 1.0
        ],
        speed: Math.random() * 4 + 2,
        phase: Math.random() * Math.PI * 2,
        scale: Math.random() * 0.05 + 0.02
      });
    }
    return data;
  }, []);

  // Shooting star animation state variables
  const shootingStarState = useMemo(() => ({
    active: false,
    progress: 0,
    start: new THREE.Vector3(0, 0, 0),
    end: new THREE.Vector3(0, 0, 0),
    speed: 1.6
  }), []);

  const tempObj = new THREE.Object3D();

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Twinkle stars
    if (starsRef.current) {
      starData.forEach((star, i) => {
        tempObj.position.set(...star.pos);
        const pulse = star.scale * (0.3 + Math.sin(time * star.speed + star.phase) * 0.7);
        tempObj.scale.set(pulse, pulse, pulse);
        tempObj.updateMatrix();
        starsRef.current.setMatrixAt(i, tempObj.matrix);
      });
      starsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Animate clouds drifting
    cloudData.forEach((cloud, i) => {
      const mesh = cloudRefs.current[i];
      if (mesh) {
        mesh.position.x = cloud.basePos[0] + Math.sin(time * cloud.speed) * 0.8;
        mesh.position.y = cloud.basePos[1] + Math.cos(time * 0.5 * cloud.speed) * 0.15;
      }
    });

    // 3. Float Wish bubbles
    wishPositions.forEach((w, i) => {
      const group = wishRefs.current[i];
      if (group) {
        group.position.y += w.speed * delta;
        group.position.x = w.baseX + Math.sin(time * 0.8 + w.phase) * 0.25;
        
        if (group.position.y > 6.2) {
          group.position.y = 0.5;
        }
      }
    });

    // 4. Animate Shooting Star
    if (shootingStarRef.current) {
      if (shootingStarState.active) {
        shootingStarState.progress += delta * shootingStarState.speed;
        if (shootingStarState.progress > 1.0) {
          shootingStarState.active = false;
          shootingStarRef.current.visible = false;
        } else {
          const currentPos = new THREE.Vector3().lerpVectors(
            shootingStarState.start,
            shootingStarState.end,
            shootingStarState.progress
          );
          shootingStarRef.current.position.copy(currentPos);
          
          // Shrink trail scale
          const s = 0.12 * (1.0 - shootingStarState.progress);
          shootingStarRef.current.scale.set(s, s, s * 6.0); // stretch to look like streak
        }
      } else if (Math.random() < 0.006) {
        // Launch a new random shooting star
        shootingStarState.active = true;
        shootingStarState.progress = 0;
        
        const startX = (Math.random() - 0.5) * 10 - 2;
        const startY = 3.8 + Math.random() * 1.5;
        
        shootingStarState.start.set(startX, startY, -5.2);
        shootingStarState.end.set(startX + 4.5, startY - 1.2, -5.2);
        
        shootingStarRef.current.position.copy(shootingStarState.start);
        // Point in direction of flight
        shootingStarRef.current.lookAt(shootingStarState.end);
        shootingStarRef.current.visible = true;
      }
    }
  });

  return (
    <group position={[120, 0, -20]}>
      {/* Sky Room Lights */}
      <ambientLight intensity={0.15} color="#2f3542" />
      <pointLight position={[0, 4.5, 0]} intensity={1.8} distance={15} color="#70a1ff" decay={1.5} />
      <pointLight position={[0, 1.5, -2]} intensity={1.2} distance={8} color="#ff7f50" decay={2} />

      {/* Glossy dark blue floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0c0e1a" roughness={0.1} metalness={0.8} />
      </mesh>

      {/* Back sky wall */}
      <mesh receiveShadow position={[0, 3, -6]}>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#080812" roughness={0.9} />
      </mesh>

      {/* Twinkling Stars Instanced Mesh */}
      <instancedMesh ref={starsRef} args={[null, null, starCount]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.9} blending={THREE.AdditiveBlending} />
      </instancedMesh>

      {/* Shooting Star Trail Line Mesh */}
      <mesh ref={shootingStarRef} visible={false}>
        <coneGeometry args={[0.08, 0.8, 6]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.8} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Floating Cloud Formations */}
      {cloudData.map((cloud, idx) => (
        <group 
          key={idx} 
          position={cloud.basePos}
          ref={(el) => (cloudRefs.current[idx] = el)}
        >
          <mesh castShadow scale={cloud.scale}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial 
              color="#ced6e0" 
              roughness={0.9} 
              transparent 
              opacity={0.65} 
              depthWrite={false}
            />
          </mesh>
          <mesh scale={[cloud.scale[0] * 0.7, cloud.scale[1] * 0.8, cloud.scale[2] * 0.7]} position={[0.6, 0.4, 0.2]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color="#ced6e0" roughness={0.9} transparent opacity={0.5} depthWrite={false} />
          </mesh>
          <mesh scale={[cloud.scale[0] * 0.7, cloud.scale[1] * 0.8, cloud.scale[2] * 0.7]} position={[-0.6, 0.2, -0.2]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color="#ced6e0" roughness={0.9} transparent opacity={0.5} depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Center Floating Daybed Furniture (clears lower HUD, looks realistic) */}
      <group position={[0, 0.45, -2]}>
        {/* Soft round velvet rug under bed */}
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.44, 0]}>
          <planeGeometry args={[2.8, 2.0]} />
          <meshStandardMaterial color="#1a153b" roughness={0.8} />
        </mesh>

        {/* Daybed Mahogany frame */}
        <mesh castShadow position={[0, -0.2, 0]}>
          <boxGeometry args={[2.3, 0.25, 1.4]} />
          <meshStandardMaterial color="#301f11" roughness={0.5} />
        </mesh>

        {/* Golden trim legs */}
        <mesh position={[-1.0, -0.38, -0.6]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.15, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[1.0, -0.38, -0.6]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.15, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[-1.0, -0.38, 0.6]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.15, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[1.0, -0.38, 0.6]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.15, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Leather Headboard */}
        <mesh castShadow position={[-1.1, 0.2, 0]}>
          <boxGeometry args={[0.1, 0.7, 1.4]} />
          <meshStandardMaterial color="#2d2218" roughness={0.7} />
        </mesh>
        {/* Golden frame lining on headboard */}
        <mesh position={[-1.15, 0.2, 0]}>
          <boxGeometry args={[0.02, 0.74, 1.44]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Large soft white mattress */}
        <mesh castShadow position={[0.05, 0.02, 0]}>
          <boxGeometry args={[2.2, 0.24, 1.3]} />
          <meshStandardMaterial color="#f0eee6" roughness={0.65} />
        </mesh>

        {/* Fluffy blue velvet pillows at head */}
        <group position={[-0.8, 0.22, 0.3]} rotation={[0, 0, 0.22]}>
          <mesh castShadow>
            <boxGeometry args={[0.3, 0.14, 0.5]} />
            <meshStandardMaterial color="#3c6382" roughness={0.5} />
          </mesh>
        </group>
        <group position={[-0.8, 0.22, -0.3]} rotation={[0, 0, 0.22]}>
          <mesh castShadow>
            <boxGeometry args={[0.3, 0.14, 0.5]} />
            <meshStandardMaterial color="#3c6382" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* Floating Wishes Bubble Nodes */}
      {wishPositions.map((w, idx) => (
        <group
          key={idx}
          position={[w.baseX, w.startY, w.baseZ]}
          ref={(el) => (wishRefs.current[idx] = el)}
        >
          <mesh castShadow>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial 
              color={w.color} 
              roughness={0.05} 
              metalness={0.9} 
              transparent 
              opacity={0.4} 
            />
          </mesh>
          <pointLight intensity={1.2} distance={2} color={w.color} decay={2} />

          <Html 
            position={[0, 0.5, 0]} 
            center 
            distanceFactor={5.5}
            className="pointer-events-none select-none"
          >
            <div 
              className="px-3 py-1 rounded-full glass-panel border border-[#d4af37]/20 text-center whitespace-nowrap shadow-md text-[9px] font-medium font-cinzel text-gold-gradient tracking-widest"
              style={{ textShadow: `0 0 10px ${w.color}` }}
            >
              {w.text}
            </div>
          </Html>
        </group>
      ))}

      <Fireflies count={15} color="#c084fc" />
    </group>
  );
}
