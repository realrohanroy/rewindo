import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sound } from '../audio';
import { sea, surf, time } from './fx';
import { Player } from './player';
import { box, cyl, glow, light, M, rng, type Room } from './rooms';
import type { Action, Rig } from './shots';

/*
 * The bridge of submarine B-59, on the surface at night, 27 October 1962. No moon.
 * The bridge floor is y = 0 and the sea is SEA metres below it. The bow points towards -z, port is -x.
 */

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mix = THREE.MathUtils.lerp;
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => THREE.MathUtils.smootherstep(t, 0, 1);

const SEA = -6;
/** The hatch in the bridge floor, and the ladder trunk under it. */
const HATCH = V(0.25, 0, -0.35);
const EYE = V(0, 1.68, 1.0);
/** The compartment below is a separate set, well out of sight. */
const BELOW = V(0, -60, 0);
/** The destroyer that signals. */
const CALLER = V(-66, SEA, -82);

/* ---------- lights in the dark: stars, portholes and lamps, each a soft dot that never drops below a pixel ---------- */

type Dot = { at: THREE.Vector3; color: number; px: number; boost?: number };

function dots(list: Dot[]) {
  const geo = new THREE.BufferGeometry();
  const c = new THREE.Color();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap((d) => d.at.toArray()), 3));
  geo.setAttribute('tint', new THREE.Float32BufferAttribute(list.flatMap((d) => c.setHex(d.color).multiplyScalar(d.boost ?? 1).toArray()), 3));
  geo.setAttribute('px', new THREE.Float32BufferAttribute(list.map((d) => d.px), 1));
  const power = { value: 1 };
  const grow = { value: 1 };
  const points = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uPower: power, uGrow: grow, uRatio: { value: Math.min(window.devicePixelRatio, 1.75) } },
      vertexShader: `attribute vec3 tint; attribute float px; uniform float uRatio; uniform float uGrow; varying vec3 vC;
        void main() { vC = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); gl_PointSize = px * uRatio * uGrow; }`,
      fragmentShader: `uniform float uPower; varying vec3 vC;
        void main() { float d = length( gl_PointCoord - 0.5 ) * 2.0; float a = pow( max( 1.0 - d, 0.0 ), 2.2 ); gl_FragColor = vec4( vC * a * uPower, 1.0 );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  points.frustumCulled = false;
  return { points, power, grow };
}

function stars() {
  const r = rng(1962);
  const list: Dot[] = [];
  // A band of fainter stars crosses the sky, with the rest scattered evenly.
  const pole = V(0.5, 0.35, 0.8).normalize();
  while (list.length < 2600) {
    const d = V(r() * 2 - 1, r(), r() * 2 - 1);
    if (d.lengthSq() > 1 || d.lengthSq() < 0.01) continue;
    d.normalize();
    const band = Math.exp(-((d.dot(pole) / 0.17) ** 2));
    if (r() > 0.28 + band) continue;
    const mag = r() ** 7;
    list.push({ at: d.multiplyScalar(300), color: [0xffffff, 0xcfdcff, 0xffe6c4][Math.floor(r() * 3)], px: 2.2 + mag * 4.5, boost: (0.35 + mag * 2.4) * clamp01(d.y / 22) });
  }
  return dots(list).points;
}

/** A gradient that is a shade lighter at the horizon, so ships stand out against it. */
function nightSky() {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(330, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `varying vec3 vD; void main() { float up = max( normalize( vD ).y, 0.0 );
        gl_FragColor = vec4( mix( vec3( 0.024, 0.042, 0.07 ), vec3( 0.003, 0.005, 0.012 ), pow( up, 0.45 ) ), 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  );
  mesh.renderOrder = -2;
  mesh.userData.noShadow = true;
  return mesh;
}

/* ---------- a searchlight beam you can see from the side ---------- */

function beam(length: number, r0: number, r1: number, strength: number) {
  const geo = new THREE.CylinderGeometry(r1, r0, length, 28, 1, true);
  geo.translate(0, length / 2, 0);
  geo.rotateX(Math.PI / 2); // points along +z
  const power = { value: strength };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uPower: power },
      vertexShader: `varying float vL; varying vec3 vN; varying vec3 vE;
        void main() { vL = uv.y; vN = normalMatrix * normal; vec4 mv = modelViewMatrix * vec4( position, 1.0 ); vE = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uPower; varying float vL; varying vec3 vN; varying vec3 vE;
        void main() { float f = pow( abs( dot( normalize( vN ), normalize( vE ) ) ), 2.0 ); gl_FragColor = vec4( vec3( 0.86, 0.93, 1.0 ) * f * pow( 1.0 - vL, 1.6 ) * uPower, 1.0 ); }`,
    }),
  );
  mesh.userData.noShadow = true;
  mesh.frustumCulled = false;
  return { mesh, power };
}

/* ---------- light lying on the water in a broken path towards you ---------- */

