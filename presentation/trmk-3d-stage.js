(() => {
/* =============================================================================
 * TRMK V2 · 3D Stage — instrument-grade Three.js modules for the keynote deck
 *
 *   initAcousticTerrain3D(canvasEl) -> { setActive(bool), resize(), dispose() }
 *   initThermalPcb3D(canvasEl)      -> { setThermalState(0|1), setActive(bool),
 *                                        resize(), dispose() }
 *
 * Fail-safe by design: Three.js is pulled from esm.sh through a guarded dynamic
 * import. If the network, the import or WebGL fails, both controllers become
 * silent no-ops; the deck keeps working and nothing is logged.
 *
 * Brand: closed palette only (#22182C, #F7F6F2, #FFB703, #9E6B00, #00A859,
 * #0077E6). No bloom, no glow, no shadows. Every state change runs on
 * cubic-bezier(0.22, 1, 0.36, 1).
 * ========================================================================== */

const THREE_URL = 'https://esm.sh/three@0.170.0';

const TOKEN = {
  ink: '#22182C',
  canvas: '#F7F6F2',
  marigold: '#FFB703',
  marigoldText: '#9E6B00', // light-surface variant: used for 1px lines over #F7F6F2
  emerald: '#00A859',
  cobalt: '#0077E6',
};

const MOTION_TRACE_MS = 1200;

/* ------------------------------------------------------------------------- */
/* Guarded loader: one shared import; resolves to null on any failure.        */
/* ------------------------------------------------------------------------- */
let threePromise = null;
function loadThree() {
  if (!threePromise) {
    try {
      threePromise = import(/* @vite-ignore */ THREE_URL).catch(() => null);
    } catch {
      threePromise = Promise.resolve(null);
    }
  }
  return threePromise;
}

/* ------------------------------------------------------------------------- */
/* Math + color helpers                                                       */
/* ------------------------------------------------------------------------- */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const damp = (dt, rate) => 1 - Math.exp(-dt * rate);

/** CSS cubic-bezier(x1, y1, x2, y2) as a JS easing function. */
function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(t) - x;
      if (Math.abs(err) < 1e-6) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 24; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-6) break;
      if (v < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
const easeSignal = cubicBezier(0.22, 1, 0.36, 1);

function hexToSrgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

/**
 * Color ramp sampled into a linear-space LUT (vertex colors are linear in
 * three's working space). Interpolation happens in sRGB so midpoints match
 * the CSS signal gradient.
 */
function buildLut(stops, size = 256) {
  const lut = new Float32Array(size * 3);
  const rgb = stops.map(([p, hex]) => [p, hexToSrgb(hex)]);
  for (let i = 0; i < size; i++) {
    const p = i / (size - 1);
    let k = 0;
    while (k < rgb.length - 2 && p > rgb[k + 1][0]) k++;
    const [p0, c0] = rgb[k];
    const [p1, c1] = rgb[k + 1];
    const t = p1 > p0 ? clamp((p - p0) / (p1 - p0), 0, 1) : 0;
    for (let ch = 0; ch < 3; ch++) lut[i * 3 + ch] = srgbToLinear(lerp(c0[ch], c1[ch], t));
  }
  return lut;
}
function writeLut(lut, v, out, o) {
  const i = Math.round(clamp(v, 0, 1) * (lut.length / 3 - 1)) * 3;
  out[o] = lut[i];
  out[o + 1] = lut[i + 1];
  out[o + 2] = lut[i + 2];
}

const hash2 = (i, j) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Smooth 1D value noise along x, decorrelated per integer lane j. */
function vnoise(x, j) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash2(i, j), hash2(i + 1, j), u);
}

function orbitCamera(camera, target, yaw, pitch, dist) {
  const cp = Math.cos(pitch);
  camera.position.set(
    target.x + dist * Math.sin(yaw) * cp,
    target.y + dist * Math.sin(pitch),
    target.z + dist * Math.cos(yaw) * cp
  );
  camera.lookAt(target);
}

function disposeScene(scene) {
  scene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    mats.forEach((m) => {
      if (m.map) m.map.dispose();
      m.dispose();
    });
  });
}

/** Probe WebGL2 on a throwaway canvas so three never logs a context error. */
let webgl2Ok = null;
function hasWebGL2() {
  if (webgl2Ok !== null) return webgl2Ok;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    webgl2Ok = !!gl;
    const lose = gl && gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
  } catch {
    webgl2Ok = false;
  }
  return webgl2Ok;
}

const prefersReducedMotion = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

