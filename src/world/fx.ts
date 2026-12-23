import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

/**
 * Shared visual effects. Everything here is generated in code: no image files are downloaded.
 * All animated effects read one clock, `time`, which the stage advances each frame.
 */
export const time = { value: 0 };

/* ---------- soft shadows (PCSS): sharp where things touch, softer further from what casts them ---------- */

{
  const chunk = THREE.ShaderChunk as Record<string, string>;
  const src = chunk.shadowmap_pars_fragment;
  const start = src.indexOf('#else // SHADOWMAP_TYPE_BASIC');
  const end = src.indexOf('#endif\n\n\t#if NUM_SUN_LIGHT_SHADOWS', start);
  // If a Three.js upgrade moves this code, leave it alone: shadows fall back to hard edges.
  if (start > 0 && end > start) {
    chunk.shadowmap_pars_fragment =
      src.slice(0, start) +
      /* glsl */ `#else // SHADOWMAP_TYPE_BASIC, replaced with percentage-closer soft shadows
        float pcssNoise( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
        vec2 pcssDisk( int i, int n, float phi ) {
          float r = sqrt( ( float( i ) + 0.5 ) / float( n ) );
          float a = float( i ) * 2.399963 + phi;
          return vec2( cos( a ), sin( a ) ) * r;
        }
        // shadowRadius is the size of the light, in shadow-map texels.
        float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
          shadowCoord.xyz /= shadowCoord.w;
          shadowCoord.z += shadowBias;
          if ( shadowCoord.x < 0.0 || shadowCoord.x > 1.0 || shadowCoord.y < 0.0 || shadowCoord.y > 1.0 || shadowCoord.z > 1.0 ) return 1.0;
          vec2 texel = 1.0 / shadowMapSize;
          float phi = pcssNoise( gl_FragCoord.xy ) * 6.2831853;
          float sum = 0.0;
          float found = 0.0;
          for ( int i = 0; i < 9; i ++ ) {
            float d = texture2D( shadowMap, shadowCoord.xy + pcssDisk( i, 9, phi ) * texel * shadowRadius * 2.0 ).r;
            if ( d < shadowCoord.z ) { sum += d; found += 1.0; }
          }
          if ( found < 0.5 ) return 1.0;
          float gap = shadowCoord.z - sum / found;
          float spread = clamp( gap * 14.0 * shadowRadius, 0.9, shadowRadius * 2.0 );
          float lit = 0.0;
          for ( int i = 0; i < 16; i ++ ) {
            lit += step( shadowCoord.z, texture2D( shadowMap, shadowCoord.xy + pcssDisk( i, 16, phi ) * texel * spread ).r );
          }
          return mix( 1.0, lit / 16.0, shadowIntensity );
        }
  ` +
      src.slice(end);
  }
}

/** Let a light cast soft shadows over a square of `half` metres either side of its target. */
export function castFrom(l: THREE.DirectionalLight | THREE.SpotLight, half: number, far: number, size: number, softness: number) {
  l.castShadow = true;
  l.shadow.mapSize.set(size, size);
  l.shadow.radius = softness;
  l.shadow.bias = -0.0006;
  l.shadow.normalBias = 0.03;
  const cam = l.shadow.camera;
  cam.near = 0.3;
  cam.far = far;
  if (l instanceof THREE.DirectionalLight) {
    const c = l.shadow.camera;
    c.left = c.bottom = -half;
    c.right = c.top = half;
  }
  cam.updateProjectionMatrix();
}

/* ---------- procedural surfaces: grain, brick, grass and weave computed in the shader, in world space ---------- */

const NOISE = /* glsl */ `
  float h21( vec2 p ) { p = fract( p * vec2( 123.34, 345.45 ) ); p += dot( p, p + 34.345 ); return fract( p.x * p.y ); }
  float vn( vec2 p ) {
    vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
    return mix( mix( h21( i ), h21( i + vec2( 1, 0 ) ), f.x ), mix( h21( i + vec2( 0, 1 ) ), h21( i + vec2( 1, 1 ) ), f.x ), f.y );
  }
  float fbm( vec2 p ) { float a = 0.5, s = 0.0; for ( int i = 0; i < 4; i ++ ) { s += a * vn( p ); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
`;

