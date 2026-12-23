// Episode 05 — Look Again. So far this is one scene of it: the conning tower, playable on its own.
// Content source: episodes/1962-look-again.md. All dialogue is dramatised.

import type { Episode, Scene } from './types';

const SCENES: Scene[] = [
  {
    id: 's5',
    num: 'V',
    title: 'The Tower',
    date: '27 October 1962, 20:50',
    place: 'Submarine B-59 · The Sargasso Sea',
    env: 'tower',
    cold: true,
    beats: () => [
      { text: 'Air.', cue: 'hatch' },
      { text: 'You had forgotten there were stars.', cue: 'stars' },
      { who: 'Signalman', text: 'Aircraft!', cue: 'plane' },
      { text: '[ cannon fire ]  [ splashes, to the left ]', cue: 'white' },
      { who: 'Savitsky', text: 'Dive! Dive!', cue: 'white' },
    ],
    advisors: () => [],
    holdCue: 'blind',
    prompt: 'You are blinded. The captain has ordered a dive. What do you shout?',
    timer: { seconds: 5, fallback: 'A' },
    options: () => [
      {
        id: 'A',
        label: '“Get below!”',
        short: 'Followed him down',
        fx: {},
        set: { tower: 'dived' },
        outcome: 'The hatch slams. Everyone is looking at the captain. “They opened fire,” he says.',
        shots: [{ who: 'Savitsky', text: 'They opened fire.', cue: 'dive' }],
        end: 'quiet',
      },
      {
        id: 'B',
        label: '“Look again!”',
        short: 'Looked again',
        fx: {},
        set: { tower: 'looked' },
        outcome: '“They’re missing us. Valentin, they’re missing us on purpose.” He blinks. He sees it. “They’re talking.”',
        shots: [
          { who: 'You', text: 'They’re missing us. Valentin, they’re missing us on purpose.', cue: 'turn' },
          { who: 'Savitsky', text: '…They’re talking.', cue: 'lamp' },
        ],
        end: 'knew',
      },
    ],
  },
];

export const E1962: Episode = {
  id: '1962',
  num: '05',
  year: '1962',
  title: 'Look Again',
  you: 'Vasily Arkhipov',
  short: 'Arkhipov',
  hook: 'A Soviet submarine, one nuclear torpedo, and five seconds to decide what you just saw.',
  begin: 'Open the hatch',
  duration: '1 minute',
  shareLine: 'Submarine B-59. Five seconds.',
  decideHead: 'On the tower',
  stamp: 'Shouted',
  speakers: {},
  bare: true,

  briefing: [
    { text: '27 October 1962. The Cuban missile crisis. You are Vasily Arkhipov, an officer aboard the Soviet submarine B-59.', cue: 'below' },
    { text: 'American ships have hunted you all day. Explosions against the hull. No word from Moscow. Now the air has run out, and you have to go up.', cue: 'below' },
    { text: 'The captain, Valentin Savitsky, thinks the war may already have started. One of your torpedoes is nuclear.', cue: 'below' },
  ],
  meters: [],
  hero: () => ({ key: 'none', label: '', value: 0, danger: false }),
  gauges: () => [],
  pressure: () => 0.3,

  scenes: SCENES,
  lost: () => undefined,
  final: (_m, f) => (f.tower === 'looked' ? 'knew' : 'quiet'),

  endings: {
    knew: {
      title: 'Nobody Knew',
      env: 'tower',
      text: () => [
        'The destroyers are still there in the morning. So is everything else.',
        'At home, an admiral says they had not expected you back alive.',
        'You don’t talk about it. For thirty-five years, almost nobody asks.',
      ],
    },
    quiet: {
      title: 'Quiet',
      env: 'tower',
      cue: 'quiet',
      silent: true,
      text: () => [
        'A click. A long push of air. The boat shivers, and is lighter.',
        'The radio operator turns the dial. Where there was a dance band, there is hiss.',
        'They had been trying to say hello.',
      ],
    },
  },

  history: [
    {
      decision: 'On the tower',
      scenes: ['s5'],
      real: 'By one account, saw that the Americans were signalling and called the captain back. The man who told it commanded another submarine, and was not there.',
      realShort: 'Arkhipov looked again',
      match: (f) => f.tower === 'looked',
    },
  ],
  afterwards:
    'The story people tell is a vote: three officers under water, two for firing, one against. Vadim Orlov, who was aboard, did describe the captain ordering the nuclear torpedo made ready below, then calming down after talking to Arkhipov and the political officer. He did not describe a vote. Ryurik Ketov, who commanded another boat in the brigade, said the danger came on the surface: the light, the order to dive, a signalman blocking the ladder, and Arkhipov calling the captain back. Arkhipov spoke of it in public in 1997. He described the light and the shells, and said a captain might have dived without thinking, and that would have been war. He did not say what he himself had done. We built the tower because we think it fits the evidence best. We could be wrong.',
  otherView:
    'It is possible to argue that the danger has been exaggerated. No order to fire is known to have reached the torpedo room, no document from 1962 that we know of mentions one, and the accounts were given decades later. Others answer that the men had every reason to keep quiet. Diving would not have led to a launch by itself: this scene shows the worst case, not the only one.',

  free: [],
  fallback: { who: 'Savitsky', text: 'There is no time.' },
};
