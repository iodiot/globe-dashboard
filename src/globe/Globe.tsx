import { Stars } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import { Vector3, type DirectionalLight } from 'three';
import { useStore } from '../state/store';
import { CameraRig } from './CameraRig';
import { Atmosphere, Earth } from './Earth';
import { latLonToVec3 } from './geo';
import { Markers } from './Markers';
import { Pulses } from './Pulses';

// Start over the Pacific, further away on portrait screens so the whole globe fits.
const START = latLonToVec3(22, 165, window.innerWidth < window.innerHeight ? 5.2 : 3.8).toArray();

export default function Globe() {
  return (
    <Canvas
      className="globe-canvas"
      camera={{ position: START, fov: 38, near: 0.01, far: 200 }}
      dpr={[1, 2]}
      onPointerMissed={() => useStore.setState({ hover: null })}
    >
      <ambientLight intensity={1.5} />
      <SunLight />
      <Stars radius={60} depth={40} count={4000} factor={2.4} saturation={0} fade speed={0.4} />
      <Suspense fallback={null}>
        <Earth />
      </Suspense>
      <Atmosphere />
      <Markers />
      <Pulses />
      <CameraRig />
    </Canvas>
  );
}

const offset = new Vector3();

// Light that moves with the camera, so the side we look at is never dark.
function SunLight() {
  const light = useRef<DirectionalLight>(null);
  useFrame(({ camera }) => {
    offset.set(-1.6, 1.2, 0).applyQuaternion(camera.quaternion);
    light.current?.position.copy(camera.position).add(offset);
  });
  return <directionalLight ref={light} intensity={2.8} />;
}