/** Each returns a height from 0 to 1 in `h`, used for shade and relief, and may tint `c` directly. */
const SURFACES = {
  plaster: `h = fbm( uv * 3.0 ) * 0.7 + vn( uv * 60.0 ) * 0.3; c *= 0.86 + 0.24 * fbm( uv * 1.3 ); relief = 0.5;`,
  wood: `float g = fbm( vec2( uv.x * 2.2, uv.y * 34.0 ) + fbm( uv * 1.5 ) * 2.5 ); h = g; c *= 0.68 + 0.62 * g; relief = 0.35;`,
  boards: `float plank = floor( uv.y / 0.16 ); float g = fbm( vec2( uv.x * 2.0 + plank * 7.3, uv.y * 40.0 ) );
    float gap = smoothstep( 0.0, 0.05, abs( fract( uv.y / 0.16 ) - 0.5 ) * -1.0 + 0.5 );
    h = g * gap; c *= ( 0.62 + 0.55 * g + 0.22 * h21( vec2( plank, 3.0 ) ) ) * ( 0.35 + 0.65 * gap ); relief = 0.5;`,
  stone: `h = fbm( uv * 5.0 ); c *= 0.72 + 0.5 * h; vec2 t = abs( fract( uv / 0.9 ) - 0.5 ); float j = smoothstep( 0.5, 0.488, max( t.x, t.y ) ); c *= 0.5 + 0.5 * j; h *= j; relief = 0.35;`,
  brick: `vec2 b = uv / vec2( 0.9, 0.34 ); b.x += 0.5 * mod( floor( b.y ), 2.0 ); vec2 f = fract( b ); vec2 id = floor( b );
    float m = smoothstep( 0.0, 0.07, f.x ) * smoothstep( 0.0, 0.14, f.y ); c = mix( vec3( 0.62, 0.55, 0.46 ), c * ( 0.72 + 0.55 * h21( id ) ), m ); h = m; relief = 0.0;`,
  cloth: `h = fbm( uv * vec2( 9.0, 4.0 ) ); c *= 0.86 + 0.26 * h; relief = 1.2;`,
  grass: `float stripe = step( 0.5, fract( uv.x / 10.0 ) ); float blades = vn( uv * 26.0 ) * 0.5 + vn( uv * 71.0 ) * 0.5; float wear = fbm( uv * 0.35 );
    c *= mix( 0.82, 1.12, stripe ) * ( 0.7 + 0.45 * blades ) * ( 0.8 + 0.4 * wear ); h = blades; relief = 0.5;`,
  pitch: `float cr = abs( fbm( uv * 2.4 ) - fbm( uv * 2.4 + 9.0 ) ); float crack = smoothstep( 0.0, 0.028, cr ); float g = fbm( uv * vec2( 9.0, 3.0 ) );
    c *= ( 0.74 + 0.42 * g ) * ( 0.72 + 0.28 * crack ); h = g * crack; relief = 0.5;`,
} as const;
export type Surface = keyof typeof SURFACES;

