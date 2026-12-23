import * as THREE from 'three';
import { sea, sky, surf } from './fx';
import { box, cyl, dust, glow, light, M, shell, table, TABLE_TOP, windowBeam, type Room } from './rooms';

/**
 * The one empty chair that appears in every room of Episode 04, lit a little more than anything
 * else. Nobody sits in it.
 */
function emptyChair(g: THREE.Object3D, x: number, z: number, turn: number, wood = 0x6a4a2c) {
  const chair = new THREE.Group();
  chair.position.set(x, 0, z);
  chair.rotation.y = turn;
  const m = M(wood, { roughness: 0.6 });
  box(chair, 0.46, 0.04, 0.46, m, 0, 0.46, 0);
  box(chair, 0.46, 0.56, 0.04, m, 0, 0.76, -0.21);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(chair, 0.04, 0.46, 0.04, m, sx * 0.2, 0.23, sz * 0.2);
  g.add(chair);

  const spot = new THREE.SpotLight(0xfff0d0, 14, 7, 0.32, 0.9, 1.4);
  spot.position.set(x, 2.7, z + 0.6);
  spot.target.position.set(x, 0.5, z);
  g.add(spot, spot.target);
}

/** A box charkha: a flat wooden case with a drive wheel that turns. Returns the wheel. */
function spinningWheel(g: THREE.Object3D, x: number, z: number) {
  const wood = M(0x8a6238, { roughness: 0.7 });
  box(g, 0.52, 0.04, 0.26, wood, x, 0.03, z);
  const wheel = new THREE.Group();
  wheel.position.set(x - 0.14, 0.2, z);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 8, 28), wood);
  wheel.add(rim);
  for (let i = 0; i < 4; i++) box(wheel, 0.29, 0.012, 0.012, wood, 0, 0, 0).rotation.z = (i * Math.PI) / 4;
  g.add(wheel);
  cyl(g, 0.012, 0.012, 0.3, wood, x - 0.14, 0.11, z + 0.04);
  cyl(g, 0.005, 0.005, 0.16, M(0x3a3632), x + 0.2, 0.1, z).rotation.z = 1.2;
  // A hank of spun cotton.
  box(g, 0.1, 0.05, 0.08, M(0xf2efe6, { roughness: 1 }), x + 0.16, 0.075, z + 0.02);
  return wheel;
}

