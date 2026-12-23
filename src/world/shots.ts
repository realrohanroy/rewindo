import * as THREE from 'three';
import { sound } from '../audio';
import { burst } from './fx';
import { Player } from './player';

/**
 * The director. A line of story can name a shot, and the room acts it out while the words show as a subtitle.
 * `seconds` is how long the shot runs before the story moves on by itself; `hold` shots wait for the player.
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
};

/** What a shot controls: the camera, and the point the shadows should be sharpest around. */
export type Rig = { pos: THREE.Vector3; look: THREE.Vector3; focus: THREE.Vector3 };

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mix = THREE.MathUtils.lerp;
const ease = (t: number) => THREE.MathUtils.smootherstep(t, 0, 1);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

// The skied pull: off the top edge at the near stumps, over Kapil Dev's head at mid-wicket.
const HIT = V(-0.4, 1.35, -4.4);
const FALL = V(-41.4, 1.75, -23.3);
const FLIGHT = 6.2;
const ALONG = V(FALL.x - HIT.x, 0, FALL.z - HIT.z).normalize();
const ACROSS = V(-ALONG.z, 0, ALONG.x);
const KAPIL = V(-24, 0, -15.2);
const YASHPAL = V(-56, 0, -37);
const facing = (d: THREE.Vector3) => Math.atan2(d.x, d.z);

/** Everyone and everything that moves at Lord's. Hidden until a shot needs it. */
export class LordsAction {
  group = new THREE.Group();
  private kapil = new Player('kapil');
  private richards = new Player('richards', { bat: true, pads: true });
  private madan = new Player('madanlal');
  private keeper = new Player('kirmani', { pads: true });
  private yashpal = new Player('yashpal');
  private mates = [new Player('gavaskar'), new Player('amarnath')];
  private ball = new THREE.Mesh(new THREE.SphereGeometry(0.036, 18, 14), new THREE.MeshStandardMaterial({ color: 0x9c1414, roughness: 0.35, emissive: 0x3a0404 }));
  private turf = burst(70, [0x6b8f4a, 0x8a7a52, 0x55753a], { speed: 1.6, up: 2.2, gravity: 4.9, life: 1.1, px: 7 });
  private paper = burst(420, [0xf6f1e2, 0xff9933, 0x138808, 0xf6f1e2], { speed: 6, up: 5.5, gravity: 0.9, life: 5, px: 9 });
  private cue: string | null = null;
  private done = new Set<string>();
  private tmp = V(0, 0, 0);

  constructor(private mood: { value: number }) {
    this.group.add(...this.everyone.map((p) => p.root), this.ball, this.turf.points, this.paper.points);
    this.group.visible = false;
  }

  private get everyone() {
    return [this.kapil, this.richards, this.madan, this.keeper, this.yashpal, ...this.mates];
  }

  /** Begin a shot, or pass null to clear the field for the ordinary view. */
  start(cue: string | null) {
    this.cue = cue;
    this.done.clear();
    this.group.visible = cue !== null;
    if (cue === null) this.excite(0);
  }

  private once(key: string, when: boolean, fn: () => void) {
    if (!when || this.done.has(key)) return;
    this.done.add(key);
    fn();
  }

  private excite(level: number) {
    this.mood.value = level;
    sound.crowd(0.25 + level * 0.75);
  }

  private flight(t: number) {
    const k = clamp01(t / FLIGHT);
    return this.tmp.copy(HIT).lerp(FALL, k).setY(mix(HIT.y, FALL.y, k) + 4 * 22 * k * (1 - k));
  }

  private at(p: Player, v: THREE.Vector3, face: number) {
    p.root.visible = true;
    p.place(v.x, v.z, face);
  }

  update(t: number, rig: Rig) {
    if (!this.cue) return;
    this.everyone.forEach((p) => (p.root.visible = false));
    this.ball.visible = true;
    (this[`shot_${this.cue}` as keyof this] as unknown as (t: number, r: Rig) => void)?.call(this, t, rig);
    // A cricket ball in the sky is a few pixels wide: never let it vanish.
    const d = this.ball.position.distanceTo(rig.pos);
    this.ball.scale.setScalar(Math.max(1, (d * 0.0042) / 0.036));
  }

  /** Bat up, knees soft, side-on to the bowler. */
  private batting(turn: number, lift: number) {
    const p = this.richards;
    this.at(p, V(0.28, 0, -4.55), Math.PI / 2 + turn);
    p.stand();
    p.hips.position.y = 0.88;
    p.hips.rotation.x = 0.16;
    p.legs[0].rotation.set(-0.1, 0, -0.26);
    p.legs[1].rotation.set(-0.1, 0, 0.26);
    p.knees[0].rotation.x = p.knees[1].rotation.x = 0.2;
    const up = mix(-0.55, -1.45, lift);
    p.arms[0].rotation.set(up, 0, 0.42);
    p.arms[1].rotation.set(up, 0, -0.42);
    p.elbows[0].rotation.x = p.elbows[1].rotation.x = -0.35;
    p.bat!.position.set(0, mix(0.08, 0.5, lift), mix(0.36, 0.48, lift));
    p.bat!.rotation.set(mix(0.25, -1.5, lift), 0, 0);
    p.head.rotation.y = 1.25 - turn * 0.7;
  }