/** A standard material with a procedural surface. `local` pins the pattern to the object, for things that move. */
export function surf(kind: Surface, color: number, extra: THREE.MeshStandardMaterialParameters = {}, local = false) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSurfP;\nvarying vec3 vSurfN;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 sp = vec4( transformed, 1.0 );
        vec3 sn = objectNormal;
        #ifdef USE_INSTANCING
          sp = instanceMatrix * sp; sn = mat3( instanceMatrix ) * sn;
        #endif
        ${local ? 'vSurfP = sp.xyz; vSurfN = sn;' : 'vSurfP = ( modelMatrix * sp ).xyz; vSurfN = mat3( modelMatrix ) * sn;'}`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vSurfP;\nvarying vec3 vSurfN;\n${NOISE}
        float surfH;
        float surfRelief;
        void surfacePattern( inout vec3 c ) {
          vec3 n = abs( vSurfN );
          vec2 uv = n.y > n.x && n.y > n.z ? vSurfP.xz : ( n.x > n.z ? vSurfP.zy : vSurfP.xy );
          float h = 0.5; float relief = 0.0;
          ${SURFACES[kind]}
          surfH = h; surfRelief = relief;
        }`,
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\nsurfacePattern( diffuseColor.rgb );')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp( roughnessFactor + ( 0.5 - surfH ) * 0.25, 0.05, 1.0 );')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          // Relief from the pattern's own height, fading out with distance so it never shimmers.
          vec3 dpx = dFdx( vViewPosition ), dpy = dFdy( vViewPosition );
          float near = surfRelief * smoothstep( 14.0, 2.0, length( vViewPosition ) ) * 0.012;
          float hx = dFdx( surfH ) * near, hy = dFdy( surfH ) * near;
          vec3 r1 = cross( dpy, normal ), r2 = cross( normal, dpx );
          float det = dot( dpx, r1 );
          vec3 g = sign( det ) * ( hx * r1 + hy * r2 );
          normal = normalize( max( abs( det ), 1e-9 ) * normal + g );
        }`,
      );
  };
  m.customProgramCacheKey = () => `surf-${kind}-${local}`;
  return m;
}

/* ---------- displacement: height maps drawn on a canvas once, then shared ---------- */

const cache = new Map<string, THREE.Texture>();
function cached(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) cache.set(key, (t = make()));
  return t;
}

/** Smooth tiling value noise, for height and flow maps. */
function tileNoise(size: number, cells: number, seed: number) {
  const grid = Array.from({ length: cells * cells }, (_, i) => {
    const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return s - Math.floor(s);
  });
  const at = (x: number, y: number) => grid[((y + cells) % cells) * cells + ((x + cells) % cells)];
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const gx = (x / size) * cells;
      const gy = (y / size) * cells;
      const ix = Math.floor(gx);
      const iy = Math.floor(gy);
      const fx = (gx - ix) ** 2 * (3 - 2 * (gx - ix));
      const fy = (gy - iy) ** 2 * (3 - 2 * (gy - iy));
      const a = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * fx;
      const b = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * fx;
      out[y * size + x] = a + (b - a) * fy;
    }
  return out;
}

export const heightMap = (cells: number, seed: number) =>
  cached(`height-${cells}-${seed}`, () => {
    const size = 128;
    const a = tileNoise(size, cells, seed);
    const b = tileNoise(size, cells * 3, seed + 1);
    const data = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const v = Math.round((a[i] * 0.72 + b[i] * 0.28) * 255);
      data.set([v, v, v, 255], i * 4);
    }
    const t = new THREE.DataTexture(data, size, size);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  });

/* ---------- flow map: a texture of directions that carries clouds and water along curling paths ---------- */

const flowMap = () =>
  cached('flow', () => {
    const size = 64;
    const n = tileNoise(size, 5, 4);
    const at = (x: number, y: number) => n[((y + size) % size) * size + ((x + size) % size)];
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        // The curl of the noise: directions that swirl but never pile up.
        const fx = (at(x, y + 1) - at(x, y - 1)) * 4;
        const fy = -(at(x + 1, y) - at(x - 1, y)) * 4;
        const c = (v: number) => Math.round(Math.max(0, Math.min(1, v * 0.5 + 0.5)) * 255);
        data.set([c(fx), c(fy), 0, 255], (y * size + x) * 4);
      }
    const t = new THREE.DataTexture(data, size, size);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  });

/** Two copies of the pattern slide along the flow and cross-fade, so the motion never visibly resets. */
const FLOW = /* glsl */ `
  uniform sampler2D tFlow; uniform float uTime;
  ${NOISE}
  float flowed( vec2 uv, float scale, float speed, float strength ) {
    vec2 dir = texture2D( tFlow, uv * 0.35 ).rg * 2.0 - 1.0 + vec2( 0.35, 0.1 );
    float t = uTime * speed; float a = fract( t ), b = fract( t + 0.5 );
    return mix( fbm( ( uv - dir * a * strength ) * scale ), fbm( ( uv - dir * b * strength ) * scale + 5.0 ), abs( a * 2.0 - 1.0 ) );
  }
