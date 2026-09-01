import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, InstancedMesh, Matrix4, Quaternion, ShaderMaterial, Vector3 } from 'three';
import { HOUR, magColor, magRadius, RANGES } from '../data/quakes';
import { useNow, useStore, useVisible } from '../state/store';
import { latLonToVec3 } from './geo';

const MAX = 512;
const UP = new Vector3(0, 0, 1);
const matrix = new Matrix4();
const position = new Vector3();
const normal = new Vector3();
const rotation = new Quaternion();
const scale = new Vector3();
const color = new Color();

const vertexShader = /* glsl */ `
  uniform float uTime;
  attribute float aPhase;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float t = fract(uTime * 0.5 + aPhase);
    vAlpha = (1.0 - t) * (1.0 - t);
    #ifdef USE_INSTANCING_COLOR
      vColor = instanceColor;
    #endif
    vec3 pos = position * (0.5 + t * 2.6);
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
  }`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha);
    #include <colorspace_fragment>
  }`;

const material = new ShaderMaterial({
  uniforms: { uTime: { value: 0 } },
  vertexShader,
  fragmentShader,
  transparent: true,
  depthWrite: false,
});

// Random phase per ring, so they don't all pulse together.
const phases = new Float32Array(MAX).map(() => Math.random());

// Rings that keep spreading out around the most recent events. The animation is all in the shader.
export function Pulses() {
  const visible = useVisible();
  const cursor = useStore((s) => s.cursor);
  const range = useStore((s) => s.range);
  const now = useNow();
  const mesh = useRef<InstancedMesh>(null);

  // "Recent" is the last 6 hours, or less for short ranges.
  const end = cursor ?? now;
  const since = end - Math.min(6 * HOUR, RANGES[range].ms / 8);
  const recent = useMemo(() => visible.filter((q) => q.time > since).slice(0, MAX), [visible, since]);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    recent.forEach((q, i) => {
      latLonToVec3(q.lat, q.lon, 1.004, position);
      rotation.setFromUnitVectors(UP, normal.copy(position).normalize());
      scale.setScalar(magRadius(q.mag) * 2.2);
      m.setMatrixAt(i, matrix.compose(position, rotation, scale));
      m.setColorAt(i, color.set(magColor(q.mag)));
    });
    m.count = recent.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [recent]);

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, MAX]} frustumCulled={false} raycast={() => null}>
      <ringGeometry args={[0.78, 1, 40]}>
        <instancedBufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </ringGeometry>
      <primitive object={material} attach="material" />
    </instancedMesh>
  );
}
