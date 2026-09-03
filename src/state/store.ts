import { useMemo } from 'react';
import { create } from 'zustand';
import { filterQuakes } from '../data/quakes';
import type { Dataset, Quake, SortKey } from '../data/types';
import { loadDay, loadMonth, mergeQuakes } from '../data/usgs';
import { readUrl, writeUrl, type UrlState } from './url';

export interface State extends UrlState {
  dataset: Dataset | null;
  error: string | null;
  sort: SortKey;
  hover: { id: string; x: number; y: number } | null;
  cursor: number | null; // timeline position, null means "now"
  playing: boolean;
}

export const useStore = create<State>(() => ({
  ...readUrl(location.search),
  dataset: null,
  error: null,
  sort: 'time',
  hover: null,
  cursor: null,
  playing: false,
}));

// Keep the address bar in sync, so any view can be shared by copying the link.
useStore.subscribe((state) => {
  const search = writeUrl(state);
  if (search !== location.search) history.replaceState(null, '', location.pathname + search);
});

const REFRESH_MS = 5 * 60_000;

export async function loadQuakes() {
  try {
    useStore.setState({ dataset: await loadMonth() });
  } catch (err) {
    useStore.setState({ error: String(err) });
    return;
  }

  setInterval(async () => {
    const old = useStore.getState().dataset!;
    if (document.hidden) return;
    try {
      if (!old.live) {
        useStore.setState({ dataset: await loadMonth() }); // maybe USGS is back
        return;
      }
      const day = await loadDay();
      useStore.setState({ dataset: { ...day, quakes: mergeQuakes(old.quakes, day.quakes) } });
    } catch {
      // keep what we have, try again next time
    }
  }, REFRESH_MS);
}

// "Now" for the loaded data
export function useNow() {
  return useStore((s) => s.dataset?.generated ?? 0);
}

export function useQuake(id: string | null | undefined): Quake | null {
  const dataset = useStore((s) => s.dataset);
  return useMemo(() => dataset?.quakes.find((q) => q.id === id) ?? null, [dataset, id]);
}

// Events that pass the filters, for the whole time range
export function useFiltered(): Quake[] {
  const dataset = useStore((s) => s.dataset);
  const range = useStore((s) => s.range);
  const minMag = useStore((s) => s.minMag);
  const query = useStore((s) => s.query);
  return useMemo(
    () => (dataset ? filterQuakes(dataset.quakes, { range, minMag, query }, dataset.generated) : []),
    [dataset, range, minMag, query],
  );
}

// Same, but only up to the timeline position
export function useVisible(): Quake[] {
  const filtered = useFiltered();
  const cursor = useStore((s) => s.cursor);
  return useMemo(() => (cursor == null ? filtered : filtered.filter((q) => q.time <= cursor)), [filtered, cursor]);
}
