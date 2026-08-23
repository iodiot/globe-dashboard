import { useLayoutEffect, useRef } from 'react';
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { magColor, magRadius } from '../data/quakes';
import { useFiltered, useStore } from '../state/store';
import { latLonToVec3 } from './geo';

const matrix = new Matrix4();
const position = new Vector3();
const rotation = new Quaternion();
const scale = new Vector3();
const color = new Color();

// All events in one draw call: an instanced sphere per event, sized and coloured by magnitude.
export function Markers() {
  const quakes = useFiltered();
  const capacity = useStore((s) => s.dataset?.quakes.length ?? 0);
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    quakes.forEach((q, i) => {
      latLonToVec3(q.lat, q.lon, 1.002, position);
      scale.setScalar(magRadius(q.mag));
      m.setMatrixAt(i, matrix.compose(position, rotation, scale));
      m.setColorAt(i, color.set(magColor(q.mag)));
    });
    m.count = quakes.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [quakes, capacity]);

  if (!capacity) return null;
  return (
    <instancedMesh
      // Recreate the mesh when a refresh brings more events than it has room for.
      key={capacity}
      ref={mesh}
      args={[undefined, undefined, capacity]}
    >
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}