function glitter(from: THREE.Vector3, to: THREE.Vector3, width: number, color: number, strength: number) {
  const len = Math.hypot(to.x - from.x, to.z - from.z);
  const geo = new THREE.PlaneGeometry(width, len);
  geo.rotateX(-Math.PI / 2);
  const power = { value: strength };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: time, uColor: { value: new THREE.Color(color) }, uPower: power, uLen: { value: len } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uPower; uniform float uLen; varying vec2 vUv;
        float h( vec2 p ) { p = fract( p * vec2( 123.34, 345.45 ) ); p += dot( p, p + 34.345 ); return fract( p.x * p.y ); }
        float n( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + vec2( 1, 1 ) ), f.x ), f.y ); }
        void main() {
          float side = 1.0 - abs( vUv.x * 2.0 - 1.0 );
          float s = n( vec2( vUv.x * 5.0, vUv.y * uLen * 0.75 + uTime * 1.1 ) ) * 0.6 + n( vec2( vUv.x * 11.0 + 4.0, vUv.y * uLen * 1.7 - uTime * 0.8 ) ) * 0.4;
          float ends = smoothstep( 0.0, 0.3, vUv.y ) * smoothstep( 1.0, 0.94, vUv.y );
          gl_FragColor = vec4( uColor * smoothstep( 0.52, 0.8, s ) * pow( side, 1.5 ) * ends * uPower, 1.0 );
        }`,
    }),
  );
  mesh.position.set((from.x + to.x) / 2, SEA + 0.85, (from.z + to.z) / 2);
  mesh.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
  mesh.userData.noShadow = true;
  return { mesh, power };
}

/* ---------- spray: a row of columns thrown up one after another, or drips through the hatch ---------- */

function spray(o: { bases: THREE.Vector3[]; per: number; gap: number; spread: number; up: [number, number]; px: number; floor: number }) {
  const r = rng(59);
  const p: number[] = [];
  const v: number[] = [];
  const d: number[] = [];
  o.bases.forEach((b, i) => {
    for (let k = 0; k < o.per; k++) {
      const a = r() * Math.PI * 2;
      const s = Math.sqrt(r()) * o.spread;
      const rise = r();
      p.push(b.x, b.y, b.z);
      v.push(Math.cos(a) * s * (1.2 - rise * 0.8), mix(o.up[0], o.up[1], rise), Math.sin(a) * s * (1.2 - rise * 0.8));
      d.push(i * o.gap + r() * 0.08);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  geo.setAttribute('vel', new THREE.Float32BufferAttribute(v, 3));
  geo.setAttribute('delay', new THREE.Float32BufferAttribute(d, 1));
  const start = { value: -999 };
  const lit = { value: 0.3 };
  const points = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: time, uStart: start, uLit: lit, uPx: { value: o.px }, uFloor: { value: o.floor } },
      vertexShader: `attribute vec3 vel; attribute float delay; uniform float uTime; uniform float uStart; uniform float uPx; uniform float uFloor; varying float vA;
        void main() {
          float t = uTime - uStart - delay; vec3 q = position + vel * t + vec3( 0.0, -4.9 * t * t, 0.0 );
          float mist = step( 0.86, fract( delay * 913.7 ) );
          vA = t < 0.0 || t > 4.0 || q.y < uFloor ? 0.0 : mix( 0.42, 0.13, mist );
          vec4 mv = modelViewMatrix * vec4( q, 1.0 ); gl_Position = projectionMatrix * mv; gl_PointSize = vA > 0.0 ? clamp( uPx * ( 0.6 + 0.5 * t ) * mix( 0.8, 5.0, mist ) / max( -mv.z, 0.3 ), 1.0, 90.0 ) : 0.0;
        }`,
      fragmentShader: `uniform float uLit; varying float vA; void main() { if ( vA <= 0.0 ) discard; float d = length( gl_PointCoord - 0.5 ); gl_FragColor = vec4( vec3( 0.82, 0.9, 1.0 ) * uLit, vA * smoothstep( 0.5, 0.1, d ) );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  );
  points.frustumCulled = false;
  return { points, lit, fire: () => (start.value = time.value) };
}

/* ---------- ships and aircraft, as silhouettes ---------- */

const slab = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const tube = (rt: number, rb: number, h: number, x: number, y: number, z: number, lean = 0) =>
  new THREE.CylinderGeometry(rt, rb, h, 10).rotateX(lean).translate(x, y, z);

/** A hull that narrows and rises towards the bow (-z). */
function hull(w: number, h: number, len: number) {
  const g = new THREE.BoxGeometry(w, h, len, 2, 2, 20);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = p.getZ(i) / len; // -0.5 at the bow
    const fine = k < 0 ? Math.sqrt(clamp01((k + 0.5) * 2.6)) : 1 - 0.35 * clamp01((k - 0.3) * 5);
    const low = p.getY(i) < 0 ? 0.72 : 1;
    p.setX(i, p.getX(i) * Math.max(fine, 0.02) * low);
    if (p.getY(i) > 0) p.setY(i, p.getY(i) + clamp01(-k * 2 - 0.1) ** 2 * h * 0.5);
  }
  g.computeVertexNormals();
  return g;
}

function destroyerShape() {
  const parts = [
    hull(11.5, 6, 114).translate(0, 2, 0),
    slab(8, 3, 34, 0, 6.4, -6),
    slab(7, 3.4, 12, 0, 9, -19),
    slab(5.4, 2.6, 7, 0, 11.8, -18),
    slab(2.6, 2, 3, 0, 14, -17), // gun director
    slab(6.4, 2.8, 12, 0, 7, 26),
    tube(1.7, 2, 8, 0, 11, -3, 0.12),
    tube(1.7, 2, 8, 0, 11, 11, 0.12),
    tube(0.22, 0.34, 19, 0, 20, -11, 0.05),
    slab(7, 0.25, 0.25, 0, 22, -11),
    slab(4.4, 1.6, 0.3, 0, 26, -11), // air-search radar
    tube(0.15, 0.2, 9, 0, 13, 20),
  ];
  for (const [z, y] of [[-37, 6.4], [-28, 8.8], [35, 8.8], [43, 6]]) {
    parts.push(slab(4, 2.6, 5, 0, y, z), tube(0.18, 0.18, 7, 0, y + 0.6, z + (z < 0 ? -5 : 5), Math.PI / 2 - 0.1));
  }
  const all = mergeGeometries(parts.map((g) => g.toNonIndexed()))!;
  parts.forEach((g) => g.dispose());
  return all;
}

