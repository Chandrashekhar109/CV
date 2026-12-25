// =====================================================================
// NOX — hero interactions
//   1. utils + reduced-motion
//   2. hero headline: word-level blur reveal
//   3. statement: per-character colour scrub on scroll
//   4. Three.js drone: cursor parallax, inertia, atmospheric lighting
// =====================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ---------- 1. utils --------------------------------------------------
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp  = (a, b, t) => a + (b - a) * t;

// ---------- 1b. spinning rotor-blur discs -----------------------------
//   The GLBs are single fused Tripo meshes (props can't be separated), so we fake
//   spinning propellers with 4 translucent motion-blur discs at the rotor corners.
let _PROP_TEX = null;
function propTexture() {
  if (_PROP_TEX) return _PROP_TEX;
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'); g.translate(s/2, s/2);
  const halo = g.createRadialGradient(0,0,3, 0,0,s/2);
  halo.addColorStop(0, 'rgba(200,232,238,0)');
  halo.addColorStop(0.5, 'rgba(160,208,222,0.12)');
  halo.addColorStop(0.9, 'rgba(120,180,200,0.05)');
  halo.addColorStop(1, 'rgba(120,180,200,0)');
  g.fillStyle = halo; g.beginPath(); g.arc(0,0,s/2,0,7); g.fill();
  for (let b = 0; b < 2; b++) {                 // two swept blades → motion blur
    g.rotate(Math.PI);
    for (let i = 0; i < 24; i++) {
      const a0 = i * 0.075;
      g.beginPath(); g.arc(0, 0, 12 + i*2.0, a0, a0 + 0.7);
      g.strokeStyle = 'rgba(220,244,249,' + (0.22 - i*0.008).toFixed(3) + ')';
      g.lineWidth = 6; g.stroke();
    }
    // brighter leading edge so the spin reads
    g.beginPath(); g.arc(0, 0, s/2 - 6, 0, 0.5);
    g.strokeStyle = 'rgba(235,250,252,0.30)'; g.lineWidth = 3; g.stroke();
  }
  g.beginPath(); g.arc(0,0,6,0,7); g.fillStyle = 'rgba(18,22,26,0.9)'; g.fill();
  _PROP_TEX = new THREE.CanvasTexture(c); _PROP_TEX.needsUpdate = true;
  return _PROP_TEX;
}
// attaches 4 spinning discs to `parent`; dims = post-scale {x,y,z} of the drone.
function addRotors(parent, dims, tune = {}) {
  const rx = dims.x * (tune.spreadX ?? 0.34);
  const rz = dims.z * (tune.spreadZ ?? 0.34);
  const ry = dims.y * (tune.lift ?? 0.20);
  const rad = Math.min(dims.x, dims.z) * (tune.radius ?? 0.26);
  const discs = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const holder = new THREE.Group();
    holder.rotation.x = -Math.PI / 2;                 // lay flat (horizontal)
    holder.position.set(sx * rx, ry, sz * rz);
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(rad, 40),
      new THREE.MeshBasicMaterial({ map: propTexture(), transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, opacity: 0.9, side: THREE.DoubleSide })
    );
    holder.add(disc); parent.add(holder);
    discs.push(disc);                                  // spin disc.rotation.z each frame
  }
  return discs;
}

// ---------- speed helpers (page-speed version) ------------------------
//   __noxNear: build a lower-page WebGL scene only when its section is about
//   1.5 screens away (no GPU work at page load). __noxOnInput: the hero's idle
//   motion (float, rotor spin, parallax) resumes on the visitor's first input.
//   Inside the Elementor editor preview both run at once, as before.
const __noxEditor = /[?&]elementor-preview=/.test(location.search);
function __noxNear(el, build) {
  let done = false;
  const go = () => { if (done) return; done = true; build(); };
  if (REDUCED || __noxEditor || !('IntersectionObserver' in window)) { go(); return; }
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '150% 0px 150% 0px' });
  io.observe(el);
}
const __noxInputCbs = [];
let __noxLive = __noxEditor;
function __noxOnInput(cb) { if (__noxLive) cb(); else __noxInputCbs.push(cb); }
(function () {
  if (__noxLive) return;
  const EV = ['wheel', 'pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll'];
  const wake = () => {
    if (__noxLive) return; __noxLive = true;
    EV.forEach(n => window.removeEventListener(n, wake, true));
    __noxInputCbs.splice(0).forEach(cb => cb());
  };
  EV.forEach(n => window.addEventListener(n, wake, { capture: true, passive: true }));
  if ((window.scrollY || 0) > 50) wake();
})();

