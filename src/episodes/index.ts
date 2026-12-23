import { E1975 } from './e1975';
import { E1946 } from './e1946';
import { E1962 } from './e1962';
import { E1983 } from './e1983';
import { E1991 } from './e1991';
import { EPISODE_FLAGS } from './flags';
import type { Episode } from './types';

/** Every episode in the repository, in title-screen order. Add new episodes here. */
const ALL: Episode[] = [E1991, E1975, E1983, E1946, E1962];

/** `?preview` in the address shows switched-off episodes too, marked as drafts. */
const preview = (() => {
  try {
    return new URLSearchParams(window.location.search).has('preview');
  } catch {
    return false;
  }
})();

export const isDraft = (ep: Episode) => EPISODE_FLAGS[ep.id] !== true;

/** The episodes this visitor can play. */
export const EPISODES: Episode[] = ALL.filter((ep) => preview || !isDraft(ep));
