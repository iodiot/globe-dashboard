import { useLayoutEffect, useRef } from 'react';
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { magColor, magRadius } from '../data/quakes';
import { useStore } from '../state/store';
import { latLonToVec3 } from './geo';

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const scale = new Vector3();
const color = new Color();

// All events in one draw call: an instanced sphere per event, sized and coloured by magnitude.
export function Markers() {
  const quakes = useStore((s) => s.dataset?.quakes);
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m || !quakes) return;
    quakes.forEach((q, i) => {
      latLonToVec3(q.lat, q.lon, 1.002, position);
      scale.setScalar(magRadius(q.mag));
      m.setMatrixAt(i, matrix.compose(position, rotation, scale));
      m.setColorAt(i, color.set(magColor(q.mag)));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [quakes]);

  if (!quakes) return null;
  return (
    <instancedMesh key={quakes.length} ref={mesh} args={[undefined, undefined, quakes.length]}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}