function carrierShape() {
  const parts = [hull(26, 13, 236).translate(0, 5, 0), slab(38, 1.6, 232, 0, 14, 0), slab(7, 11, 26, 15, 20, -8), tube(2.4, 2.8, 8, 15, 29, -4), tube(0.4, 0.5, 24, 15, 36, -12), slab(8, 3, 0.5, 15, 41, -12)];
  const all = mergeGeometries(parts.map((g) => g.toNonIndexed()))!;
  parts.forEach((g) => g.dispose());
  return all;
}

const shipLights = (r: () => number): Dot[] => {
  const list: Dot[] = [
    { at: V(0, 29.5, -11), color: 0xfff1d8, px: 9, boost: 2.2 },
    { at: V(0, 18, 20), color: 0xfff1d8, px: 8, boost: 1.8 },
    { at: V(-4.6, 11, -19), color: 0xff2a1c, px: 9, boost: 2 },
    { at: V(4.6, 11, -19), color: 0x2affa0, px: 9, boost: 1.4 },
  ];
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) if (r() > 0.45) list.push({ at: V(s * 5.7, i % 4 ? 3 : 7.2, -30 + i * 5.2), color: 0xffb765, px: 3.4, boost: 1.1 });
  return list;
};

/** A twin-engined patrol aircraft with a searchlight under one wing. Flies towards +z. */
class Aircraft {
  group = new THREE.Group();
  private props: THREE.Mesh[] = [];
  lamp = dots([{ at: V(5.2, -0.5, 1.6), color: 0xf4f8ff, px: 60, boost: 5 }]);
  constructor() {
    const g = this.group;
    const skin = M(0x3d4753, { roughness: 0.6 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.15, 10, 6, 14).rotateX(Math.PI / 2), skin);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(22, 0.28, 2.7), skin);
    wing.position.set(0, 0.95, 0.9);
    g.add(body, wing);
    box(g, 8.6, 0.2, 1.7, skin, 0, 1.1, -6.4);
    box(g, 0.22, 3.8, 2.4, skin, 0, 2.5, -6.2);
    for (const s of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.66, 3.2, 4, 12).rotateX(Math.PI / 2), skin);
      pod.position.set(s * 3.7, 0.55, 1.6);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.75, 24), new THREE.MeshBasicMaterial({ color: 0x9fb0c4, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }));
      disc.position.set(s * 3.7, 0.55, 4.0);
      this.props.push(disc);
      g.add(pod, disc);
    }
    g.add(
      dots([
        { at: V(11, 1, 0.9), color: 0xff2a1c, px: 9, boost: 2 },
        { at: V(-11, 1, 0.9), color: 0x2affa0, px: 9, boost: 1.5 },
        { at: V(0, 4.4, -6.2), color: 0xffffff, px: 6, boost: 1.6 },
      ]).points,
      this.lamp.points,
    );
    g.traverse((o) => (o.userData.noCast = true));
  }
  set(at: THREE.Vector3, heading: THREE.Vector3, bank = 0) {
    this.group.position.copy(at);
    this.group.rotation.set(0, 0, 0);
    this.group.lookAt(at.clone().add(heading));
    this.group.rotateZ(bank);
  }
}

/* ---------- the compartment below ---------- */

function compartment() {
  const g = new THREE.Group();
  g.position.copy(BELOW);
  const steel = surf('plaster', 0x59615c, { roughness: 0.45, metalness: 0.35 });
  const dark = M(0x23282a, { roughness: 0.5, metalness: 0.5 });
  const brass = M(0x9a7a3c, { roughness: 0.35, metalness: 0.7 });
  const r = rng(27);
  box(g, 3.4, 0.1, 8, surf('stone', 0x2b2f30, { roughness: 0.35, metalness: 0.3 }), 0, -0.05, 0);
  box(g, 3.4, 0.1, 8, steel, 0, 2.2, 0);
  for (const s of [-1, 1]) box(g, 0.1, 2.3, 8, steel, s * 1.7, 1.1, 0);
  for (const z of [-3.4, 3.8]) box(g, 3.4, 2.3, 0.1, steel, 0, 1.1, z);
  // A round door in the bulkhead, and the ribs of the hull.
  const door = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 10, 32), dark);
  door.position.set(0, 1.0, -3.33);
  g.add(door);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.44, 28), new THREE.MeshBasicMaterial({ color: 0x050303 }));
  hole.position.set(0, 1.0, -3.34);
  g.add(hole);
  for (let z = -3; z < 3.6; z += 0.95) for (const s of [-1, 1]) box(g, 0.09, 2.2, 0.07, dark, s * 1.62, 1.1, z);
  // Pipes, valves and gauges, crowding in from both sides.
  for (let i = 0; i < 15; i++) {
    const rad = 0.018 + r() * 0.04;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 7.2, 10).rotateX(Math.PI / 2), r() > 0.7 ? brass : dark);
    if (i < 7) pipe.position.set(-1.2 + i * 0.4, 2.02 - r() * 0.12, 0.2);
    else pipe.position.set((i % 2 ? 1 : -1) * (1.5 - r() * 0.08), 0.3 + r() * 1.7, 0.2);
    g.add(pipe);
  }
  for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1;
    const z = -2.8 + i * 0.46;
    const y = 1.0 + r() * 0.75;
    if (i % 3 === 0) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 8, 22).rotateY(Math.PI / 2), M(0x8a2a20, { roughness: 0.5 }));
      wheel.position.set(s * 1.36, y, z);
      g.add(wheel);
    } else {
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 20).rotateZ(Math.PI / 2), brass);
      rim.position.set(s * 1.44, y, z);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.066, 20).rotateY(-s * Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: 0xcfc6a8, emissive: 0x6a5a30, emissiveIntensity: 0.25 }));
      face.position.set(s * 1.413, y, z);
      g.add(rim, face);
    }
  }
  // The radio set: one lit dial.
  box(g, 0.7, 0.5, 0.36, dark, -1.1, 1.12, -2.75);
  box(g, 0.8, 0.05, 0.5, steel, -1.1, 0.84, -2.7);
  box(g, 0.24, 0.1, 0.01, glow(0xffb45a, 1.5), -1.14, 1.22, -2.565);
  for (const x of [-1.3, -1.12, -0.94]) cyl(g, 0.03, 0.03, 0.04, brass, x, 1.02, -2.56).rotation.x = Math.PI / 2;

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), glow(0xff2412, 3));
  bulb.position.set(0.35, 1.94, -0.9);
  g.add(bulb);
  const red = light(g, new THREE.PointLight(0xff3a20, 7, 9, 1.5), 0.35, 1.84, -0.9) as THREE.PointLight;
  light(g, new THREE.PointLight(0xff2a14, 0.45, 5, 1.6), -0.9, 1.7, 1.6);
  light(g, new THREE.PointLight(0xffa850, 0.7, 2, 1.6), -1.05, 1.25, -2.3);
  g.traverse((o) => (o.userData.noCast = true));
  return { group: g, red };
}

