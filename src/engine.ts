import type { Beat, Episode, Flags, Fx, Meters, Option, Reading } from './episodes/types';

export type Phase = 'title' | 'briefing' | 'card' | 'beats' | 'counsel' | 'decide' | 'outcome' | 'ending' | 'history';

/** One thing the player decided: an option, or an order they typed. */
export type Step = { scene: string; option?: string; text?: string };

/** What the player could see change: the difference between two sets of readings. */
export type Delta = { label: string; by: number; unit?: string };

export type Game = {
  ep: Episode;
  phase: Phase;
  idx: number;
  meters: Meters;
  flags: Flags;
  picked: Record<string, Option>;
  /** Everything decided so far, in order. Enough to replay the game: see save.ts. */
  trail: Step[];
  notes: string[];
  outcome?: {
    text: string;
    shots?: Beat[];
    deltas: Delta[];
    end?: string;
    /** For advice: who had to act on it, and whether they did. */
    verdict?: { who: string; heeded: boolean; line: string };
  };
  ending?: string;
  freeUsed: boolean;
  freeReply?: { who: string; text: string; deltas: Delta[] };
};

export const newGame = (ep: Episode, phase: Phase = 'title'): Game => ({
  ep,
  phase,
  idx: -1,
  meters: Object.fromEntries(ep.meters.map((d) => [d.key, d.start])),
  flags: {},
  picked: {},
  trail: [],
  notes: [],
  freeUsed: false,
});

function applyFx(ep: Episode, m: Meters, fx: Fx): Meters {
  const next = { ...m };
  for (const d of ep.meters) {
    const by = fx[d.key];
    if (by) next[d.key] = Math.max(0, Math.min(d.max ?? 100, m[d.key] + by));
  }
  return next;
}

export const readings = (ep: Episode, m: Meters, f: Flags): Reading[] => [ep.hero(m, f), ...ep.gauges(m, f)];

function diff(before: Reading[], after: Reading[]): Delta[] {
  return after
    .map((a) => ({
      label: a.delta?.label ?? a.label,
      unit: a.unit,
      by: (a.value - (before.find((b) => b.key === a.key)?.value ?? a.value)) / (a.delta?.per ?? 1),
    }))
    .filter((d) => d.by !== 0 && Math.abs(d.by) < 400);
}

/** Move to the next playable scene at or after `from`, applying the passage of time. */
export function enter(g: Game, from: number): Game {
  const { ep } = g;
  let idx = from;
  while (idx < ep.scenes.length && ep.scenes[idx].skip?.(g.flags, g.meters)) idx++;
  if (idx >= ep.scenes.length) return { ...g, phase: 'ending', ending: ep.final(g.meters, g.flags) };

  const arrived = ep.onEnter?.(ep.scenes[idx], g.meters, g.flags) ?? { meters: g.meters, flags: g.flags, notes: [] };
  const base: Game = { ...g, idx, ...arrived, outcome: undefined, freeUsed: false, freeReply: undefined };
  const end = ep.lost(base.meters, base.flags);
  return end ? { ...base, phase: 'ending', ending: end } : { ...base, phase: ep.scenes[idx].cold ? 'beats' : 'card' };
}

export function choose(g: Game, opt: Option): Game {
  const { ep } = g;

  // Advice has to be acted on by someone else. If the player's standing is too low, it isn't.
  const follow = opt.follow;
  const heeded = !follow || (ep.followScore?.(g.meters, g.flags) ?? 0) >= follow.needs;
  const fx = heeded ? opt.fx : follow!.failFx;
  const set = heeded ? opt.set : { ...opt.set, ...follow!.failSet };
  const outcome = heeded ? opt.outcome : follow!.failOutcome;

  const flags = { ...g.flags, ...set };
  let meters = applyFx(ep, g.meters, fx);
  meters = ep.afterChoice?.({ m: g.meters, f: g.flags }, { m: meters, f: flags }) ?? meters;
  return {
    ...g,
    meters,
    flags,
    picked: { ...g.picked, [ep.scenes[g.idx].id]: opt },
    trail: [...g.trail, { scene: ep.scenes[g.idx].id, option: opt.id }],
    outcome: {
      text: typeof outcome === 'function' ? outcome(meters, flags) : outcome,
      shots: heeded ? opt.shots : undefined,
      deltas: diff(readings(ep, g.meters, g.flags), readings(ep, meters, flags)),
      end: heeded ? opt.end : undefined,
      verdict: follow ? { who: follow.who, heeded, line: heeded ? follow.pass : follow.fail } : undefined,
    },
    freeReply: undefined,
    phase: 'outcome',
  };
}

export function afterOutcome(g: Game): Game {
  const end = g.outcome?.end ?? g.ep.lost(g.meters, g.flags);
  if (end) return { ...g, phase: 'ending', ending: end };
  return enter(g, g.idx + 1);
}

const OFF_LIMITS = /\b(kill|murder|assassinat|riot|bomb|shoot|torture|muslim|hindu|sikh|christian|caste)\b/i;

/**
 * "Do something else" box. In this prototype there is no language model behind it:
 * typed orders are matched against each episode's pre-authored cases.
 */
export function freeText(g: Game, input: string): Game {
  const { ep } = g;
  if (OFF_LIMITS.test(input))
    return {
      ...g,
      freeReply: {
        who: 'Rewindo',
        text: 'That is outside what this episode will simulate. Choose from the options on the file.',
        deltas: [],
      },
    };
  const hit = ep.free.find((c) => c.match.test(input));
  if (!hit) return { ...g, freeReply: { ...ep.fallback, deltas: [] } };
  const meters = applyFx(ep, g.meters, hit.fx);
  return {
    ...g,
    meters,
    trail: [...g.trail, { scene: ep.scenes[g.idx].id, text: input }],
    freeUsed: true,
    freeReply: {
      who: hit.who,
      text: hit.text,
      deltas: diff(readings(ep, g.meters, g.flags), readings(ep, meters, g.flags)),
    },
  };
}
