import { MAX_MAG, MIN_MAG } from '../data/quakes';
import type { TimeRange } from '../data/types';

// The part of the state that goes into the link: ?range=30d&mag=4.5&q=Japan&sel=us6000...
export interface UrlState {
  range: TimeRange;
  minMag: number;
  query: string;
  selectedId: string | null;
}

export const DEFAULTS: UrlState = { range: '7d', minMag: MIN_MAG, query: '', selectedId: null };

export function readUrl(search: string): UrlState {
  const params = new URLSearchParams(search);
  const range = params.get('range');
  const mag = Number(params.get('mag'));
  return {
    range: range === '24h' || range === '7d' || range === '30d' ? range : DEFAULTS.range,
    minMag: mag ? Math.min(MAX_MAG, Math.max(MIN_MAG, mag)) : DEFAULTS.minMag,
    query: params.get('q') ?? '',
    selectedId: params.get('sel'),
  };
}

// Defaults are left out to keep links short.
export function writeUrl(state: UrlState): string {
  const params = new URLSearchParams();
  if (state.range !== DEFAULTS.range) params.set('range', state.range);
  if (state.minMag !== DEFAULTS.minMag) params.set('mag', state.minMag.toFixed(1));
  if (state.query.trim()) params.set('q', state.query.trim());
  if (state.selectedId) params.set('sel', state.selectedId);
  const query = params.toString();
  return query ? `?${query}` : '';
}
