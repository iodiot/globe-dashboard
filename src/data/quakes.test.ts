import { describe, expect, it } from 'vitest';
import { DAY, filterQuakes, HOUR, magColor, magHistogram, sortQuakes, summarize, timeHistogram } from './quakes';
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

describe('summarize', () => {
  it('counts, finds the strongest and averages', () => {
    const s = summarize(data);
    expect(s.count).toBe(5);
    expect(s.strongest?.id).toBe('5');
    expect(s.average).toBeCloseTo(4.42);
    expect(s.tsunami).toBe(1);
  });

  it('works on an empty list', () => {
    expect(summarize([])).toEqual({ count: 0, strongest: null, average: 0, tsunami: 0 });
  });
});

describe('histograms', () => {
  it('puts events into hourly buckets', () => {
    const buckets = timeHistogram(data, NOW - DAY, NOW, HOUR);
    expect(buckets).toHaveLength(24);
    expect(buckets[23]).toMatchObject({ count: 1, maxMag: 3.1 });
    expect(buckets[19]).toMatchObject({ count: 1, maxMag: 5.4 });
  });

  it('bins magnitudes by 0.5', () => {
    const bins = magHistogram([...data, quake('6', 1, 7.9, 'Big one')]);
    expect(bins[0]).toEqual({ from: 2.5, count: 1 });
    expect(bins.find((b) => b.from === 6.5)?.count).toBe(1);
    expect(bins[bins.length - 1]).toEqual({ from: 7, count: 1 });
  });
});

describe('magColor', () => {
  it('changes with every whole magnitude', () => {
    expect(magColor(2.5)).not.toBe(magColor(7.1));
    expect(magColor(6.2)).toBe(magColor(6.9));
  });
});
