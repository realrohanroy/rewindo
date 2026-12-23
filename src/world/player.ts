import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { surf } from './fx';
import { buildPerson } from './people';

const WHITES = 0xf2efe6;

/**
 * A figure who can move, in cricket whites unless told otherwise: hips, knees, shoulders and elbows all turn. Faces +z. A negative turn at the
 * shoulder or hip swings that limb forward.
 */
export class Player {
  root = new THREE.Group();
  /** Everything above the legs' floor contact; tilt this to lean or dive. */
  hips = new THREE.Group();
  head: THREE.Group;
  arms: THREE.Group[] = [];
  elbows: THREE.Group[] = [];
  legs: THREE.Group[] = [];
  knees: THREE.Group[] = [];
  bat: THREE.Group | null = null;
  private hand = new THREE.Object3D();

  constructor(id: string, opts: { bat?: boolean; pads?: boolean; cloth?: number; sleeves?: boolean } = {}) {
    const cloth = surf('cloth', opts.cloth ?? WHITES, {}, true);
    // The head, with its hair, hat and face, comes from the same builder as the seated figures.
    const source = buildPerson(id, 0, 0, new THREE.Vector3(0, 0, 1), 'standing');
    this.head = source.head;
    const skin = (this.head.children[0] as THREE.Mesh).material as THREE.Material;

    const part = (parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };
    this.hips.position.y = 0.92;
    this.root.add(this.hips);
    const torso = part(this.hips, new THREE.CapsuleGeometry(0.155, 0.34, 6, 16), cloth, 0, 0.3, 0);
    torso.scale.set(1.25, 1, 0.82);
    part(this.hips, new THREE.CylinderGeometry(0.046, 0.055, 0.1, 12), skin, 0, 0.63, 0);
    if (opts.sleeves) {
      // A uniform jacket: turned-up collar, a buttoned front, breast pockets.
      const collar = part(this.hips, new THREE.CylinderGeometry(0.075, 0.105, 0.075, 18, 1, true, 0.35, Math.PI * 2 - 0.7), cloth, 0, 0.605, 0);
      cloth.side = THREE.DoubleSide;
      collar.rotation.x = 0.12;
      const brass = new THREE.MeshStandardMaterial({ color: 0xb59a56, roughness: 0.35, metalness: 0.7 });
      for (let i = 0; i < 4; i++) part(this.hips, new THREE.SphereGeometry(0.0095, 8, 6), brass, 0.012, 0.5 - i * 0.095, 0.123 + (i === 0 ? -0.014 : 0.002));
      for (const s of [-1, 1]) part(this.hips, new THREE.BoxGeometry(0.075, 0.018, 0.012), cloth, s * 0.085, 0.42, 0.117).rotation.y = s * 0.4;
    }
    this.head.position.set(0, 0.77, 0.01);
    this.hips.add(this.head);

    for (const s of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(s * 0.22, 0.54, 0);
      part(arm, new THREE.CapsuleGeometry(0.05, 0.2, 4, 10), cloth, 0, -0.13, 0);
      if (opts.sleeves) part(arm, new THREE.SphereGeometry(0.066, 14, 10), cloth, -s * 0.012, -0.015, 0);
      const elbow = new THREE.Group();
      elbow.position.y = -0.28;
      part(elbow, new THREE.CapsuleGeometry(0.04, 0.18, 4, 10), opts.sleeves ? cloth : skin, 0, -0.12, 0);
      part(elbow, new THREE.SphereGeometry(0.046, 10, 8), skin, 0, -0.27, 0);
      arm.add(elbow);
      this.hips.add(arm);
      this.arms.push(arm);
      this.elbows.push(elbow);

      const leg = new THREE.Group();
      leg.position.set(s * 0.1, 0, 0);
      part(leg, new THREE.CapsuleGeometry(0.082, 0.3, 4, 10), cloth, 0, -0.2, 0);
      const knee = new THREE.Group();
      knee.position.y = -0.43;
      part(knee, new THREE.CapsuleGeometry(0.066, 0.3, 4, 10), cloth, 0, -0.2, 0);
      part(knee, new THREE.BoxGeometry(0.1, 0.08, 0.25), cloth, 0, -0.45, 0.05);
      if (opts.pads) part(knee, new THREE.BoxGeometry(0.17, 0.56, 0.07), surf('cloth', 0xf6f3ea, {}, true), 0, -0.12, 0.075);
      leg.add(knee);
      this.hips.add(leg);
      this.legs.push(leg);
      this.knees.push(knee);
    }
    this.hand.position.y = -0.3;
    this.elbows[1].add(this.hand);

    if (opts.bat) {
      this.bat = new THREE.Group();
      const willow = surf('wood', 0xe0c48c, { roughness: 0.6 }, true);
      part(this.bat, new THREE.CylinderGeometry(0.017, 0.017, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0x1c1a18 }), 0, -0.1, 0);
      part(this.bat, new THREE.BoxGeometry(0.108, 0.56, 0.045), willow, 0, -0.52, 0);
      this.hips.add(this.bat);
      this.bat.position.set(0, 0.25, 0.42);
    }
    this.root.traverse((o) => {
      (o as THREE.Mesh).castShadow = (o as THREE.Mesh).receiveShadow = true;
    });
  }

  place(x: number, z: number, facing: number) {
    this.root.position.set(x, 0, z);
    this.root.rotation.set(0, facing, 0);
  }

  /** Stand easy, breathing. */
  stand(t = 0) {
    this.hips.rotation.set(0, 0, 0);
    this.hips.position.y = 0.92;
    for (const i of [0, 1]) {
      this.legs[i].rotation.set(0, 0, i ? 0.05 : -0.05);
      this.knees[i].rotation.x = 0;
      this.arms[i].rotation.set(0.05 + Math.sin(t * 1.4) * 0.02, 0, i ? 0.14 : -0.14);
      this.elbows[i].rotation.x = -0.25;
    }
    this.head.rotation.set(0, 0, 0);
  }

  /** One frame of a run. `phase` is in strides; `effort` from a jog (0.5) to flat out (1). */
  run(phase: number, effort = 1) {
    const a = phase * Math.PI * 2;
    this.hips.rotation.set(0.12 + effort * 0.12, 0, 0);
    this.hips.position.y = 0.88 + Math.abs(Math.sin(a)) * 0.07 * effort;
    for (const i of [0, 1]) {
      const s = Math.sin(a + i * Math.PI);
      const c = Math.cos(a + i * Math.PI);
      this.legs[i].rotation.set(-s * 0.85 * effort - 0.15, 0, 0);
      this.knees[i].rotation.x = 0.25 + Math.max(0, c) * 1.35 * effort;
      this.arms[i].rotation.set(s * 0.95 * effort, 0, i ? 0.12 : -0.12);
      this.elbows[i].rotation.x = -1.35;
    }
  }

  /** Where the ball sits when held. */
  handAt(out: THREE.Vector3) {
    this.root.updateWorldMatrix(true, true);
    return this.hand.getWorldPosition(out);
  }

  dispose() {
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
  }
}

/** Freeze a player into one geometry with colours baked in, for fielders in the distance. */
export function bake(p: Player) {
  p.root.updateWorldMatrix(true, true);
  const parts: THREE.BufferGeometry[] = [];
  p.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);
    const c = (m.material as THREE.MeshStandardMaterial).color;
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
    parts.push(g);
  });
  const merged = mergeGeometries(parts)!;
  parts.forEach((g) => g.dispose());
  return merged;
}