`;

/** An English summer sky: clouds carried by the flow map, over a gradient that matches the fog at the horizon. */
export function sky(top: number, horizon: number, radius = 230) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTime: time,
        tFlow: { value: flowMap() },
        uTop: { value: new THREE.Color(top) },
        uHorizon: { value: new THREE.Color(horizon) },
      },
      vertexShader: `varying vec3 vDir; void main() { vDir = normalize( position ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
      fragmentShader: `${FLOW}
        uniform vec3 uTop; uniform vec3 uHorizon; varying vec3 vDir;
        void main() {
          vec3 d = normalize( vDir );
          float up = max( d.y, 0.0 );
          vec3 c = mix( uHorizon, uTop, pow( up, 0.55 ) );
          vec2 uv = d.xz / ( up + 0.22 );
          float cloud = smoothstep( 0.44, 0.74, flowed( uv, 1.5, 0.035, 0.7 ) );
          float shade = flowed( uv + 0.12, 2.6, 0.035, 0.7 );
          c = mix( c, mix( vec3( 0.72, 0.76, 0.82 ), vec3( 1.0, 0.985, 0.95 ), shade * 1.3 ), cloud * smoothstep( 0.02, 0.2, up ) * 0.9 );
          gl_FragColor = vec4( c, 1.0 );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.renderOrder = -1;
  mesh.userData.noShadow = true;
  return mesh;
}

/** The sea: a displaced surface, with glints carried along the flow map. */
export function sea(w: number, d: number, deep: number, light: number, horizon: number, glint = 1) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d, 120, 90),
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: time,
        tFlow: { value: flowMap() },
        tHeight: { value: heightMap(6, 2) },
        uDeep: { value: new THREE.Color(deep) },
        uLight: { value: new THREE.Color(light) },
        uHorizon: { value: new THREE.Color(horizon) },
        uGlint: { value: glint },
      },
      vertexShader: `uniform sampler2D tHeight; uniform float uTime; varying vec2 vP; varying float vH; varying float vDist;
        void main() {
          vec3 p = position; vP = p.xy * 0.05;
          vH = texture2D( tHeight, vP * 0.6 + uTime * 0.012 ).r * 0.6 + texture2D( tHeight, vP * 1.4 - uTime * 0.017 ).r * 0.4;
          p.z += ( vH - 0.5 ) * 1.6;
          vec4 mv = modelViewMatrix * vec4( p, 1.0 ); vDist = -mv.z; gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `${FLOW}
        uniform vec3 uDeep; uniform vec3 uLight; uniform vec3 uHorizon; uniform float uGlint; varying vec2 vP; varying float vH; varying float vDist;
        void main() {
          float ripple = flowed( vP, 9.0, 0.22, 0.35 );
          vec3 c = mix( uDeep, uLight, smoothstep( 0.35, 0.7, vH * 0.5 + ripple * 0.5 ) * 0.55 );
          c += vec3( 1.0, 0.95, 0.82 ) * pow( smoothstep( 0.52, 0.8, ripple ), 3.0 ) * 1.6 * uGlint;
          c = mix( c, uHorizon, smoothstep( 40.0, 190.0, vDist ) );
          gl_FragColor = vec4( c, 1.0 );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.userData.noShadow = true;
  return mesh;
}

/* ---------- planar reflection: a polished floor that mirrors the room, clearest at a glancing angle ---------- */

export function polishedFloor(w: number, d: number, strength: number) {
  const base = Reflector as unknown as { ReflectorShader: { uniforms: Record<string, THREE.IUniform>; vertexShader: string } };
  const mirror = new Reflector(new THREE.PlaneGeometry(w, d), {
    textureWidth: 512,
    textureHeight: 512,
    clipBias: 0.003,
    multisample: 0,
    shader: {
      name: 'PolishedFloor',
      uniforms: { ...base.ReflectorShader.uniforms, uStrength: { value: strength } },
      vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; varying vec3 vCam;
        void main() { vUv = textureMatrix * vec4( position, 1.0 ); vW = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vCam = cameraPosition;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
      fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; uniform float uStrength; varying vec4 vUv; varying vec3 vW; varying vec3 vCam;
        ${NOISE}
        void main() {
          vec2 uv = vUv.xy / vUv.w;
          float rough = fbm( vW.xz * 6.0 );
          vec2 j = ( vec2( vn( vW.xz * 40.0 ), vn( vW.zx * 40.0 + 9.0 ) ) - 0.5 ) * 0.012;
          vec3 r = vec3( 0.0 );
          for ( int i = 0; i < 5; i ++ ) r += texture2D( tDiffuse, uv + j + vec2( 0.0, float( i ) - 2.0 ) * 0.004 ).rgb;
          float facing = abs( normalize( vCam - vW ).y );
          float f = uStrength * mix( 1.0, 0.25, facing ) * ( 0.65 + 0.5 * rough );
          gl_FragColor = vec4( r / 5.0, clamp( f, 0.0, 1.0 ) );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  });
  const m = mirror.material as THREE.ShaderMaterial;
  m.transparent = true;
  m.depthWrite = false;
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = 0.004;
  mirror.userData.noShadow = true;
  return mirror;
}

/* ---------- volumetric light: a beam you can see, with dust drifting through it ---------- */

/**
 * A shaft of light from a rectangle `w` by `h` at `from`, reaching `to`. Several crossed sheets fake the
 * depth, each fading at its edges and along its length.
 */
export function shaft(from: THREE.Vector3, to: THREE.Vector3, w: number, h: number, color: number, strength: number, spread = 1.35) {
  const g = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: time, uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } },
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main() { vUv = uv; vW = ( modelMatrix * vec4( position, 1.0 ) ).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uStrength; varying vec2 vUv; varying vec3 vW; ${NOISE}
      void main() {
        float edge = smoothstep( 0.0, 0.32, vUv.x ) * smoothstep( 1.0, 0.68, vUv.x );
        float along = smoothstep( 0.0, 0.06, vUv.y ) * pow( max( 1.0 - vUv.y, 0.0 ), 1.4 );
        float smoke = 0.5 + fbm( vW.xy * 1.3 + vec2( uTime * 0.05, -uTime * 0.03 ) + vW.z );
        gl_FragColor = vec4( uColor * uStrength * edge * along * smoke, 1.0 );
      }`,
  });
  const dir = to.clone().sub(from);
  const len = dir.length();
  dir.normalize();
  const side = new THREE.Vector3(1, 0, 0);
  if (Math.abs(dir.x) > 0.9) side.set(0, 0, 1);
  const up = new THREE.Vector3().crossVectors(side, dir).normalize();
  const sheet = (axis: THREE.Vector3, half: number, offset: THREE.Vector3) => {
    const geo = new THREE.BufferGeometry();
    const p: number[] = [];
    for (const [s, l] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) {
      const v = from.clone().add(offset).addScaledVector(dir, l * len).addScaledVector(axis, s * half * (l ? spread : 1));
      p.push(v.x, v.y, v.z);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.noShadow = true;
    g.add(mesh);
  };
  for (const k of [-0.6, 0, 0.6]) sheet(side, w / 2, up.clone().multiplyScalar(k * h * 0.5));
  for (const k of [-0.5, 0.5]) sheet(up, h / 2, side.clone().multiplyScalar(k * w * 0.5));
  return g;
}

/* ---------- particles: drifting motes, a puff of dust, falling paper ---------- */

/** Dust hanging in the air of a box centred on `at`. Moves entirely on the graphics card. */
export function motes(count: number, at: THREE.Vector3, size: THREE.Vector3, color: number, opacity = 0.5, px = 5) {
  const p = new Float32Array(count * 3);
  const s = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    p.set([Math.random(), Math.random(), Math.random()], i * 3);
    s[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(s, 1));
  const pts = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: time,
        uAt: { value: at },
        uSize: { value: size },
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
        uPx: { value: px },
      },
      vertexShader: `attribute float seed; uniform float uTime; uniform vec3 uAt; uniform vec3 uSize; uniform float uPx; varying float vA;
        void main() {
          vec3 q = fract( position + vec3( sin( uTime * 0.11 + seed * 20.0 ) * 0.05, uTime * ( 0.004 + seed * 0.008 ), cos( uTime * 0.09 + seed * 31.0 ) * 0.05 ) );
          vA = smoothstep( 0.0, 0.15, q.y ) * smoothstep( 1.0, 0.85, q.y ) * ( 0.35 + 0.65 * abs( sin( uTime * 0.6 + seed * 40.0 ) ) );
          vec4 mv = modelViewMatrix * vec4( uAt + ( q - 0.5 ) * uSize, 1.0 );
          gl_PointSize = uPx * ( 0.5 + seed ) * 2.0 / max( -mv.z, 0.4 ); gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vA;
        void main() { float d = length( gl_PointCoord - 0.5 ); gl_FragColor = vec4( uColor * smoothstep( 0.5, 0.0, d ) * vA * uOpacity, 1.0 ); }`,
    }),
  );
  pts.frustumCulled = false;
  return pts;
}