/** Gandhi's room: whitewash, a coir mat, a lantern, a barred window. Used by day, by night, and damaged. */
function room(opts: { night?: boolean; damaged?: boolean; floor: string[] }): Room {
  const { night, damaged } = opts;
  const g = new THREE.Group();
  shell(g, {
    w: 6.4,
    h: 2.9,
    back: -3.1,
    wall: damaged ? 0xa89c84 : 0xd6cdb6,
    floor: 0x7d6c54,
    ground: 'plaster',
    ceil: 0xc2b89e,
  });
  box(g, 3.6, 0.02, 3.0, surf('cloth', 0xb4955c, { roughness: 1 }), 0, 0.01, -0.1);
  for (let i = -5; i <= 5; i++) box(g, 3.6, 0.004, 0.02, M(0x96793f), 0, 0.024, -0.1 + i * 0.27);

  // In front of you: the wheel, and a sheet of paper.
  const wheel = spinningWheel(g, 0.62, 0.25);
  box(g, 0.24, 0.004, 0.32, M(0xf0e8d2, { roughness: 0.95 }), -0.05, 0.03, 0.42).rotation.y = 0.08;
  cyl(g, 0.005, 0.005, 0.13, M(0x2a2420), 0.14, 0.036, 0.44).rotation.set(Math.PI / 2, 0, 0.4);

  // A low writing desk and a clay water pot.
  box(g, 0.74, 0.26, 0.4, M(0x6a4a2c), -1.25, 0.13, 0.35);
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), M(0x9a5a3a, { roughness: 0.9 }));
  pot.position.set(-2.6, 0.2, -2.5);
  pot.scale.y = 1.1;
  g.add(pot);
  cyl(g, 0.09, 0.11, 0.08, M(0x9a5a3a, { roughness: 0.9 }), -2.6, 0.44, -2.5);

  // The barred window.
  const sky = night ? 0x26324e : 0xf1ecdc;
  box(g, 1.2, 1.1, 0.02, glow(sky), -1.5, 1.7, -3.06);
  for (let i = 0; i < 5; i++) cyl(g, 0.014, 0.014, 1.1, M(0x2a2420), -1.98 + i * 0.24, 1.7, -3.02);
  if (damaged) {
    // Broken shutters and a string cot.
    box(g, 0.5, 1.0, 0.03, M(0x4a3a2a), -1.0, 1.55, -3.0).rotation.z = 0.25;
    box(g, 1.8, 0.05, 0.8, M(0xc9b88a, { roughness: 1 }), 2.0, 0.36, -1.4);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.03, 0.03, 0.36, M(0x5a4028), 2.0 + sx * 0.85, 0.18, -1.4 + sz * 0.36);
    box(g, 1.4, 0.9, 0.012, M(0x3a3028), 0.6, 1.3, -3.04).rotation.z = -0.05; // a scorch mark
  }

  windowBeam(g, -1.5, 1.75, -3.0, 1.1, 1.0, night ? 0x86a0dc : 0xfff0cc, night ? 0.1 : 0.07, 0.7);
  dust(g, night ? 0xffc890 : 0xfff0d0, night ? 0.4 : 0.55);
  // A door, and the chair beside it.
  box(g, 0.95, 2.05, 0.03, M(night ? 0x14100c : 0x4a3a2a), 2.2, 1.03, -3.05);
  emptyChair(g, 1.55, -2.5, -0.5);

  // The lantern.
  cyl(g, 0.06, 0.07, 0.03, M(0x3a3028), -0.55, 0.015, -0.25);
  cyl(
    g,
    0.045,
    0.045,
    0.13,
    new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffa040, emissiveIntensity: night ? 3.2 : 0.2 }),
    -0.55,
    0.1,
    -0.25,
  );
  cyl(g, 0.05, 0.02, 0.05, M(0x3a3028), -0.55, 0.19, -0.25);
  const flame = light(g, new THREE.PointLight(0xffb060, night ? 4.2 : 0.6, 8, 1.6), -0.55, 0.3, -0.25) as THREE.PointLight;

  if (night) {
    g.add(new THREE.HemisphereLight(0x4a4f66, 0x0a0806, 0.35));
    light(g, new THREE.PointLight(0x7f9fdc, 2.5, 6, 1.6), -1.5, 1.8, -2.5);
  } else {
    g.add(new THREE.HemisphereLight(0xfff3dc, 0x5a4a34, 0.95));
    light(g, new THREE.PointLight(0xfff4d8, 9, 9, 1.5), -1.5, 1.8, -2.4);
  }
  const fill = light(g, new THREE.DirectionalLight(night ? 0xffc890 : 0xfff0d8, night ? 0.35 : 0.7), 0.4, 1.6, 2.6) as THREE.DirectionalLight;
  fill.target.position.set(0, 0.9, -1);
  g.add(fill.target);

  return {
    group: g,
    background: night ? 0x06050a : 0x1a140c,
    fog: night ? 0x06050a : 0x2a2014,
    noTable: true,
    floor: opts.floor,
    // You are cross-legged on the mat, looking up at anyone in a chair.
    lift: -0.4,
    lookLift: -0.12,
    tick: (t) => {
      wheel.rotation.z = t * 1.6;
      if (night) flame.intensity = 4.2 + Math.sin(t * 9) * 0.4 + Math.sin(t * 2.3) * 0.5;
    },
  };
}

const ON_THE_FLOOR = ['azad', 'manu', 'ghaffar'];