  // Richards, walking nowhere in a hurry. The bat rests on his shoulder and he chews.
  shot_richards(t: number, rig: Rig) {
    this.ball.visible = false;
    const p = this.richards;
    this.at(p, V(0.1, 0, -4.7), Math.PI);
    p.stand(t);
    p.arms[1].rotation.set(-0.95, 0, -0.1);
    p.elbows[1].rotation.x = -1.75;
    p.bat!.position.set(0.17, 0.72, 0.12);
    p.bat!.rotation.set(2.35, 0, 0.12);
    p.head.rotation.set(-0.06 + Math.max(0, Math.sin(t * 7)) * 0.03, Math.sin(t * 0.5) * 0.35, 0);
    this.at(this.keeper, V(-0.7, 0, -1.6), Math.PI);
    this.keeper.stand(t);
    const k = ease(clamp01(t / 6));
    rig.pos.set(mix(1.7, 0.55, k), mix(0.7, 1.45, k), mix(-9.2, -6.9, k));
    rig.look.set(0.1, mix(1.15, 1.58, k), -4.7);
    rig.focus.set(0, 0, -5);
  }

  // Cut one: behind the bowler's arm. Cut two: beside the bat as it lands.
  shot_pull(t: number, rig: Rig) {
    const release = 1.75;
    const pitch = 2.3;
    const strike = 2.75;
    const m = this.madan;
    const z = mix(-33, -25.2, clamp01(t / release));
    this.at(m, V(-0.7, 0, z), 0);
    m.run(t * 2.6, 1);
    const wheel = clamp01((t - release + 0.45) / 0.75);
    if (wheel > 0) {
      m.arms[1].rotation.x = 0.6 - wheel * Math.PI * 2;
      m.elbows[1].rotation.x = 0;
    }
    this.at(this.keeper, V(0.1, 0, -0.4), Math.PI);
    this.keeper.stand();
    this.keeper.hips.position.y = 0.72;
    this.keeper.knees[0].rotation.x = this.keeper.knees[1].rotation.x = 1.0;
    this.keeper.legs[0].rotation.x = this.keeper.legs[1].rotation.x = -0.55;
    this.keeper.arms[0].rotation.x = this.keeper.arms[1].rotation.x = -0.8;

    const swing = ease(clamp01((t - strike + 0.24) / 0.5));
    this.batting(swing * 2.9, clamp01((t - 1.9) / 0.55));

    const b = this.ball.position;
    if (t < release) m.handAt(b);
    else if (t < pitch) b.lerpVectors(V(-0.4, 2.15, -24.6), V(0.05, 0.05, -11.5), (t - release) / (pitch - release)).setY(mix(2.15, 0.05, ((t - release) / (pitch - release)) ** 1.6));
    else if (t < strike) b.lerpVectors(V(0.05, 0.05, -11.5), HIT, (t - pitch) / (strike - pitch));
    else b.copy(this.flight((t - strike) * 0.8));
    this.once('turf', t >= pitch, () => this.turf.fire(V(0.05, 0.05, -11.5)));
    this.once('crack', t >= strike, () => {
      sound.crack();
      this.excite(0.35);
    });

    if (t < pitch) {
      rig.pos.set(1.15, 1.75, -29.5 + t * 0.5);
      rig.look.set(-0.1, 1.1, -7);
      rig.focus.set(0, 0, -20);
    } else {
      const f = ease(clamp01((t - strike) / 1.3));
      rig.pos.set(3.7, 1.15, -6.9);
      rig.look.set(mix(0, -4.5, f), mix(1.2, 5.6, f), mix(-4.6, -6.2, f));
      rig.focus.set(0, 0, -5);
    }
  }

  // Your own eyes, following it up. Then from above: how far you have to go.
  shot_skier(t: number, rig: Rig) {
    const up = t < 2;
    const b = this.flight(up ? 0.55 + t * 0.72 : 2.1 + (t - 2) * 0.45);
    this.ball.position.copy(b);
    this.batting(2.9, 1);
    this.once('gasp', t > 0.2, () => this.excite(0.55));
    if (up) {
      rig.pos.set(KAPIL.x, 1.68, KAPIL.z);
      rig.look.copy(b).y -= 2.5;
      rig.focus.set(0, 0, -5);
      return;
    }
    const s = t - 2;
    this.at(this.kapil, KAPIL, facing(V(HIT.x - KAPIL.x, 0, HIT.z - KAPIL.z)));
    this.kapil.stand();
    this.kapil.head.rotation.x = -0.9;
    this.runYashpal(s * 0.12, s);
    rig.pos.set(-17 - s * 1.2, 31 - s * 1.5, -5 - s * 0.8);
    rig.look.set(-32, 0, -21.5);
    rig.focus.set(-31, 0, -19);
  }

