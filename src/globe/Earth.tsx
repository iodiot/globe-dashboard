import { useTexture } from '@react-three/drei';
import { AdditiveBlending, BackSide, Color, SRGBColorSpace } from 'three';
import { useStore } from '../state/store';

const base = import.meta.env.BASE_URL;
const specular = new Color('#1f3046');

export function Earth() {
  const [map, bump, water] = useTexture(
    [`${base}textures/earth-blue-marble.jpg`, `${base}textures/earth-topology.png`, `${base}textures/earth-water.png`],
    ([map]) => {
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 8;
    },
  );

  return (
    <mesh
      // The globe catches the pointer, so markers on the far side can't be hovered.
      onPointerMove={(e) => {
        e.stopPropagation();
        if (useStore.getState().hover) useStore.setState({ hover: null });
      }}
    >
      <sphereGeometry args={[1, 128, 96]} />
      <meshPhongMaterial map={map} bumpMap={bump} bumpScale={4} specularMap={water} specular={specular} shininess={35} />
    </mesh>
  );
}

const atmosphereVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;

const atmosphereFragment = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    // We see the back faces: 0 at the outer edge of the halo, 1 at the planet's edge.
    float rim = pow(clamp(-dot(vNormal, vView) / 0.46, 0.0, 1.0), 3.0);
    gl_FragColor = vec4(0.3, 0.64, 1.0, rim * 0.9);
  }`;

// Blue glow around the planet: a slightly bigger sphere drawn from the inside.
export function Atmosphere() {
  return (
    <mesh scale={1.12} raycast={() => null}>
      <sphereGeometry args={[1, 64, 48]} />
      <shaderMaterial
        vertexShader={atmosphereVertex}
        fragmentShader={atmosphereFragment}
        side={BackSide}
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
