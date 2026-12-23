/**
 * Which episodes appear on the site.
 *
 * Set an episode to `false` to take it off the title screen. Its code, script and history stay
 * in the repository, and nothing else needs to change. Push to `main` and the live site updates.
 *
 * An episode that is not listed here is hidden. New episodes therefore stay off the live site
 * until someone deliberately switches them on.
 *
 * To see hidden episodes while working on them, open the site with `?preview` at the end of the
 * address, for example http://localhost:5173/?preview. They are marked "Draft".
 */
export const EPISODE_FLAGS: Record<string, boolean> = {
  '1991': true, // 01 · Two Weeks of Dollars
  '1975': true, // 02 · The Midnight Proclamation
  '1983': true, // 03 · One Hundred and Eighty-Three
  '1946': false, // 04 · The Chair Nobody Took. Off until historian review: see its script, section 9.
  '1962': false, // 05 · Look Again. Off: one test scene of the full episode, and facts still to check.
};