// ---------- 2. hero headline: word blur reveal ------------------------
(function heroReveal() {
  const h = document.querySelector('[data-reveal]');
  if (!h) return;
  h.querySelectorAll('span').forEach(part => {
    const words = part.textContent.split(/(\s+)/);
    part.textContent = '';
    words.forEach(w => {
      if (w.trim() === '') { part.appendChild(document.createTextNode(w)); return; }
      const s = document.createElement('span');
      s.className = 'word';
      s.textContent = w;
      part.appendChild(s);
    });
  });
  const words = [...h.querySelectorAll('.word')];
  const start = () => {
    h.classList.add('is-in');
    words.forEach((w, i) => { w.style.transitionDelay = (i * 0.05) + 's'; });
  };
  // the copy lives in §01 (below the fold) — reveal it when it scrolls into view
  if (REDUCED) { start(); }
  else {
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { start(); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(h);
  }
})();

// ---------- 3. per-character colour scrub (statement + gear) -----------
(function charScrub() {
  const nodes = [...document.querySelectorAll('[data-scrub]')];
  if (!nodes.length) return;
  const bright = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#eef1f3';
  const dim = 'rgba(238,241,243,0.16)';

  // split each target into characters, remember its char list
  const items = nodes.map(node => {
    const text = node.textContent.trim();
    node.textContent = '';
    const chars = [];
    /* each word, with the space after it, goes in a span.w, so phones can wrap between
       words instead of inside them (the .w style is in css/style.css, phones only) */
    let w = null;
    for (const c of text) {
      if (!w) { w = document.createElement('span'); w.className = 'w'; node.appendChild(w); }
      const s = document.createElement('span');
      s.className = 'ch';
      if (c === ' ') s.innerHTML = '&nbsp;'; else s.textContent = c;
      w.appendChild(s);
      chars.push(s);
      if (c === ' ') w = null;
    }
    return { node, chars };
  });

  function update() {
    const vh = window.innerHeight;
    const startY = vh * 0.82, endY = vh * 0.34;
    for (const { node, chars } of items) {
      const r = node.getBoundingClientRect();
      const p = clamp((startY - r.top) / (startY - endY + r.height), 0, 1);
      const lit = Math.round(p * chars.length);
      for (let i = 0; i < chars.length; i++) {
        chars[i].style.color = i < lit ? bright : dim;
      }
    }
  }
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

// ---------- 4. Three.js drone stage -----------------------------------
(function stage() {
  const canvas = document.getElementById('scene');
  const stageEl = document.getElementById('stage');
  const hero = document.getElementById('hero');
  const brandEl = document.getElementById('heroBrand');
  const statementEl = document.getElementById('statement');   // drone fades out before this
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, alpha: true, powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 7.4);

  // environment reflections (soft studio) for realistic PBR on a dark set
  // speed: the studio environment is generated when the drone model arrives (nothing is drawn before that)
  let envReady = false;
  const makeEnv = () => {
    if (envReady) return; envReady = true;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  };

  // ---- lighting: cool key, back rim, ember accents (dark stage) ----
  scene.add(new THREE.HemisphereLight(0x9fb6c2, 0x05070a, 0.7));

  const key = new THREE.DirectionalLight(0xeaf2f7, 2.7);
  key.position.set(-4, 6, 5);
  scene.add(key);

  const front = new THREE.DirectionalLight(0xbcd2dd, 1.15); // gentle face fill from camera
  front.position.set(1, 1, 6);
  scene.add(front);

  const rim = new THREE.DirectionalLight(0xb6ff3a, 2.2);   // cyan rim from behind
  rim.position.set(5, 2, -6);
  scene.add(rim);

  const ember1 = new THREE.PointLight(0xff4d4d, 8, 12, 2);  // echoes nav lights
  ember1.position.set(2.6, -1.6, 2.2);
  scene.add(ember1);
  const ember2 = new THREE.PointLight(0x8ecf3a, 5, 12, 2);
  ember2.position.set(-2.8, -1.0, 1.6);
  scene.add(ember2);

  const fill = new THREE.SpotLight(0xffffff, 1.4, 20, Math.PI / 5, 0.6);
  fill.position.set(0, 8, 2);
  scene.add(fill);

  // ---- model group ----
  const pivot = new THREE.Group();      // holds the model, centred
  const rig = new THREE.Group();        // rotates for interaction
  rig.add(pivot);
  scene.add(rig);

  let model = null;
  let rotors = [];          // spinning propeller-blur discs
  const state = {
    px: 0, py: 0,          // pointer normalised (-1..1)
    tx: 0, ty: 0,          // eased pointer
    baseYaw: 0,            // idle + drag accumulated yaw
    yawVel: 0,             // inertia after drag
    dragging: false,
    lastX: 0,
    hover: 0, hoverT: 0,   // hover lift 0..1
    scroll: 0,             // walkthrough scroll progress 0..1
    scrollEase: 0,         // eased progress for smooth, inertial motion
  };

  // ---- scroll keyframes: the drone is posed BY SCROLL through the feature walk ----
  // p = progress 0..1 across the walk region; each pose = position + rotation + zoom.
  //   front (hero) -> payload underside -> airframe/arms -> rear 3/4 -> parked front-right
  const POSES = [
    { p: 0.00, x:  0.00, y:  0.15, yaw: 0.00,          pitch: -0.05, z: 7.4 },  // hero — front
    { p: 0.25, x:  2.30, y: -0.10, yaw: -0.55,         pitch:  0.62, z: 6.2 },  // F.01 payload underside (right)
    { p: 0.50, x: -2.30, y:  0.10, yaw:  1.55,         pitch: -0.12, z: 6.6 },  // F.02 airframe/arms (left)
    { p: 0.75, x:  2.00, y:  0.05, yaw:  2.75,         pitch:  0.18, z: 6.3 },  // F.03 rear three-quarter (right)
    { p: 1.00, x:  2.30, y:  0.15, yaw:  Math.PI * 2,  pitch: -0.05, z: 7.1 },  // final — parked front, right
  ];
  const easeInOut = (t) => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
  function samplePose(p) {
    let i = 0;
    while (i < POSES.length - 2 && p > POSES[i + 1].p) i++;
    const a = POSES[i], b = POSES[i + 1];
    const t = easeInOut(clamp((p - a.p) / (b.p - a.p), 0, 1));
    return {
      x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t),
      yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t),
      z: lerp(a.z, b.z, t),
    };
  }

  // ---- loader ----
  const loader = new GLTFLoader();
  const fill$ = document.getElementById('preloadFill');
  const pct$  = document.getElementById('preloadPct');
  const pre   = document.getElementById('preloader');

  function setProgress(p) {
    const v = Math.round(clamp(p, 0, 1) * 100);
    if (fill$) fill$.style.width = v + '%';
    if (pct$)  pct$.textContent = v;
  }

  loader.load('assets/model.glb', (gltf) => {
    model = gltf.scene;
    makeEnv();
    // frame: centre + scale to a consistent size
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3(); box.getSize(size);
    const center = new THREE.Vector3(); box.getCenter(center);
    model.position.sub(center);                      // centre at origin
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 3.95 / maxDim;                     // target world size
    model.scale.setScalar(scale);
    pivot.add(model);

    // spinning propeller-blur discs at the four rotor corners
    rotors = addRotors(pivot, { x: size.x*scale, y: size.y*scale, z: size.z*scale },
                       { spreadX: 0.40, spreadZ: 0.40, lift: 0.24, radius: 0.30 });

    setProgress(1);
    // reveal
    requestAnimationFrame(() => {
      pre && pre.classList.add('is-done');
      stageEl.classList.add('is-grab');
      window.dispatchEvent(new Event('nox:loaded'));
    });
  },
  (ev) => { if (ev.total) setProgress(ev.loaded / ev.total); },
  (err) => {
    console.error('Model load failed:', err);
    if (pct$) pct$.textContent = '!';
    // still reveal the copy so the page is usable
    window.dispatchEvent(new Event('nox:loaded'));
    pre && pre.classList.add('is-done');
  });

  // ---- layout: hero-centre at rest; slides to `rightX` for section 02 ----
  let baseRigY = 0.15, isMobile = false, rightX = 2.4;
  function layout() {
    const w = hero.clientWidth;
    isMobile = w <= 767;
    rightX   = isMobile ? 0 : 2.6;     // mobile keeps it centred (then fades out)
    baseRigY = isMobile ? 0.45 : 0.15;
    camera.fov = isMobile ? 48 : 38;
    camera.updateProjectionMatrix();
  }

  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    layout();
  }
  window.addEventListener('resize', resize);

  // ---- pointer: SUBTLE camera parallax only. The drone does NOT rotate on hover —
  //      all rotation + travel is driven by scroll (see samplePose in the render loop). ----
  if (!REDUCED) {
    window.addEventListener('pointermove', (e) => {
      state.px = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      state.py = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
    });
  }
  // scroll progress across the whole walk region (hero + feature panels), 0..1
  function updateProgress() {
    const vh = window.innerHeight;
    // NOTE: offsetTop is offsetParent-relative; inside Elementor the section is nested in
    // position:relative wrappers, which made this 0 and pinned the walk progress at 1.
    // Document-absolute measurement is identical in the flat layout and correct when nested.
    const end = statementEl ? (statementEl.getBoundingClientRect().top + window.scrollY) : vh * 4;   // walk ends where §02 begins
    state.scroll = clamp(window.scrollY / Math.max(1, end - vh), 0, 1);
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  // ---- intro: drone flies in from the left once the preloader clears ----
  let introStart = -1;
  window.addEventListener('nox:loaded',
    () => { if (introStart < 0) introStart = performance.now(); }, { once: true });

  // ---- render loop ----
  const clock = new THREE.Clock();
  let pausedFor = 0, idleSince = -1;   // speed: seconds the idle loop was held, so the float resumes where it stopped
  __noxOnInput(() => {
    if (idleSince < 0) return;
    pausedFor += (performance.now() - idleSince) / 1000; idleSince = -1;
    requestAnimationFrame(tick);
  });
  function tick() {
    const t = clock.getElapsedTime() - pausedFor;
    const vh = window.innerHeight;

    // intro progress (time-based): 0 -> 1 over 1.5s, eased
    let intro = 1;
    if (!REDUCED) intro = introStart < 0 ? 0 : clamp((performance.now() - introStart) / 1900, 0, 1);
    const introE = 1 - Math.pow(1 - intro, 3);   // easeOutCubic

    if (!REDUCED) {
      // eased pointer (inertia) — used ONLY for a whisper of camera parallax
      state.tx = lerp(state.tx, state.px, 0.06);
      state.ty = lerp(state.ty, state.py, 0.06);
      // eased scroll progress -> smooth, inertial travel between feature poses
      state.scrollEase = lerp(state.scrollEase, state.scroll, 0.09);
      const pose = samplePose(state.scrollEase);
      const xf = isMobile ? 0 : 1;               // on phones the drone stays centred, only rotates

      if (model) {
        // intro fly-in: a shrinking spiral that decays into the first pose
        const introR = (1 - introE) * 6.2;
        const introA = Math.PI * 0.9 + introE * Math.PI * 1.7;
        const introX = Math.cos(introA) * introR;
        const introY = Math.sin(introA) * introR;
        const introYaw = (1 - introE) * 0.9;

        // POSITION — scroll pose + intro offset + gentle float
        // (on phones the drone lifts up so it clears the low, centred feature callout)
        const yLift = isMobile ? 1.05 : 0;
        rig.position.x = pose.x * xf + introX;
        rig.position.y = pose.y + yLift + introY + Math.sin(t * 0.8) * 0.05;
        // ROTATION — driven purely by scroll pose (+ tiny idle float, + intro settle)
        rig.rotation.y = pose.yaw + introYaw + Math.sin(t * 0.4) * 0.015;
        rig.rotation.x = pose.pitch + Math.sin(t * 0.6) * 0.01;
        for (let r = 0; r < rotors.length; r++) rotors[r].rotation.z += 0.55;  // spinning props
        // camera frames the drone as it travels; scroll drives zoom, pointer adds parallax
        camera.position.x = lerp(camera.position.x, state.tx * 0.28, 0.05);
        camera.position.y = lerp(camera.position.y, -state.ty * 0.18, 0.05);
        camera.position.z = pose.z;
        camera.lookAt(rig.position.x * 0.42, 0, 0);
      }

      // BRAND wordmark — fades in behind the landed drone, fades out as the walk begins
      const brandIn  = clamp((intro - 0.3) / 0.6, 0, 1);
      const brandOut = 1 - clamp(state.scroll / 0.12, 0, 1);
      brandEl.style.opacity = (brandIn * brandOut).toFixed(3);
      brandEl.style.transform =
        `translateY(${(-state.scroll * 60).toFixed(1)}px) scale(${(1 + state.scroll * 0.06).toFixed(3)})`;

      // STAGE opacity — fade in on intro; stay visible through the whole walk; fade out
      // just before the text-only statement (§02) scrolls up to take over
      const fadeIn = clamp(intro * 2, 0, 1);
      let fadeOut = 1;
      if (statementEl) {
        const rt = statementEl.getBoundingClientRect().top;
        fadeOut = clamp(rt / (vh * 0.4), 0, 1);
      }
      stageEl.style.opacity = Math.min(fadeIn, fadeOut).toFixed(3);

      ember1.intensity = 8 + Math.sin(t * 2.1) * 0.6;
    } else if (model) {
      // reduced motion: drone rests, three-quarter, no travel
      rig.position.set(0, baseRigY, 0);
      rig.rotation.set(-0.05, 0.5, 0);
      camera.position.set(0, 0, 7.4); camera.lookAt(0, 0, 0);
      brandEl.style.opacity = '0.5';
      stageEl.style.opacity = '1';
    }

    // speed: nothing is drawn before the preloader clears (the stage is at opacity 0 until then);
    // once the fly-in has landed, the last frame is held until the visitor's first input
    if (REDUCED || introStart >= 0) renderer.render(scene, camera);
    if (!REDUCED && !__noxLive && introStart >= 0 && intro >= 1) { idleSince = performance.now(); return; }
    requestAnimationFrame(tick);
  }

  resize();
  updateProgress();
  tick();
})();