/* ---------- the shots ---------- */

/** "AA", the call for a station whose name you don't know, in Morse: slow enough never to flicker. */
const CALL = '10111000';
const blink = (t: number) => (CALL[Math.floor(t / 0.17) % CALL.length] === '1' ? 1 : 0);

export class TowerAction implements Action {
  group = new THREE.Group();
  /** The hatch lid turns on this. 0 is shut. */
  private lid = new THREE.Group();
  private savitsky = new Player('savitsky', { cloth: 0x44546c, sleeves: true });
  private signalman = new Player('signalman', { cloth: 0x59697c, sleeves: true });
  private crew = [new Player('orlov', { cloth: 0x6d7886 }), new Player('sailor', { cloth: 0x8d97a2 }), new Player('sailor2', { cloth: 0x59697c })];
  private plane = new Aircraft();
  private shells = spray({ bases: Array.from({ length: 24 }, (_, i) => V(-15 - (i % 2) * 0.8, SEA + 0.4, -78 + i * 4.1)), per: 340, gap: 0.085, spread: 1.0, up: [2, 13], px: 120, floor: SEA });
  private drips = spray({ bases: Array.from({ length: 9 }, (_, i) => V(HATCH.x + Math.cos(i * 2.4) * 0.3, -0.05, HATCH.z + Math.sin(i * 2.4) * 0.3)), per: 7, gap: 0.12, spread: 0.12, up: [-0.4, 0], px: 9, floor: -4 });
  /** The searchlight falling on the bridge. */
  private flood = new THREE.DirectionalLight(0xf2f6ff, 0);
  private call = dots([{ at: V(CALLER.x, SEA + 14, CALLER.z), color: 0xfff6e0, px: 46, boost: 4 }]);
  private path = glitter(CALLER, V(-6, SEA, -4), 9, 0xfff0d0, 0);
  private below = compartment();
  /** How blinded the player is, 0 to 1. Carries over between shots so sight never jumps. */
  private veil = 0;
  private cue: string | null = null;
  private last = 0;
  private done = new Set<string>();

