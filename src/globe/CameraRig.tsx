import { OrbitControls } from '@react-three/drei';

export function CameraRig() {
  return (
    <OrbitControls
      makeDefault
      enablePan={false}
      enableDamping
      rotateSpeed={0.45}
      zoomSpeed={0.7}
      minDistance={1.35}
      maxDistance={6}
      autoRotate
      autoRotateSpeed={0.3}
    />
  );
}