  private runYashpal(k: number, t: number) {
    const to = V(FALL.x - 1.2, 0, FALL.z - 1.1);
    const p = V(mix(YASHPAL.x, to.x, k), 0, mix(YASHPAL.z, to.z, k));
    this.at(this.yashpal, p, facing(to.clone().sub(YASHPAL)));
    this.yashpal.run(t * 2.3, 1);
    this.yashpal.head.rotation.x = -0.5;
  }

  // Held in the air while you decide: him, the ball, and a man running in who cannot stop.
  shot_hang(t: number, rig: Rig) {
    const settle = 1 - Math.exp(-t * 0.4);
    this.ball.position.copy(this.flight(5.12 + settle * 0.3));
    this.at(this.kapil, KAPIL.clone().addScaledVector(ALONG, settle * 1.5), facing(ALONG) + 0.35);
    this.kapil.run(t * 0.8, 0.45);
    this.kapil.head.rotation.set(-0.75, 0.5, 0);
    this.runYashpal(0.3 + settle * 0.18, t * 0.6);
    rig.pos.set(-16.4 - settle * 0.8, 0.42, -12.4);
    rig.look.set(-30, 4.5, -18.4);
    rig.focus.set(-27, 0, -17);
  }

  // He turns his back on it and runs. It comes down over his shoulder.
  shot_catch(t: number, rig: Rig) {
    const land = 2.9;
    const before = clamp01(t / land);
    const after = Math.max(0, t - land);
    const spot = V(FALL.x, 0, FALL.z).addScaledVector(ALONG, -0.42);
    const p = spot.clone().addScaledVector(ALONG, -9.5 * (1 - before) + 4.2 * (1 - Math.exp(-after * 0.7)));
    this.at(this.kapil, p, facing(ALONG));
    const k = this.kapil;
    k.run(t * 1.7, t < land ? 1 : Math.max(0.4, 1 - after * 0.4));
    k.head.rotation.set(-0.62 * (1 - after * 0.6), -0.55 * (1 - before * 0.8), 0);
    const reach = ease(clamp01((t - land + 0.75) / 0.6));
    if (after === 0 && reach > 0) {
      for (const i of [0, 1]) {
        k.arms[i].rotation.set(mix(k.arms[i].rotation.x, -1.75, reach), 0, mix(0, i ? -0.34 : 0.34, reach));
        k.elbows[i].rotation.x = mix(k.elbows[i].rotation.x, -0.5, reach);
      }
    }
    if (after > 0) {
      const joy = ease(clamp01((after - 0.5) / 0.8));
      for (const i of [0, 1]) {
        k.arms[i].rotation.set(mix(-1.3, -2.75, joy), 0, mix(i ? -0.34 : 0.34, i ? 0.35 : -0.35, joy));
        k.elbows[i].rotation.x = mix(-1.5, -0.25, joy);
      }
    }
    const held = k.handAt(V(0, 0, 0));
    if (after > 0) this.ball.position.copy(held);
    else {
      const f = this.flight(5.38 + before * (FLIGHT - 5.38));
      // The last half-second bends into his hands, wherever the stride has put them.
      this.ball.position.copy(f).lerp(held, ease(clamp01((before - 0.82) / 0.18)));
    }
    this.once('catch', t >= land, () => {
      sound.thud();
      sound.roar();
      this.excite(1);
    });
    const c = ease(clamp01(t / land));
    rig.pos.copy(p).addScaledVector(ALONG, mix(6.2, 3.1, c)).addScaledVector(ACROSS, mix(2.6, 1.3, c)).setY(mix(0.55, 1.15, c));
    rig.look.copy(p).setY(1.45).lerp(this.ball.position, mix(0.24, 0.08, c));
    rig.focus.copy(p);
  }

