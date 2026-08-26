import type { ThreeEvent } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { magColor, magRadius } from '../data/quakes';
import { useStore, useFiltered } from '../state/store';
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
  const selectedId = useStore((s) => s.selectedId);
  const hoverId = useStore((s) => s.hover?.id);
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    quakes.forEach((q, i) => {
      latLonToVec3(q.lat, q.lon, 1.002, position);
      const grow = q.id === hoverId ? 1.45 : q.id === selectedId ? 1.25 : 1;
      scale.setScalar(magRadius(q.mag) * grow);
      m.setMatrixAt(i, matrix.compose(position, rotation, scale));
      m.setColorAt(i, color.set(q.id === selectedId ? '#ffffff' : magColor(q.mag)));
    });
    m.count = quakes.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [quakes, selectedId, hoverId, capacity]);

  const quakeAt = (e: ThreeEvent<PointerEvent | MouseEvent>) => (e.instanceId == null ? undefined : quakes[e.instanceId]);

  if (!capacity) return null;
  return (
    <instancedMesh
      // Recreate the mesh when a refresh brings more events than it has room for.
      key={capacity}
      ref={mesh}
      args={[undefined, undefined, capacity]}
      onPointerMove={(e) => {
        e.stopPropagation();
        const q = quakeAt(e);
        if (q) useStore.setState({ hover: { id: q.id, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY } });
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        useStore.setState({ hover: null });
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        if (e.delta > 6) return; // that was a drag
        e.stopPropagation();
        const q = quakeAt(e);
        if (q) useStore.setState({ selectedId: q.id });
      }}
    >
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}
