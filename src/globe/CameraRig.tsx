import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { Quaternion, Vector3 } from 'three';
import { useQuake, useStore } from '../state/store';
import { latLonToVec3 } from './geo';

interface Flight {
  from: Vector3; // camera position when the flight started
  turn: Quaternion; // rotation from there to above the event
  t: number;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const NO_TURN = new Quaternion();
const step = new Quaternion();

// Orbit controls, plus a camera flight around the globe to whatever gets selected.
// The flight only turns the camera, the zoom stays where the user left it.
export function CameraRig() {
  const camera = useThree((s) => s.camera);
  const selected = useQuake(useStore((s) => s.selectedId));
  const flight = useRef<Flight | null>(null);
  const lat = selected?.lat;
  const lon = selected?.lon;

  useEffect(() => {
    if (lat == null || lon == null) return;
    const from = camera.position.clone();
    const to = latLonToVec3(lat, lon);
    const turn = new Quaternion().setFromUnitVectors(from.clone().normalize(), to.normalize());
    flight.current = { from, turn, t: 0 };
  }, [camera, lat, lon]);

  useFrame((_, dt) => {
    const f = flight.current;
    if (!f) return;
    f.t = Math.min(1, f.t + dt / 1.5);
    step.slerpQuaternions(NO_TURN, f.turn, easeInOut(f.t));
    camera.position.copy(f.from).applyQuaternion(step);
    camera.lookAt(0, 0, 0);
    if (f.t === 1) flight.current = null;
  });

  return (
    <OrbitControls
      makeDefault
      enablePan={false}
      enableDamping
      rotateSpeed={0.45}
      zoomSpeed={0.7}
      minDistance={1.35}
      maxDistance={6}
      autoRotate={!selected}
      autoRotateSpeed={0.3}
      onStart={() => (flight.current = null)} // the user grabbed the globe
    />
  );
}
