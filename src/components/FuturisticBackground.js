import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html, Stats } from '@react-three/drei';
import * as THREE from 'three';
import { preferLocalAsset } from '../services/assets';

// Configure Draco decoder for compressed GLTF assets
useGLTF.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

function GlowingOrbs({ count = 20 }) {
  const group = useRef();
  const orbs = useMemo(() => {
    return new Array(count).fill(0).map((_, i) => ({
      position: [
        (Math.random() - 0.5) * 20,
        Math.random() * 6 + 2,
        (Math.random() - 0.5) * 20,
      ],
      color: [
        '#8B00FF', // Electric violet
        '#00CED1', // Dark turquoise
        '#DC143C', // Crimson
        '#4B0082', // Indigo
        '#FF1493', // Deep pink
        '#00FF7F', // Spring green
        '#FF4500', // Orange red
        '#9932CC'  // Dark orchid
      ][Math.floor(Math.random() * 8)],
      scale: Math.random() * 0.6 + 0.2,
      speed: Math.random() * 0.003 + 0.001,
    }));
  }, [count]);

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y += 0.0008;
  });

  return (
    <group ref={group}>
      {orbs.map((o, idx) => (
        <mesh key={idx} position={o.position} scale={o.scale}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial color={o.color} emissive={o.color} emissiveIntensity={0.6} metalness={0.2} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function Truck() {
  const ref = useRef();
  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.005;
  });
  return (
    <group ref={ref} position={[0, 1.5, 0]}>
      {/* Trailer */}
      <mesh position={[1.2, 0, 0]}>
        <boxGeometry args={[3.5, 1.2, 1.2]} />
        <meshStandardMaterial color="#8B00FF" emissive="#4B0082" emissiveIntensity={0.3} />
      </mesh>
      {/* Cab */}
      <mesh position={[-1.5, 0, 0]}>
        <boxGeometry args={[1.2, 1, 1.1]} />
        <meshStandardMaterial color="#00CED1" emissive="#DC143C" emissiveIntensity={0.4} />
      </mesh>
      {/* Wheels */}
      {[[-0.8, -0.65, 0.5], [-0.8, -0.65, -0.5], [2, -0.65, 0.5], [2, -0.65, -0.5]].map((p, i) => (
        <mesh key={i} position={p}>
          <torusGeometry args={[0.25, 0.12, 16, 32]} />
          <meshStandardMaterial color="#1a1a1a" emissive="#FF4500" emissiveIntensity={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function GltfTruck() {
  const url = preferLocalAsset('CesiumMilkTruckDraco.gltf', 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/CesiumMilkTruck/glTF-Draco/CesiumMilkTruck.gltf');
  const { scene } = useGLTF(url);
  const ref = useRef();
  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.005;
  });
  return <primitive ref={ref} object={scene} position={[0, 0.2, 0]} scale={0.7} />;
}

function WarehouseLightRig() {
  const t = useRef(0);
  useFrame((_, delta) => {
    t.current += delta * 0.7;
  });
  const r = 6;
  const x = Math.cos(t.current) * r;
  const z = Math.sin(t.current) * r;
  return (
    <group>
      <pointLight position={[x, 4.5, z]} intensity={0.85} color="#9932CC" decay={2} distance={18} />
        <pointLight position={[-x, 3.8, -z]} intensity={0.75} color="#FF1493" decay={2} distance={16} />
    </group>
  );
}

function GltfFloor() {
  // Use the Box sample model as a thin, wide floor (Draco-compressed)
  const url = preferLocalAsset('BoxDraco.gltf', 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Box/glTF-Draco/Box.gltf');
  const { scene } = useGLTF(url);
  return (
    <primitive object={scene} position={[0, -0.05, 0]} scale={[60, 0.02, 60]} />
  );
}

function GltfCrate({ position = [0, 0, 0], scale = 0.4 }) {
  // BoxTextured does not have a Draco variant in the samples repo; use GLB
  const url = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/BoxTextured/glTF-Binary/BoxTextured.glb';
  const { scene } = useGLTF(url);
  return <primitive object={scene} position={position} scale={scale} />;
}

function CrateShelves() {
  // Build shelves by stacking textured crates in rows/columns
  const rows = [-8, -4, 0, 4, 8];
  const columns = [-6.5, 6.5];
  const levels = [0.3, 0.9, 1.5];
  const crates = [];
  let key = 0;
  for (const z of rows) {
    for (const x of columns) {
      for (const y of levels) {
        crates.push(<GltfCrate key={`crate-${key++}`} position={[x, y, z]} scale={0.32} />);
      }
    }
  }
  return <group>{crates}</group>;
}

function InstancedCrates() {
  const meshRef = useRef();
  const geometry = useMemo(() => new THREE.BoxGeometry(0.64, 0.64, 0.64), []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8b5cf6', emissive: '#4B0082', emissiveIntensity: 0.15, metalness: 0.2, roughness: 0.7 }), []);
  useEffect(() => {
    if (!meshRef.current) return;
    const rows = [-8, -4, 0, 4, 8];
    const columns = [-6.5, 6.5];
    const levels = [0.3, 0.9, 1.5];
    const dummy = new THREE.Object3D();
    let i = 0;
    for (const z of rows) {
      for (const x of columns) {
        for (const y of levels) {
          dummy.position.set(x, y, z);
          dummy.rotation.y = (x > 0 ? 1 : -1) * 0.02;
          dummy.updateMatrix();
          meshRef.current.setMatrixAt(i++, dummy.matrix);
        }
      }
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, []);
  const count = useMemo(() => 5 * 2 * 3, []); // rows * columns * levels
  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
}

function GltfPallet({ position = [0, 0, 0], scale = [0.8, 0.2, 1.2] }) {
  // Use Draco-compressed Box as a simple pallet proxy
  const url = preferLocalAsset('PalletDraco.gltf', 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Box/glTF-Draco/Box.gltf');
  const { scene } = useGLTF(url);
  return <primitive object={scene} position={position} scale={scale} />;
}

function CameraTour() {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 1, 0));
  const t = useRef(0);
  useFrame((_, delta) => {
    t.current += delta * 0.25;
    const radius = 10;
    const x = Math.sin(t.current) * radius;
    const z = Math.cos(t.current) * radius;
    const y = 3 + Math.sin(t.current * 0.8) * 0.5;
    camera.position.lerp(new THREE.Vector3(x, y, z), 0.05);
    camera.lookAt(target.current);
  });
  return null;
}

export default function FuturisticBackground() {
  return (
    <div className="futuristic-bg">
      <Canvas camera={{ position: [0, 3, 10], fov: 60 }}>
        <Stats />
        {/* Dark cyberpunk scene background */}
        <color attach="background" args={["#0a0a0f"]} />
        <fog attach="fog" args={["#1a0d1a", 12, 40]} />
        {/* Cyberpunk lighting setup */}
        <ambientLight intensity={0.15} color="#4B0082" />
        <spotLight position={[6, 10, 6]} angle={0.25} penumbra={0.6} intensity={1.2} color="#8B00FF" />
        <pointLight position={[-6, 6, -6]} intensity={0.8} color="#DC143C" />
        <pointLight position={[0, 8, 8]} intensity={0.6} color="#00CED1" />

      {/* Slowly floating glowing orbs */}
      <GlowingOrbs count={18} />

      {/* Dynamic warehouse lighting */}
      <WarehouseLightRig />

      {/* GLTF-based floor; crates now instanced to reduce draw calls */}
      <GltfFloor />
      <InstancedCrates />
      {/* A few Draco pallets for variety */}
      <GltfPallet position={[5.5, 0.15, -5]} />
      <GltfPallet position={[-5.5, 0.15, 5]} scale={[1.0, 0.2, 0.8]} />
      <GltfPallet position={[0, 0.15, -2]} scale={[0.9, 0.2, 0.9]} />

      {/* Detailed GLTF truck with subtle rotation */}
      <GltfTruck />

      {/* Readable labels anchored in 3D */}
      <Html position={[0, 2.4, 0]} distanceFactor={12} center>
        <div className="glass-card px-2 py-1 rounded hc-text">Dock 1 · Milk Truck</div>
      </Html>
      <Html position={[6.5, 2.0, 4]} distanceFactor={12} center>
        <div className="glass-card px-2 py-1 rounded hc-text">Aisle A3</div>
      </Html>

        {/* User can drag to rotate the scene background */}
        <CameraTour />
        {/* Focus camera on map-clicked aisles/docks */}
        <FocusCamera />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  );
}

function FocusCamera() {
  const { camera } = useThree();
  const dest = useRef(new THREE.Vector3(0, 3, 10));
  const active = useRef(false);
  useEffect(() => {
    const handler = (e) => {
      const { position } = e.detail || {};
      if (Array.isArray(position)) {
        dest.current.set(position[0], position[1], position[2]);
        active.current = true;
      }
    };
    window.addEventListener('focus-warehouse', handler);
    return () => window.removeEventListener('focus-warehouse', handler);
  }, []);
  useFrame(() => {
    if (!active.current) return;
    camera.position.lerp(dest.current, 0.15);
    camera.lookAt(0, 1.8, 0);
    if (camera.position.distanceTo(dest.current) < 0.05) {
      active.current = false;
    }
  });
  return null;
}