import { describe, expect, it } from 'vitest';
import { afterOutcome, choose, enter, newGame, type Game } from '../src/engine';
import { E1946 } from '../src/episodes/e1946';
import { E1962 } from '../src/episodes/e1962';
import { E1975 } from '../src/episodes/e1975';
import { E1983 } from '../src/episodes/e1983';
import { E1991 } from '../src/episodes/e1991';
import { replay } from '../src/save';
import { SHOTS } from '../src/world/cues';

const BAD = /undefined|NaN|\[object/;

/** Every possible sequence of choices, from the first scene to an ending. Each step's own checks run on the way. */
function walk(g: Game, visit: { scene: (g: Game) => void; end: (g: Game) => void }) {
  if (g.phase === 'ending') return visit.end(g);
  visit.scene(g);
  for (const o of g.ep.scenes[g.idx].options(g.flags, g.meters)) walk(afterOutcome(choose(g, o)), visit);
}

describe.each([E1991, E1975, E1983, E1946, E1962])('$year $title', (ep) => {
  const problems = new Set<string>();
  const reached = new Set<string>();
  const ends: Game[] = [];
  const text = (where: string, t: string | undefined) => {
    if (!t || BAD.test(t)) problems.add(`${where}: bad text ${JSON.stringify(t)}`);
  };

  walk(enter(newGame(ep, 'briefing'), 0), {
    scene: (g) => {
      const s = ep.scenes[g.idx];
      const advisors = s.advisors(g.flags, g.meters);
      const options = s.options(g.flags, g.meters);
      if (advisors.length > 3) problems.add(`${s.id}: only three advisors can be seated`);
      if (!options.length) problems.add(`${s.id}: no options`);
      if (new Set(options.map((o) => o.id)).size !== options.length) problems.add(`${s.id}: duplicate option ids`);
      if (s.timer && !options.some((o) => o.id === s.timer!.fallback)) problems.add(`${s.id}: timer has no fallback option`);
      for (const b of s.beats(g.flags, g.meters)) {
        text(s.id, b.text);
        if (b.cue && !SHOTS[b.cue]) problems.add(`${s.id}: unknown shot ${b.cue}`);
      }
      for (const a of advisors) text(`${s.id} ${a.id}`, a.text);
      for (const o of options) {
        const c = choose(g, o);
        text(`${s.id}${o.id} label`, o.label);
        text(`${s.id}${o.id} outcome`, c.outcome!.text);
        for (const [k, v] of Object.entries(c.meters)) if (!Number.isFinite(v)) problems.add(`${s.id}${o.id}: ${k} is ${v}`);
      }
    },
    end: (g) => {
      reached.add(g.ending!);
      ends.push(g);
      if (!ep.endings[g.ending!]) return void problems.add(`missing ending ${g.ending}`);
      for (const t of ep.endings[g.ending!].text(g.flags, g.meters)) text(`ending ${g.ending}`, t);
    },
  });

  it('has no broken text, options or numbers on any path', () => expect([...problems]).toEqual([]));

  it('can reach every ending', () => expect([...reached].sort()).toEqual(Object.keys(ep.endings).sort()));

  it('compares every decision with the real one', () => {
    for (const row of ep.history) for (const id of row.scenes) expect(ep.scenes.map((s) => s.id)).toContain(id);
  });

  it('resumes any finished path to the same place', () => {
    for (const g of ends) {
      const again = replay(ep, g.trail);
      expect(again?.ending).toBe(g.ending);
      expect(again?.meters).toEqual(g.meters);
    }
  });

  it('refuses a save that no longer fits', () => {
    expect(replay(ep, [{ scene: 'gone', option: 'A' }])).toBeNull();
    expect(replay(ep, [{ scene: ep.scenes[0].id, option: 'Z' }])).toBeNull();
  });
});