  constructor() {
    const rim = M(0x39424a, { roughness: 0.5, metalness: 0.4 });
    this.lid.position.set(HATCH.x + 0.42, 0.06, HATCH.z);
    cyl(this.lid, 0.43, 0.43, 0.06, rim, -0.42, 0, 0);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 24).rotateX(Math.PI / 2), M(0x8b8f90, { roughness: 0.3, metalness: 0.8 }));
    wheel.name = 'wheel';
    wheel.position.set(-0.42, -0.09, 0);
    for (const a of [0, Math.PI / 2]) box(wheel, 0.38, 0.018, 0.026, wheel.material as THREE.Material, 0, 0, 0).rotation.y = a;
    this.lid.add(wheel);
    this.lid.rotation.z = -1.75;

    // The signalman's lamp, held in front of him.
    const lamp = new THREE.Group();
    cyl(lamp, 0.09, 0.075, 0.2, M(0x2a2f33, { roughness: 0.4, metalness: 0.5 }), 0, 0, 0).rotation.x = Math.PI / 2;
    cyl(lamp, 0.078, 0.078, 0.01, M(0xcfd6da, { roughness: 0.1, metalness: 0.6 }), 0, 0, 0.105).rotation.x = Math.PI / 2;
    lamp.position.set(0, 0.36, 0.36);
    this.signalman.hips.add(lamp);

    this.flood.position.set(4, 22, -40);
    this.flood.target.position.set(0, 0, 0);
    this.group.add(this.savitsky.root, this.signalman.root, ...this.crew.map((c) => c.root), this.plane.group, this.shells.points, this.drips.points, this.flood, this.flood.target, this.call.points, this.path.mesh, this.below.group, this.lid);
    this.start(null);
  }

  start(cue: string | null) {
    this.cue = cue;
    this.last = 0;
    this.done.clear();
    this.everyone.forEach((p) => (p.root.visible = false));
    this.plane.group.visible = false;
    this.call.power.value = this.path.power.value = 0;
    this.flood.intensity = 0;
    this.flood.position.set(4, 22, -40);
    this.lid.rotation.z = -1.75;
    if (cue === null) this.veil = 0;
    if (!['plane', 'white', 'blind', 'turn'].includes(cue ?? '')) sound.bed('engine', 0);
    sound.bed('static', cue === 'quiet' ? 0.5 : 0);
    sound.bed('sea', cue && ['below', 'dive', 'quiet'].includes(cue) ? 0 : 0.35);
    sound.hush(cue === 'quiet');
  }

  private get everyone() {
    return [this.savitsky, this.signalman, ...this.crew];
  }

  private once(key: string, when: boolean, fn: () => void) {
    if (!when || this.done.has(key)) return;
    this.done.add(key);
    fn();
  }

  private at(p: Player, x: number, y: number, z: number, face: number, t: number) {
    p.root.visible = true;
    p.place(x, z, face);
    p.root.position.y = y;
    p.stand(t);
  }

  update(t: number, rig: Rig) {
    if (!this.cue) return;
    const dt = Math.max(0, t - this.last);
    this.last = t;
    (this[`shot_${this.cue}` as keyof this] as unknown as (t: number, r: Rig, dt: number) => void)?.call(this, t, rig, dt);
    rig.white = this.veil;
    this.shells.lit.value = 0.16 + this.flood.intensity * 0.12;
  }

  /** Move the glare towards a level at no more than `rate` a second. */
  private glare(to: number, rate: number, dt: number) {
    this.veil += THREE.MathUtils.clamp(to - this.veil, -rate * dt, rate * dt);
  }

  /** The signalman, standing in the hatch on the ladder. `up` is how far he has climbed. */
  private inHatch(up: number, face: number, t: number) {
    this.at(this.signalman, HATCH.x, mix(-1.75, -0.72, up), HATCH.z, face, t);
    for (const i of [0, 1]) {
      this.signalman.arms[i].rotation.set(-0.85, 0, i ? -0.3 : 0.3);
      this.signalman.elbows[i].rotation.x = -0.8;
    }
  }

  private fire() {
    this.shells.fire();
    sound.cannon();
    for (let i = 0; i < 14; i++) sound.splash(0.35 + i * 0.13, -0.85);
  }

  // Before it all: red light, bad air, a man who has stopped moving.
  shot_below(t: number, rig: Rig) {
    const { x, y, z } = BELOW;
    this.at(this.savitsky, x + 0.25, y, z - 1.5, 0.25, t);
    this.savitsky.head.rotation.x = 0.25;
    this.savitsky.hips.rotation.x = 0.08;
    this.at(this.crew[0], x - 0.75, y, z - 2.1, 2.6, t);
    this.at(this.crew[1], x + 1.05, y, z - 0.5, -1.2, t);
    this.crew[1].head.rotation.x = 0.4;
    this.below.red.intensity = 3.4 + Math.sin(t * 9) * 0.25;
    rig.pos.set(x - 0.2 + Math.sin(t * 0.2) * 0.05, y + 1.58, z + 0.1);
    rig.look.set(x + 0.05, y + 1.56, z - 2);
    rig.focus.copy(BELOW);
    this.veil = 0;
  }

  // Looking up the ladder. The wheel turns, water falls in, and there is a sky.
  shot_hatch(t: number, rig: Rig) {
    this.veil = 0;
    const open = ease(clamp01((t - 1.5) / 1.1));
    this.lid.rotation.z = -1.75 * open;
    this.lid.getObjectByName('wheel')!.rotation.y = -ease(clamp01(t / 1.4)) * 5;
    this.once('turn', t > 0.1, () => sound.creak());
    this.once('open', t > 1.5, () => {
      sound.clang(0.35);
      this.drips.fire();
    });
    this.at(this.savitsky, -0.32, 0, -1.3, Math.PI, t);
    if (t < 3.2) this.savitsky.root.visible = false; // he goes up ahead of you, out of sight past the rim
    const climb = ease(clamp01((t - 2.5) / 2.9));
    const back = ease(clamp01((t - 4.0) / 2.0));
    rig.pos.set(mix(HATCH.x, EYE.x, back), mix(-2.1, EYE.y, climb), mix(HATCH.z, EYE.z, back));
    if (climb > 0.02 && climb < 0.98) rig.pos.y += Math.sin(t * 7) * 0.012;
    const tip = ease(clamp01((t - 3.4) / 2.8));
    rig.look.copy(rig.pos).add(V(mix(0, 0.1, tip), mix(1, 0.36, tip), mix(-0.1, -1, tip)));
    rig.focus.set(0, 0, -1);
  }

  // Five quiet seconds: the sky, and then what is standing all around under it.
  shot_stars(t: number, rig: Rig) {
    this.veil = 0;
    this.at(this.savitsky, -0.32, 0, -1.3, Math.PI + 0.5 - ease(clamp01((t - 2) / 3)) * 1.1, t);
    this.savitsky.head.rotation.x = -0.15;
    this.inHatch(ease(clamp01((t - 1.5) / 2.5)), Math.PI - 0.4, t);
    const down = ease(clamp01((t - 0.8) / 3.4));
    const pan = ease(clamp01((t - 2.4) / 3.8));
    rig.pos.copy(EYE);
    rig.pos.y += Math.sin(t * 0.9) * 0.02;
    rig.look.copy(EYE).add(V(mix(0.1, -0.62, pan), mix(0.36, -0.03, down), -1));
    rig.focus.set(0, 0, -1);
  }

  /** Comes in over the bow, low, and passes along the port side. */
  private approach(s: number) {
    const at = V(mix(46, -9, clamp01(s)), mix(52, 24, clamp01(s)), -330 + s * 330);
    this.plane.group.visible = true;
    this.plane.set(at, V(-0.16, -0.08, 1), 0.06);
    const near = 1 - clamp01(at.distanceTo(EYE) / 340);
    sound.bed('engine', near ** 1.6 * 1.1, 0.92 + near * 0.25);
    return near;
  }

  // One light among the others, except that this one is getting bigger.
  shot_plane(t: number, rig: Rig, dt: number) {
    const near = this.approach(t * 0.2);
    this.plane.lamp.power.value = 0.3 + near * 3;
    this.plane.lamp.grow.value = 0.3 + near ** 2 * 11;
    this.savitsky.head.rotation.x = 0;
    this.at(this.savitsky, -0.32, 0, -1.3, Math.PI - 0.55 + ease(clamp01((t - 0.5) / 0.8)) * 0.4, t);
    this.savitsky.head.rotation.x = -0.25;
    const shade = ease(clamp01((t - 2.4) / 0.6));
    this.savitsky.arms[1].rotation.set(-2.3 * shade, 0, -0.35 * shade);
    this.savitsky.elbows[1].rotation.x = mix(-0.25, -1.5, shade);
    this.inHatch(1, Math.PI, t);
    this.flood.intensity = ease(clamp01((t - 1.6) / 1.9)) * 7;
    this.glare(t > 3.1 ? 1 : 0, 2, dt);
    const find = ease(clamp01((t - 0.2) / 1.1));
    rig.pos.copy(EYE);
    const dir = this.plane.group.position.clone().sub(EYE).normalize();
    rig.look.copy(EYE).add(V(-0.62, -0.03, -1).normalize().lerp(dir, find));
    rig.focus.set(0, 0, -1);
  }

  // Nothing but light. Everything you know now comes from your ears.
  shot_white(t: number, rig: Rig, dt: number) {
    this.approach(0.74 + t * 0.2);
    const gone = clamp01((t - 1.6) / 4);
    sound.bed('engine', mix(1.1, 0.35, gone), mix(1.17, 0.8, ease(clamp01((t - 1.2) / 0.8))));
    this.flood.intensity = 8;
    this.glare(1, 2, dt);
    this.once('fire', t > 0.35, () => this.fire());
    this.look(rig);
  }

  /** Facing the port bow, where the shells are landing. */
  private look(rig: Rig) {
    rig.pos.set(-0.42, 1.76, 0.6);
    rig.look.set(-9.4, -0.9, -14);
    rig.focus.set(0, 0, -1);
  }

  // Five seconds. Sight comes back slowly, and the answer is in the water for anyone who waits for it.
  shot_blind(t: number, rig: Rig, dt: number) {
    this.at(this.savitsky, -0.05, 0, -1.15, 0.55, t);
    this.duck(ease(clamp01(t / 1.2)) * 0.6);
    this.inHatch(1, Math.PI + 0.3, t);
    // With the clock switched off, the guns keep coming round until the player has seen enough.
    const pass = Math.floor(t / 7);
    this.once(`fire${pass}`, t % 7 > 0.5, () => this.fire());
    sound.bed('engine', mix(0.35, 0.18, clamp01(t / 5)), 0.8);
    this.flood.intensity = mix(8, 3, clamp01(t / 4));
    this.glare(t < 1.5 ? 1 : 0.12, 0.34, dt);
    this.look(rig);
    rig.pos.x += Math.sin(t * 11) * 0.004;
  }

  /** Savitsky turns to go below, one arm out for the ladder. */
  private duck(k: number) {
    this.savitsky.hips.rotation.x = k * 0.5;
    this.savitsky.hips.position.y = 0.92 - k * 0.16;
    this.savitsky.legs[0].rotation.x = -k * 0.7;
    this.savitsky.knees[0].rotation.x = k * 0.9;
    this.savitsky.arms[0].rotation.set(-k * 1.2, 0, 0.1);
    this.savitsky.head.rotation.x = k * 0.35;
  }

  // The ladder is blocked. You turn him round, and he sees what you saw.
  shot_turn(t: number, rig: Rig, dt: number) {
    this.glare(0, 0.9, dt);
    const round = ease(clamp01((t - 1.7) / 1.1));
    this.at(this.savitsky, -0.12, 0, -1.15, mix(0.35, -1.9, round), t);
    this.duck((1 - round) * (0.85 + Math.sin(t * 6) * 0.1));
    this.inHatch(1, Math.PI + 0.35 + Math.sin(t * 5) * 0.12 * (1 - round), t);
    this.flood.position.set(-6, 14, 26); // it has gone over, and lights him from behind you
    this.flood.intensity = mix(4.5, 0.7, clamp01((t - 1) / 2.6));
    this.once('fire', t > 1.5, () => this.fire());
    this.plane.group.visible = true;
    const up = t * 0.12;
    this.plane.lamp.power.value = 0.25;
    this.plane.lamp.grow.value = 0.45;
    this.plane.set(V(-46 - up * 60, 22 + up * 34, -92 - up * 46), V(-0.8, 0.5, -0.6), 0.5);
    sound.bed('engine', mix(0.3, 0.08, clamp01(t / 6)), 0.78);
    const pan = ease(clamp01((t - 1.8) / 1.6));
    rig.pos.set(mix(0.22, -0.3, pan), mix(1.74, 1.82, pan), mix(1.0, 0.75, pan));
    rig.look.set(mix(0.02, -9, pan), mix(1.18, 0.7, pan), mix(-1, -14, pan));
    rig.focus.set(0, 0, -1);
  }

  // Across the water, one lamp, going on and off.
  shot_lamp(t: number, rig: Rig, dt: number) {
    this.glare(0, 1, dt);
    this.at(this.savitsky, -0.38, 0, -1.05, Math.PI + 0.62, t);
    const sag = ease(clamp01((t - 3.6) / 1.2));
    this.savitsky.hips.rotation.x = sag * 0.1;
    for (const i of [0, 1]) this.savitsky.arms[i].rotation.z = (i ? 1 : -1) * mix(0.3, 0.08, sag);
    this.savitsky.head.rotation.x = sag * 0.12;
    this.inHatch(1, Math.PI + 0.65, t);
    this.call.power.value = blink(t);
    this.path.power.value = 0.25 + blink(t) * 0.9;
    // Then his face, with the same light going on and off across it.
    this.flood.position.copy(CALLER).setY(9);
    this.flood.intensity = t < 2.8 ? 0 : 0.35 + blink(t) * 2.6;
    if (t < 2.8) {
      const k = ease(clamp01(t / 2.8));
      rig.pos.set(mix(0.34, 0.2, k), 1.78, mix(0.75, 0.5, k));
      rig.look.copy(rig.pos).add(V(-0.66, -0.03, -1));
    } else {
      const k = clamp01((t - 2.8) / 3.6);
      rig.pos.set(-0.72 + k * 0.04, 1.63, -1.98 + k * 0.1);
      rig.look.set(-0.36, 1.64, -1.05);
    }
    rig.focus.set(0, 0, -1);
  }

  // The circle of light overhead shuts. Then red, and every face turned to one man.
  shot_dive(t: number, rig: Rig, dt: number) {
    if (t < 1.5) {
      this.glare(0, 1.6, dt);
      this.flood.intensity = 8;
      this.lid.rotation.z = -1.75 * (1 - ease(clamp01((t - 0.35) / 0.65)));
      this.once('slam', t > 0.92, () => {
        sound.clang(0.5);
        sound.bed('sea', 0);
        sound.flooding();
      });
      if (t > 0.98) this.flood.intensity = 0;
      rig.pos.set(HATCH.x, mix(-1.0, -2.3, clamp01(t / 1.2)), HATCH.z);
      rig.look.copy(rig.pos).add(V(0, 1, -0.1));
      rig.focus.set(0, 0, -1);
      return;
    }
    this.veil = 0;
    this.flood.intensity = 0;
    const { x, y, z } = BELOW;
    this.at(this.savitsky, x + 0.1, y, z - 1.3, 0.1, t);
    this.savitsky.arms[1].rotation.set(-2.25, 0, -0.55); // wiping the light out of his eyes
    this.savitsky.elbows[1].rotation.x = -2.1;
    this.savitsky.head.rotation.x = 0.15;
    this.at(this.crew[0], x - 0.95, y, z - 1.9, 1.1, t);
    this.at(this.crew[1], x + 1.05, y, z - 1.0, -1.5, t);
    this.at(this.crew[2], x + 0.85, y, z - 2.4, -0.7, t);
    this.below.red.intensity = 3.8;
    const k = clamp01((t - 1.5) / 4);
    rig.pos.set(x - 0.15, y + 1.62, z + mix(0.15, -0.35, ease(k)));
    rig.look.set(x + 0.08, y + 1.6, z - 1.5);
    rig.focus.copy(BELOW);
  }

  // A man at a radio, turning the dial. There is only the hiss.
  shot_quiet(t: number, rig: Rig) {
    this.veil = 0;
    const { x, y, z } = BELOW;
    this.at(this.crew[0], x - 0.62, y - 0.02, z - 2.28, Math.PI + 0.75, t);
    this.crew[0].hips.rotation.x = 0.22;
    this.crew[0].head.rotation.x = 0.3;
    this.crew[0].arms[0].rotation.set(-1.15, 0, 0.1);
    this.crew[0].elbows[0].rotation.x = -0.4;
    this.below.red.intensity = Math.max(0.8, 3 - t * 0.09);
    const k = ease(clamp01(t / 24));
    rig.pos.set(x + mix(0.75, 0.2, k), y + 1.55, z + mix(0.2, -1.0, k));
    rig.look.set(x - 0.95, y + 1.25, z - 2.7);
    rig.focus.copy(BELOW);
  }
}

