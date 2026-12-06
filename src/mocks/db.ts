import type { Episode, Series } from '../types';
import { EPISODES_SEED } from './episodes.json';
import { SERIES_SEED } from './series.json';

// Mutable in-memory copy of the seeds; reset on page reload.
export const db: { series: Series[]; episodes: Episode[] } = {
  series: structuredClone(SERIES_SEED),
  episodes: structuredClone(EPISODES_SEED),
};
