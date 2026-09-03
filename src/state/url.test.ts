import { describe, expect, it } from 'vitest';
import { DEFAULTS, readUrl, writeUrl } from './url';

describe('url state', () => {
  it('leaves defaults out', () => {
    expect(writeUrl(DEFAULTS)).toBe('');
  });

  it('reads back what it writes', () => {
    const state = { range: '30d' as const, minMag: 4.5, query: 'Japan', selectedId: 'us7000abcd' };
    expect(writeUrl(state)).toBe('?range=30d&mag=4.5&q=Japan&sel=us7000abcd');
    expect(readUrl(writeUrl(state))).toEqual(state);
  });

  it('ignores bad values', () => {
    expect(readUrl('?range=1y&mag=abc')).toEqual(DEFAULTS);
    expect(readUrl('?mag=12').minMag).toBe(7.5);
    expect(readUrl('?mag=1').minMag).toBe(2.5);
  });
});
