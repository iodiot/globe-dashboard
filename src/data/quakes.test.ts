import { describe, expect, it } from 'vitest';
import { filterQuakes, HOUR, magColor, sortQuakes } from './quakes';
import type { Quake } from './types';

const NOW = 1_800_000_000_000;
const quake = (id: string, hoursAgo: number, mag: number, place: string, tsunami = false): Quake => ({
  id, time: NOW - hoursAgo * HOUR, lat: 0, lon: 0, depth: 10, mag, place, tsunami,
});

const data = [
  quake('1', 1, 3.1, '10 km N of Anchorage, Alaska'),
  quake('2', 5, 5.4, 'Off the coast, Japan', true),
  quake('3', 30, 4.2, 'Central Chile'),
  quake('4', 24 * 6, 2.6, 'Hawaii region'),
  quake('5', 24 * 20, 6.8, 'Banda Sea'),
];

const ids = (quakes: Quake[]) => quakes.map((q) => q.id);

describe('filterQuakes', () => {
  it('filters by time range', () => {
    expect(ids(filterQuakes(data, { range: '24h', minMag: 0, query: '' }, NOW))).toEqual(['1', '2']);
    expect(filterQuakes(data, { range: '7d', minMag: 0, query: '' }, NOW)).toHaveLength(4);
    expect(filterQuakes(data, { range: '30d', minMag: 0, query: '' }, NOW)).toHaveLength(5);
  });

  it('filters by magnitude and place', () => {
    expect(ids(filterQuakes(data, { range: '30d', minMag: 4.2, query: '' }, NOW))).toEqual(['2', '3', '5']);
    expect(ids(filterQuakes(data, { range: '30d', minMag: 0, query: ' jaPAN ' }, NOW))).toEqual(['2']);
  });
});

describe('sortQuakes', () => {
  it('sorts by magnitude or time', () => {
    expect(ids(sortQuakes(data, 'mag'))).toEqual(['5', '2', '3', '1', '4']);
    expect(ids(sortQuakes([...data].reverse(), 'time'))).toEqual(['1', '2', '3', '4', '5']);
  });
});

describe('magColor', () => {
  it('changes with every whole magnitude', () => {
    expect(magColor(2.5)).not.toBe(magColor(7.1));
    expect(magColor(6.2)).toBe(magColor(6.9));
  });
});