/** A one-shot burst: turf kicked up, or torn paper thrown in the air. `fire` restarts it at a point. */
export function burst(count: number, colors: number[], opts: { speed: number; up: number; gravity: number; life: number; px: number }) {
  const v = new Float32Array(count * 3);
  const c = new Float32Array(count * 3);
  const s = new Float32Array(count);
  const col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * opts.speed;
    v.set([Math.cos(a) * r, opts.up * (0.35 + Math.random()), Math.sin(a) * r], i * 3);
    col.setHex(colors[i % colors.length]);
    c.set([col.r, col.g, col.b], i * 3);
    s[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(v, 3));
  geo.setAttribute('tint', new THREE.BufferAttribute(c, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(s, 1));
  const start = { value: -999 };
  const at = { value: new THREE.Vector3() };
  const points = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: time, uStart: start, uAt: at, uG: { value: opts.gravity }, uLife: { value: opts.life }, uPx: { value: opts.px } },
      vertexShader: `attribute vec3 tint; attribute float seed; uniform float uTime; uniform float uStart; uniform vec3 uAt; uniform float uG; uniform float uLife; uniform float uPx; varying vec3 vC; varying float vA;
        void main() {
          float t = uTime - uStart; float k = t / uLife; vC = tint; vA = k < 0.0 || k > 1.0 ? 0.0 : 1.0 - k * k;
          vec3 p = uAt + position * t * ( 1.0 - 0.35 * k ) + vec3( sin( t * 3.0 + seed * 9.0 ) * 0.2 * k, -uG * t * t, 0.0 );
          p.y = max( p.y, 0.02 );
          vec4 mv = modelViewMatrix * vec4( p, 1.0 ); gl_PointSize = vA > 0.0 ? uPx * ( 0.5 + seed ) * 8.0 / max( -mv.z, 0.5 ) : 0.0; gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main() { float d = length( gl_PointCoord - 0.5 ); if ( vA <= 0.0 ) discard; gl_FragColor = vec4( vC, vA * smoothstep( 0.5, 0.2, d ) ); }`,
    }),
  );
  points.frustumCulled = false;
  return {
    points,
    fire: (p: THREE.Vector3) => {
      at.value.copy(p);
      start.value = time.value;
    },
  };
}