  // Everyone gets to him at once.
  shot_roar(t: number, rig: Rig) {
    const c = V(FALL.x, 0, FALL.z).addScaledVector(ALONG, 3.6);
    this.at(this.kapil, c, facing(ALONG) + Math.PI);
    const k = this.kapil;
    k.stand(t);
    k.hips.position.y = 0.92 + Math.abs(Math.sin(t * 5)) * 0.09;
    k.arms[0].rotation.set(-2.8, 0, -0.35);
    k.arms[1].rotation.set(-2.9, 0, 0.35);
    k.handAt(this.ball.position);
    [this.madan, this.yashpal, ...this.mates, this.keeper].forEach((p, i) => {
      const a = facing(ALONG) + Math.PI + [1.55, -0.85, 2.4, -1.75, 3.2][i];
      const arrive = 0.9 + i * 0.35;
      const d = mix(9, 0.85, clamp01(t / arrive));
      this.at(p, V(c.x + Math.sin(a) * d, 0, c.z + Math.cos(a) * d), a + Math.PI);
      if (t < arrive) return p.run(t * 2.4 + i * 0.3, 1);
      p.stand(t + i);
      p.hips.position.y = 0.92 + Math.abs(Math.sin(t * 5.4 + i)) * 0.12;
      p.arms[0].rotation.set(-2.2 - Math.sin(t * 6 + i) * 0.4, 0, -0.2);
      p.arms[1].rotation.set(-1.5, 0, 0.1);
    });
    this.once('paper', true, () => {
      this.excite(1);
      this.paper.fire(V(c.x, 1.5, c.z));
    });
    const a = facing(ALONG) + Math.PI + 0.35 + t * 0.07;
    rig.pos.set(c.x + Math.sin(a) * 4.6, 1.05 + Math.min(t, 8) * 0.06, c.z + Math.cos(a) * 4.6);
    rig.look.set(c.x, 1.45, c.z);
    rig.focus.copy(c);
  }

  // Yashpal gets there with one hand.
  shot_drop(t: number, rig: Rig) {
    const land = 2.7;
    const before = clamp01(t / land);
    const y = this.yashpal;
    const to = V(FALL.x - 0.95, 0, FALL.z - 0.85);
    const dir = V(to.x - YASHPAL.x, 0, to.z - YASHPAL.z).normalize();
    const dive = ease(clamp01((t - land + 0.5) / 0.65));
    const p = to.clone().addScaledVector(dir, -8.5 * (1 - before) - 0.9 + Math.max(0, t - land) * 0.5 * Math.max(0, 1 - (t - land)));
    this.at(y, p, facing(dir));
    y.run(t * 2.2, 1);
    if (dive > 0) {
      y.root.rotation.order = 'YXZ';
      y.root.rotation.x = dive * 1.42;
      y.root.position.y = Math.sin(dive * Math.PI) * 0.35 + dive * 0.12;
      for (const i of [0, 1]) {
        y.legs[i].rotation.x = mix(y.legs[i].rotation.x, 0.1 * i, dive);
        y.knees[i].rotation.x = mix(y.knees[i].rotation.x, 0.3, dive);
      }
      y.arms[1].rotation.set(mix(y.arms[1].rotation.x, -2.9, dive), 0, 0);
      y.elbows[1].rotation.x = mix(-1.35, 0, dive);
    }
    this.at(this.kapil, KAPIL.clone().addScaledVector(ALONG, 5), facing(ALONG));
    this.kapil.stand(t);
    if (t < land) this.ball.position.copy(this.flight(5.38 + before * (FLIGHT - 5.38))).setY(Math.max(0.3, this.tmp.y - before ** 6 * 1.2));
    else {
      const s = t - land;
      const hop = Math.abs(Math.sin(Math.min(s * 3.4, Math.PI * 2))) * 0.3 * Math.exp(-s * 1.4);
      this.ball.position.set(FALL.x, 0.04 + hop, FALL.z).addScaledVector(ALONG, 2.6 * (1 - Math.exp(-s * 1.1)));
    }
    this.once('land', t >= land + 0.1, () => {
      sound.thud();
      this.turf.fire(V(FALL.x, 0.05, FALL.z));
      this.excite(0.1);
    });
    rig.pos.set(FALL.x + 3.0, 0.5, FALL.z + 1.5);
    rig.look.set(mix(FALL.x - 2.4, FALL.x - 0.6, before), mix(1.5, 0.55, ease(before)), mix(FALL.z - 1.6, FALL.z - 0.5, before));
    rig.focus.set(FALL.x, 0, FALL.z);
  }

  // The bowler, and the batsman who does not even look round.
  shot_beaten(t: number, rig: Rig) {
    this.shot_richards(t * 0.6, rig);
    this.at(this.madan, V(-1.9, 0, -8.4), 0.6);
    this.madan.stand(t);
    this.madan.arms[0].rotation.set(-0.5, 0, 0.5);
    this.madan.arms[1].rotation.set(-0.5, 0, -0.5);
    this.madan.elbows[0].rotation.x = this.madan.elbows[1].rotation.x = -1.3;
    this.madan.head.rotation.x = 0.35;
    rig.pos.set(-2.9 + t * 0.03, 1.5, -11.2);
    rig.look.set(-0.5, 1.2, -5);
  }
}