// ---------- 4z. HEADER clock (GMT) ------------------------------------
(function heroClock() {
  const el = document.getElementById('heroClock');
  if (!el) return;
  const tick = () => {
    const d = new Date();
    const hh = String(d.getUTCHours()).padStart(2, '0');
    const mm = String(d.getUTCMinutes()).padStart(2, '0');
    el.textContent = `GMT · ${hh}:${mm}`;
  };
  tick(); setInterval(tick, 15000);
})();

// ---------- 4y. MOBILE NAV overlay ------------------------------------
(function mobileMenu() {
  const btn = document.getElementById('menuBtn');
  const close = document.getElementById('menuClose');
  const menu = document.getElementById('navMenu');
  if (!btn || !menu) return;
  const set = (open) => {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => set(true));
  close && close.addEventListener('click', () => set(false));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
})();

// ---------- 4a. HEADER — flip to light while over a white section -----
(function headerTheme() {
  const head = document.getElementById('masthead');
  const lights = [...document.querySelectorAll('.sec--light, .zone--light')];
  if (!head || !lights.length) return;
  let ticking = false;
  function check() {
    ticking = false;
    const y = head.offsetHeight * 0.5;          // sample the header's mid-line
    let over = false;
    for (const s of lights) {
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom >= y) { over = true; break; }
    }
    head.classList.toggle('masthead--light', over);
  }
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(check); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  check();
})();