/* ---------- fractal trees, with alpha-masked leaves ---------- */

const leafTexture = () =>
  cached('leaf', () => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    // A spray of small leaves on a transparent card: the alpha channel does the cutting out.
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4;
      const r = Math.sqrt(i / 46) * 52;
      x.save();
      x.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      x.rotate(a * 1.7);
      const l = 62 + ((i * 37) % 38);
      x.fillStyle = `hsl(${82 + ((i * 13) % 26)} 42% ${l * 0.42}%)`;
      x.beginPath();
      x.ellipse(0, 0, 11, 5.4, 0, 0, Math.PI * 2);
      x.fill();
      x.restore();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });

const bladeTexture = () =>
  cached('blade', () => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const x = c.getContext('2d')!;
    for (let i = 0; i < 13; i++) {
      const bx = 5 + i * 4.4;
      const tip = bx + (((i * 29) % 17) - 8);
      const h = 26 + ((i * 41) % 34);
      x.fillStyle = `hsl(${86 + ((i * 7) % 16)} 38% ${34 + ((i * 11) % 16)}%)`;
      x.beginPath();
      x.moveTo(bx - 2.4, 64);
      x.quadraticCurveTo(bx - 1, 64 - h * 0.6, tip, 64 - h);
      x.quadraticCurveTo(bx + 2, 64 - h * 0.5, bx + 2.4, 64);
      x.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });

/** Bend with the wind, more at the top. `amount` is in metres. */
function sway(m: THREE.Material, amount: number, top: string) {
  m.onBeforeCompile = (s) => {
    // Both sides of a leaf or blade catch the light: don't flip the back to face away from the sun.
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( vNormal );');
    s.uniforms.uTime = time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      { vec3 o = vec3( instanceMatrix[3][0], 0.0, instanceMatrix[3][2] );
        transformed.x += sin( uTime * 1.6 + o.x * 0.7 + o.z * 0.5 ) * ${amount.toFixed(3)} * ( ${top} ); }`,
    );
  };
  m.customProgramCacheKey = () => `sway-${amount}-${top}`;
}

/**
 * Trees grown by one rule applied to itself: every branch splits into smaller copies. The branches are one
 * instanced mesh and the leaves another, however many trees there are.
 */
export function trees(spots: { x: number; z: number; h: number }[], random: () => number) {
  const g = new THREE.Group();
  const wood: THREE.Matrix4[] = [];
  const leaves: THREE.Matrix4[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const grow = (base: THREE.Vector3, dir: THREE.Vector3, len: number, thick: number, depth: number) => {
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
    wood.push(new THREE.Matrix4().compose(base.clone().addScaledVector(dir, len / 2), q, new THREE.Vector3(thick, len, thick)));
    const tip = base.clone().addScaledVector(dir, len);
    if (depth <= 1)
      for (let i = 0; i < 2; i++) {
        const s = len * (1.5 + random() * 0.9);
        const e = new THREE.Euler(random() * 1.2 - 0.6, random() * Math.PI, random() * 1.2 - 0.6);
        leaves.push(new THREE.Matrix4().compose(tip.clone().add(new THREE.Vector3((random() - 0.5) * len, (random() - 0.3) * len, (random() - 0.5) * len)), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(s, s, s)));
      }
    if (depth === 0) return;
    const n = depth > 2 ? 4 : 3;
    const twist = random() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = twist + (i / n) * Math.PI * 2;
      const lean = 0.42 + random() * 0.38;
      const side = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      const d = dir.clone().multiplyScalar(Math.cos(lean)).addScaledVector(side, Math.sin(lean)).normalize();
      grow(tip, d, len * (0.66 + random() * 0.12), thick * 0.6, depth - 1);
    }
  };
  for (const t of spots) grow(new THREE.Vector3(t.x, 0, t.z), up.clone(), t.h * 0.34, t.h * 0.035, 3);

  const bark = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.7, 1, 1, 5), new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 1 }), wood.length);
  wood.forEach((m, i) => bark.setMatrixAt(i, m));
  const leafMat = new THREE.MeshStandardMaterial({ map: leafTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 });
  sway(leafMat, 0.04, '1.0');
  const canopy = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), leafMat, leaves.length);
  const tint = new THREE.Color();
  leaves.forEach((m, i) => {
    canopy.setMatrixAt(i, m);
    canopy.setColorAt(i, tint.setHSL(0.25 + random() * 0.05, 0.25, 0.62 + random() * 0.3));
  });
  bark.userData.noShadow = canopy.userData.noShadow = true;
  g.add(bark, canopy);
  return g;
}

/** Tufts of grass, cut out with an alpha mask, scattered by `place`. */
export function tufts(count: number, place: (i: number) => { x: number; z: number; s: number }) {
  const m = new THREE.MeshStandardMaterial({ map: bladeTexture(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 1 });
  sway(m, 0.18, 'uv.y');
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  // Light the blades like the ground they stand on, not like upright cards.
  const n = geo.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const mesh = new THREE.InstancedMesh(geo, m, count);
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    const p = place(i);
    q.setFromAxisAngle(up, i * 2.4);
    mesh.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(p.x, 0, p.z), q, new THREE.Vector3(p.s * 1.6, p.s, p.s)));
  }
  mesh.userData.noCast = true;
  mesh.frustumCulled = false;
  return mesh;
}
