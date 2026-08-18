import { Vector3 } from 'three';

// Latitude/longitude in degrees to a point on a sphere. Matches the UV layout
// of three.js SphereGeometry, so the Earth texture lines up.
export function latLonToVec3(lat: number, lon: number, radius = 1, out = new Vector3()): Vector3 {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;
  return out.set(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}