/* ------------------------------------------------------------------------- */
/* Stage harness: loading, sizing, rAF lifecycle, context loss, fail-safety.  */
/* ------------------------------------------------------------------------- */
function createStage(canvasEl, { alpha, build }) {
  const st = {
    active: false,
    ready: false,
    dead: !canvasEl || typeof window === 'undefined',
    lost: false,
    raf: 0,
    last: 0,
    t: 0,
    renderer: null,
    view: null, // { scene, camera, update(dt, t, reduced), onResize(w, h), dispose(), ... }
    queue: [],
  };

  const renderOnce = (dt) => {
    st.view.update(dt, st.t, prefersReducedMotion());
    st.renderer.render(st.view.scene, st.view.camera);
  };

  const safeRender = (dt) => {
    if (!st.ready || st.dead || st.lost) return;
    try {
      renderOnce(dt);
    } catch {
      kill();
    }
  };

  function frame(now) {
    st.raf = 0;
    if (!st.active || st.dead || st.lost) return;
    const dt = st.last ? Math.min((now - st.last) / 1000, 0.05) : 1 / 60;
    st.last = now;
    st.t += dt;
    safeRender(dt);
    if (!st.dead) st.raf = requestAnimationFrame(frame);
  }

  function start() {
    if (st.raf || !st.ready || !st.active || st.dead || st.lost) return;
    st.last = 0;
    st.raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (st.raf) cancelAnimationFrame(st.raf);
    st.raf = 0;
  }

  function resize() {
    if (!st.ready || st.dead) return;
    const w = canvasEl.clientWidth;
    const h = canvasEl.clientHeight;
    if (!w || !h) return;
    // The deck scales a fixed 1920x1080 stage with a CSS transform: match the
    // drawing buffer to real device pixels, not to layout pixels.
    const rect = canvasEl.getBoundingClientRect();
    const visualScale = rect.width > 0 ? rect.width / w : 1;
    const pr = clamp((window.devicePixelRatio || 1) * visualScale, 0.75, 2);
    try {
      st.renderer.setPixelRatio(pr);
      st.renderer.setSize(w, h, false);
      st.view.onResize(w, h);
    } catch {
      kill();
      return;
    }
    if (!st.raf) safeRender(0);
  }

  const onWindowResize = () => resize();
  const onContextLost = (e) => {
    e.preventDefault();
    st.lost = true;
    stop();
  };
  const onContextRestored = () => {
    st.lost = false;
    resize();
    start();
  };
  let ro = null;

  function kill() {
    if (st.dead) return;
    st.dead = true;
    stop();
    window.removeEventListener('resize', onWindowResize);
    if (canvasEl) {
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);
    }
    if (ro) ro.disconnect();
    try {
      if (st.view) {
        st.view.dispose();
        disposeScene(st.view.scene);
      }
      if (st.renderer) st.renderer.dispose();
    } catch {
      /* silent by contract */
    }
  }

  if (!st.dead && !hasWebGL2()) st.dead = true;

  if (!st.dead) {
    loadThree().then((THREE) => {
      if (!THREE || st.dead) return;
      try {
        st.renderer = new THREE.WebGLRenderer({
          canvas: canvasEl,
          antialias: true,
          alpha,
          powerPreference: 'high-performance',
        });
        st.renderer.outputColorSpace = THREE.SRGBColorSpace;
        st.view = build(THREE, st.renderer, canvasEl, { renderIfIdle: () => !st.raf && safeRender(0) });
      } catch {
        kill();
        return;
      }
      st.ready = true;
      canvasEl.addEventListener('webglcontextlost', onContextLost, false);
      canvasEl.addEventListener('webglcontextrestored', onContextRestored, false);
      window.addEventListener('resize', onWindowResize, { passive: true });
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(onWindowResize);
        ro.observe(canvasEl);
      }
      const q = st.queue.splice(0);
      q.forEach((fn) => {
        try {
          fn();
        } catch {
          /* ignore */
        }
      });
      resize();
      start();
    });
  }

  return {
    st,
    /** Run fn once the view exists (immediately if it already does). */
    whenReady(fn) {
      if (st.dead) return;
      if (st.ready) {
        try {
          fn();
        } catch {
          /* ignore */
        }
      } else st.queue.push(fn);
    },
    setActive(on) {
      st.active = !!on;
      if (st.active) start();
      else stop();
    },
    resize,
    dispose: kill,
    renderIfIdle: () => {
      if (!st.raf) safeRender(0);
    },
  };
}

/* =============================================================================
 * SLIDE 1 · ACOUSTIC TERRAIN
 * 64 x 48 bioacoustic spectrogram topography: X = time (scrolling), Z = freq,
 * Y = band energy. Hidden-line ridge plot over flat #22182C.
 * ========================================================================== */

/** Deterministic song phrase (normalized time, period SONG_PERIOD; f in 0..1). */
const SONG_PERIOD = 1.5;
const SONG = (() => {
  const s = [];
  // Descending trill: 8 short down-chirps
  for (let i = 0; i < 8; i++) {
    const f0 = 0.5 - i * 0.012;
    s.push({ t0: 0.04 + i * 0.072, dur: 0.05, f0, f1: f0 - 0.1, fm: 0, fmRate: 0, amp: 0.86 - i * 0.02 });
  }
  // Rising whistle, frequency-modulated whistle, terminal flourish, buzz
  s.push({ t0: 0.64, dur: 0.13, f0: 0.22, f1: 0.36, fm: 0, fmRate: 0, amp: 0.9 });
  s.push({ t0: 0.82, dur: 0.16, f0: 0.3, f1: 0.31, fm: 0.035, fmRate: 3, amp: 1.0 });
  s.push({ t0: 1.04, dur: 0.11, f0: 0.62, f1: 0.18, fm: 0, fmRate: 0, amp: 0.95 });
  s.push({ t0: 1.22, dur: 0.14, f0: 0.4, f1: 0.38, fm: 0.018, fmRate: 9, amp: 0.55 });
  return s;
})();
const HARMONIC_GAIN = [0, 1, 0.45, 0.2];
const BAND_SIGMA = 0.028;