// ---------- 4b. WALKTHROUGH — fade each feature callout in on scroll ---
(function walkFeatures() {
  const panels = [...document.querySelectorAll('.walk__panel')];
  if (!panels.length) return;
  if (REDUCED) { panels.forEach(p => p.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('is-in');
      else e.target.classList.remove('is-in');   // re-arm so it re-reveals on the way back
    });
  }, { threshold: 0.45 });
  panels.forEach(p => io.observe(p));
})();

// ---------- 5. §04 SCAN — 3D LiDAR point-cloud globe (Three.js) -------
//   A real rotating sphere of scan points with a vertical scan sweep, and the NOX
//   drone (Magnific image-to-3D) hovering at the centre — "One pass. Every angle."
(function scanGlobe() {
  const canvas = document.getElementById('cloud');
  if (!canvas) return;
  __noxNear(canvas, build);
  function build() {

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.15, 4.15);
  camera.lookAt(0, 0, 0);

  const group = new THREE.Group();
  group.rotation.z = 0.12;
  scene.add(group);

  // ---- LiDAR point globe (sphere shell + ground disc) ----
  const R = 1.36, N = 4400, DISC = 760;
  const CYAN = [0.714, 1.0, 0.227], INDIGO = [0.13, 0.42, 0.16], EMBER = [1.0, 0.30, 0.30];
  const mix = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
  const total = N + DISC;
  const pos = new Float32Array(total * 3), col = new Float32Array(total * 3), rnd = new Float32Array(total);
  let p = 0;
  for (let i = 0; i < N; i++) {
    const u = Math.random(), v = Math.random();
    const theta = 2 * Math.PI * u, phi = Math.acos(2 * v - 1);      // full sphere
    const r = R * (1 + (Math.random() - 0.5) * 0.05);
    const x = r*Math.sin(phi)*Math.cos(theta), y = r*Math.cos(phi), z = r*Math.sin(phi)*Math.sin(theta);
    const h = (y / R) * 0.5 + 0.5;
    const c = Math.random() < 0.015 ? EMBER : mix(INDIGO, CYAN, h);
    pos[p*3]=x; pos[p*3+1]=y; pos[p*3+2]=z; col[p*3]=c[0]; col[p*3+1]=c[1]; col[p*3+2]=c[2]; rnd[p]=Math.random(); p++;
  }
  for (let i = 0; i < DISC; i++) {                                  // ground plane ring
    const a = Math.random()*2*Math.PI, r = Math.sqrt(Math.random())*1.72;
    const c = mix(INDIGO, CYAN, 0.2);
    pos[p*3]=Math.cos(a)*r; pos[p*3+1]=-0.01+(Math.random()-0.5)*0.03; pos[p*3+2]=Math.sin(a)*r;
    col[p*3]=c[0]; col[p*3+1]=c[1]; col[p*3+2]=c[2]; rnd[p]=Math.random(); p++;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: { uScanY: { value: 0 }, uSize: { value: 4.6 }, uDpr: { value: DPR } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aColor; attribute float aRand;
      uniform float uScanY; uniform float uSize; uniform float uDpr;
      varying vec3 vCol; varying float vGlow;
      void main(){
        vCol = aColor;
        float d = abs(position.y - uScanY);
        vGlow = smoothstep(0.22, 0.0, d);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * uDpr * (0.55 + aRand*0.7) * (3.2 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vCol; varying float vGlow;
      void main(){
        vec2 c = gl_PointCoord - 0.5; float dist = length(c);
        if (dist > 0.5) discard;
        float a = smoothstep(0.5, 0.08, dist);
        vec3 col = mix(vCol, vec3(0.92, 1.0, 0.62), vGlow);
        gl_FragColor = vec4(col, a * (0.42 + vGlow*0.9));
      }`
  });
  group.add(new THREE.Points(geo, mat));

  // ---- centre object: the NOX drone (Magnific image-to-3D), lit to theme ----
  let model = null, scanRotors = [];
  scene.add(new THREE.HemisphereLight(0x9fb6c2, 0x05070a, 0.9));
  const key = new THREE.DirectionalLight(0xeaf2f7, 2.2); key.position.set(-3, 4, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb6ff3a, 2.4); rim.position.set(4, 1, -4); scene.add(rim);
  const ember = new THREE.PointLight(0xff4d4d, 4, 10, 2); ember.position.set(1.6, -0.6, 1.4); scene.add(ember);
  try {
    new GLTFLoader().load('assets/scan-drone.glb', (g) => {
      model = g.scene;
      const box = new THREE.Box3().setFromObject(model);
      const sz = new THREE.Vector3(); box.getSize(sz);
      const ctr = new THREE.Vector3(); box.getCenter(ctr);
      model.position.sub(ctr);
      const mscale = 1.9 / Math.max(sz.x, sz.y, sz.z);
      model.scale.setScalar(mscale);
      const holder = new THREE.Group(); holder.add(model); holder.rotation.x = 0.1; scene.add(holder);
      // spinning propeller-blur discs
      scanRotors = addRotors(holder, { x: sz.x*mscale, y: sz.y*mscale, z: sz.z*mscale },
                             { spreadX: 0.40, spreadZ: 0.40, lift: 0.24, radius: 0.30 });
      model = holder;
    }, undefined, () => {});   // no model yet? the globe stands on its own
  } catch (e) {}

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function render() {
    const t = clock.getElapsedTime();
    if (!REDUCED) {
      group.rotation.y = t * 0.12;
      mat.uniforms.uScanY.value = Math.sin(t * 0.35) * R;
      if (model) model.rotation.y = -t * 0.35;
      for (let r = 0; r < scanRotors.length; r++) scanRotors[r].rotation.z += 0.6;  // spinning props
    } else {
      group.rotation.y = 0.6;
    }
    renderer.render(scene, camera);
  }

  if (REDUCED) { render(); return; }
  let raf = 0, running = false;
  function loop() { render(); raf = requestAnimationFrame(loop); }
  const io = new IntersectionObserver((e) => {
    if (e[0].isIntersecting && !running) { running = true; loop(); }
    else if (!e[0].isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
  }, { threshold: 0.05 });
  io.observe(canvas);
  }
})();

// ---------- 6. §06 FAULT — point-cloud lattice tower + scan sweep -----
(function faultCloud() {
  const canvas = document.getElementById('faultCloud');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const CYAN = [182, 255, 58], STEEL = [120, 150, 168], EMBER = [255, 77, 77], HOT = [255, 176, 92];
  const mix = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];

  // build a lattice transmission tower from points
  const pts = [];
  const w = 0.42, yTop = 1.45, yBot = -1.45, rings = 22;
  const corners = [[-w,-w],[w,-w],[w,w],[-w,w]];
  const add = (x, y, z, hot) => {
    const base = mix(STEEL, CYAN, 0.5 + (Math.random()-0.5)*0.4);
    pts.push({ x, y, z, hot, col: hot ? EMBER.slice() : base, s: hot ? 1.7 : 1.1 });
  };
  // taper the tower slightly toward the top
  const taper = (y) => 0.6 + 0.4 * (yBot - y) / (yBot - yTop) * -1 + 1; // ~1 at bottom .. ~0.6 top
  const hotBand = (y, cIdx) => cIdx === 1 && y > 0.15 && y < 0.72;      // one face, mid-height
  for (let k = 0; k <= rings; k++) {
    const y = yTop + (yBot - yTop) * (k / rings);
    const tp = 0.62 + 0.38 * (k / rings);            // width factor, narrower up top
    // corner rails
    corners.forEach((c, ci) => {
      for (let j = 0; j < 3; j++) {
        const jy = y + (Math.random()-0.5) * 0.04;
        add(c[0]*tp + (Math.random()-0.5)*0.03, jy, c[1]*tp + (Math.random()-0.5)*0.03, hotBand(y, ci));
      }
    });
    // horizontal + diagonal braces between adjacent corners
    for (let e = 0; e < 4; e++) {
      const a = corners[e], b = corners[(e+1)%4];
      for (let s = 0; s <= 6; s++) {
        const tt = s / 6;
        const bx = (a[0] + (b[0]-a[0])*tt) * tp;
        const bz = (a[1] + (b[1]-a[1])*tt) * tp;
        add(bx, y + (Math.random()-0.5)*0.05, bz, hotBand(y, e));
        if (k < rings) {                              // diagonal to next ring
          const y2 = yTop + (yBot - yTop) * ((k+1) / rings);
          add(bx, (y + y2)/2 + (Math.random()-0.5)*0.05, bz, hotBand((y+y2)/2, e));
        }
      }
    }
  }

  let W = 0, H = 0;
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  size();
  window.addEventListener('resize', size);

  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    const mobile = W < 768;
    const cx = mobile ? W * 0.5 : W * 0.68, cy = H * 0.5;
    const scale = Math.min(W * (mobile ? 0.42 : 0.3), H * 0.34), persp = 5.0;
    const yaw = REDUCED ? 0.5 : 0.5 + Math.sin(t * 0.00022) * 0.5;
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const scanY = REDUCED ? 0.4 : ((t * 0.00018) % 1) * 2.9 - 1.45;   // sweeps -1.45..1.45
    const pulse = 0.6 + (REDUCED ? 0.2 : Math.abs(Math.sin(t * 0.0016)) * 0.4);

    for (const p of pts) { p._z = p.x * sin + p.z * cos; }
    pts.sort((a, b) => a._z - b._z);
    for (const p of pts) {
      const x = p.x * cos - p.z * sin, z = p._z, y = p.y;
      const f = persp / (persp - z);
      const sx = cx + x * scale * f, sy = cy - y * scale * f;
      const depth = (z + 1) / 2;
      let [r, g, b] = p.hot ? mix(HOT, EMBER, pulse) : p.col;
      let alpha = 0.12 + depth * 0.7;
      const near = 1 - Math.min(Math.abs(y - scanY) / 0.16, 1);       // scan-line proximity glow
      if (near > 0) { alpha = Math.min(1, alpha + near * 0.6); r = Math.min(255, r + near*120); g = Math.min(255, g + near*120); b = Math.min(255, b + near*120); }
      if (p.hot) alpha = Math.min(1, alpha + pulse * 0.25);
      ctx.fillStyle = `rgba(${r|0},${g|0},${b|0},${alpha.toFixed(3)})`;
      const sz = p.s * f * DPR * 0.95;
      ctx.fillRect(sx - sz/2, sy - sz/2, sz, sz);
    }
  }

  if (REDUCED) { frame(0); return; }
  let raf = 0, running = false;
  function loop() { frame(performance.now()); raf = requestAnimationFrame(loop); }
  const io = new IntersectionObserver((e) => {
    if (e[0].isIntersecting && !running) { running = true; loop(); }
    else if (!e[0].isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
  }, { threshold: 0.02 });
  io.observe(canvas);
})();

// ---------- 7. INSIDE — scroll-driven exploded drone (procedural) -----
//   The GLB is a fused mesh, so this "teardown" is a clean stylized drone built from
//   geometry: on scroll the shell lifts off and the core, motors and sensor separate.
(function insideStage() {
  const canvas = document.getElementById('insideCanvas');
  const section = document.getElementById('inside');
  if (!canvas || !section) return;
  __noxNear(section, build);
  function build() {

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.35, 4.5);
  camera.lookAt(0, -0.05, 0);

  // lighting — cool key, front fill, cyan rim, ember accent (bright enough to read detail)
  scene.add(new THREE.HemisphereLight(0xb4c8d2, 0x0a0e12, 1.15));
  const key = new THREE.DirectionalLight(0xeaf2f7, 3.4); key.position.set(-4, 5, 5); scene.add(key);
  const fill = new THREE.DirectionalLight(0xcfe0e8, 1.7); fill.position.set(2, 2, 6); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xb6ff3a, 3.0); rim.position.set(5, 1, -5); scene.add(rim);
  const under = new THREE.DirectionalLight(0x8fa6b2, 0.8); under.position.set(0, -4, 2); scene.add(under);
  const ember = new THREE.PointLight(0xff4d4d, 6, 14, 2); ember.position.set(2, -1, 2); scene.add(ember);

  const assembly = new THREE.Group();
  assembly.rotation.x = -0.32;               // tilt so we look slightly down at the layers
  scene.add(assembly);

  // ---- materials ----
  const graphite = new THREE.MeshStandardMaterial({ color: 0x3a424b, metalness: 0.55, roughness: 0.48 });
  const carbon   = new THREE.MeshStandardMaterial({ color: 0x1b1f24, metalness: 0.5, roughness: 0.45 });
  const shellMat = new THREE.MeshStandardMaterial({ color: 0x4a525b, metalness: 0.5, roughness: 0.38 });
  const pcbMat   = new THREE.MeshStandardMaterial({ color: 0x105246, metalness: 0.3, roughness: 0.5 });
  const chipMat  = new THREE.MeshStandardMaterial({ color: 0x0a0d10, metalness: 0.45, roughness: 0.5 });
  const capMat   = new THREE.MeshStandardMaterial({ color: 0x27333b, metalness: 0.6, roughness: 0.4 });
  const goldMat  = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.95, roughness: 0.3 });
  const copperMat= new THREE.MeshStandardMaterial({ color: 0x9a5a2c, metalness: 0.9, roughness: 0.35, emissive: 0x2a1200, emissiveIntensity: 0.25 });
  const motorMat = new THREE.MeshStandardMaterial({ color: 0x15191d, metalness: 0.75, roughness: 0.38 });
  const screwMat = new THREE.MeshStandardMaterial({ color: 0x6b7278, metalness: 0.9, roughness: 0.3 });
  const cellMat  = new THREE.MeshStandardMaterial({ color: 0x1b2228, metalness: 0.35, roughness: 0.6 });
  const wireRed  = new THREE.MeshStandardMaterial({ color: 0x7a2020, metalness: 0.2, roughness: 0.6, emissive: 0x360606, emissiveIntensity: 0.3 });
  const wireBlk  = new THREE.MeshStandardMaterial({ color: 0x0e1114, metalness: 0.2, roughness: 0.6 });
  const cyanEmit = new THREE.MeshStandardMaterial({ color: 0x0a2a2e, metalness: 0.2, roughness: 0.3, emissive: 0x9bff2a, emissiveIntensity: 1.2 });
  const redEmit  = new THREE.MeshStandardMaterial({ color: 0x2a0808, metalness: 0.2, roughness: 0.3, emissive: 0xff4d4d, emissiveIntensity: 1.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x04222a, metalness: 0.2, roughness: 0.06, emissive: 0x2f5a14, emissiveIntensity: 0.7 });

  const parts = [];                          // { obj, from, to, rotTo? } — layer groups explode
  function add(obj, from, to, extra) { obj.position.set(from.x, from.y, from.z); assembly.add(obj); parts.push(Object.assign({ obj, from, to }, extra || {})); return obj; }
  // small geometry helpers
  const box = (w,h,d,m) => new THREE.Mesh(new THREE.BoxGeometry(w,h,d), m);
  const cyl = (rt,rb,h,m,s=18) => new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,s), m);
  function screwAt(g,x,z,y=0){ const s=cyl(0.017,0.017,0.03,screwMat,8); s.rotation.x=Math.PI/2; s.position.set(x,y,z); g.add(s); }
  function tube(g,pts,m,r=0.014){ const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))); g.add(new THREE.Mesh(new THREE.TubeGeometry(c,20,r,8,false), m)); }

  // ============ LAYER 1 — composite shell (top cover) ============
  const layerShell = new THREE.Group();
  const canopy = box(1.28, 0.12, 0.92, shellMat); canopy.position.y = 0.0; layerShell.add(canopy);
  const hump = box(0.66, 0.09, 0.5, shellMat); hump.position.y = 0.09; layerShell.add(hump);
  const lip = box(1.3, 0.03, 0.94, graphite); lip.position.y = -0.06; layerShell.add(lip);
  for (let i = 0; i < 6; i++) {                         // two vent grilles on the hump
    const s1 = box(0.02, 0.006, 0.16, graphite); s1.position.set(-0.16 + i*0.03, 0.14, 0.1); layerShell.add(s1);
    const s2 = box(0.02, 0.006, 0.16, graphite); s2.position.set(-0.16 + i*0.03, 0.14, -0.14); layerShell.add(s2);
  }
  [[-0.58,-0.4],[0.58,-0.4],[-0.58,0.4],[0.58,0.4]].forEach(([x,z]) => screwAt(layerShell, x, z, 0.06));
  for (const sx of [-1,1]) { const nav = box(0.05,0.03,0.06, redEmit); nav.position.set(sx*0.6, 0.0, 0.42); layerShell.add(nav); }
  const led = box(0.05,0.02,0.03, cyanEmit); led.position.set(0, 0.14, 0.24); layerShell.add(led);
  const antenna = cyl(0.012,0.012,0.18, graphite, 8); antenna.position.set(-0.5, 0.12, -0.4); layerShell.add(antenna);
  add(layerShell, { x: 0, y: 0.17, z: 0 }, { x: 0, y: 1.05, z: 0 }, { rotTo: { x: 0.16, y: 0, z: 0.04 } });

  // ============ LAYER 2 — internals / inner mechanism ============
  const layerCore = new THREE.Group();
  const tray = box(1.02, 0.02, 0.66, graphite); tray.position.y = -0.02; layerCore.add(tray);
  // flight-controller PCB (this is `core` — its glow pulses as it's revealed)
  const core = box(0.84, 0.028, 0.5, pcbMat); core.position.set(0.02, 0.05, 0.02); layerCore.add(core);
  // cyan circuit traces on the board
  for (let i = 0; i < 5; i++) { const tr = box(0.5, 0.004, 0.008, cyanEmit); tr.position.set(-0.05, 0.066, -0.16 + i*0.075); layerCore.add(tr); }
  for (let i = 0; i < 4; i++) { const tr = box(0.008, 0.004, 0.34, cyanEmit); tr.position.set(-0.22 + i*0.12, 0.066, 0.02); layerCore.add(tr); }
  // chips of varying size
  [[0.12,0.11,0.09],[-0.18,0.06,0.13],[0.24,-0.1,0.07],[-0.05,0.14,0.06],[0.0,-0.13,0.1],[-0.28,-0.05,0.05]].forEach(([x,z,w]) => {
    const ch = box(w, 0.03, w*0.8, chipMat); ch.position.set(x, 0.08, z); layerCore.add(ch);
  });
  // standing capacitors
  [[0.3,0.14],[0.34,0.05],[0.3,-0.05],[-0.32,0.16]].forEach(([x,z]) => { const c = cyl(0.03,0.03,0.1, capMat, 12); c.position.set(x, 0.11, z); layerCore.add(c); const cap = cyl(0.03,0.03,0.008, goldMat, 12); cap.position.set(x, 0.16, z); layerCore.add(cap); });
  // header pin row (gold)
  for (let i = 0; i < 8; i++) { const pin = box(0.012, 0.03, 0.012, goldMat); pin.position.set(-0.3 + i*0.028, 0.08, -0.2); layerCore.add(pin); }
  // IMU module with dome
  const imu = box(0.12, 0.04, 0.1, chipMat); imu.position.set(-0.25, 0.09, 0.14); layerCore.add(imu);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8, 0, Math.PI*2, 0, Math.PI/2), capMat); dome.position.set(-0.25, 0.11, 0.14); layerCore.add(dome);
  // battery — 3 cylindrical cells at the rear + gold terminals
  for (let i = 0; i < 3; i++) {
    const cell = cyl(0.085, 0.085, 0.44, cellMat, 20); cell.rotation.z = Math.PI/2; cell.position.set(0, 0.02, -0.34 + i*0.0); cell.position.x = -0.15 + i*0.15; cell.position.z = -0.22; layerCore.add(cell);
    const tp = cyl(0.05,0.05,0.01, goldMat, 12); tp.rotation.z = Math.PI/2; tp.position.set(-0.15 + i*0.15 + 0.22, 0.02, -0.22); layerCore.add(tp);
  }
  // wiring harness: battery -> PCB
  tube(layerCore, [[-0.15,0.06,-0.22],[-0.1,0.12,-0.05],[-0.02,0.08,0.02]], wireRed, 0.016);
  tube(layerCore, [[0.0,0.06,-0.22],[0.06,0.11,-0.08],[0.1,0.08,0.0]], wireBlk, 0.016);
  tube(layerCore, [[0.15,0.06,-0.22],[0.2,0.1,-0.1],[0.24,0.08,-0.02]], wireRed, 0.013);
  // 4 ESC boards near arm roots
  for (const sx of [-1,1]) for (const sz of [-1,1]) { const esc = box(0.14,0.02,0.09, pcbMat); esc.position.set(sx*0.38, 0.02, sz*0.24); layerCore.add(esc); }
  // wire cage around the internals (glows as revealed) — kept as `cage`
  const cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.06, 0.3, 0.72)),
    new THREE.LineBasicMaterial({ color: 0xb6ff3a, transparent: true, opacity: 0.5 }));
  cage.position.y = 0.05; layerCore.add(cage);
  add(layerCore, { x: 0, y: 0.0, z: 0 }, { x: 0, y: 0.2, z: 0 });

  // ============ LAYER 3 — frame + landing gear (bottom) ============
  const layerFrame = new THREE.Group();
  const plate = box(1.16, 0.028, 0.84, graphite); layerFrame.add(plate);
  const plate2 = box(0.9, 0.02, 0.6, carbon); plate2.position.y = -0.02; layerFrame.add(plate2);
  for (const sx of [-1,1]) for (const sz of [-1,1]) {
    const leg = cyl(0.02, 0.025, 0.34, graphite, 8); leg.position.set(sx*0.42, -0.19, sz*0.34); leg.rotation.z = sx*0.28; leg.rotation.x = -sz*0.2; layerFrame.add(leg);
    const foot = box(0.16, 0.02, 0.05, carbon); foot.position.set(sx*0.5, -0.35, sz*0.4); layerFrame.add(foot);
  }
  add(layerFrame, { x: 0, y: -0.12, z: 0 }, { x: 0, y: -0.66, z: 0 });

  // ============ LAYER 4 — arms + detailed motors + spinning props ============
  const insideRotors = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const armG = new THREE.Group();
    const ang = Math.atan2(sz, sx);
    const bar = cyl(0.04, 0.045, 0.6, carbon, 12); bar.rotation.z = Math.PI/2;   // carbon arm tube
    bar.position.set(-Math.cos(ang) * 0.3, -0.01, -Math.sin(ang) * 0.3); bar.rotation.y = -ang; armG.add(bar);
    const base = cyl(0.09, 0.1, 0.05, motorMat, 20); base.position.y = -0.02; armG.add(base);       // stator base
    const wind = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.028, 8, 20), copperMat); wind.rotation.x = Math.PI/2; wind.position.y = 0.02; armG.add(wind); // copper windings
    const bell = cyl(0.095, 0.095, 0.06, motorMat, 20); bell.position.y = 0.06; armG.add(bell);       // rotor bell
    for (let k = 0; k < 6; k++) { const v = box(0.008, 0.05, 0.012, graphite); const a = k/6*Math.PI*2; v.position.set(Math.cos(a)*0.085, 0.06, Math.sin(a)*0.085); armG.add(v); } // bell vents
    screwAt(armG, 0.05, 0.05, 0.09); screwAt(armG, -0.05, -0.05, 0.09);
    const hub = cyl(0.03, 0.03, 0.04, screwMat, 12); hub.position.y = 0.11; armG.add(hub);
    const esc = box(0.1, 0.02, 0.06, pcbMat); esc.position.set(-Math.cos(ang)*0.22, -0.01, -Math.sin(ang)*0.22); esc.rotation.y = -ang; armG.add(esc);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 40),
      new THREE.MeshBasicMaterial({ map: propTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9, side: THREE.DoubleSide }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.14; armG.add(disc); insideRotors.push(disc);
    add(armG, { x: sx * 0.58, y: 0.06, z: sz * 0.44 }, { x: sx * 1.28, y: 0.44, z: sz * 0.95 });
  }

  // ============ Halo-L sensor — detailed 3-axis gimbal ============
  const sensorG = new THREE.Group();
  const yawM = cyl(0.07, 0.07, 0.06, motorMat, 18); yawM.position.y = 0.2; sensorG.add(yawM);
  const rollArmL = box(0.03, 0.24, 0.03, graphite); rollArmL.position.set(-0.16, 0.06, 0); sensorG.add(rollArmL);
  const rollArmR = box(0.03, 0.24, 0.03, graphite); rollArmR.position.set(0.16, 0.06, 0); sensorG.add(rollArmR);
  const yoke = box(0.34, 0.03, 0.16, graphite); yoke.position.y = 0.16; sensorG.add(yoke);
  const pitchM = cyl(0.05, 0.05, 0.05, motorMat, 16); pitchM.rotation.z = Math.PI/2; pitchM.position.set(-0.17, 0.0, 0); sensorG.add(pitchM);
  const camBody = box(0.24, 0.18, 0.2, chipMat); camBody.position.set(0, 0.0, 0.02); sensorG.add(camBody);
  const barrel = cyl(0.1, 0.11, 0.14, motorMat, 24); barrel.rotation.x = Math.PI/2; barrel.position.set(0, 0.0, 0.16); sensorG.add(barrel);
  const glass = cyl(0.088, 0.088, 0.02, glassMat, 24); glass.rotation.x = Math.PI/2; glass.position.set(0, 0.0, 0.24); sensorG.add(glass);
  tube(sensorG, [[0.1,0.05,-0.02],[0.14,0.14,-0.02],[0.05,0.2,0]], wireBlk, 0.012);  // ribbon/cable up to body
  add(sensorG, { x: 0, y: -0.26, z: 0.16 }, { x: 0, y: -1.15, z: 0.05 });

  const ease = (t) => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
  const legendItems = [...section.querySelectorAll('.inside__item')];
  const STEP_AT = [0.10, 0.34, 0.56, 0.78];

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let prog = 0;
  function updateProg() {
    const total = section.offsetHeight - window.innerHeight;
    prog = clamp(-section.getBoundingClientRect().top / Math.max(1, total), 0, 1);
  }
  window.addEventListener('scroll', updateProg, { passive: true });
  window.addEventListener('resize', updateProg);
  updateProg();

  let eased = 0;
  const clock = new THREE.Clock();
  function render() {
    const t = clock.getElapsedTime();
    eased = lerp(eased, prog, 0.12);
    const e = ease(eased);
    for (const pt of parts) {
      pt.obj.position.set(lerp(pt.from.x, pt.to.x, e), lerp(pt.from.y, pt.to.y, e), lerp(pt.from.z, pt.to.z, e));
      if (pt.rotTo) { pt.obj.rotation.set(pt.rotTo.x * e, pt.rotTo.y * e, pt.rotTo.z * e); }
    }
    core.material.emissiveIntensity = 0.5 + e * 0.9;
    cage.material.opacity = 0.15 + e * 0.5;
    if (!REDUCED) { assembly.rotation.y += 0.0026; for (let i = 0; i < insideRotors.length; i++) insideRotors[i].rotation.z += 0.5; }
    legendItems.forEach((el, i) => el.classList.toggle('is-on', eased >= STEP_AT[i] - 0.02));
    renderer.render(scene, camera);
  }

  if (REDUCED) { eased = prog = 0.6; render(); return; }
  let raf = 0, running = false;
  function loop() { render(); raf = requestAnimationFrame(loop); }
  const io = new IntersectionObserver((ev) => {
    if (ev[0].isIntersecting && !running) { running = true; loop(); }
    else if (!ev[0].isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
  }, { threshold: 0 });
  io.observe(section);
  }
})();

