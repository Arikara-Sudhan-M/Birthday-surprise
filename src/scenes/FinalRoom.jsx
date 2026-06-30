import React, { useRef, useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { Candle, Fireflies } from "./Shared3DElements";
import soundController from "../sounds/SoundController";
import confetti from "canvas-confetti";

export default function FinalRoom() {
  const balloonsRef = useRef();
  const fireworksRef = useRef();
  const cakeGroupRef = useRef();

  const [giftClickedCount, setGiftClickedCount] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [isExplodingStage, setIsExplodingStage] = useState(false);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [explodingStartTime, setExplodingStartTime] = useState(0);

  const boxGroupRef = useRef();
  const lidRef = useRef();
  const ribbonHRef = useRef();
  const ribbonVRef = useRef();
  const bowRef = useRef();
  const bearGroupRef = useRef();

  // Balloons data
  const balloonCount = 35;
  const balloonData = useMemo(() => {
    const data = [];
    const colors = [
      new THREE.Color("#d4af37"), // Gold
      new THREE.Color("#ff6b8b"), // Pink
      new THREE.Color("#f5f0eb"), // White/Cream
      new THREE.Color("#70a1ff"), // Blue
      new THREE.Color("#ffa502")  // Orange
    ];
    for (let i = 0; i < balloonCount; i++) {
      data.push({
        baseX: (Math.random() - 0.5) * 12,
        baseZ: (Math.random() - 0.5) * 10 - 2,
        startY: Math.random() * 6 - 1,
        speed: Math.random() * 0.4 + 0.3,
        scale: Math.random() * 0.18 + 0.14,
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: Math.random() * Math.PI * 2
      });
    }
    return data;
  }, []);

  // Fireworks engine data
  const fireworkParticles = 120;
  const fwCount = 3;
  const fireworks = useMemo(() => {
    const data = [];
    for (let f = 0; f < fwCount; f++) {
      data.push({
        origin: new THREE.Vector3(
          (Math.random() - 0.5) * 12,
          Math.random() * 2.5 + 2.5,
          -6.0
        ),
        active: false,
        timer: Math.random() * -2, // stagger launch times
        particles: Array.from({ length: fireworkParticles }).map(() => {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(Math.random() * 2 - 1);
          const dir = new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta),
            Math.sin(phi) * Math.sin(theta),
            Math.cos(phi)
          );
          dir.multiplyScalar(Math.random() * 3 + 1);
          return {
            vel: dir,
            pos: new THREE.Vector3(0, 0, 0)
          };
        }),
        color: ["#d4af37", "#ff4757", "#2ed573", "#1e90ff", "#ff9f43"][f]
      });
    }
    return data;
  }, []);

  const tempBalloonObj = new THREE.Object3D();
  const tempFwObj = new THREE.Object3D();

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Animate rising balloons
    if (balloonsRef.current) {
      balloonData.forEach((b, i) => {
        b.startY += b.speed * delta;
        const x = b.baseX + Math.sin(time * 0.5 + b.phase) * 0.25;
        const z = b.baseZ + Math.cos(time * 0.3 + b.phase) * 0.25;
        
        if (b.startY > 7.5) {
          b.startY = -1.5;
        }

        tempBalloonObj.position.set(x, b.startY, z);
        tempBalloonObj.scale.set(b.scale, b.scale * 1.25, b.scale);
        tempBalloonObj.rotation.set(0.08 * Math.sin(time + i), 0, 0.08 * Math.cos(time + i));
        tempBalloonObj.updateMatrix();
        balloonsRef.current.setMatrixAt(i, tempBalloonObj.matrix);
        balloonsRef.current.setColorAt(i, b.color);
      });
      balloonsRef.current.instanceMatrix.needsUpdate = true;
      if (balloonsRef.current.geometry.attributes.color) {
        balloonsRef.current.geometry.attributes.color.needsUpdate = true;
      }
    }

    // 2. Animate 3D Cake floating gently
    if (cakeGroupRef.current) {
      cakeGroupRef.current.position.y = 1.0 + Math.sin(time * 1.2) * 0.08;
      cakeGroupRef.current.rotation.y = time * 0.25;
    }

    // 3. Animate background Fireworks
    if (fireworksRef.current) {
      fireworks.forEach((fw, fIdx) => {
        fw.timer += delta;
        
        if (fw.timer > 2.0) {
          fw.timer = 0;
          fw.active = true;
          fw.origin.set(
            (Math.random() - 0.5) * 14,
            Math.random() * 3 + 2,
            -6.0 + (Math.random() - 0.5) * 1.5
          );
          soundController.playFirework();
          
          fw.particles.forEach((p) => {
            p.pos.set(0, 0, 0);
          });
        }

        if (fw.active && fw.timer >= 0) {
          const colorObj = new THREE.Color(fw.color);
          
          fw.particles.forEach((p, pIdx) => {
            p.pos.copy(p.vel).multiplyScalar(fw.timer * 1.2);
            p.pos.y -= 0.5 * 9.8 * fw.timer * fw.timer * 0.08;

            const instIdx = fIdx * fireworkParticles + pIdx;
            const worldPos = new THREE.Vector3().copy(fw.origin).add(p.pos);
            tempFwObj.position.copy(worldPos);
            
            const alpha = Math.max(1.0 - (fw.timer / 2.0), 0);
            const scale = 0.06 * alpha;
            tempFwObj.scale.set(scale, scale, scale);
            tempFwObj.updateMatrix();
            
            fireworksRef.current.setMatrixAt(instIdx, tempFwObj.matrix);
            fireworksRef.current.setColorAt(instIdx, colorObj);
          });
        }
      });
      
      fireworksRef.current.instanceMatrix.needsUpdate = true;
      if (fireworksRef.current.geometry.attributes.color) {
        fireworksRef.current.geometry.attributes.color.needsUpdate = true;
      }
    }

    // 4. Shaking animation (normal shakes for clicks 1 & 2, and wild over-shaking for exploding stage)
    if (isExplodingStage && boxGroupRef.current) {
      const elapsed = time - explodingStartTime;
      
      // Over-shaking: constant, high frequency, large angle rotation & vertical hopping
      boxGroupRef.current.rotation.z = Math.sin(time * 85) * 0.38;
      boxGroupRef.current.rotation.x = Math.cos(time * 75) * 0.38;
      boxGroupRef.current.position.y = 0.54 + Math.sin(time * 95) * 0.06; // hop!

      // Detonate after 2.2 seconds of intense over-shaking
      if (elapsed > 2.2) {
        setIsExplodingStage(false);
        setGiftClickedCount(3); // Set to open state
        setLastClickTime(time); // start teddy rise timer
        
        // Reset box position/rotation
        boxGroupRef.current.rotation.set(0, 0, 0);
        boxGroupRef.current.position.y = 0.54;

        // Trigger massive multi-cannon colored paper explosion!
        soundController.playGiftExplosion();
        
        confetti({
          particleCount: 220,
          spread: 90,
          origin: { y: 0.5 },
          colors: ["#ff4757", "#2ed573", "#1e90ff", "#ffa502", "#e84393", "#d4af37", "#f3e5ab", "#ffffff"]
        });
        
        setTimeout(() => {
          confetti({
            particleCount: 150,
            angle: 60,
            spread: 80,
            origin: { x: 0.1, y: 0.5 },
            colors: ["#ff4757", "#2ed573", "#1e90ff", "#ffa502", "#e84393", "#d4af37", "#f3e5ab", "#ffffff"]
          });
        }, 150);

        setTimeout(() => {
          confetti({
            particleCount: 150,
            angle: 120,
            spread: 80,
            origin: { x: 0.9, y: 0.5 },
            colors: ["#ff4757", "#2ed573", "#1e90ff", "#ffa502", "#e84393", "#d4af37", "#f3e5ab", "#ffffff"]
          });
        }, 300);
      }
    }

    // 5. Box lid flying away & White Teddy Bear rising
    if (giftClickedCount >= 3) {
      const elapsed = time - lastClickTime;
      
      if (lidRef.current) {
        lidRef.current.position.y += delta * 6.5;
        lidRef.current.position.z -= delta * 1.5;
        lidRef.current.rotation.x += delta * 3.5;
        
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

      // Rise the cute White Teddy Bear
      if (bearGroupRef.current) {
        const targetY = 0.46; // sits on the open box base
        bearGroupRef.current.position.y = THREE.MathUtils.lerp(
          bearGroupRef.current.position.y,
          targetY,
          delta * 2.0
        );
        // Add gentle bobbing animation while sitting
        bearGroupRef.current.position.y += Math.sin(time * 2.5) * 0.015;
      }
    }
  });

  const handleBoxClick = (e) => {
    e.stopPropagation();
    if (giftClickedCount >= 3 || isExplodingStage) return;

    // First click immediately triggers over-shaking countdown build-up
    setIsExplodingStage(true);
    const now = performance.now() / 1000;
    setExplodingStartTime(now);
    setLastClickTime(now);
    
    // Play ticking thumps to build suspense
    soundController.playThump(1.2);
    setTimeout(() => soundController.playThump(1.5), 500);
    setTimeout(() => soundController.playThump(1.8), 1000);
    setTimeout(() => soundController.playThump(2.1), 1500);
  };

  return (
    <group position={[100, 0, -20]}>
      {/* Grand Ballroom lights */}
      <ambientLight intensity={0.2} color="#ffffff" />
      <pointLight position={[0, 5, 0]} intensity={3} distance={20} color="#ffd700" decay={1.5} castShadow />
      <pointLight position={[-4, 3, -3]} intensity={1.8} distance={12} color="#ff6b8b" decay={1.8} />
      <pointLight position={[4, 3, -3]} intensity={1.8} distance={12} color="#70a1ff" decay={1.8} />
      
      <spotLight 
        position={[0, 6, 2]} 
        intensity={3} 
        distance={15} 
        color="#ffffff" 
        angle={Math.PI / 6} 
        penumbra={0.5} 
      />

      {/* checkerboard floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#0b0806" roughness={0.02} metalness={0.95} />
      </mesh>

      {/* Wall Backdrop */}
      <mesh receiveShadow position={[0, 4, -8]}>
        <boxGeometry args={[16, 8, 0.4]} />
        <meshStandardMaterial color="#1a1411" roughness={0.8} />
      </mesh>

      {/* LED Wall */}
      <group position={[0, 4.0, -7.7]} scale={[1.2, 1.2, 1.2]}>
        <mesh castShadow>
          <boxGeometry args={[6.8, 3.2, 0.1]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[6.5, 2.9]} />
          <meshStandardMaterial color="#050505" roughness={0.5} />
        </mesh>

        <Html 
          position={[0, 0, 0.08]} 
          center 
          distanceFactor={5.0}
          transform
          className="pointer-events-none select-none"
        >
          <div className="w-[500px] text-center font-cinzel border-none p-4 flex flex-col justify-center items-center">
            <div className="text-[12px] tracking-[0.4em] text-[#d4af37]/75 font-light uppercase mb-2">Celebrating</div>
            <div className="text-[28px] font-bold text-gold-gradient tracking-wide drop-shadow-[0_0_20px_rgba(212,175,55,0.6)]">
              HAPPY BIRTHDAY
            </div>
            <div className="text-[24px] font-medium text-pink-gradient tracking-[0.1em] mt-1 drop-shadow-[0_0_15px_rgba(255,107,139,0.5)]">
              Siva Priyanka Devi
            </div>
          </div>
        </Html>
      </group>

      {/* Interactive 3D Cake (Center of the room) */}
      <group position={[0, 0, 0.5]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.7, 0.1, 0.9, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.05} transparent opacity={0.8} />
        </mesh>
        
        <group ref={cakeGroupRef} position={[0, 1.0, 0]}>
          <mesh castShadow position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.55, 0.55, 0.44, 24]} />
            <meshStandardMaterial color="#4a2711" roughness={0.4} />
          </mesh>
          <mesh castShadow position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.32, 24]} />
            <meshStandardMaterial color="#ff7675" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <torusGeometry args={[0.38, 0.035, 8, 24]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, 0.73, 0]}>
            <torusGeometry args={[0.22, 0.035, 8, 24]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          <Candle position={[0, 0.74, 0]} />
        </group>
      </group>

      {/* Interactive Surprise Gift Box (Right side of the Ballroom) */}
      <group position={[2.6, 0, 0.8]} rotation={[0, -Math.PI / 6, 0]}>
        {/* Golden Table Pedestal */}
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.42, 0.5, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.04, 16]} />
          <meshStandardMaterial color="#1e1e1e" roughness={0.2} />
        </mesh>

        {/* WHITE Teddy Bear model (Hidden inside the box initially, y starts at -0.4) */}
        <group ref={bearGroupRef} position={[0, -0.4, 0]} scale={[0.85, 0.85, 0.85]}>
          {/* Hips */}
          <mesh castShadow position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial color="#f6f5f1" roughness={0.75} metalness={0.05} /> {/* White/Cream body */}
          </mesh>
          {/* Torso */}
          <mesh castShadow position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.25, 16, 16]} />
            <meshStandardMaterial color="#f6f5f1" roughness={0.75} metalness={0.05} />
          </mesh>
          {/* Head */}
          <mesh castShadow position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#f6f5f1" roughness={0.75} metalness={0.05} />
          </mesh>

          {/* Left Ear */}
          <group position={[-0.15, 0.86, 0.05]}>
            <mesh castShadow>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial color="#f6f5f1" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#ff7675" roughness={0.85} /> {/* Pink inner ear */}
            </mesh>
          </group>
          {/* Right Ear */}
          <group position={[0.15, 0.86, 0.05]}>
            <mesh castShadow>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial color="#f6f5f1" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#ff7675" roughness={0.85} />
            </mesh>
          </group>

          {/* Snout */}
          <group position={[0, 0.67, 0.14]} scale={[1, 0.8, 0.7]}>
            <mesh castShadow>
              <sphereGeometry args={[0.065, 12, 12]} />
              <meshStandardMaterial color="#eaeae5" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.03, 0.06]}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshBasicMaterial color="#111" />
            </mesh>
          </group>

          {/* Eyes (Golden glow) */}
          <mesh position={[-0.07, 0.74, 0.16]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshBasicMaterial color="#ffeaa7" />
          </mesh>
          <mesh position={[0.07, 0.74, 0.16]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshBasicMaterial color="#ffeaa7" />
          </mesh>

          {/* Arms */}
          <mesh castShadow position={[-0.2, 0.42, 0.14]} rotation={[0.4, 0.5, -0.4]}>
            <cylinderGeometry args={[0.06, 0.05, 0.28, 8]} />
            <meshStandardMaterial color="#f6f5f1" roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0.2, 0.42, 0.14]} rotation={[0.4, -0.5, 0.4]}>
            <cylinderGeometry args={[0.06, 0.05, 0.28, 8]} />
            <meshStandardMaterial color="#f6f5f1" roughness={0.75} />
          </mesh>

          {/* Feet */}
          <mesh castShadow position={[-0.18, 0.18, 0.14]} rotation={[0.1, 0, 0.1]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#f6f5f1" roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0.18, 0.18, 0.14]} rotation={[0.1, 0, -0.1]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#f6f5f1" roughness={0.75} />
          </mesh>

          {/* Teddy Heart */}
          <group position={[0, 0.38, 0.22]}>
            <mesh castShadow>
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#ff4757" roughness={0.2} metalness={0.1} />
            </mesh>
            <mesh castShadow position={[0.07, 0.0, 0.0]}>
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#ff4757" roughness={0.2} metalness={0.1} />
            </mesh>
            <mesh castShadow position={[0.035, -0.06, 0.0]} rotation={[0, 0, Math.PI / 4]}>
              <coneGeometry args={[0.09, 0.16, 4]} />
              <meshStandardMaterial color="#ff4757" roughness={0.2} metalness={0.1} />
            </mesh>
            <pointLight intensity={1.5} distance={2.0} color="#ff4757" decay={1.5} />
          </group>

          {/* Speech bubble for teddy bear */}
          {giftClickedCount >= 3 && (
            <Html position={[0, 1.1, 0]} center distanceFactor={5.0}>
              <div className="px-3 py-1.5 rounded-full bg-white/95 border border-[#d4af37]/30 text-[9px] font-cinzel text-gold-gradient font-bold tracking-widest text-center shadow-lg whitespace-nowrap animate-soft-float">
                Happy Birthday Priyanka! 🧸❤️
              </div>
            </Html>
          )}
        </group>

        {/* The Gift Box Group */}
        <group 
          ref={boxGroupRef} 
          position={[0, 0.54, 0]} 
          onClick={handleBoxClick}
        >
          {/* Box Base */}
          <mesh castShadow position={[0, 0.25, 0]}>
            <boxGeometry args={[0.65, 0.5, 0.65]} />
            <meshStandardMaterial color="#a30f1d" roughness={0.25} metalness={0.1} />
          </mesh>

          {/* Box Lid */}
          <group ref={lidRef} position={[0, 0.52, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.7, 0.1, 0.7]} />
              <meshStandardMaterial color="#a30f1d" roughness={0.25} metalness={0.1} />
            </mesh>
          </group>

          {/* Ribbons */}
          <mesh ref={ribbonHRef} position={[0, 0.25, 0.01]}>
            <boxGeometry args={[0.67, 0.08, 0.67]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh ref={ribbonVRef} position={[0.01, 0.25, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.67, 0.08, 0.67]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
          </mesh>

          {/* Bow */}
          <group ref={bowRef} position={[0, 0.58, 0]} scale={[0.6, 0.6, 0.6]}>
            <mesh rotation={[0.4, 0, 0]}>
              <torusGeometry args={[0.1, 0.03, 8, 16]} />
              <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh rotation={[0.4, 0, Math.PI / 2]}>
              <torusGeometry args={[0.1, 0.03, 8, 16]} />
              <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>

          {/* Click hint */}
          {giftClickedCount < 3 && !isExplodingStage && (
            <Html position={[0, 0.8, 0]} center distanceFactor={6.0}>
              <div className="px-2.5 py-1 rounded-md glass-panel border border-red-500/30 text-[8px] font-cinzel text-gold-gradient tracking-widest cursor-pointer whitespace-nowrap shadow-md animate-soft-float">
                🎁 Click Gift
              </div>
            </Html>
          )}

          {/* Exploding count down shaking alert */}
          {isExplodingStage && (
            <Html position={[0, 0.8, 0]} center distanceFactor={6.0}>
              <div className="px-2.5 py-1 rounded-md glass-panel border border-[#d4af37]/50 text-[8px] font-cinzel text-gold-gradient tracking-widest whitespace-nowrap shadow-lg animate-ping">
                ⚡️ Opening... ⚡️
              </div>
            </Html>
          )}
        </group>
      </group>

      {/* Instanced Balloons */}
      <instancedMesh ref={balloonsRef} args={[null, null, balloonCount]} castShadow>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial roughness={0.12} metalness={0.15} />
      </instancedMesh>

      {/* Instanced Fireworks */}
      <instancedMesh ref={fireworksRef} args={[null, null, fwCount * fireworkParticles]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </instancedMesh>

      {/* Glowing celebration dust */}
      <Fireflies count={25} color="#ffa502" />
      <Fireflies count={15} color="#ff6b8b" />
    </group>
  );
}
