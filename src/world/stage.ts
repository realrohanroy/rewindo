import * as THREE from 'three';
import type { Env } from '../episodes/types';
import { sound } from '../audio';
import { castFrom, time } from './fx';
import { buildPerson, type Person } from './people';
import { guessQuality, Post, type Quality } from './post';
import { REEL } from './reel';
import { buildRoom, type Room } from './rooms';
import type { Rig } from './shots';

/** Where the player is looking: across the table, down at the file, or a pulled-back establishing view. */
export type Focus = 'room' | 'file' | 'wide';

const SEAT_Z = -0.95;
const SEATS: number[][] = [[], [0], [-0.55, 0.55], [-0.95, 0, 0.95]];
const EYE = new THREE.Vector3(0, 1.25, 1.05);

const VIEW: Record<Focus, { pos: THREE.Vector3; look: THREE.Vector3 }> = {
  room: { pos: EYE.clone(), look: new THREE.Vector3(0, 0.98, SEAT_Z) },
  file: { pos: new THREE.Vector3(0, 1.34, 0.98), look: new THREE.Vector3(0, 0.9, -0.45) },
  wide: { pos: new THREE.Vector3(0, 1.5, 2.1), look: new THREE.Vector3(0, 1.0, SEAT_Z) },
};

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.05, 400);
  private clock = new THREE.Clock();
  private content = new THREE.Group();
  private room: Room | null = null;
  private people: Person[] = [];
  private spot = new THREE.SpotLight(0xfff0d8, 0, 9, 0.3, 0.85, 1.4);
  private key = '';
  private speaker: string | null = null;
  private focus: Focus = 'wide';
  private look = VIEW.wide.look.clone();
  private fade = 0;
  private raf = 0;
  private observer: ResizeObserver;
  private still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Title-screen montage: which shot is playing and for how long. -1 when the montage is off. */
  private shot = -1;
  private shotTime = 0;
  private reelPaused = false;
  private reaction: { id: string; kind: 'nod' | 'away' } | null = null;
  /** The shot being acted out, if any, and how long it has run. */
  private cue: string | null = null;
  private cueTime = 0;
  private rig: Rig = { pos: new THREE.Vector3(), look: new THREE.Vector3(), focus: new THREE.Vector3(), white: 0 };
  private env: Env | null = null;
  private sunOffset = new THREE.Vector3();
  private post: Post | null = null;
  private quality: Quality;
  /** True when the address asked for a quality, so the stage must not change it. */
  private fixed: boolean;
  private slow = 0;
  private frames = 0;

  /** `veil` is laid over the canvas, and turns opaque when a light blinds the player. */
  constructor(
    private canvas: HTMLCanvasElement,
    private veil: HTMLElement | null = null,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    // Raw depth: fx.ts turns this into soft shadows.
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    ({ quality: this.quality, fixed: this.fixed } = guessQuality());
    this.spot.position.set(0, 2.7, 1.4);
    this.scene.add(this.content, this.spot, this.spot.target);
    this.camera.position.copy(VIEW.wide.pos);
    this.setQuality(this.quality);

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas.parentElement!);
    this.resize();
    this.loop();
    // Lets a developer scrub shots from the console. Stripped from the published build.
    if (import.meta.env.DEV) (window as unknown as { stage: Stage }).stage = this;
  }

  /** Build the room and seat the advisors. No-op if nothing changed. */
  set(env: Env, cast: string[]) {
    const key = `${env}|${cast.join(',')}`;
    if (key === this.key) return;
    this.key = key;
    // The same room with different people in it: keep the room.
    const sameRoom = env === this.env && this.room !== null;
    if (sameRoom) {
      this.people.forEach((p) => {
        this.content.remove(p.group);
        this.free(p.group);
      });
      this.people = [];
    } else {
      this.room?.action?.start(null); // let the old room stop its own sounds
      this.clear();
      this.env = env;
      this.room = buildRoom(env);
      this.content.add(this.room.group);
      this.scene.background = new THREE.Color(this.room.background);
      this.scene.fog = new THREE.FogExp2(this.room.fog, this.room.fogDensity ?? 0.07);
      this.lightRoom();
      sound.crowd(env === 'ground' ? 0.25 : 0);
      if (env !== 'tower') sound.bed('sea', 0);
    }

    const seats = SEATS[Math.min(cast.length, 3)];
    this.people = cast.slice(0, 3).map((id, i) => buildPerson(id, seats[i], SEAT_Z, EYE, this.room!.standing ? 'standing' : this.room!.noTable ? (this.room!.floor?.includes(id) ? 'floor' : 'chair') : 'table'));
    this.people.forEach((p) => {
      this.shade(p.group);
      p.group.visible = this.cue === null;
      this.content.add(p.group);
    });
    if (!sameRoom) this.fade = 0;
  }

  /** Act out a named shot, or pass null to return to the player's own view. */
  play(cue: string | null) {
    const action = this.room?.action;
    if (!action && cue !== null) return;
    const was = this.cue;
    this.cue = cue;
    this.cueTime = 0;
    action?.start(cue);
    if (cue === null) this.blind(0);
    this.people.forEach((p) => (p.group.visible = cue === null));
    if (was !== null && cue === null) {
      // Cut back, rather than flying across the ground.
      const lift = this.room?.lift ?? (this.room?.standing ? 0.42 : 0);
      this.camera.position.copy(VIEW[this.focus].pos).y += lift;
      this.look.copy(VIEW[this.focus].look).y += lift;
      this.aim(new THREE.Vector3(0, 0, -1));
    }
  }

  private blind(level: number) {
    if (this.veil) this.veil.style.opacity = level.toFixed(3);
  }

  /** Switch the render pipeline: see `Quality`. */
  private setQuality(q: Quality) {
    this.quality = q;
    this.post?.dispose();
    this.post = q === 'low' ? null : new Post(this.renderer, this.scene, this.camera, q);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, q === 'high' ? 1.75 : q === 'medium' ? 1.4 : 1.25));
    this.lightRoom();
    this.resize();
  }

  /** Step down if a few seconds run slowly. Long frames count too: they are how the slowest phones show up. */
  private watch(dt: number) {
    if (this.fixed || this.quality === 'low' || document.hidden || dt > 1) return;
    this.frames++;
    if (this.frames < 20) return; // shaders are still compiling
    this.slow += dt;
    // About 90 frames, or four seconds if frames are arriving too slowly to wait for that many.
    if (this.frames < 110 && this.slow < 4) return;
    const average = this.slow / (this.frames - 19);
    this.frames = this.slow = 0;
    if (average > 0.03) this.setQuality(this.quality === 'high' ? 'medium' : 'low');
  }

  /** Decide what casts and catches shadows. Beams, dust and painted light do neither. */
  private shade(o: THREE.Object3D) {
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh || m.userData.noShadow) return;
      const mat = m.material as THREE.Material;
      if (!(mat instanceof THREE.MeshStandardMaterial)) return;
      m.castShadow = !m.userData.noCast;
      m.receiveShadow = true;
    });
  }

  private lightRoom() {
    const room = this.room;
    const big = this.quality === 'high' ? 2048 : 1024;
    castFrom(this.spot, 0, 9, big / 2, 5);
    this.spot.shadow.map?.dispose();
    this.spot.shadow.map = null;
    if (!room) return;
    this.shade(room.group);
    let sun = room.sun;
    if (!sun)
      room.group.traverse((o) => {
        if (!sun && o instanceof THREE.DirectionalLight) sun = o;
      });
    if (sun) {
      const open = !!room.action;
      castFrom(sun, open ? 15 : 4.2, open ? 130 : 14, big, open ? 14 : 6);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      this.sunOffset.copy(sun.position).sub(sun.target.position);
      room.sun = sun;
    }
    this.post?.tune({ aoRadius: room.aoRadius ?? 0.32, bloom: room.bloom ?? 0.3, threshold: 1.3 });
  }

  /** Outdoors the shadow map covers only the action, so it follows it. */
  private aim(p: THREE.Vector3) {
    const sun = this.room?.action ? this.room.sun : undefined;
    if (!sun) return;
    sun.target.position.copy(p);
    sun.position.copy(p).add(this.sunOffset);
  }

  private draw() {
    if (this.post) this.post.render();
    else this.renderer.render(this.scene, this.camera);
  }

  setSpeaker(id: string | null) {
    this.speaker = id;
  }

  /** Start the title-screen montage. It loops until `stopReel`. */
  playReel() {
    if (this.shot >= 0) return;
    this.cut(0);
  }

  /** Hold the montage on its current frame, or let it run again. */
  pauseReel(paused: boolean) {
    this.reelPaused = paused;
  }

  stopReel() {
    if (this.shot < 0) return;
    this.shot = -1;
    this.speaker = null;
    this.key = ''; // force the next `set` to rebuild, whatever the montage left on screen
  }

  private cut(index: number) {
    this.shot = index % REEL.length;
    this.shotTime = 0;
    const s = REEL[this.shot];
    this.set(s.env, s.cast);
    this.camera.position.set(...s.from.pos);
    this.look.set(...s.from.look);
  }

  /** Advance the montage. Returns the brightness for this frame: each shot fades in and out around its cut. */
  private reel(dt: number): number {
    const s = REEL[this.shot];
    if (!this.reelPaused) this.shotTime += dt;
    if (this.shotTime >= s.seconds) {
      this.cut(this.shot + 1);
      return 0;
    }
    // Ease in and out, so each move settles before the cut.
    const k = this.still ? 1 : THREE.MathUtils.smootherstep(this.shotTime / s.seconds, 0, 1);
    this.camera.position.set(...s.from.pos).lerp(new THREE.Vector3(...s.to.pos), k);
    this.look.set(...s.from.look).lerp(new THREE.Vector3(...s.to.look), k);
    this.camera.lookAt(this.look);
    // Somebody in the room is always talking.
    if (this.people.length) this.speaker = this.people[Math.floor(this.shotTime / 1.8) % this.people.length].id;
    return Math.min(1, this.shotTime / 0.7, (s.seconds - this.shotTime) / 0.5);
  }

  setReaction(reaction: { id: string; kind: 'nod' | 'away' } | null) {
    this.reaction = reaction;
  }

  setFocus(focus: Focus) {
    this.focus = focus;
  }

  private clear() {
    this.free(this.content);
    this.content.clear();
    this.people = [];
    this.room = null;
    this.env = null;
    this.cue = null;
  }

  private free(root: THREE.Object3D) {
    root.traverse((o) => {
      if (o instanceof THREE.DirectionalLight) o.shadow.dispose();
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh && !(o as THREE.Points).isPoints) return;
      const target = mesh as unknown as { getRenderTarget?: () => THREE.WebGLRenderTarget };
      target.getRenderTarget?.().dispose();
      if ((mesh as unknown as THREE.InstancedMesh).isInstancedMesh) (mesh as unknown as THREE.InstancedMesh).dispose();
      mesh.geometry.dispose();
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) m.dispose();
    });
  }

  private resize() {
    const parent = this.canvas.parentElement!;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Portrait phones need a wider lens to keep three advisors in frame.
    this.camera.fov = w / h < 0.8 ? 82 : w / h < 1.25 ? 64 : 50;
    this.camera.updateProjectionMatrix();
    this.post?.setSize(w, h, this.renderer.getPixelRatio());
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.1);
    const t = this.clock.elapsedTime;
    this.watch(dt);
    const ease = 1 - Math.exp(-dt * 2.2);

    const reelLight = this.shot >= 0 ? this.reel(dt) : null;
    if (reelLight !== null && this.reelPaused) {
      // Stopped: hold everything still, people and lights included.
      this.renderer.toneMappingExposure = Math.max(reelLight, 0.85);
      this.draw();
      return;
    }
    time.value += dt;
    this.room?.tick(t);
    this.fade = Math.min(1, this.fade + dt / 1.4);
    this.renderer.toneMappingExposure = reelLight ?? this.fade * this.fade;

    const speaking = this.people.find((p) => p.id === this.speaker);
    for (const p of this.people) {
      const mine = p === speaking;
      p.body.scale.y = 1 + Math.sin(t * 1.3 + p.phase) * 0.006;
      // The speaker leans in and nods as they talk; the others turn to listen.
      let yaw = speaking && !mine ? THREE.MathUtils.clamp((speaking.x - p.x) * 0.45, -0.6, 0.6) : 0;
      let pitch = mine ? 0.05 + Math.sin(t * 5.2) * 0.035 : Math.sin(t * 0.7 + p.phase) * 0.015;
      // Someone asked to act on your advice either nods, or looks down and away.
      const reacts = this.reaction?.id === p.id ? this.reaction.kind : null;
      if (reacts === 'nod') pitch = 0.1 + Math.sin(t * 5) * 0.09;
      if (reacts === 'away') {
        yaw = 0.7;
        pitch = 0.2;
      }
      p.head.rotation.y += (yaw - p.head.rotation.y) * ease;
      p.head.rotation.x += (pitch - p.head.rotation.x) * ease * 2;
      p.body.rotation.x += ((mine ? 0.07 : 0) - p.body.rotation.x) * ease;
    }

    // Standing in the open, everyone (you included) is about 40cm taller than at a table.
    const lift = this.room?.lift ?? (this.room?.standing ? 0.42 : 0);
    const lookLift = this.room?.lookLift ?? lift;
    if (speaking) this.spot.target.position.set(speaking.x, 1.2 + lift, SEAT_Z);
    this.spot.intensity += ((speaking ? 15 : 0) - this.spot.intensity) * ease;

    if (reelLight !== null) {
      this.draw();
      return;
    }

    if (this.cue !== null && this.room?.action) {
      this.cueTime += dt;
      this.rig.white = 0;
      this.room.action.update(this.cueTime, this.rig);
      this.blind(this.rig.white);
      this.camera.position.copy(this.rig.pos);
      this.look.copy(this.rig.look);
      this.camera.lookAt(this.look);
      this.aim(this.rig.focus);
      this.draw();
      return;
    }

    const view = VIEW[this.focus];
    const target = view.look.clone();
    target.y += lookLift;
    if (speaking && this.focus === 'room') target.x = speaking.x * 0.55;
    const pos = view.pos.clone();
    pos.y += lift;
    if (!this.still) {
      pos.x += Math.sin(t * 0.31) * 0.012;
      pos.y += Math.sin(t * 0.83) * 0.006;
    }
    this.camera.position.lerp(pos, ease);
    this.look.lerp(target, ease);
    this.camera.lookAt(this.look);

    this.draw();
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    this.clear();
    this.post?.dispose();
    this.renderer.dispose();
  }
}
