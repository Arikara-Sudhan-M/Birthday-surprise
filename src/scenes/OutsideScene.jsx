import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Fireflies, VolumetricLightBeam } from "./Shared3DElements";

export default function OutsideScene({ doorOpen, isWalking }) {
  const leftDoorRef = useRef();
  const rightDoorRef = useRef();
  const leavesRef = useRef();

  // Procedural falling leaves in the wind
  const leafCount = 40;
  const leafData = React.useMemo(() => {
    const data = [];
    for (let i = 0; i < leafCount; i++) {
      data.push({
        pos: new THREE.Vector3(
          (Math.random() - 0.5) * 15,
          Math.random() * 8 + 2,
          Math.random() * 15 + 2
        ),
        speedY: -(Math.random() * 0.8 + 0.4),
        speedX: Math.random() * 0.4 - 0.2,
        rotSpeed: Math.random() * 2 - 1,
        scale: Math.random() * 0.08 + 0.04
      });
    }
    return data;
  }, []);

  const tempObj = new THREE.Object3D();

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // 1. Interpolate door opening angles
    if (leftDoorRef.current && rightDoorRef.current) {
      const targetAngle = doorOpen ? Math.PI * 0.65 : 0; // rotate ~120 degrees open
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        leftDoorRef.current.rotation.y,
        -targetAngle,
        delta * 2.2
      );
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        rightDoorRef.current.rotation.y,
        targetAngle,
        delta * 2.2
      );
    }

    // 2. Animate falling leaves
    if (leavesRef.current) {
      leafData.forEach((leaf, i) => {
        leaf.pos.y += leaf.speedY * delta;
        // Sway back and forth using sine
        leaf.pos.x += (leaf.speedX + Math.sin(time * 2 + i) * 0.25) * delta;

        if (leaf.pos.y < 0) {
          // Reset leaf back to top
          leaf.pos.y = 8;
          leaf.pos.x = (Math.random() - 0.5) * 15;
        }

        tempObj.position.copy(leaf.pos);
        tempObj.rotation.set(time * leaf.rotSpeed * 0.5, time * leaf.rotSpeed, 0);
        tempObj.scale.set(leaf.scale, leaf.scale * 0.6, leaf.scale);
        tempObj.updateMatrix();
        leavesRef.current.setMatrixAt(i, tempObj.matrix);
      });
      leavesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Ambient environment lights */}
      <ambientLight intensity={0.15} color="#1a1c2e" />
      <directionalLight 
        position={[-5, 8, 12]} 
        intensity={0.4} 
        color="#fd9644" // warm sunset orange
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Pathway Lights / Lanterns */}
      <pointLight position={[-3.5, 2.5, 6]} intensity={1.8} distance={8} color="#f9ca24" decay={1.5} />
      <pointLight position={[3.5, 2.5, 6]} intensity={1.8} distance={8} color="#f9ca24" decay={1.5} />

      {/* Mansion Front Wall structure */}
      <mesh receiveShadow position={[0, 4, -0.2]}>
        <boxGeometry args={[20, 8, 0.4]} />
        <meshStandardMaterial color="#2d2b29" roughness={0.95} />
      </mesh>
      
      {/* Mansion Door Archway Frame */}
      <mesh position={[0, 2.7, 0.05]}>
        <boxGeometry args={[3.6, 5.4, 0.2]} />
        <meshStandardMaterial color="#1f1e1d" roughness={0.7} />
      </mesh>

      {/* Ground Stone Path */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#3c3835" roughness={0.9} />
      </mesh>

      {/* Ground Grass Edges */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[-10, 0, 5]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#1e221b" roughness={1} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[10, 0, 5]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#1e221b" roughness={1} />
      </mesh>

      {/* Left Door Panel Group (Pivot shifted to left edge) */}
      <group ref={leftDoorRef} position={[-1.6, 2.5, 0.1]}>
        <mesh castShadow position={[0.8, 0, 0]}>
          <boxGeometry args={[1.6, 4.8, 0.15]} />
          <meshStandardMaterial color="#3d2c20" roughness={0.8} metalness={0.1} />
        </mesh>
        {/* Golden Door Handle */}
        <mesh position={[1.4, 0, 0.12]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* Right Door Panel Group (Pivot shifted to right edge) */}
      <group ref={rightDoorRef} position={[1.6, 2.5, 0.1]}>
        <mesh castShadow position={[-0.8, 0, 0]}>
          <boxGeometry args={[1.6, 4.8, 0.15]} />
          <meshStandardMaterial color="#3d2c20" roughness={0.8} metalness={0.1} />
        </mesh>
        {/* Golden Door Handle */}
        <mesh position={[-1.4, 0, 0.12]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* Falling Leaves Instanced Mesh */}
      <instancedMesh ref={leavesRef} args={[null, null, leafCount]}>
        <boxGeometry args={[1, 1, 0.01]} />
        <meshStandardMaterial 
          color="#d35400" // warm rust orange leaf
          roughness={0.8} 
          side={THREE.DoubleSide} 
        />
      </instancedMesh>

      {/* Volumetric Light shining out from inside when doors open */}
      {doorOpen && (
        <>
          <VolumetricLightBeam 
            position={[0, 2.5, -1]} 
            rotation={[Math.PI / 2, 0, 0]} 
            scale={[3.2, 8, 3.2]} 
            color="#d4af37" 
          />
          <Fireflies count={25} color="#d4af37" />
        </>
      )}
    </group>
  );
}
