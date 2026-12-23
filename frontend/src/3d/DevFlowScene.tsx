import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";

import Particles from "./Particles";
import NodeDetailsPanel from "./NodeDetailsPanel";

interface NodeProps {
  position: [number, number, number];
  label: string;
  color: string;
  size?: number;
  onSelect: (label: string) => void;
}

interface ConnectionProps {
  start: [number, number, number];
  end: [number, number, number];
}

function WorkspaceNode({
  position,
  label,
  color,
  size = 1,
  onSelect,
}: NodeProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
      scale={hovered ? 1.12 : 1}
    >
      <mesh
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => onSelect(label)}
      >
        <boxGeometry args={[size, size, size]} />

        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 0.35 : 0.08}
          transparent
          opacity={0.9}
        />
      </mesh>

      <Text
        position={[0, size / 2 + 0.3, 0]}
        fontSize={0.22}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

function Connection({
  start,
  end,
}: ConnectionProps) {
  const points = new Float32Array([
    start[0],
    start[1],
    start[2],
    end[0],
    end[1],
    end[2],
  ]);

  return (
    <line>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[points, 3]}
        />
      </bufferGeometry>

      <lineBasicMaterial
        color="#8b5cf6"
        transparent
        opacity={0.35}
      />
    </line>
  );
}

function ConnectionParticle({
  start,
  end,
}: ConnectionProps) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;

    const progress =
      (clock.getElapsedTime() * 0.25) % 1;

    ref.current.position.x =
      start[0] +
      (end[0] - start[0]) * progress;

    ref.current.position.y =
      start[1] +
      (end[1] - start[1]) * progress;

    ref.current.position.z =
      start[2] +
      (end[2] - start[2]) * progress;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.06, 12, 12]} />

      <meshStandardMaterial
        color="#ffffff"
        emissive="#8b5cf6"
        emissiveIntensity={1}
      />
    </mesh>
  );
}

function DevFlowScene() {
  const [selectedNode, setSelectedNode] =
    useState<string | null>(null);

  const project: [number, number, number] = [
    0,
    0,
    0,
  ];

  const frontend: [number, number, number] = [
    -2.4,
    1.4,
    0,
  ];

  const backend: [number, number, number] = [
    2.4,
    1.4,
    0,
  ];

  const database: [number, number, number] = [
    0,
    -2,
    0,
  ];

  const github: [number, number, number] = [
    3.5,
    -1,
    0,
  ];

  const ai: [number, number, number] = [
    -3.5,
    -1,
    0,
  ];

  const tasks: [number, number, number] = [
    -1.8,
    3.2,
    0,
  ];

  const analytics: [number, number, number] = [
    1.8,
    3.2,
    0,
  ];

  return (
    <div className="relative h-full w-full">
      {/* 3D Scene */}
      <Canvas
        camera={{
          position: [0, 0, 8],
          fov: 55,
        }}
        dpr={[1, 2]}
      >
        {/* Background Particles */}
        <Particles />

        {/* Lighting */}
        <ambientLight intensity={1.2} />

        <directionalLight
          position={[4, 5, 4]}
          intensity={2}
        />

        {/* Project Node */}
        <WorkspaceNode
          position={project}
          label="Project"
          color="#8b5cf6"
          size={1.3}
          onSelect={setSelectedNode}
        />

        {/* Frontend Node */}
        <WorkspaceNode
          position={frontend}
          label="Frontend"
          color="#3b82f6"
          size={0.9}
          onSelect={setSelectedNode}
        />

        {/* Backend Node */}
        <WorkspaceNode
          position={backend}
          label="Backend"
          color="#22c55e"
          size={0.9}
          onSelect={setSelectedNode}
        />

        {/* Database Node */}
        <WorkspaceNode
          position={database}
          label="Database"
          color="#f59e0b"
          size={0.9}
          onSelect={setSelectedNode}
        />

        <WorkspaceNode
          position={github}
          label="GitHub"
          color="#1e293b"
          size={0.9}
          onSelect={setSelectedNode}
        />

        <WorkspaceNode
          position={ai}
          label="AI"
          color="#ec4899"
          size={0.9}
          onSelect={setSelectedNode}
        />

        <WorkspaceNode
          position={tasks}
          label="Tasks"
          color="#06b6d4"
          size={0.9}
          onSelect={setSelectedNode}
        />

        <WorkspaceNode
          position={analytics}
          label="Analytics"
          color="#ef4444"
          size={0.9}
          onSelect={setSelectedNode}
        />

        {/* Connections */}
        <Connection
          start={project}
          end={frontend}
        />

        <Connection
          start={project}
          end={backend}
        />

        <Connection
          start={project}
          end={database}
        />

        {/* Animated Connection Particles */}
        <ConnectionParticle
          start={project}
          end={frontend}
        />

        <ConnectionParticle
          start={project}
          end={backend}
        />

        <ConnectionParticle
          start={project}
          end={database}
        />

        <Connection start={project} end={github} />
        <Connection start={project} end={ai} />
        <Connection start={project} end={tasks} />
        <Connection start={project} end={analytics} />

        <ConnectionParticle start={project} end={github} />
        <ConnectionParticle start={project} end={ai} />
        <ConnectionParticle start={project} end={tasks} />
        <ConnectionParticle start={project} end={analytics} />

        {/* Camera Controls */}
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={4}
          maxDistance={11}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>

      {/* Node Details Panel */}
      <NodeDetailsPanel
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
      />
    </div>
  );
}

export default DevFlowScene;