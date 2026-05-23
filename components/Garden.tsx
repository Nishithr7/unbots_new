'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const WALL_HEIGHT = 1.2;
const POND_RADIUS = 3.0;
const WALL_THICKNESS = 0.35;

const GRASS_COLORS = [0x4a8a3a, 0x3f7a30, 0x55993f, 0x478838];
const BUSH_COLORS = [0x2a5a2a, 0x336633, 0x3a7a4a, 0x285a3a, 0x2d6d3d, 0x3a8060, 0x256045, 0x1f4f2f, 0x4a8a5a];
const CANOPY_COLORS = [0x2a6a3a, 0x357a45, 0x2d6040, 0x3a8a50, 0x256a35];
const ROCK_COLORS = [0x8a8a7a, 0x9a9a8a, 0x7a7a6a, 0xa0a090];
const LILY_PAD_COLORS = [0x1a5a2a, 0x1d6330, 0x175525, 0x206a2e];
const LILY_FLOWER_COLORS = [0xf0a0b0, 0xe8e080, 0xf0c0d0, 0xd0a0f0, 0xffffff];
const GROUND_FLOWER_COLORS = [0xf0a0b0, 0xf0d060, 0xf0c0d0, 0xd0a0f0, 0xffffff];

// ── Sub-components ────────────────────────────────────────────────────────────

function Water() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current)
      (ref.current.material as THREE.MeshStandardMaterial).color.setHSL(
        0.48 + Math.sin(t * 0.3) * 0.02, 0.55, 0.52,
      );
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={WALL_HEIGHT - 0.1}>
      <circleGeometry args={[POND_RADIUS - 0.05, 48]} />
      <meshStandardMaterial color={0x5bc8c8} roughness={0.3} metalness={0.1} transparent opacity={0.95} />
    </mesh>
  );
}