function songEnergy(tau, f) {
  const tm = ((tau % SONG_PERIOD) + SONG_PERIOD) % SONG_PERIOD;
  let sum = 0;
  for (let i = 0; i < SONG.length; i++) {
    const s = SONG[i];
    const p = (tm - s.t0) / s.dur;
    if (p <= 0 || p >= 1) continue;
    const env = Math.pow(Math.sin(Math.PI * p), 0.7);
    const fc = s.f0 + (s.f1 - s.f0) * p + s.fm * Math.sin(p * Math.PI * 2 * s.fmRate);
    for (let k = 1; k <= 3; k++) {
      const fk = fc * k;
      if (fk > 1.05) break;
      const d = (f - fk) / (BAND_SIGMA * (1 + 0.3 * (k - 1)));
      sum += s.amp * HARMONIC_GAIN[k] * env * Math.exp(-0.5 * d * d);
    }
  }
  return sum;
}

function buildAcousticTerrain(THREE, renderer, canvas) {
  const COLS = 64;
  const ROWS = 48;
  const W = 168;
  const D = 80;
  const HMAX = 16;
  const N = COLS * ROWS;

  const inkColor = new THREE.Color(TOKEN.ink);
  renderer.setClearColor(inkColor, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(inkColor, 110, 235);
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 1, 600);
  const target = new THREE.Vector3(0, 3, -2);

  // ---- shared grid buffers --------------------------------------------------
  const xs = new Float32Array(COLS);
  const zs = new Float32Array(ROWS);
  for (let c = 0; c < COLS; c++) xs[c] = -W / 2 + (c / (COLS - 1)) * W;
  for (let r = 0; r < ROWS; r++) zs[r] = D / 2 - (r / (ROWS - 1)) * D; // low freq at front

  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 4);
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = (r * COLS + c) * 3;
      pos[i] = xs[c];
      pos[i + 2] = zs[r];
    }
  }
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  const colAttr = new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage);

  const tri = [];
  const rowSeg = [];
  const colSeg = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      if (c < COLS - 1) rowSeg.push(i, i + 1);
      if (r < ROWS - 1) colSeg.push(i, i + COLS);
      if (c < COLS - 1 && r < ROWS - 1) tri.push(i, i + COLS, i + 1, i + 1, i + COLS, i + COLS + 1);
    }
  }

  const makeGeo = (index, withColor) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', posAttr);
    if (withColor) g.setAttribute('color', colAttr);
    g.setIndex(index);
    return g;
  };

  // Hidden-line occluder in the exact canvas color: ridges behind peaks vanish
  // like a plotter drawing, no shading, no glow.
  const solid = new THREE.Mesh(
    makeGeo(tri, false),
    new THREE.MeshBasicMaterial({
      color: inkColor,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    })
  );
  const ridges = new THREE.LineSegments(
    makeGeo(rowSeg, true),
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })
  );
  const cross = new THREE.LineSegments(
    makeGeo(colSeg, true),
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.26, depthWrite: false })
  );
  ridges.renderOrder = 2;
  cross.renderOrder = 1;
  [solid, ridges, cross].forEach((o) => {
    o.frustumCulled = false;
    scene.add(o);
  });

  // ---- instrument frame: base plate hairline, time/freq ticks, energy axis --
  const frame = [];
  const y0 = -0.05;
  const L = -W / 2, R = W / 2, F = D / 2, B = -D / 2;
  frame.push(L, y0, F, R, y0, F, R, y0, F, R, y0, B, R, y0, B, L, y0, B, L, y0, B, L, y0, F);
  for (let c = 0; c < COLS; c += 8) frame.push(xs[c], y0, F, xs[c], y0, F + 2.2);
  frame.push(xs[COLS - 1], y0, F, xs[COLS - 1], y0, F + 2.2);
  for (let r = 0; r < ROWS; r += 8) frame.push(R, y0, zs[r], R + 2.2, y0, zs[r]);
  frame.push(R, y0, zs[ROWS - 1], R + 2.2, y0, zs[ROWS - 1]);
  frame.push(L, 0, B, L, HMAX, B);
  for (let k = 1; k <= 4; k++) frame.push(L, (HMAX * k) / 4, B, L + 1.6, (HMAX * k) / 4, B);
  const frameGeo = new THREE.BufferGeometry();
  frameGeo.setAttribute('position', new THREE.Float32BufferAttribute(frame, 3));
  const frameLines = new THREE.LineSegments(
    frameGeo,
    new THREE.LineBasicMaterial({ color: new THREE.Color(TOKEN.canvas), transparent: true, opacity: 0.16, depthWrite: false })
  );
  scene.add(frameLines);

  // ---- color ramp: cobalt floor -> emerald harmonics -> marigold vocal peaks
  const lut = buildLut([
    [0, TOKEN.cobalt],
    [0.42, TOKEN.emerald],
    [0.82, TOKEN.marigold],
    [1, TOKEN.marigold],
  ]);

  // ---- pointer parallax ----------------------------------------------------
  const pointer = { x: 0, y: 0 };
  const onPointerMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    pointer.y = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const cam = { yaw: 0, pitch: 0.5, dist: 112 };
  let songTime = 0;
  let waveTime = 0;
  let aspect = 16 / 9;

  function writeTerrain() {
    const scroll = songTime * 0.055;
    for (let r = 0; r < ROWS; r++) {
      const f = r / (ROWS - 1);
      const windFloor = 0.11 * Math.exp(-f / 0.1);
      for (let c = 0; c < COLS; c++) {
        const tau = scroll + c / (COLS - 1);
        let e = songEnergy(tau, f);
        e += windFloor * (0.65 + 0.35 * vnoise(tau * 9, 7));
        e += 0.022 * vnoise(tau * 42, r);
        const a = 1 - Math.exp(-1.6 * e); // dB-like compression, 0..~0.8
        const x = xs[c];
        const z = zs[r];
        const ripple = 0.32 * Math.sin(0.16 * x + 0.09 * z - 1.25 * waveTime) * (1 - a);
        const i = r * COLS + c;
        pos[i * 3 + 1] = a * HMAX + ripple;
        const v = clamp(a / 0.78, 0, 1);
        writeLut(lut, v, col, i * 4);
        col[i * 4 + 3] = 0.34 + 0.66 * smoothstep(0.03, 0.5, v);
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }

  return {
    scene,
    camera,
    update(dt, t, reduced) {
      if (!reduced) {
        songTime += dt;
        waveTime += dt;
      }
      writeTerrain();
      const k = dt > 0 ? damp(dt, 2.6) : 1;
      const drift = reduced ? 0 : Math.sin(t * 0.07) * 0.035;
      const tYaw = pointer.x * 0.14 + drift;
      const tPitch = 0.5 - pointer.y * 0.06;
      cam.yaw = lerp(cam.yaw, tYaw, k);
      cam.pitch = lerp(cam.pitch, tPitch, k);
      orbitCamera(camera, target, cam.yaw, cam.pitch, cam.dist * Math.max(1, 1.45 / aspect));
    },
    onResize(w, h) {
      aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    dispose() {
      window.removeEventListener('pointermove', onPointerMove);
    },
  };
}

/* =============================================================================
 * SLIDE 2 · THERMAL PCB
 * Field-node mainboard (U1 QFN MCU, U2 regulator, L1 buck inductor) with a
 * 40 x 40 thermal contour surface over U2. state 0 = Rev A2 LDO @ 103 °C,
 * state 1 = Rev A3 Buck @ 38 °C.
 * ========================================================================== */

const BOARD = { w: 64, d: 40, t: 1.6 };
const PX_PER_UNIT = 32; // silkscreen texture resolution: 2048 x 1280
const U1 = { x: -13, z: -1, size: 9, h: 0.9 };
const U2 = { x: 15, z: 3, w: 6.5, d: 3.5, h: 1.7 };
const L1 = { x: 15, z: -7, size: 5, h: 2.2 };
const Y1 = { x: -13, z: 9.5, w: 3.2, d: 2.5, h: 0.8 };

const THERMAL = {
  grid: 40,
  size: 26,
  baseY: 3.0,
  ambient: 25,
  kHeight: 0.15, // world units per °C above ambient
  peak: [103, 38],
  sigma: [1.7, 6.5],
  isotherms: [40, 55, 70, 85, 100],
};

const TRACES = [
  [[-8.5, -2.5], [-3, -2.5], [1, 1.5], [9, 1.5], [12.7, 5.2]],
  [[-8.5, 0.5], [-4, 0.5], [-1, 3.5], [6, 3.5], [9, 6.5], [15, 6.5]],
  [[17.3, 6.35], [17.3, 8.5], [20.8, 12], [31.3, 12]],
  [[-15, -5.5], [-15, -10], [-12, -13], [-4, -13], [-4, -19.4]],
  [[-11, -5.5], [-11, -9], [-9, -11], [6, -11], [8, -13], [8, -19.4]],
  [[-17.5, -1], [-24, -1], [-27, 2], [-27, 8]],
  [[15, -0.6], [15, -4.5]],
  [[17.5, -8], [24, -8], [28, -12], [31.3, -12]],
];
const VIAS = [[1, 1.5], [-1, 3.5], [-27, 8], [-4, -13], [24, -8], [20.8, 12], [-24, -1]];
const MOUNT_HOLES = [[-28.5, -16.5], [28.5, -16.5], [-28.5, 16.5], [28.5, 16.5]];
const PASSIVES = [
  { x: -5, z: -6.5, rot: false },
  { x: -5, z: 4.5, rot: false },
  { x: -20.5, z: -7, rot: true },
  { x: -20.5, z: 5, rot: true },
  { x: -8, z: 9.5, rot: true },
  { x: -18, z: 9.5, rot: true },
  { x: 9.5, z: 9.5, rot: true },
  { x: 21, z: 9.5, rot: true },
  { x: 21, z: 1, rot: true },
  { x: 9, z: -4, rot: false },
];

function drawSilkscreen(ctx, state) {
  const s = PX_PER_UNIT;
  const P = (x, z) => [(x + BOARD.w / 2) * s, (z + BOARD.d / 2) * s];
  const { width, height } = ctx.canvas;
  const silk = 'rgba(247, 246, 242, 0.62)';
  const mono = "'Fira Code', ui-monospace, monospace";

  ctx.fillStyle = TOKEN.ink;
  ctx.fillRect(0, 0, width, height);

  // Copper under solder mask: 45°-mitered traces, barely lifted off the mask
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(247, 246, 242, 0.13)';
  ctx.lineWidth = 0.24 * s;
  TRACES.forEach((pts) => {
    ctx.beginPath();
    pts.forEach(([x, z], i) => (i ? ctx.lineTo(...P(x, z)) : ctx.moveTo(...P(x, z))));
    ctx.stroke();
  });
  ctx.lineWidth = 0.09 * s;
  ctx.strokeStyle = 'rgba(247, 246, 242, 0.3)';
  VIAS.forEach(([x, z]) => {
    ctx.beginPath();
    ctx.arc(...P(x, z), 0.32 * s, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Mounting holes: gold annular ring + drilled center (dark surface: marigold allowed)
  MOUNT_HOLES.forEach(([x, z]) => {
    ctx.beginPath();
    ctx.arc(...P(x, z), 1.15 * s, 0, Math.PI * 2);
    ctx.fillStyle = TOKEN.marigold;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(...P(x, z), 0.68 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#140e1a';
    ctx.fill();
  });

  // Silkscreen outlines
  ctx.strokeStyle = silk;
  ctx.lineWidth = 3;
  ctx.lineCap = 'butt';
  const outline = (cx, cz, w, d, dashed = false) => {
    const [x0, y0] = P(cx - w / 2, cz - d / 2);
    ctx.setLineDash(dashed ? [10, 9] : []);
    ctx.strokeRect(x0, y0, w * s, d * s);
    ctx.setLineDash([]);
  };
  outline(U1.x, U1.z, 11, 11);
  outline(U2.x, U2.z - 0.1, 8, 8.6);
  outline(L1.x, L1.z, 6.4, 6.4, state === 0);
  outline(Y1.x, Y1.z, 4.6, 3.6);
  // Pin-1 marker
  ctx.beginPath();
  ctx.arc(...P(U1.x - 6.2, U1.z - 6.2), 0.28 * s, 0, Math.PI * 2);
  ctx.fillStyle = silk;
  ctx.fill();

  // Designators — uppercase telemetry style
  ctx.fillStyle = silk;
  ctx.textBaseline = 'alphabetic';
  ctx.font = `500 30px ${mono}`;
  const label = (text, x, z, align = 'left') => {
    ctx.textAlign = align;
    ctx.fillText(text, ...P(x, z));
  };
  label('U1 MCU', U1.x - 5.5, U1.z - 6.4);
  label('Y1', Y1.x + 2.8, Y1.z + 0.5);
  label(state ? 'U2 BUCK' : 'U2 LDO', U2.x + 4.6, U2.z + 4.8);
  label(state ? 'L1 4.7UH' : 'L1 DNP', L1.x + 3.8, L1.z + 0.5);
  label('TRMK FIELD NODE', -25.5, 18.3);
  label(state ? 'REV A3' : 'REV A2', 25.5, 18.3, 'right');
}

function buildThermalPcb(THREE, renderer, canvas, host) {
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 16 / 9, 1, 800);
  const target = new THREE.Vector3(1, 2.5, 1);

  scene.add(new THREE.AmbientLight(0xffffff, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-30, 60, 40);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.6);
  rim.position.set(40, 20, -50);
  scene.add(rim);

  const C = (hex) => new THREE.Color(hex);
  const matInk = new THREE.MeshStandardMaterial({ color: C(TOKEN.ink), roughness: 0.82, metalness: 0 });
  const matPkg = new THREE.MeshStandardMaterial({ color: C(TOKEN.ink), roughness: 0.55, metalness: 0 });
  const matGold = new THREE.MeshStandardMaterial({ color: C(TOKEN.marigold), roughness: 0.38, metalness: 0.15 });
  const matTin = new THREE.MeshStandardMaterial({ color: C(TOKEN.canvas), roughness: 0.35, metalness: 0.2 });
  const matCeramic = new THREE.MeshStandardMaterial({ color: C(TOKEN.canvas), roughness: 0.7, metalness: 0 });
  const edgeMat = (opacity) =>
    new THREE.LineBasicMaterial({ color: C(TOKEN.canvas), transparent: true, opacity, depthWrite: false });

  const board = new THREE.Group();
  scene.add(board);

  // ---- PCB slab with silkscreen top -----------------------------------------
  const silkCanvas = document.createElement('canvas');
  silkCanvas.width = BOARD.w * PX_PER_UNIT;
  silkCanvas.height = BOARD.d * PX_PER_UNIT;
  const silkCtx = silkCanvas.getContext('2d');
  const silkTex = new THREE.CanvasTexture(silkCanvas);
  silkTex.colorSpace = THREE.SRGBColorSpace;
  silkTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let silkState = 0;
  const redrawSilk = () => {
    drawSilkscreen(silkCtx, silkState);
    silkTex.needsUpdate = true;
  };
  redrawSilk();
  if (document.fonts && document.fonts.load) {
    document.fonts
      .load("500 30px 'Fira Code'")
      .then(() => {
        redrawSilk();
        host.renderIfIdle();
      })
      .catch(() => {});
  }
  const matTop = new THREE.MeshStandardMaterial({ map: silkTex, roughness: 0.78, metalness: 0 });

  const slabGeo = new THREE.BoxGeometry(BOARD.w, BOARD.t, BOARD.d);
  // BoxGeometry face order: +x, -x, +y, -y, +z, -z
  const slab = new THREE.Mesh(slabGeo, [matInk, matInk, matTop, matInk, matInk, matInk]);
  slab.position.y = -BOARD.t / 2;
  board.add(slab);
  const slabEdges = new THREE.LineSegments(new THREE.EdgesGeometry(slabGeo), edgeMat(0.22));
  slabEdges.position.copy(slab.position);
  board.add(slabEdges);

  const addBox = (w, h, d, mat, x, y, z, edgeOpacity = 0) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    board.add(m);
    if (edgeOpacity > 0) {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat(edgeOpacity));
      m.add(e);
    }
    return m;
  };

  const dummy = new THREE.Object3D();
  const instanced = (geo, mat, placements) => {
    const mesh = new THREE.InstancedMesh(geo, mat, placements.length);
    placements.forEach(([x, y, z, ry = 0], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, ry, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    board.add(mesh);
    return mesh;
  };

  // ---- castellated edge pads (back edge + right edge) -----------------------
  const castellated = [];
  const castTop = [];
  for (let x = -24; x <= 24; x += 4) {
    castellated.push([x, -BOARD.t / 2, -BOARD.d / 2 + 0.3]);
    castTop.push([x, 0.02, -BOARD.d / 2 + 1.0]);
  }
  for (let z = -12; z <= 12; z += 4) {
    castellated.push([BOARD.w / 2 - 0.3, -BOARD.t / 2, z, Math.PI / 2]);
    castTop.push([BOARD.w / 2 - 1.0, 0.02, z, Math.PI / 2]);
  }
  instanced(new THREE.BoxGeometry(1.4, BOARD.t + 0.06, 0.7), matGold, castellated);
  instanced(new THREE.BoxGeometry(1.4, 0.05, 2.0), matGold, castTop);

  // ---- U1: QFN MCU ----------------------------------------------------------
  addBox(U1.size, U1.h, U1.size, matPkg, U1.x, U1.h / 2 + 0.06, U1.z, 0.42);
  const qfnPads = [];
  const pitch = 0.75;
  const off = U1.size / 2 - 0.2;
  for (let i = 0; i < 10; i++) {
    const p = (i - 4.5) * pitch;
    qfnPads.push([U1.x + p, 0.08, U1.z - off]);
    qfnPads.push([U1.x + p, 0.08, U1.z + off]);
    qfnPads.push([U1.x - off, 0.08, U1.z + p, Math.PI / 2]);
    qfnPads.push([U1.x + off, 0.08, U1.z + p, Math.PI / 2]);
  }
  instanced(new THREE.BoxGeometry(0.4, 0.16, 0.95), matGold, qfnPads);
  const pin1 = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 24),
    new THREE.MeshBasicMaterial({ color: C(TOKEN.canvas), transparent: true, opacity: 0.55 })
  );
  pin1.rotation.x = -Math.PI / 2;
  pin1.position.set(U1.x - U1.size / 2 + 1.1, U1.h + 0.07, U1.z - U1.size / 2 + 1.1);
  board.add(pin1);

  // ---- Y1 crystal -----------------------------------------------------------
  addBox(Y1.w, Y1.h, Y1.d, matTin, Y1.x, Y1.h / 2, Y1.z, 0);

  // ---- U2: regulator (SOT-223 footprint) -----------------------------------
  addBox(U2.w, U2.h, U2.d, matPkg, U2.x, U2.h / 2 + 0.12, U2.z, 0.42);
  addBox(3.0, 0.22, 1.9, matTin, U2.x, 0.11, U2.z - U2.d / 2 - 0.8, 0); // thermal tab
  addBox(3.4, 0.05, 2.4, matGold, U2.x, 0.025, U2.z - U2.d / 2 - 0.8, 0); // tab pad
  [-2.3, 0, 2.3].forEach((dx) => {
    addBox(0.7, 0.22, 1.7, matTin, U2.x + dx, 0.11, U2.z + U2.d / 2 + 0.75, 0);
    addBox(1.0, 0.05, 1.3, matGold, U2.x + dx, 0.025, U2.z + U2.d / 2 + 1.05, 0);
  });

  // ---- L1: buck inductor, populated only on Rev A3 ---------------------------
  const l1 = new THREE.Group();
  l1.position.set(L1.x, 0, L1.z);
  board.add(l1);
  const l1Geo = new THREE.BoxGeometry(L1.size, L1.h, L1.size);
  l1Geo.translate(0, L1.h / 2, 0);
  const l1Body = new THREE.Mesh(l1Geo, matPkg);
  l1Body.add(new THREE.LineSegments(new THREE.EdgesGeometry(l1Geo), edgeMat(0.42)));
  l1.add(l1Body);

  // ---- passives (0603 ceramic caps with gold terminations) -------------------
  const capBodies = [];
  const capEnds = [];
  PASSIVES.forEach(({ x, z, rot }) => {
    const ry = rot ? Math.PI / 2 : 0;
    capBodies.push([x, 0.4, z, ry]);
    const ex = rot ? 0 : 0.78;
    const ez = rot ? 0.78 : 0;
    capEnds.push([x - ex, 0.41, z - ez, ry], [x + ex, 0.41, z + ez, ry]);
  });
  instanced(new THREE.BoxGeometry(1.2, 0.8, 0.8), matCeramic, capBodies);
  instanced(new THREE.BoxGeometry(0.36, 0.82, 0.82), matGold, capEnds);

  // ---- thermal contour surface over U2 ---------------------------------------
  const G = THERMAL.grid;
  const NT = G * G;
  const tPos = new Float32Array(NT * 3);
  const fillCol = new Float32Array(NT * 4);
  const wireCol = new Float32Array(NT * 4);
  const tr = new Float32Array(NT); // radial distance from U2 center
  const tEdge = new Float32Array(NT); // fade toward the grid border
  for (let j = 0; j < G; j++) {
    for (let i = 0; i < G; i++) {
      const k = j * G + i;
      const lx = (i / (G - 1) - 0.5) * THERMAL.size;
      const lz = (j / (G - 1) - 0.5) * THERMAL.size;
      tPos[k * 3] = U2.x + lx;
      tPos[k * 3 + 1] = THERMAL.baseY;
      tPos[k * 3 + 2] = U2.z + lz;
      tr[k] = Math.hypot(lx, lz);
      const border = THERMAL.size / 2 - Math.max(Math.abs(lx), Math.abs(lz));
      tEdge[k] = smoothstep(0, THERMAL.size * 0.16, border);
    }
  }
  const tPosAttr = new THREE.BufferAttribute(tPos, 3).setUsage(THREE.DynamicDrawUsage);
  const fillAttr = new THREE.BufferAttribute(fillCol, 4).setUsage(THREE.DynamicDrawUsage);
  const wireAttr = new THREE.BufferAttribute(wireCol, 4).setUsage(THREE.DynamicDrawUsage);
  const tTri = [];
  const tSeg = [];
  for (let j = 0; j < G; j++) {
    for (let i = 0; i < G; i++) {
      const k = j * G + i;
      if (i < G - 1) tSeg.push(k, k + 1);
      if (j < G - 1) tSeg.push(k, k + G);
      if (i < G - 1 && j < G - 1) tTri.push(k, k + G, k + 1, k + 1, k + G, k + G + 1);
    }
  }
  const fillGeo = new THREE.BufferGeometry();
  fillGeo.setAttribute('position', tPosAttr);
  fillGeo.setAttribute('color', fillAttr);
  fillGeo.setIndex(tTri);
  const wireGeo = new THREE.BufferGeometry();
  wireGeo.setAttribute('position', tPosAttr);
  wireGeo.setAttribute('color', wireAttr);
  wireGeo.setIndex(tSeg);

  const fill = new THREE.Mesh(
    fillGeo,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  const wire = new THREE.LineSegments(
    wireGeo,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })
  );
  fill.renderOrder = 1;
  wire.renderOrder = 2;
  fill.frustumCulled = false;
  wire.frustumCulled = false;
  board.add(fill, wire);

  // Temperature ramps. Fills may use #FFB703; 1px lines over the light canvas
  // switch to the light-surface marigold #9E6B00 (Marigold Contrast Rule).
  const T_LO = THERMAL.ambient;
  const T_HI = THERMAL.peak[0];
  const tNorm = (T) => clamp((T - T_LO) / (T_HI - T_LO), 0, 1);
  const fillLut = buildLut([
    [0, TOKEN.emerald],
    [tNorm(45), TOKEN.emerald],
    [tNorm(85), TOKEN.marigold],
    [1, TOKEN.marigold],
  ]);
  const lineLut = buildLut([
    [0, TOKEN.emerald],
    [tNorm(45), TOKEN.emerald],
    [tNorm(85), TOKEN.marigoldText],
    [1, TOKEN.marigoldText],
  ]);

  // Isotherm rings: analytic contours of the radial field, one hairline each.
  const RING_SEG = 96;
  const ringPts = [];
  for (let i = 0; i < RING_SEG; i++) {
    const a = (i / RING_SEG) * Math.PI * 2;
    ringPts.push(Math.cos(a), 0, Math.sin(a));
  }
  const ringGeo = new THREE.BufferGeometry();
  ringGeo.setAttribute('position', new THREE.Float32BufferAttribute(ringPts, 3));
  const rings = THERMAL.isotherms.map((T) => {
    const c = new Float32Array(3);
    writeLut(lineLut, tNorm(T), c, 0);
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(c[0], c[1], c[2]),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const ring = new THREE.LineLoop(ringGeo, mat);
    ring.position.set(U2.x, 0, U2.z);
    ring.renderOrder = 3;
    ring.visible = false;
    board.add(ring);
    return { T, ring };
  });

  // ---- thermal state + transition (cubic-bezier(0.22, 1, 0.36, 1), 1200 ms) --
  const thermal = { s: 0, from: 0, to: 0, t0: 0, dur: 0 };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  function writeThermal(t, reduced) {
    if (thermal.dur > 0) {
      const p = clamp((now() - thermal.t0) / thermal.dur, 0, 1);
      thermal.s = lerp(thermal.from, thermal.to, easeSignal(p));
      if (p >= 1) thermal.dur = 0;
    } else {
      thermal.s = thermal.to;
    }
    const s = thermal.s;
    const breathe = reduced ? 1 : 1 + 0.022 * Math.sin(t * 1.6) * (1 - 0.6 * s);
    const peakT = lerp(THERMAL.peak[0], THERMAL.peak[1], s);
    const H = (peakT - THERMAL.ambient) * THERMAL.kHeight * breathe;
    const sigma = lerp(THERMAL.sigma[0], THERMAL.sigma[1], s);
    const inv2s2 = 1 / (2 * sigma * sigma);

    for (let k = 0; k < NT; k++) {
      const h = H * Math.exp(-tr[k] * tr[k] * inv2s2);
      tPos[k * 3 + 1] = THERMAL.baseY + h;
      const T = THERMAL.ambient + h / THERMAL.kHeight;
      const v = tNorm(T);
      writeLut(fillLut, v, fillCol, k * 4);
      writeLut(lineLut, v, wireCol, k * 4);
      const lift = clamp(h / 7, 0, 1);
      // Rev A2: only the hotspot reads; Rev A3: the whole calm plane reads.
      fillCol[k * 4 + 3] = (lerp(0.03, 0.14, s) + 0.42 * lift) * tEdge[k];
      wireCol[k * 4 + 3] = (lerp(0.1, 0.34, s) + 0.6 * lift) * tEdge[k];
    }
    tPosAttr.needsUpdate = true;
    fillAttr.needsUpdate = true;
    wireAttr.needsUpdate = true;

    rings.forEach(({ T, ring }) => {
      const hl = (T - THERMAL.ambient) * THERMAL.kHeight;
      if (H <= hl * 1.002) {
        ring.visible = false;
        return;
      }
      const r = sigma * Math.sqrt(2 * Math.log(H / hl));
      ring.visible = r < THERMAL.size / 2;
      ring.scale.set(r, 1, r);
      ring.position.y = THERMAL.baseY + hl;
    });

    // Rev A3 populates the buck inductor; silkscreen follows at the midpoint.
    const l1s = clamp(s, 0, 1);
    l1.visible = l1s > 0.01;
    l1.scale.set(1, Math.max(l1s, 0.01), 1);
    const nextSilk = s >= 0.5 ? 1 : 0;
    if (nextSilk !== silkState) {
      silkState = nextSilk;
      redrawSilk();
    }
  }

  // ---- inspect: pointer drag + slow auto-orbit drift --------------------------
  const cam = { yaw: -0.42, pitch: 0.7, dist: 124 };
  const user = { yaw: -0.42, pitch: 0.7 };
  const drag = { on: false, id: -1, x: 0, y: 0 };
  let aspect = 16 / 9;
  let driftT = 0;

  canvas.style.touchAction = 'none';
  canvas.style.cursor = 'grab';
  const onDown = (e) => {
    drag.on = true;
    drag.id = e.pointerId;
    drag.x = e.clientX;
    drag.y = e.clientY;
    canvas.style.cursor = 'grabbing';
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };
  const onMove = (e) => {
    if (!drag.on || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    user.yaw -= dx * 0.006;
    user.pitch = clamp(user.pitch + dy * 0.004, 0.22, 1.25);
    host.renderIfIdle();
  };
  const onUp = (e) => {
    if (e.pointerId !== drag.id) return;
    drag.on = false;
    canvas.style.cursor = 'grab';
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  return {
    scene,
    camera,
    update(dt, t, reduced) {
      writeThermal(t, reduced);
      if (!reduced && !drag.on) driftT += dt;
      const drift = reduced ? 0 : Math.sin(driftT * 0.18) * 0.14;
      const k = dt > 0 ? damp(dt, 4) : 1;
      cam.yaw = lerp(cam.yaw, user.yaw + drift, k);
      cam.pitch = lerp(cam.pitch, user.pitch, k);
      orbitCamera(camera, target, cam.yaw, cam.pitch, cam.dist * Math.max(1, 1.5 / aspect));
    },
    onResize(w, h) {
      aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    setThermalState(v, animate) {
      const to = clamp(Number(v) || 0, 0, 1);
      if (to === thermal.to && (thermal.dur > 0 || thermal.s === to)) return;
      thermal.from = thermal.s;
      thermal.to = to;
      thermal.t0 = now();
      thermal.dur = animate ? MOTION_TRACE_MS : 0;
    },
    dispose() {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.style.cursor = '';
      canvas.style.touchAction = '';
    },
  };
}

/* =============================================================================
 * Public API
 * ========================================================================== */

/**
 * Slide 1 · Full-Bleed Reality — bioacoustic spectrogram topography on #22182C.
 * @param {HTMLCanvasElement} canvasEl
 * @returns {{ setActive(on: boolean): void, resize(): void, dispose(): void }}
 */
function initAcousticTerrain3D(canvasEl) {
  const stage = createStage(canvasEl, { alpha: false, build: buildAcousticTerrain });
  return {
    setActive: stage.setActive,
    resize: stage.resize,
    dispose: stage.dispose,
  };
}

/**
 * Slide 2 · Monumental Metric — PCB thermal topology on transparent canvas.
 * setThermalState(0) = Rev A2 LDO @ 103 °C, setThermalState(1) = Rev A3 Buck @ 38 °C.
 * @param {HTMLCanvasElement} canvasEl
 * @returns {{ setThermalState(state: 0|1): void, setActive(on: boolean): void, resize(): void, dispose(): void }}
 */
function initThermalPcb3D(canvasEl) {
  const stage = createStage(canvasEl, { alpha: true, build: buildThermalPcb });
  return {
    setThermalState(state) {
      stage.whenReady(() => {
        const animate = stage.st.active && !prefersReducedMotion();
        stage.st.view.setThermalState(state, animate);
        if (!stage.st.active) stage.renderIfIdle();
      });
    },
    setActive: stage.setActive,
    resize: stage.resize,
    dispose: stage.dispose,
  };
}

window.TRMK3D = { initAcousticTerrain3D, initThermalPcb3D };
})();