export const ashram = (): Room => room({ floor: ON_THE_FLOOR });
export const ashramnight = (): Room => room({ night: true, floor: ON_THE_FLOOR });
export const beliaghata = (): Room => room({ night: true, damaged: true, floor: ['manu'] });

/* ---------- verandah: Bombay, the sea, a table of cane chairs ---------- */

export function verandah(): Room {
  const g = new THREE.Group();
  box(g, 9, 0.1, 9, surf('stone', 0xb9ab8e, { roughness: 0.6 }), 0, -0.05, -0.5);
  box(g, 9, 0.2, 9, surf('plaster', 0xd8cdb2), 0, 3.3, -0.5).userData.noCast = true;
  // The sea beyond the balustrade.
  const water = sea(460, 260, 0x2c5668, 0x7fb0ba, 0xc3d6e0);
  water.position.set(0, -2.5, -134);
  g.add(water, sky(0x6f9fc8, 0xc3d6e0));
  for (let x = -4.2; x <= 4.21; x += 0.3) cyl(g, 0.035, 0.05, 0.75, M(0xe9e2d0), x, 0.38, -3.6);
  box(g, 8.8, 0.09, 0.2, M(0xe9e2d0), 0, 0.8, -3.6);
  for (const x of [-4.3, -1.5, 1.5, 4.3]) cyl(g, 0.16, 0.18, 3.3, M(0xe9e2d0), x, 1.65, -3.6);
  // Half-drawn shutters at either end.
  for (const s of [-1, 1]) {
    box(g, 0.08, 3.2, 3.2, M(0x3e5a4a), s * 4.4, 1.6, -1.6);
    for (let i = 0; i < 12; i++) box(g, 0.1, 0.04, 3.0, M(0x2e4638), s * 4.36, 0.5 + i * 0.22, -1.6);
  }

  table(g, 0xb08a52, 0x8a6a3c);
  // The statement, typed, and a pen.
  box(g, 0.3, 0.008, 0.4, M(0xf0e8d2, { roughness: 0.95 }), 0.02, TABLE_TOP + 0.006, 0.25).rotation.y = -0.05;
  for (let i = 0; i < 8; i++) box(g, 0.22, 0.001, 0.006, M(0x3a3632), 0.02, TABLE_TOP + 0.012, 0.1 + i * 0.035);
  cyl(g, 0.006, 0.006, 0.15, M(0x14110f, { roughness: 0.3 }), 0.3, TABLE_TOP + 0.012, 0.3).rotation.set(Math.PI / 2, 0, 0.6);
  emptyChair(g, 2.4, -1.6, -0.9, 0xb08a52);

  // A ceiling fan.
  const fan = new THREE.Group();
  fan.position.set(0, 3.0, -0.3);
  cyl(fan, 0.09, 0.09, 0.07, M(0xd8cfb8), 0, 0, 0);
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Group();
    arm.rotation.y = (i * Math.PI * 2) / 3;
    box(arm, 0.9, 0.012, 0.14, M(0xd8cfb8), 0.55, 0, 0);
    fan.add(arm);
  }
  g.add(fan);

  g.add(new THREE.HemisphereLight(0xeaf2f8, 0x8a7a5a, 1.15));
  const sun = light(g, new THREE.DirectionalLight(0xfff4dc, 1.9), 6, 8, -10) as THREE.DirectionalLight;
  sun.target.position.set(0, 1, 0);
  g.add(sun.target);
  const fill = light(g, new THREE.DirectionalLight(0xfff6e6, 0.8), -0.5, 2.2, 2.6) as THREE.DirectionalLight;
  fill.target.position.set(0, 1.1, -1);
  g.add(fill.target);

  return {
    group: g,
    background: 0xc3d6e0,
    fog: 0xc3d6e0,
    fogDensity: 0.006,
    tick: (t) => {
      fan.rotation.y = t * 5;
    },
  };
}

