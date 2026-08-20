export function magColor(mag: number): string {
  if (mag >= 7) return '#ff2bd6';
  if (mag >= 6) return '#ff2d55';
  if (mag >= 5) return '#ff6a2b';
  if (mag >= 4) return '#ffa62b';
  if (mag >= 3) return '#ffd84d';
  return '#c9f26b';
}

// Marker size in globe units (the globe has radius 1).
export function magRadius(mag: number): number {
  return 0.005 + Math.max(0, mag - 2) ** 1.6 * 0.0028;
}