/* ---------- the set ---------- */

export function tower(): Room {
  const g = new THREE.Group();
  const r = rng(641);
  g.add(nightSky(), stars());

  const water = sea(640, 640, 0x03070d, 0x0c1926, 0x060b13, 0.05);
  water.position.y = SEA;
  g.add(water);

  // The sail, wrapped around the bridge, and the wet black hull under it.
  const paint = surf('plaster', 0x222a31, { roughness: 0.42, metalness: 0.35 });
  const deck = surf('boards', 0x2b2f31, { roughness: 0.5 });
  const trim = M(0x323a41, { roughness: 0.75, metalness: 0.2 });
  for (const s of [-1, 1]) {
    box(g, 0.12, 6.4, 12, paint, s * 1.05, -2.1, 3.6);
    box(g, 0.24, 0.07, 4, trim, s * 1.03, 1.13, -0.4);
  }
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(1.11, 1.11, 6.4, 28, 1, true, Math.PI / 2, Math.PI), paint);
  (nose.material as THREE.Material).side = THREE.DoubleSide;
  nose.position.set(0, -2.1, -2.4);
  g.add(nose);
  box(g, 2.1, 6.4, 0.1, paint, 0, -2.1, 1.75);
  box(g, 2.1, 0.1, 8, paint, 0, 1.12, 5.7);
  // Floor, in four pieces around the open hatch.
  const [hx, hz, hr] = [HATCH.x, HATCH.z, 0.43];
  box(g, hx - hr + 1.05, 0.08, 5.2, deck, (hx - hr - 1.05) / 2, -0.04, -0.85);
  box(g, 1.05 - hx - hr, 0.08, 5.2, deck, (hx + hr + 1.05) / 2, -0.04, -0.85);
  box(g, hr * 2, 0.08, 1.75 - hz - hr, deck, hx, -0.04, (1.75 + hz + hr) / 2);
  box(g, hr * 2, 0.08, hz - hr + 3.45, deck, hx, -0.04, (hz - hr - 3.45) / 2);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(hr, 0.045, 10, 36).rotateX(Math.PI / 2), trim);
  ring.position.set(hx, 0.02, hz);
  g.add(ring);
  const collar = new THREE.Mesh(new THREE.RingGeometry(hr, hr * 1.7, 36).rotateX(-Math.PI / 2), M(0x2b2f31, { side: THREE.DoubleSide, roughness: 0.6 }));
  collar.position.set(hx, -0.09, hz);
  g.add(collar);
  // The ladder trunk.
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(hr + 0.17, hr + 0.17, 4.4, 28, 1, true), M(0x474e4c, { side: THREE.BackSide, roughness: 0.55, metalness: 0.3 }));
  trunk.position.set(hx, -2.28, hz);
  g.add(trunk);
  for (let i = 0; i < 12; i++) box(g, 0.34, 0.025, 0.025, trim, hx, -0.35 - i * 0.32, hz - hr - 0.05);
  for (const s of [-1, 1]) box(g, 0.03, 4, 0.03, trim, hx + s * 0.17, -2.2, hz - hr - 0.05);

  // Bridge fittings: compass repeater, voice pipe, wind deflector; masts behind you.
  cyl(g, 0.13, 0.16, 1.0, trim, -0.62, 0.5, -2.1);
  cyl(g, 0.17, 0.13, 0.12, trim, -0.62, 1.05, -2.1);
  cyl(g, 0.03, 0.03, 1.15, M(0x9a7a3c, { roughness: 0.35, metalness: 0.7 }), 0.62, 0.57, -2.0);
  cyl(g, 0.075, 0.03, 0.12, M(0x9a7a3c, { roughness: 0.35, metalness: 0.7 }), 0.62, 1.2, -2.0);
  for (const [x, z, h] of [[0, 3.0, 4.2], [0.25, 4.1, 3.2], [-0.2, 5.4, 5]]) cyl(g, 0.11, 0.14, h, trim, x, 1.1 + h / 2, z);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(3.6, 74, 8, 28).rotateX(Math.PI / 2), surf('plaster', 0x14191d, { roughness: 0.3, metalness: 0.4 }));
  body.position.set(0, SEA - 2.3, 4);
  g.add(body);
  box(g, 2.6, 0.5, 66, surf('boards', 0x1a2024, { roughness: 0.45 }), 0, SEA + 1.35, -1);

  // The ships. Most of them circle; one lies still, close enough to signal.
  const grey = M(0x1b222b, { roughness: 0.9 });
  const shape = destroyerShape();
  const wheel = new THREE.Group();
  const sweeps: THREE.Group[] = [];
  const ship = (parent: THREE.Object3D, at: THREE.Vector3, turn: number, sweep: boolean) => {
    const s = new THREE.Group();
    s.position.copy(at);
    s.rotation.y = turn;
    s.add(new THREE.Mesh(shape, grey), dots(shipLights(r)).points);
    if (sweep) {
      const arm = new THREE.Group();
      arm.position.set(0, 15.5, -14);
      const b = beam(120, 0.7, 9, 0.16);
      arm.add(b.mesh, dots([{ at: V(0, 0, 0), color: 0xeaf2ff, px: 26, boost: 3 }]).points);
      s.add(arm);
      sweeps.push(arm);
    }
    parent.add(s);
    return s;
  };
  for (const [a, d, sweep] of [[0.35, 150, 1], [1.25, 175, 0], [2.3, 160, 1], [3.6, 180, 0], [5.0, 170, 1]] as const)
    ship(wheel, V(Math.sin(a) * d, SEA, -Math.cos(a) * d), -a + Math.PI / 2, !!sweep);
  g.add(wheel);
  ship(g, CALLER, 1.05, false);
  const carrier = new THREE.Group();
  carrier.position.set(70, SEA, -262);
  carrier.rotation.y = 1.2;
  carrier.add(
    new THREE.Mesh(carrierShape(), grey),
    dots(Array.from({ length: 26 }, (_, i) => ({ at: V(-19, 15.4, -110 + i * 8.6), color: i % 5 ? 0x9fc4ff : 0xffd9a0, px: 3.6, boost: 1.4 }))).points,
    dots([{ at: V(15, 48, -12), color: 0xff4030, px: 8, boost: 2 }]).points,
  );
  g.add(carrier);
  // Their lights, lying broken on the water.
  g.add(glitter(V(-62, SEA, -84), V(-7, SEA, -8), 12, 0xffc27a, 0.22).mesh, glitter(V(52, SEA, -138), V(6, SEA, -14), 14, 0xcfe0ff, 0.2).mesh, glitter(V(40, SEA, -250), V(5, SEA, -30), 26, 0xffd9a0, 0.12).mesh);

  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.getWorldPosition(V(0, 0, 0)).length() > 30) m.userData.noCast = true;
  });

  g.add(new THREE.HemisphereLight(0x8fa9d0, 0x0c1420, 0.34));
  // A cold wash from the ships off the port bow: enough to find the edge of a face.
  const sun = light(g, new THREE.DirectionalLight(0xb4caf0, 0.85), -9, 7, -8) as THREE.DirectionalLight;
  sun.target.position.set(0, 0, 0);
  g.add(sun.target);
  // The red light of the boat, coming up through the hatch.
  light(g, new THREE.PointLight(0xff3a1c, 2.6, 4.4, 1.4), hx - 0.3, -0.75, hz + 0.3);
  light(g, new THREE.PointLight(0xff3a1c, 0.5, 3, 1.7), hx, -3.2, hz);

  const action = new TowerAction();
  g.add(action.group);

  return {
    group: g,
    background: 0x060b13,
    fog: 0x060b13,
    fogDensity: 0.0026,
    standing: true,
    sun,
    aoRadius: 0.35,
    bloom: 0.42,
    action,
    tick: (t) => {
      wheel.rotation.y = -t * 0.012;
      sweeps.forEach((s, i) => s.rotation.set(0.07, Math.sin(t * 0.21 + i * 2.1) * 1.1 + i * 1.9, 0));
    },
  };
}
