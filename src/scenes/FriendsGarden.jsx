import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Fireflies } from "./Shared3DElements";

export default function FriendsGarden() {
  const lanternRefs = useRef([]);
  const butterflyRefs = useRef([]);
  const flowerRefs = useRef([]);

  // Floating lanterns data
  const lanternCount = 8;
  const lanternData = useMemo(() => {
    const data = [];
    for (let i = 0; i < lanternCount; i++) {
      data.push({
        baseX: (Math.random() - 0.5) * 10,
        baseZ: (Math.random() - 0.5) * 8 - 1,
        speed: Math.random() * 0.3 + 0.15,
        startY: Math.random() * 5 + 0.5
      });
    }
    return data;
  }, []);

  // Butterflies data
  const bfCount = 4;
  const bfData = useMemo(() => {
    const data = [];
    for (let i = 0; i < bfCount; i++) {
      data.push({
        basePos: [
          (i - 1.5) * 2.5,
          1.8 + Math.random() * 1.2,
          -2 + (Math.random() - 0.5) * 2.0
        ],
        speed: Math.random() * 0.6 + 0.4,
        phase: Math.random() * Math.PI * 2
      });
    }
    return data;
  }, []);

  // Flowers data
  const flowersCount = 14;
  const flowersData = useMemo(() => {
    const data = [];
    const colors = ["#ffa502", "#ff6b8b", "#2ed573", "#ff4757", "#c084fc", "#ffd8a8"];
    for (let i = 0; i < flowersCount; i++) {
      data.push({
        pos: [
          (Math.random() - 0.5) * 10,
          0,
          (Math.random() - 0.5) * 9 - 1
        ],
        scale: Math.random() * 0.2 + 0.12,
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: Math.random() * Math.PI
      });
    }
    return data;
  }, []);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Animate lanterns rising and floating sideways
    lanternData.forEach((lan, i) => {
      const mesh = lanternRefs.current[i];
      if (mesh) {
        mesh.position.y += lan.speed * delta;
        mesh.position.x = lan.baseX + Math.sin(time * 0.6 + i) * 0.25;
        mesh.position.z = lan.baseZ + Math.cos(time * 0.4 + i) * 0.25;
        
        // Reset if rising above screen
        if (mesh.position.y > 6.8) {
          mesh.position.y = 0.2;
        }
      }
    });

    // 2. Animate butterflies wing flapping and circular orbiting
    bfData.forEach((bf, i) => {
      const group = butterflyRefs.current[i];
      if (group) {
        const d = bfData[i];
        const theta = time * d.speed + d.phase;
        
        group.position.x = d.basePos[0] + Math.sin(theta) * 1.5;
        group.position.z = d.basePos[2] + Math.cos(theta) * 1.5;
        group.position.y = d.basePos[1] + Math.sin(theta * 2.5) * 0.25;
        
        // Face moving direction
        group.rotation.y = theta + Math.PI / 2;

        // Flapping wings rotation (children[0] is Left Wing, children[1] is Right Wing)
        const leftWing = group.children[0];
        const rightWing = group.children[1];
        if (leftWing && rightWing) {
          leftWing.rotation.z = Math.sin(time * 28.0) * 0.65;
          rightWing.rotation.z = -Math.sin(time * 28.0) * 0.65;
        }
      }
    });

    // 3. Flower bloom scale breathing
    flowersData.forEach((fl, i) => {
      const mesh = flowerRefs.current[i];
      if (mesh) {
        const scaleVal = fl.scale * (0.95 + Math.sin(time * 0.8 + fl.phase) * 0.08);
        mesh.scale.set(scaleVal, scaleVal, scaleVal);
        mesh.rotation.y = time * 0.1 + fl.phase;
      }
    });
  });

  return (
    <group position={[100, 0, -20]}>
      {/* Night Garden Magic theme lights */}
      <ambientLight intensity={0.15} color="#101326" />
      <pointLight position={[0, 4, 0]} intensity={1.5} distance={15} color="#c084fc" decay={1.5} />
      <pointLight position={[-4, 1.5, -2]} intensity={1.2} distance={8} color="#2ed573" decay={2} />
      <pointLight position={[4, 1.5, -2]} intensity={1.2} distance={8} color="#ff4757" decay={2} />

      {/* Grassy dark ground floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0f1911" roughness={1.0} />
      </mesh>

      {/* Back garden wall grid/trellis */}
      <mesh receiveShadow position={[0, 3, -6]}>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial color="#0b0f0b" roughness={0.9} />
      </mesh>

      {/* Floating lanterns */}
      {lanternData.map((lan, idx) => (
        <group 
          key={idx} 
          position={[lan.baseX, lan.startY, lan.baseZ]}
          ref={(el) => (lanternRefs.current[idx] = el)}
        >
          {/* Paper lantern shade */}
          <mesh castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.5, 8]} />
            <meshBasicMaterial color="#ffa502" transparent opacity={0.8} />
          </mesh>
          {/* Black cap and bottom rings */}
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.04, 8]} />
            <meshStandardMaterial color="#111" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.27, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.04, 8]} />
            <meshStandardMaterial color="#111" roughness={0.5} />
          </mesh>
          {/* Internal lantern light */}
          <pointLight intensity={1.5} distance={3} color="#ffa502" decay={2} />
        </group>
      ))}

      {/* Fluttering Butterflies */}
      {bfData.map((bf, idx) => (
        <group
          key={idx}
          ref={(el) => (butterflyRefs.current[idx] = el)}
          position={bf.basePos}
        >
          {/* Left Wing (pivot offset to right) */}
          <group position={[-0.08, 0, 0]}>
            <mesh rotation={[0.2, 0, 0]}>
              <planeGeometry args={[0.18, 0.18]} />
              <meshBasicMaterial color="#00ffff" side={THREE.DoubleSide} transparent opacity={0.85} />
            </mesh>
          </group>
          {/* Right Wing (pivot offset to left) */}
          <group position={[0.08, 0, 0]}>
            <mesh rotation={[0.2, 0, 0]}>
              <planeGeometry args={[0.18, 0.18]} />
              <meshBasicMaterial color="#00ffff" side={THREE.DoubleSide} transparent opacity={0.85} />
            </mesh>
          </group>
          {/* Body */}
          <mesh scale={[0.02, 0.02, 0.15]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      {/* Scattered Blooming Garden Flowers */}
      {flowersData.map((fl, idx) => (
        <group 
          key={idx} 
          position={fl.pos} 
          ref={(el) => (flowerRefs.current[idx] = el)}
        >
          {/* Stem */}
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.015, 0.02, 0.5, 6]} />
            <meshStandardMaterial color="#1b4d3e" roughness={0.9} />
          </mesh>
          {/* Center Bud */}
          <mesh position={[0, 0.5, 0]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color={fl.color} roughness={0.4} />
          </mesh>
          {/* Petals ring */}
          <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2 + 0.1, 0, 0]}>
            <torusGeometry args={[0.1, 0.05, 6, 12]} />
            <meshStandardMaterial color={fl.color} roughness={0.4} />
          </mesh>
          {/* Individual glowing flower lights */}
          {idx % 3 === 0 && (
            <pointLight position={[0, 0.6, 0]} intensity={0.5} distance={1.5} color={fl.color} decay={2} />
          )}
        </group>
      ))}

      {/* Magic particles (fireflies/bioluminescence) */}
      <Fireflies count={20} color="#2ed573" />
      <Fireflies count={10} color="#ffa502" />
    </group>
  );
}