function WaterRipple({ index }: { index: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!ref.current) return;
    const s = 1 + Math.sin(t * 0.5 + index * 2) * 0.05;
    ref.current.scale.x = s;
    ref.current.scale.y = s;
    (ref.current.material as THREE.MeshStandardMaterial).opacity =
      (0.3 - index * 0.08) * (0.7 + Math.sin(t * 0.7 + index) * 0.3);
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={WALL_HEIGHT - 0.09}>
      <ringGeometry args={[0.5 + index * 0.8, 0.55 + index * 0.8, 48]} />
      <meshStandardMaterial
        color={0x4aadad} roughness={0.6}
        transparent opacity={0.3 - index * 0.08}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function GrassClump({ x, z, scale, color }: { x: number; z: number; scale: number; color: number }) {
  return (
    <mesh position={[x, -0.05, z]} receiveShadow>
      <sphereGeometry args={[scale, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}

function Bush({ x, y, z, sx, sy, sz, color }: {
  x: number; y: number; z: number; sx: number; sy: number; sz: number; color: number;
}) {
  return (
    <mesh position={[x, y, z]} scale={[sx, sy, sz]} castShadow receiveShadow>
      <sphereGeometry args={[1, 12, 10]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}

interface TreeData {
  x: number; z: number;
  trunkHeight: number; canopyRadius: number; layers: number;
  canopyData: { color: number; ox: number; oz: number; sy: number }[];
}

function Tree({ x, z, trunkHeight, canopyRadius, canopyData }: TreeData) {
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={trunkHeight / 2} castShadow>
        <cylinderGeometry args={[0.15, 0.25, trunkHeight, 8]} />
        <meshStandardMaterial color={0x6a5040} roughness={0.9} />
      </mesh>
      {canopyData.map((c, i) => (
        <mesh
          key={i}
          position={[c.ox, trunkHeight + canopyRadius * 0.3 + i * canopyRadius * 0.35, c.oz]}
          scale={[1, c.sy, 1]}
          castShadow
        >
          <sphereGeometry args={[canopyRadius * (1 - i * 0.15), 10, 8]} />
          <meshStandardMaterial color={c.color} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Rock({ x, z, scale, rotation, color, geo }: {
  x: number; z: number; scale: number;
  rotation: [number, number, number]; color: number; geo: THREE.BufferGeometry;
}) {
  return (
    <mesh position={[x, scale * 0.25, z]} rotation={rotation} geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
  );
}

function GroundFlower({ x, z, color, petalCount }: { x: number; z: number; color: number; petalCount: number }) {
  const angles = useMemo(
    () => Array.from({ length: petalCount }, (_, p) => (p / petalCount) * Math.PI * 2),
    [petalCount],
  );
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.1}>
        <cylinderGeometry args={[0.015, 0.02, 0.2, 4]} />
        <meshStandardMaterial color={0x3a7a3a} roughness={0.9} />
      </mesh>
      {angles.map((angle, i) => (
        <mesh key={i} position={[Math.cos(angle) * 0.03, 0.2, Math.sin(angle) * 0.03]} rotation-y={-angle} scale={[1, 0.3, 0.6]}>
          <sphereGeometry args={[0.04, 4, 4]} />
          <meshStandardMaterial color={color} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

interface LilyPadProps {
  x: number; z: number; size: number; hasFlower: boolean; index: number;
  padColor: number; flowerColor: number; petalCount: number; initialRotY: number;
}

function LilyPad({ x, z, size, hasFlower, index, padColor, flowerColor, petalCount, initialRotY }: LilyPadProps) {
  const groupRef = useRef<THREE.Group>(null);
  const padRef = useRef<THREE.Mesh>(null);
  const flowerRef = useRef<THREE.Group>(null);

  const padShape = useMemo(() => {
    const shape = new THREE.Shape();
    const segments = 24;
    for (let i = 0; i <= segments; i++) {
      if (i >= segments - 2) continue;
      const angle = (i / segments) * Math.PI * 2;
      const r = size * (1 + 0.08 * Math.sin(angle * 3));
      shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    return shape;
  }, [size]);

  const petalAngles = useMemo(
    () => Array.from({ length: petalCount }, (_, p) => (p / petalCount) * Math.PI * 2),
    [petalCount],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const bob = Math.sin(t * 0.8 + index * 1.5) * 0.01;
    if (padRef.current) padRef.current.position.y = WALL_HEIGHT - 0.08 + bob;
    if (flowerRef.current) flowerRef.current.position.y = WALL_HEIGHT - 0.08 + size * 0.15 + bob;
    if (groupRef.current) groupRef.current.rotation.y += Math.sin(t * 0.2 + index) * 0.0002;
  });

  return (
    <group ref={groupRef} position={[x, 0, z]} rotation-y={initialRotY}>
      <mesh ref={padRef} rotation-x={-Math.PI / 2} position-y={WALL_HEIGHT - 0.08}>
        <shapeGeometry args={[padShape]} />
        <meshStandardMaterial color={padColor} roughness={0.75} side={THREE.DoubleSide} />
      </mesh>
      {hasFlower && (
        <group ref={flowerRef} position-y={WALL_HEIGHT - 0.08 + size * 0.15}>
          {petalAngles.map((angle, i) => (
            <mesh
              key={i}
              position={[Math.cos(angle) * size * 0.2, 0, Math.sin(angle) * size * 0.2]}
              rotation-y={-angle}
              scale={[1, 0.3, 0.6]}
            >
              <sphereGeometry args={[size * 0.25, 6, 4]} />
              <meshStandardMaterial color={flowerColor} roughness={0.6} />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[size * 0.12, 8, 6]} />
            <meshStandardMaterial color={0xf0d060} roughness={0.7} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

const LILY_POSITIONS = [
  { x: 0.8, z: 0.5, s: 0.35, f: true },
  { x: -0.6, z: -0.8, s: 0.4, f: true },
  { x: -1.2, z: 0.6, s: 0.3, f: false },
  { x: 0.3, z: -1.2, s: 0.45, f: true },
  { x: 1.5, z: -0.3, s: 0.28, f: false },
  { x: -0.2, z: 1.4, s: 0.38, f: true },
  { x: 1.0, z: 1.0, s: 0.32, f: false },
  { x: -1.5, z: -0.2, s: 0.35, f: true },
  { x: 0.0, z: 0.0, s: 0.42, f: false },
];

export default function Garden() {
  const grassData = useMemo(() =>
    Array.from({ length: 120 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 4 + Math.random() * 25;
      return {
        x: Math.cos(angle) * dist, z: Math.sin(angle) * dist,
        scale: 0.15 + Math.random() * 0.4,
        color: GRASS_COLORS[Math.floor(Math.random() * GRASS_COLORS.length)],
      };
    }), []);

  const bushData = useMemo(() => {
    const items: { x: number; y: number; z: number; sx: number; sy: number; sz: number; color: number }[] = [];
    const addRing = (count: number, minD: number, maxD: number, minS: number, maxS: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const dist = minD + Math.random() * (maxD - minD);
        const s = minS + Math.random() * (maxS - minS);
        const sy = s * (0.6 + Math.random() * 0.8);
        items.push({
          x: Math.cos(angle) * dist, z: Math.sin(angle) * dist,
          y: sy * 0.4,
          sx: s * (0.8 + Math.random() * 0.4), sy,
          sz: s * (0.8 + Math.random() * 0.4),
          color: BUSH_COLORS[Math.floor(Math.random() * BUSH_COLORS.length)],
        });
      }
    };
    addRing(8, 5, 7, 0.8, 1.4);
    addRing(16, 14, 22, 2.0, 4.5);
    return items;
  }, []);

  const treeData = useMemo<TreeData[]>(() =>
    Array.from({ length: 6 }, (_, i) => {
      const angle = (i / 6) * Math.PI * 2;
      const dist = 14 + Math.random() * 10;
      const trunkHeight = 2 + Math.random() * 3;
      const canopyRadius = 1 + Math.random() * 2;
      const layers = 3 + Math.floor(Math.random() * 3);
      return {
        x: Math.cos(angle) * dist, z: Math.sin(angle) * dist,
        trunkHeight, canopyRadius, layers,
        canopyData: Array.from({ length: layers }, () => ({
          color: CANOPY_COLORS[Math.floor(Math.random() * CANOPY_COLORS.length)],
          ox: (Math.random() - 0.5) * canopyRadius * 0.3,
          oz: (Math.random() - 0.5) * canopyRadius * 0.3,
          sy: 0.7 + Math.random() * 0.4,
        })),
      };
    }), []);

  const rockData = useMemo(() =>
    Array.from({ length: 12 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = POND_RADIUS + WALL_THICKNESS + 0.5 + Math.random() * 1.5;
      const scale = 0.1 + Math.random() * 0.25;
      const geo = new THREE.DodecahedronGeometry(scale, 1);
      const pos = geo.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        pos.setX(j, pos.getX(j) + (Math.random() - 0.5) * scale * 0.3);
        pos.setY(j, pos.getY(j) * 0.6 + (Math.random() - 0.5) * scale * 0.15);
        pos.setZ(j, pos.getZ(j) + (Math.random() - 0.5) * scale * 0.3);
      }
      geo.computeVertexNormals();
      return {
        x: Math.cos(angle) * dist, z: Math.sin(angle) * dist,
        scale,
        rotation: [Math.random(), Math.random(), Math.random()] as [number, number, number],
        color: ROCK_COLORS[Math.floor(Math.random() * ROCK_COLORS.length)],
        geo,
      };
    }), []);

  const groundFlowerData = useMemo(() =>
    Array.from({ length: 40 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 4 + Math.random() * 10;
      return {
        x: Math.cos(angle) * dist, z: Math.sin(angle) * dist,
        color: GROUND_FLOWER_COLORS[Math.floor(Math.random() * GROUND_FLOWER_COLORS.length)],
        petalCount: 4 + Math.floor(Math.random() * 3),
      };
    }), []);

  const stoneData = useMemo(() =>
    Array.from({ length: 8 }, (_, i) => ({
      x: POND_RADIUS + WALL_THICKNESS + 1.5 + i * 1.1,
      z: Math.sin((i / 7) * Math.PI * 0.5) * 1.5,
      rTop: 0.3 + Math.random() * 0.1,
      rBot: 0.35 + Math.random() * 0.1,
      rotY: Math.random() * Math.PI,
    })), []);

  const lilyData = useMemo(() =>
    LILY_POSITIONS.map((lp) => ({
      ...lp,
      padColor: LILY_PAD_COLORS[Math.floor(Math.random() * LILY_PAD_COLORS.length)],
      flowerColor: LILY_FLOWER_COLORS[Math.floor(Math.random() * LILY_FLOWER_COLORS.length)],
      petalCount: 5 + Math.floor(Math.random() * 3),
      initialRotY: Math.random() * Math.PI * 2,
    })), []);

  return (
    <>
      {/* Atmosphere */}
      <color attach="background" args={['#c8d8d0']} />
      <fogExp2 attach="fog" args={['#c8d8d0', 0.012]} />

      {/* Lighting */}
      <ambientLight color={0xd4e0d8} intensity={0.8} />
      <hemisphereLight args={[0xe8f0e8, 0x6a8a5a, 0.7]} />
      <directionalLight
        color={0xfff5e0} intensity={0.5} position={[5, 12, 8]}
        castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-near={0.5} shadow-camera-far={50}
        shadow-camera-left={-20} shadow-camera-right={20}
        shadow-camera-top={20} shadow-camera-bottom={-20}
        shadow-bias={-0.001} shadow-normalBias={0.02}
      />
      <directionalLight color={0xd0e8e0} intensity={0.3} position={[-6, 4, -4]} />

      {/* Ground */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[40, 64]} />
        <meshStandardMaterial color={0x4a8a3a} roughness={0.85} />
      </mesh>

      {grassData.map((g, i) => <GrassClump key={i} {...g} />)}

      {/* Pond */}
      <mesh position-y={WALL_HEIGHT / 2} castShadow receiveShadow>
        <cylinderGeometry args={[POND_RADIUS + WALL_THICKNESS, POND_RADIUS + WALL_THICKNESS + 0.1, WALL_HEIGHT, 48, 1, true]} />
        <meshStandardMaterial color={0xb5603a} roughness={0.75} />
      </mesh>
      <mesh position-y={WALL_HEIGHT / 2}>
        <cylinderGeometry args={[POND_RADIUS, POND_RADIUS, WALL_HEIGHT + 0.02, 48, 1, true]} />
        <meshStandardMaterial color={0x9e4f2e} roughness={0.8} side={THREE.BackSide} />
      </mesh>
      <mesh position-y={WALL_HEIGHT} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[POND_RADIUS + WALL_THICKNESS / 2, WALL_THICKNESS / 2 + 0.05, 12, 48]} />
        <meshStandardMaterial color={0xb5603a} roughness={0.75} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.05}>
        <circleGeometry args={[POND_RADIUS, 48]} />
        <meshStandardMaterial color={0x2a6a6a} roughness={0.9} />
      </mesh>

      <Water />
      {[0, 1, 2].map((i) => <WaterRipple key={i} index={i} />)}

      {lilyData.map((lp, i) => (
        <LilyPad
          key={i} x={lp.x} z={lp.z} size={lp.s} hasFlower={lp.f} index={i}
          padColor={lp.padColor} flowerColor={lp.flowerColor}
          petalCount={lp.petalCount} initialRotY={lp.initialRotY}
        />
      ))}

      {bushData.map((b, i) => <Bush key={i} {...b} />)}
      {treeData.map((t, i) => <Tree key={i} {...t} />)}
      {rockData.map((r, i) => <Rock key={i} {...r} />)}
      {groundFlowerData.map((f, i) => <GroundFlower key={i} {...f} />)}

      {stoneData.map((s, i) => (
        <mesh key={i} position={[s.x, 0.04, s.z]} rotation-y={s.rotY} receiveShadow>
          <cylinderGeometry args={[s.rTop, s.rBot, 0.08, 8]} />
          <meshStandardMaterial color={0xc8c0b0} roughness={0.85} />
        </mesh>
      ))}
    </>
  );
}
