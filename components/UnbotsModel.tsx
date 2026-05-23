'use client';

import { useGLTF, Center } from '@react-three/drei';
import { Component, Suspense, useEffect, type ReactNode } from 'react';

class ModelErrorBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  render() { return this.state.error ? null : this.props.children; }
}

interface UnbotsModelProps {
  modelPath: string;
  position?: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
}

function Model({ modelPath, position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }: UnbotsModelProps) {
  const { scene } = useGLTF(modelPath);

  useEffect(() => {
    console.log(`loaded: ${modelPath}`);
  }, [modelPath]);

  return (
    <Center top position={position}>
      <primitive object={scene} scale={scale} rotation={rotation} />
    </Center>
  );
}

export default function UnbotsModel(props: UnbotsModelProps) {
  return (
    <ModelErrorBoundary>
      <Suspense fallback={null}>
        <Model {...props} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