/* ---------- viceroy: the Viceroy's study. Red carpet, gilt, and a desk with someone behind it ---------- */

export function viceroy(): Room {
  const g = new THREE.Group();
  shell(g, { w: 8.4, h: 3.8, back: -4.2, wall: 0xcbb98f, floor: 0x7a1c1e, ceil: 0xe2d8bd, ground: 'cloth' });
  box(g, 8.4, 1.1, 0.04, M(0x5a3a22), 0, 0.55, -4.17);
  const gilt = M(0xc9a040, { roughness: 0.35, metalness: 0.6 });
  box(g, 8.4, 0.06, 0.05, gilt, 0, 1.13, -4.16);

  // Tall windows with heavy curtains.
  for (const x of [-2.6, 2.6]) {
    box(g, 1.4, 2.5, 0.02, glow(0xfff4d6, 1.45), x, 2.25, -4.16);
    box(g, 0.05, 2.5, 0.05, M(0xe9e2d0), x, 2.25, -4.12);
    box(g, 1.4, 0.05, 0.05, M(0xe9e2d0), x, 2.25, -4.12);
    for (const s of [-1, 1]) box(g, 0.42, 2.9, 0.12, M(0x8a1f24, { roughness: 1 }), x + s * 0.9, 2.15, -4.08);
    box(g, 2.3, 0.22, 0.16, gilt, x, 3.62, -4.08);
    light(g, new THREE.PointLight(0xfff0cc, 6, 10, 1.5), x, 2.4, -3.4);
  }
  for (const x of [-2.6, 2.6]) windowBeam(g, x, 2.3, -4.0, 1.3, 2.2, 0xffe6b0, 0.022, x * -0.2);
  dust(g, 0xffe8c0, 0.45);
  // A crest on the wall between them.
  cyl(g, 0.34, 0.34, 0.04, gilt, 0, 2.7, -4.14).rotation.x = Math.PI / 2;
  cyl(g, 0.22, 0.22, 0.05, M(0x8a1f24), 0, 2.7, -4.13).rotation.x = Math.PI / 2;

  table(g, 0x3a2416, 0x2a180e, 0x2c4636);
  // The Viceroy's desk: a blotter, an inkstand, a lamp.
  box(g, 0.5, 0.01, 0.36, M(0x243a2e), 0, TABLE_TOP + 0.012, -0.28);
  box(g, 0.2, 0.05, 0.1, gilt, -0.55, TABLE_TOP + 0.03, -0.3);
  cyl(g, 0.05, 0.07, 0.3, gilt, 1.1, TABLE_TOP + 0.15, -0.2);
  cyl(
    g,
    0.1,
    0.16,
    0.18,
    new THREE.MeshStandardMaterial({ color: 0xe6d6a8, emissive: 0xffc870, emissiveIntensity: 0.7 }),
    1.1,
    TABLE_TOP + 0.38,
    -0.2,
  );

  // A chandelier.
  const drops = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), glow(0xfff0c8, 2.2));
  drops.position.set(0, 3.3, -0.6);
  drops.scale.y = 0.6;
  g.add(drops);
  cyl(g, 0.012, 0.012, 0.4, gilt, 0, 3.6, -0.6);
  light(g, new THREE.PointLight(0xffe2b0, 9, 12, 1.5), 0, 3.0, -0.6);

  g.add(new THREE.HemisphereLight(0xfff0d6, 0x4a1a18, 0.6));
  const fill = light(g, new THREE.DirectionalLight(0xfff2dd, 0.8), -0.6, 2.2, 2.6) as THREE.DirectionalLight;
  fill.target.position.set(0, 1.1, -1);
  g.add(fill.target);

  // You have been given a low armchair. You still look up at the man behind the desk.
  return { group: g, background: 0x1a0c0a, fog: 0x2a1410, fogDensity: 0.05, lift: -0.18, lookLift: -0.04, tick: () => {} };
}
