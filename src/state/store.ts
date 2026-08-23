import { useMemo } from 'react';
import { create } from 'zustand';
import { filterQuakes, MIN_MAG } from '../data/quakes';
import type { Dataset, Quake, SortKey, TimeRange } from '../data/types';
import { loadDay, loadMonth, mergeQuakes } from '../data/usgs';

export interface State {
  dataset: Dataset | null;
  error: string | null;
  range: TimeRange;
  minMag: number;
  query: string;
  sort: SortKey;
}

export const useStore = create<State>(() => ({
  dataset: null,
  error: null,
  range: '7d',
  minMag: MIN_MAG,
  query: '',
  sort: 'time',
}));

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
