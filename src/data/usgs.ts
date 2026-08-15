import type { Dataset, Quake } from './types';

// USGS real-time feeds: no API key, CORS enabled.
// https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php
const FEEDS = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary';

export interface Feed {
  metadata?: { generated?: number };
  features: {
    id: string;
    geometry: { coordinates: number[] } | null;
    properties: { mag: number | null; place: string | null; time: number; tsunami?: number; type?: string };
  }[];
}

export function parseFeed(feed: Feed): Quake[] {
  const quakes: Quake[] = [];
  for (const f of feed.features) {
    const p = f.properties;
    const c = f.geometry?.coordinates;
    if (!c || p.mag == null) continue;
    if (p.type && p.type !== 'earthquake') continue; // quarry blasts, explosions...
    quakes.push({
      id: f.id,
      time: p.time,
      lon: c[0],
      lat: c[1],
      depth: c[2] ?? 0,
      mag: Math.round(p.mag * 10) / 10,
      place: p.place || 'Unknown location',
      tsunami: p.tsunami === 1,
    });
  }
  return quakes.sort((a, b) => b.time - a.time);
}

// New records win, so updated magnitudes replace old ones.
export function mergeQuakes(old: Quake[], fresh: Quake[]): Quake[] {
  const byId = new Map(old.map((q) => [q.id, q]));
  for (const q of fresh) byId.set(q.id, q);
  return [...byId.values()].sort((a, b) => b.time - a.time);
}

async function fetchFeed(url: string): Promise<Feed> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

function toDataset(feed: Feed, live: boolean): Dataset {
  return { quakes: parseFeed(feed), generated: feed.metadata?.generated ?? Date.now(), live };
}

// Past 30 days, M2.5+. Falls back to the copy in public/ if USGS can't be reached.
export async function loadMonth(): Promise<Dataset> {
  try {
    return toDataset(await fetchFeed(`${FEEDS}/2.5_month.geojson`), true);
  } catch (err) {
    console.warn('USGS feed failed, using the bundled snapshot', err);
    return toDataset(await fetchFeed(`${import.meta.env.BASE_URL}snapshot.json`), false);
  }
}

// The 24 hour feed is small, good for refreshing.
export async function loadDay(): Promise<Dataset> {
  return toDataset(await fetchFeed(`${FEEDS}/2.5_day.geojson`), true);
}
