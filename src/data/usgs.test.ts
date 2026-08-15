import { describe, expect, it } from 'vitest';
import { mergeQuakes, parseFeed, type Feed } from './usgs';

const feed: Feed = {
  metadata: { generated: 1000 },
  features: [
    { id: 'a', geometry: { coordinates: [142.1, 38.3, 10] }, properties: { mag: 4.56, place: 'Japan', time: 100, tsunami: 0, type: 'earthquake' } },
    { id: 'b', geometry: { coordinates: [-150, 61, 30] }, properties: { mag: 2.9, place: 'Southern Alaska', time: 300, tsunami: 1 } },
    { id: 'no-mag', geometry: { coordinates: [0, 0, 0] }, properties: { mag: null, place: 'x', time: 200 } },
    { id: 'blast', geometry: { coordinates: [0, 0, 0] }, properties: { mag: 2.6, place: 'quarry', time: 200, type: 'quarry blast' } },
    { id: 'no-geo', geometry: null, properties: { mag: 3, place: 'y', time: 200 } },
  ],
};

describe('parseFeed', () => {
  it('keeps valid earthquakes, newest first', () => {
    const quakes = parseFeed(feed);
    expect(quakes.map((q) => q.id)).toEqual(['b', 'a']);
    expect(quakes[1]).toEqual({ id: 'a', time: 100, lat: 38.3, lon: 142.1, depth: 10, mag: 4.6, place: 'Japan', tsunami: false });
    expect(quakes[0].tsunami).toBe(true);
  });
});

describe('mergeQuakes', () => {
  it('replaces records with the same id and adds new ones', () => {
    const [b, a] = parseFeed(feed);
    const merged = mergeQuakes([b, a], [{ ...a, mag: 5 }, { ...a, id: 'c', time: 999 }]);
    expect(merged.map((q) => q.id)).toEqual(['c', 'b', 'a']);
    expect(merged[2].mag).toBe(5);
  });
});
