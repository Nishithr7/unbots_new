'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useState } from 'react';
import * as THREE from 'three';
import UnbotsModel from './UnbotsModel';
import Garden from './Garden';
import { CHARACTERS, DEFAULT_POSITIONS, BASE_PATH } from '@/lib/constants';

const ORBIT_TARGET = new THREE.Vector3(0, 1, 0);

export default function Scene() {
  const [ready, setReady] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#c8d8d0', position: 'relative' }}>
      {!ready && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#333',
            fontSize: '1rem',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          Loading...
        </div>
      )}
      <Canvas
        shadows
        onCreated={({ camera, gl }) => {
          camera.lookAt(0, 1, 0);
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          setReady(true);
        }}
        camera={{ position: [8, 6, 12], fov: 50, near: 0.1, far: 200 }}
        gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
        style={{ width: '100%', height: '100%' }}
      >
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2.2}
          minDistance={5}
          maxDistance={30}
          target={ORBIT_TARGET}
        />
        <Suspense fallback={null}>
          <Garden />
          {CHARACTERS.map((name, i) => (
            <UnbotsModel
              key={name}
              modelPath={`${BASE_PATH}/${name.toLowerCase()}.glb`}
              position={DEFAULT_POSITIONS[i]}
              scale={name === 'Juno' ? 1.5 : 1}
              rotation={name === 'Juno' ? [0, Math.PI / 2, 0] : undefined}
            />
          ))}
        </Suspense>
      </Canvas>
    </div>
  );
}
