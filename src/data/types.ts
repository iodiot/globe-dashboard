export interface Quake {
  id: string;
  time: number; // epoch ms
  lat: number;
  lon: number;
  depth: number; // km
  mag: number;
  place: string;
  tsunami: boolean;
}

export interface Dataset {
  quakes: Quake[];
  // When USGS generated the feed. Used as "now" so the snapshot looks right too.
  generated: number;
  live: boolean;
}

export type TimeRange = '24h' | '7d' | '30d';
export type SortKey = 'time' | 'mag';
