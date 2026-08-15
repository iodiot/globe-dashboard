import { create } from 'zustand';
import type { Dataset } from '../data/types';
import { loadDay, loadMonth, mergeQuakes } from '../data/usgs';

export interface State {
  dataset: Dataset | null;
  error: string | null;
}

export const useStore = create<State>(() => ({
  dataset: null,
  error: null,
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
