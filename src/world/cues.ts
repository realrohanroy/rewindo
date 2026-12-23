/**
 * The staged shots a line of story can ask for, kept apart from the 3D code so the page can time
 * them without loading it. `seconds` is how long a shot runs before the story moves on by itself;
 * `hold` shots wait for the player.
 */
export const SHOTS: Record<string, { seconds: number; hold?: boolean }> = {
  richards: { seconds: 6 },
  pull: { seconds: 4.4 },
  skier: { seconds: 4.6 },
  hang: { seconds: 0, hold: true },
  catch: { seconds: 5.2 },
  roar: { seconds: 0, hold: true },
  drop: { seconds: 5.2 },
  beaten: { seconds: 0, hold: true },
  // Submarine B-59: see tower.ts.
  below: { seconds: 0, hold: true },
  hatch: { seconds: 6.4 },
  stars: { seconds: 6.6 },
  plane: { seconds: 3.7 },
  white: { seconds: 2.6 },
  blind: { seconds: 0, hold: true },
  turn: { seconds: 6 },
  lamp: { seconds: 7 },
  dive: { seconds: 5.6 },
  quiet: { seconds: 0, hold: true },
};
