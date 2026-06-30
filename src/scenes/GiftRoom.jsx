import React, { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import soundController from "../sounds/SoundController";
import { VolumetricLightBeam, Fireflies } from "./Shared3DElements";
import confetti from "canvas-confetti";

export default function GiftRoom({ clickedCount, onBoxClick }) {
  const boxGroupRef = useRef();
  const lidRef = useRef();
  const ribbonHRef = useRef();
  const ribbonVRef = useRef();
  const bowRef = useRef();

  const [lastClickTime, setLastClickTime] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [internalLightIntensity, setInternalLightIntensity] = useState(0);

  // Trigger shaking or explosion animation on click update
  useEffect(() => {
    if (clickedCount === 0) return;
    
    const now = performance.now() / 1000;
    setLastClickTime(now);
    setIsShaking(true);

    if (clickedCount === 1) {
      soundController.playThump(0.7);
      setInternalLightIntensity(2.0);
    } else if (clickedCount === 2) {
      soundController.playThump(1.4);
      setInternalLightIntensity(6.0);
    } else if (clickedCount === 3) {
      soundController.playGiftExplosion();
      setInternalLightIntensity(18.0);
      
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#d4af37", "#f3e5ab", "#ffa502", "#ffffff", "#ff4757"]
      });
    }
  }, [clickedCount]);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Handle Shaking Math (decaying sine wave)
    if (isShaking && boxGroupRef.current && clickedCount < 3) {
      const elapsed = time - lastClickTime;
      const duration = 0.5;
      if (elapsed < duration) {
        const decay = Math.exp(-7 * elapsed);
        const frequency = 45;
        const intensity = clickedCount === 1 ? 0.08 : 0.22;
        
        boxGroupRef.current.rotation.z = Math.sin(elapsed * frequency) * intensity * decay;
        boxGroupRef.current.rotation.x = Math.cos(elapsed * frequency) * intensity * decay;
      } else {
        setIsShaking(false);
        boxGroupRef.current.rotation.set(0, 0, 0);
      }
    }

    // 2. Handle Exploded Lid flying away & shrinking
    if (clickedCount >= 3) {
      const elapsed = time - lastClickTime;
      
      if (lidRef.current) {
        lidRef.current.position.y += delta * 6.5;
        lidRef.current.position.z -= delta * 1.5;
        lidRef.current.rotation.x += delta * 3.5;
        lidRef.current.rotation.y += delta * 2.0;
        
        const s = Math.max(1.0 - (elapsed * 0.7), 0);
        lidRef.current.scale.set(s, s, s);
        if (s === 0) lidRef.current.visible = false;
      }

      if (ribbonHRef.current) ribbonHRef.current.visible = false;
      if (ribbonVRef.current) ribbonVRef.current.visible = false;
      if (bowRef.current) {
        bowRef.current.position.y += delta * 4;
        const s = Math.max(1.0 - elapsed, 0);
        bowRef.current.scale.set(s, s, s);
        if (s === 0) bowRef.current.visible = false;
      }
    }
  });

  return (
    <group position={[140, 0, -20]}>
      {/* Dark Spotlight Theme */}
      <ambientLight intensity={0.03} color="#080808" />
      
      {/* Overhead spotlight */}
      <spotLight 
        position={[0, 6, 0]} 
        intensity={6.0} 
        distance={10} 
        color="#ffffff" 
        angle={Math.PI / 8} 
        penumbra={0.6}
        castShadow
      />

      {/* Dark room floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0b0b0b" roughness={0.8} />
      </mesh>

      {/* Wall backdrop */}
      <mesh position={[0, 3, -6]}>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#050505" roughness={0.9} />
      </mesh>

      {/* Pedestal Display Table (Table height is 0.75) */}
      <group position={[0, 0, 0]}>
        {/* Pedestal Base */}
        <mesh castShadow position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.55, 0.6, 0.1, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Pedestal Shaft */}
        <mesh castShadow position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.2, 0.25, 0.6, 12]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.2} />
        </mesh>
        {/* Pedestal Top Board */}
        <mesh castShadow position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.65, 0.65, 0.08, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Pedestal Marble Inset Top */}
        <mesh castShadow position={[0, 0.74, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.02, 16]} />
          <meshStandardMaterial color="#0f0d0c" roughness={0.1} metalness={0.8} />
        </mesh>
      </group>

      {/* Internal point light inside box that leaks out & bursts */}
      {clickedCount > 0 && (
        <pointLight 
          position={[0, 1.25, 0]} 
          intensity={internalLightIntensity} 
          distance={10} 
          color="#ffd700" 
          decay={1.2}
        />
      )}

      {/* Interactive Gift Box Group (Shifted up to sit on pedestal) */}
      <group 
        ref={boxGroupRef} 
        position={[0, 0.75, 0]} 
        onClick={(e) => {
          e.stopPropagation();
          onBoxClick();
        }}
      >
        {/* Base of the Gift Box */}
        <mesh castShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[0.9, 0.9, 0.9]} />
          <meshStandardMaterial 
            color="#a30f1d" 
            roughness={0.25} 
            metalness={0.1} 
          />
        </mesh>

        {/* Box Lid */}
        <group ref={lidRef} position={[0, 0.95, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.98, 0.15, 0.98]} />
            <meshStandardMaterial color="#a30f1d" roughness={0.25} metalness={0.1} />
          </mesh>
        </group>

        {/* Golden Ribbons */}
        <mesh ref={ribbonHRef} position={[0, 0.45, 0.01]}>
          <boxGeometry args={[0.92, 0.12, 0.92]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh ref={ribbonVRef} position={[0.01, 0.45, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.92, 0.12, 0.92]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Golden Bow on top */}
        <group ref={bowRef} position={[0, 1.05, 0]} scale={[0.8, 0.8, 0.8]}>
          <mesh rotation={[0.4, 0, 0]}>
            <torusGeometry args={[0.12, 0.04, 8, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh rotation={[0.4, 0, Math.PI / 2]}>
            <torusGeometry args={[0.12, 0.04, 8, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      </group>

      {/* Volumetric light beam shooting out on explosion */}
      {clickedCount >= 3 && (
        <>
          <VolumetricLightBeam 
            position={[0, 3.5, 0]} 
            rotation={[0, 0, 0]} 
            scale={[1.8, 7.0, 1.8]} 
            color="#ffd700" 
          />
          <Fireflies count={25} color="#ffd700" />
        </>
      )}
    </group>
  );
}
