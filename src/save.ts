import { afterOutcome, choose, enter, freeText, newGame, type Game, type Step } from './engine';
import type { Episode } from './episodes/types';

/**
 * One saved game, kept in this browser only. It stores the player's decisions, not the state they
 * led to: resuming replays them through the engine. If an episode has changed so that the
 * decisions no longer fit, the save is dropped rather than resumed into something broken.
 */
const KEY = 'rewindo.save';

type Save = { v: 1; ep: string; trail: Step[] };

/** Play a list of decisions back. Returns the game at the point the player left, or null if they don't fit. */
export function replay(ep: Episode, trail: Step[]): Game | null {
  let g = enter(newGame(ep, 'briefing'), 0);
  for (const step of trail) {
    const scene = ep.scenes[g.idx];
    if (g.phase === 'ending' || scene?.id !== step.scene) return null;
    if (step.text !== undefined) {
      g = freeText(g, step.text);
      const lost = ep.lost(g.meters, g.flags);
      if (lost) g = { ...g, phase: 'ending', ending: lost };
      continue;
    }
    const opt = scene.options(g.flags, g.meters).find((o) => o.id === step.option);
    if (!opt) return null;
    g = afterOutcome(choose(g, opt));
  }
  return g;
}

export function store(g: Game) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, ep: g.ep.id, trail: g.trail } satisfies Save));
  } catch {
    /* private window or full storage: the game just can't be resumed */
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}

/** The saved game, if there is one and it still fits an episode this visitor can play. */
export function load(episodes: Episode[]): Game | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Save | null;
    const ep = s?.v === 1 ? episodes.find((e) => e.id === s.ep) : undefined;
    if (!ep || !Array.isArray(s!.trail) || !s!.trail.length) return null;
    return replay(ep, s!.trail);
  } catch {
    return null;
  }
}
