import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Floating dust particles that fill the mansion air
export function DustParticles({ count = 200, size = 0.05, speed = 0.05 }) {
  const pointsRef = useRef();

  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Spread across the mansion length
      pos[i * 3] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 15 + 3;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100;

      spd[i * 3] = (Math.random() - 0.5) * speed;
      spd[i * 3 + 1] = -(Math.random() * speed + 0.01);
      spd[i * 3 + 2] = (Math.random() - 0.5) * speed;
    }
    return [pos, spd];
  }, [count, speed]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const positionsAttr = pointsRef.current.geometry.attributes.position;
    const posArray = positionsAttr.array;

    for (let i = 0; i < count; i++) {
      // Apply drift
      posArray[i * 3] += speeds[i * 3] * delta;
      posArray[i * 3 + 1] += speeds[i * 3 + 1] * delta;
      posArray[i * 3 + 2] += speeds[i * 3 + 2] * delta;

      // Wrap-around boundary check
      if (posArray[i * 3 + 1] < -2) {
        posArray[i * 3 + 1] = 12; // Reset to top
        posArray[i * 3] = (Math.random() - 0.5) * 50;
      }
    }
    positionsAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#d4af37"
        size={size}
        transparent
        opacity={0.35}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Glowing fireflies that hover and oscillate
export function Fireflies({ count = 25, color = "#d4af37" }) {
  const meshRef = useRef();
  
  const flies = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 15,
          Math.random() * 5 + 0.5,
          (Math.random() - 0.5) * 15
        ),
        speed: Math.random() * 0.5 + 0.2,
        phase: Math.random() * Math.PI * 2,
        amplitude: Math.random() * 0.4 + 0.2,
        scale: Math.random() * 0.08 + 0.04
      });
    }
    return data;
  }, [count]);

  const tempObject = new THREE.Object3D();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    flies.forEach((fly, i) => {
      // Oscillate position
      const x = fly.position.x + Math.sin(time * fly.speed + fly.phase) * fly.amplitude;
      const y = fly.position.y + Math.cos(time * fly.speed * 1.5 + fly.phase) * (fly.amplitude * 0.5);
      const z = fly.position.z + Math.sin(time * fly.speed * 0.7 + fly.phase) * fly.amplitude;
      
      tempObject.position.set(x, y, z);
      
      // Pulsate scale to mimic blinking firefly light
      const scale = fly.scale * (0.8 + Math.sin(time * 5 + fly.phase) * 0.4);
      tempObject.scale.set(scale, scale, scale);
      tempObject.updateMatrix();
      
      meshRef.current.setMatrixAt(i, tempObject.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial 
        color={color} 
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

// Procedural candle with a flickering flame
export function Candle({ position }) {
  const flameRef = useRef();
  
  useFrame((state) => {
    if (!flameRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Scale flame vertically and shake slightly to simulate air currents
    const scaleY = 1.0 + Math.sin(time * 20) * 0.15 + Math.cos(time * 35) * 0.05;
    const scaleXZ = 1.0 + Math.sin(time * 25) * 0.1;
    flameRef.current.scale.set(scaleXZ * 0.12, scaleY * 0.25, scaleXZ * 0.12);
    
    // Slight position drift
    flameRef.current.position.y = 1.05 + Math.sin(time * 30) * 0.01;
  });

  return (
    <group position={position}>
      {/* Candle Body (Wax) */}
      <mesh castShadow position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.8, 12]} />
        <meshStandardMaterial color="#fcfcf4" roughness={0.6} />
      </mesh>
      
      {/* Wick */}
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.06, 6]} />
        <meshBasicMaterial color="#333" />
      </mesh>
      
      {/* Flame */}
      <mesh ref={flameRef} position={[0, 1.05, 0]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#ffaa33" transparent opacity={0.9} blending={THREE.AdditiveBlending} />
      </mesh>
      
      {/* Warm Point Light */}
      <pointLight 
        position={[0, 1.1, 0]} 
        intensity={1.2} 
        distance={4} 
        color="#ff9933" 
        decay={2}
      />
    </group>
  );
}

// Transparent volumetric light ray cylinder
export function VolumetricLightBeam({ position, rotation, scale = [1, 10, 1], color = "#d4af37" }) {
  const meshRef = useRef();
  
  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    // Gentle pulse in intensity
    meshRef.current.material.opacity = 0.12 + Math.sin(time * 1.5) * 0.03;
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation} scale={scale}>
      <cylinderGeometry args={[0.0, 1.0, 1.0, 32, 1, true]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.15}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

// Custom Extruded 3D Hearts (Procedural vector shapes)
export function FloatingHearts({ count = 20 }) {
  const meshRef = useRef();

  const heartShape = useMemo(() => {
    const shape = new THREE.Shape();
    // Drawing a standard heart path
    shape.moveTo(0, 0.5);
    shape.bezierCurveTo(0, 0.8, -0.6, 1.2, -1.2, 1.2);
    shape.bezierCurveTo(-1.8, 1.2, -2.2, 0.7, -2.2, 0.1);
    shape.bezierCurveTo(-2.2, -0.6, -1.3, -1.3, 0, -2.2);
    shape.bezierCurveTo(1.3, -2.2, 2.2, -0.6, 2.2, 0.1);
    shape.bezierCurveTo(2.2, 0.7, 1.8, 1.2, 1.2, 1.2);
    shape.bezierCurveTo(0.6, 1.2, 0, 0.8, 0, 0.5);
    return shape;
  }, []);

  const extrudeSettings = {
    depth: 0.25,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 3,
  };

  const heartsData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        pos: new THREE.Vector3(
          (Math.random() - 0.5) * 12,
          Math.random() * 8 - 2,
          (Math.random() - 0.5) * 12
        ),
        speed: Math.random() * 0.8 + 0.4,
        rotSpeed: Math.random() * 0.5 - 0.25,
        scale: Math.random() * 0.18 + 0.08,
        color: ["#ff7675", "#fd79a8", "#e84393"][Math.floor(Math.random() * 3)]
      });
    }
    return data;
  }, [count]);

  const tempObj = new THREE.Object3D();

  useFrame((state, delta) => {
    heartsData.forEach((h, i) => {
      // Float up
      h.pos.y += h.speed * delta;
      
      // Reset if rising past ceiling
      if (h.pos.y > 7) {
        h.pos.y = -3;
        h.pos.x = (Math.random() - 0.5) * 12;
      }
      
      tempObj.position.copy(h.pos);
      tempObj.rotation.y = state.clock.getElapsedTime() * h.rotSpeed;
      // Upside down shape adjust (since shapes are drawn upside down, flip)
      tempObj.rotation.z = Math.PI;
      
      tempObj.scale.set(h.scale, h.scale, h.scale);
      tempObj.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObj.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <extrudeGeometry args={[heartShape, extrudeSettings]} />
      <meshStandardMaterial 
        color="#ff6b8b" 
        roughness={0.2}
        metalness={0.1}
      />
    </instancedMesh>
  );
}
