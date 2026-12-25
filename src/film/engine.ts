import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { SHOTS } from "./shots";
import { film } from "./state";
import * as S from "./sets";

type Look = { fog: string; dawnFog: string; top: string; dawnTop: string; sun: string; hemi: number; key: number; env: number; expo: number; bloom: number; thresh: number; density: number; floor: string; metal: string; rack: string; stone: string; paper: string; halo: number; glow: string; gate: string; dim: string };
const LOOKS: Record<"dark" | "light", Look> = {
  dark: { fog: "#0b1a24", dawnFog: "#2b3440", top: "#04090d", dawnTop: "#1a2a3c", sun: "#ff9a4d", hemi: 0.75, key: 1, env: 0.32, expo: 1.1, bloom: 0.3, thresh: 1.05, density: 0.021, floor: "#0a161e", metal: "#3a4d58", rack: "#8ba0ab", stone: "#5b6b73", paper: "#dfe7e8", halo: 0.5, glow: "#ffab5e", gate: "#ffab5e", dim: "#7f979f" },
  light: { fog: "#b3c6cf", dawnFog: "#ecc79f", top: "#5b8aa3", dawnTop: "#7ba3ba", sun: "#ffa552", hemi: 1.15, key: 0.8, env: 0.5, expo: 0.92, bloom: 0.16, thresh: 1.25, density: 0.0135, floor: "#7b919b", metal: "#2f4c5b", rack: "#c3d0d6", stone: "#74868e", paper: "#fffdf8", halo: 0.5, glow: "#ff9a3d", gate: "#2a1508", dim: "#cfdde2" },
};

const FLOOR = {
  name: "WetFloor",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uFog: { value: new THREE.Color() }, uDensity: { value: 0.02 }, uTime: { value: 0 }, uSun: { value: new THREE.Color() }, uDawn: { value: 0 } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vUv4; varying vec3 vW; varying float vD;
    void main() {
      vUv4 = textureMatrix * vec4(position, 1.0);
      vW = (modelMatrix * vec4(position, 1.0)).xyz;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vD = -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color; uniform vec3 uFog; uniform vec3 uSun; uniform float uDawn; uniform sampler2D tDiffuse; uniform float uDensity; uniform float uTime;
    varying vec4 vUv4; varying vec3 vW; varying float vD;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      vec2 uv = vUv4.xy / vUv4.w;
      float damp = noise(vW.xz * 0.35) * 0.65 + noise(vW.xz * 1.3) * 0.35;
      vec2 rip = (vec2(noise(vW.xz * 3.0 + uTime * 0.12), noise(vW.zx * 3.0 - uTime * 0.1)) - 0.5) * 0.014 / (1.0 + vD * 0.07);
      // Reflections stretch vertically on wet concrete: sample along y.
      vec3 r = vec3(0.0); float w = 0.0;
      for (int i = -3; i <= 3; i++) {
        float k = 1.0 - abs(float(i)) * 0.2;
        r += min(texture2D(tDiffuse, uv + rip + vec2(float(i) * 0.0014, float(i) * 0.0075)).rgb, vec3(3.0)) * k; w += k;
      }
      r /= w;
      vec3 V = normalize(cameraPosition - vW);
      float fres = 0.2 + 0.62 * pow(1.0 - max(V.y, 0.0), 3.0);
      vec3 col = mix(color * (0.75 + damp * 0.4), r, fres * (0.42 + 0.58 * smoothstep(0.35, 0.62, damp)));
      float f = 1.0 - exp(-uDensity * uDensity * vD * vD);
      // Fade into the same glow the sky has at the horizon, so there is no seam.
      float s = max(dot(-V, normalize(vec3(0.0, 0.05, -1.0))), 0.0);
      vec3 haze = uFog + uSun * uDawn * (pow(s, 6.0) * 0.26 + pow(s, 40.0) * 0.35);
      gl_FragColor = vec4(mix(col, haze, f), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.5 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uVig; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; float d = dot(c, c);
      vec2 o = c * d * 0.011;
      vec3 col = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
      col *= 1.0 - uVig * smoothstep(0.12, 0.62, d);
      col *= 1.0 + (h(vUv * 917.0) - 0.5) * 0.085;
      gl_FragColor = vec4(col, 1.0);
    }`,
};

const SKY = {
  uniforms: { uHor: { value: new THREE.Color() }, uTop: { value: new THREE.Color() }, uSun: { value: new THREE.Color() }, uDawn: { value: 0 } },
  vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: /* glsl */ `
    uniform vec3 uHor; uniform vec3 uTop; uniform vec3 uSun; uniform float uDawn; varying vec3 vP;
    void main(){
      vec3 d = normalize(vP);
      vec3 c = mix(uHor, uTop, smoothstep(0.0, 0.42, d.y));
      float s = max(dot(d, normalize(vec3(0.0, 0.05, -1.0))), 0.0);
      c += uSun * uDawn * (pow(s, 6.0) * 0.26 + pow(s, 40.0) * 0.35);
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/**
 * Quality ladder, best first. Slower machines lose resolution before they lose reflections
 * and glow: the page text is HTML, so it stays sharp whatever the film renders at.
 */
const LEVELS = [
  { scale: 2, mirror: 1024, soft: 1, msaa: 4 },
  { scale: 1, mirror: 1024, soft: 1, msaa: 4 },
  { scale: 1, mirror: 512, soft: 2, msaa: 2 },
  { scale: 0.8, mirror: 512, soft: 2, msaa: 2 },
  { scale: 0.65, mirror: 384, soft: 2, msaa: 2 },
  { scale: 0.65, mirror: 384, soft: 2, msaa: 0 },
  { scale: 0.65, mirror: 0, soft: 2, msaa: 0 },
  { scale: 0.65, mirror: 0, soft: 0, msaa: 0 },
  { scale: 0.5, mirror: 0, soft: 0, msaa: 0 },
];
const LEVEL_KEY = "film-level";

export type FilmHandle = { setTheme: (t: "dark" | "light") => void; setMotion: (on: boolean) => void; dispose: () => void };

export function createFilm(canvas: HTMLCanvasElement, opts: { theme: "dark" | "light"; motion: boolean; font: string; skills: string[]; years: string[] }): FilmHandle {
  const small = window.innerWidth < 820;
  const weak = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 2;
  let motion = opts.motion;

  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const maxDpr = Math.min(window.devicePixelRatio, small || weak ? 1.5 : 1.75);
  let dpr = maxDpr;
  let level = 0;
  try {
    level = Math.min(LEVELS.length - 1, Math.max(0, Number(localStorage.getItem(LEVEL_KEY) ?? (small ? 2 : 0)) || 0));
  } catch {}

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(0x000000, 0.02);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 700);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0x7fb0c8, 0x0a141b, 1);
  const sunLight = new THREE.DirectionalLight(0x9fc6da, 1);
  const key = new THREE.PointLight(0xffab66, 200, 60, 2);
  const rim = new THREE.PointLight(0x6fc3ea, 120, 50, 2);
  scene.add(hemi, sunLight, sunLight.target, key, rim);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(620, 32, 20), new THREE.ShaderMaterial({ ...SKY, uniforms: THREE.UniformsUtils.clone(SKY.uniforms), side: THREE.BackSide, depthWrite: false }));
  sky.renderOrder = -1;
  scene.add(sky);

  const mats = S.makeMats();
  const opening = S.generation(mats, small ? 240 : 520, opts.font);
  const pillarSet = S.pillars(mats, opts.skills, opts.font);
  const sets: { set: S.FilmSet; shot: string }[] = [
    { set: opening, shot: "hero" },
    { set: S.hall(mats), shot: "hall" },
    { set: S.archive(mats), shot: "rag" },
    { set: S.crew(mats), shot: "agents" },
    { set: S.layers(mats), shot: "finetune" },
    { set: S.forecast(mats), shot: "mlops" },
    { set: pillarSet, shot: "skills" },
    { set: S.gates(mats, opts.years, opts.font), shot: "role0" },
    { set: S.sunrise(mats, small), shot: "contact" },
    { set: S.drift(mats, small ? 60 : 130, camera, key.position), shot: "hero" },
  ];
  sets.forEach((s) => scene.add(s.set.group));

  // Floor: a real mirrored render on capable machines, plain fogged concrete otherwise.
  const floorGeo = new THREE.PlaneGeometry(260, 260);
  const mirror = weak ? null : new Reflector(floorGeo, { shader: FLOOR, textureWidth: 1024, textureHeight: 576, multisample: 0, clipBias: 0.003 });
  const plain = new THREE.Mesh(floorGeo, new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 }));
  const floors = [plain, ...(mirror ? [mirror] : [])];
  floors.forEach((f) => {
    f.rotation.x = -Math.PI / 2;
    scene.add(f);
  });
  let useMirror = !!mirror;
  let usePost = !weak;

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.4, 0.55, 1);
  const grade = new ShaderPass(GRADE);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(grade);
  composer.addPass(new OutputPass());
  bloom.enabled = grade.enabled = usePost;

  /* ---------- look ---------- */
  let L = LOOKS[opts.theme];
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  const applyTheme = () => {
    renderer.toneMappingExposure = L.expo;
    scene.environmentIntensity = L.env;
    bloom.strength = L.bloom;
    bloom.threshold = L.thresh;
    fog.density = L.density;
    mats.metal.color.set(L.metal);
    mats.rack.color.set(L.rack);
    mats.stone.color.set(L.stone);
    mats.paper.color.set(L.paper);
    mats.halo.opacity = L.halo;
    const night = opts.theme === "dark";
    mats.glow.color.set(L.glow).multiplyScalar(night ? 2.6 : 1.5);
    // By day the racks are pale enamel, so dark text stays readable in front of them.
    mats.rack.emissive.set(night ? "#000000" : "#8fa6b1");
    mats.rack.emissiveIntensity = 0.62;
    mats.sign.gate.set(L.gate).multiplyScalar(night ? 1.5 : 1);
    mats.sign.lit.set(L.glow).multiplyScalar(1.7);
    mats.sign.dim.set(L.dim);
    mats.sign.answer.set(night ? "#fff0dc" : "#1c1209");
    (plain.material as THREE.MeshStandardMaterial).color.set(L.floor);
    if (mirror) {
      const u = (mirror.material as THREE.ShaderMaterial).uniforms;
      u.color.value = new THREE.Color(L.floor);
      u.uDensity.value = L.density;
    }
    grade.uniforms.uVig.value = opts.theme === "dark" ? 0.75 : 0.3;
  };
  applyTheme();

  /* ---------- shot list, read from the page ---------- */
  type Mark = { name: string; from: number; to: number };
  let marks: Mark[] = [];
  let posPath: THREE.CatmullRomCurve3, lookPath: THREE.CatmullRomCurve3;
  const measure = () => {
    const vh = window.innerHeight;
    marks = Array.from(document.querySelectorAll<HTMLElement>("[data-shot]"))
      .filter((e) => SHOTS[e.dataset.shot!])
      .map((e) => {
        const r = e.getBoundingClientRect();
        const top = r.top + window.scrollY;
        const slack = r.height - vh;
        return slack > 0 ? { name: e.dataset.shot!, from: top, to: top + slack } : { name: e.dataset.shot!, from: top + slack / 2, to: top + slack / 2 };
      });
    if (marks.length < 2) return;
    const v = (k: "pos" | "look") => new THREE.CatmullRomCurve3(marks.map((m) => new THREE.Vector3(...SHOTS[m.name][k])), false, "centripetal");
    posPath = v("pos");
    lookPath = v("look");
    dirty = true;
  };
  const target = () => {
    const s = window.scrollY;
    if (s <= marks[0].to) return 0;
    for (let i = 0; i < marks.length - 1; i++) {
      if (s <= marks[i].to) return i;
      if (s < marks[i + 1].from) {
        const f = (s - marks[i].to) / (marks[i + 1].from - marks[i].to);
        const e = f * f * (3 - 2 * f);
        return i + e * 0.75 + f * 0.25;
      }
    }
    return marks.length - 1;
  };
  /** How far the visitor has scrolled through one shot, from arriving to leaving. */
  const within = (name: string) => {
    const m = marks.find((x) => x.name === name);
    if (!m) return 0;
    const vh = window.innerHeight;
    return Math.min(1, Math.max(0, (window.scrollY - (m.from - vh * 0.35)) / (m.to - m.from + vh * 0.7)));
  };

  let W = 1, H = 1, dirty = true;
  const resize = () => {
    W = window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    // Held shots draw one frame at a time, so any machine can afford full quality there.
    const q = LEVELS[motion ? level : 0];
    // Phones pack more pixels per inch, so the same rung renders a little finer there.
    dpr = Math.min(maxDpr, weak && q.scale >= 1 ? 1.25 : q.scale * (small ? 1.25 : 1));
    useMirror = !!mirror && q.mirror > 0;
    if (mirror && useMirror) mirror.getRenderTarget().setSize(q.mirror, Math.round(q.mirror * 0.5625));
    usePost = !weak && q.soft > 0;
    bloom.enabled = grade.enabled = usePost;
    for (const t of [composer.renderTarget1, composer.renderTarget2])
      if (t.samples !== q.msaa) {
        t.samples = q.msaa;
        t.dispose();
      }
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    composer.setPixelRatio(dpr);
    composer.setSize(W, H);
    if (usePost) bloom.setSize((W * dpr) / q.soft, (H * dpr) / q.soft);
    canvas.dataset.quality = `${motion ? level : 0}: ${dpr}${useMirror ? " mirror" : ""}${usePost ? " post" : ""}`;
    camera.aspect = W / H;
    // Portrait screens need a wider lens to hold the same subject.
    camera.fov = W / H < 0.8 ? 60 : W / H < 1.25 ? 46 : 36;
    opening.layout(W / H);
    measure();
  };

  /* ---------- frame ---------- */
  let cur = -1, time = 16, last = performance.now(), raf = 0, slow = 0, frames = 0, spent = 0, lx = 0, ly = 0, px = 0, py = 0;
  const prog: Record<string, number> = {};
  const look = new THREE.Vector3();
  const mix3 = (a: [number, number, number], b: [number, number, number], t: number, out: THREE.Vector3) => out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);

  const draw = (dt: number) => {
    if (marks.length < 2) return;
    // With motion off the film cuts between held shots instead of travelling.
    const goal = motion ? target() : Math.round(target());
    if (cur < 0 || !motion) cur = goal;
    else cur += (goal - cur) * (1 - Math.exp(-dt * 4.2));
    if (motion) time += dt;

    const i = Math.min(marks.length - 2, Math.floor(cur));
    const f = cur - i;
    const A = SHOTS[marks[i].name], B = SHOTS[marks[i + 1].name];
    const n = marks.length - 1;
    posPath.getPoint(Math.min(1, cur / n), camera.position);
    lookPath.getPoint(Math.min(1, cur / n), look);
    if (motion) {
      lx += (px - lx) * Math.min(1, dt * 2.5);
      ly += (py - ly) * Math.min(1, dt * 2.5);
      camera.position.x += lx * 0.35 + Math.sin(time * 0.31) * 0.06;
      camera.position.y += -ly * 0.2 + Math.sin(time * 0.43) * 0.045;
    }
    camera.lookAt(look);
    const side = A.side + (B.side - A.side) * f;
    const tall = W / H < 1.0;
    const la = A.lift ?? 0.17, lb = B.lift ?? 0.17;
    camera.setViewOffset(W, H, tall ? 0 : -side * W * 0.2, tall ? H * (la + (lb - la) * f) : 0, W, H);
    camera.updateMatrixWorld();
    film.side = side;

    const dawn = A.dawn + (B.dawn - A.dawn) * f;
    c1.set(L.fog).lerp(c2.set(L.dawnFog), dawn);
    fog.color.copy(c1);
    const su = (sky.material as THREE.ShaderMaterial).uniforms;
    su.uHor.value.copy(c1);
    su.uTop.value.set(L.top).lerp(c2.set(L.dawnTop), dawn);
    su.uSun.value.set(L.sun);
    su.uDawn.value = dawn;
    sky.position.copy(camera.position);
    if (mirror) {
      const u = (mirror.material as THREE.ShaderMaterial).uniforms;
      u.uFog.value.copy(c1);
      u.uTime.value = time;
      u.uSun.value.set(L.sun);
      u.uDawn.value = dawn;
    }
    mix3(A.key, B.key, f, key.position);
    key.intensity = (A.power + (B.power - A.power) * f) * L.key;
    rim.position.set(camera.position.x + (side > 0 ? 9 : -9), 6.5, key.position.z - 7);
    rim.intensity = 150 * L.key;
    hemi.intensity = L.hemi * (1 + dawn * 0.6);
    // The directional light swings from a cool overhead moon to a low sun ahead.
    sunLight.color.set("#9fc6da").lerp(c2.set("#ffb27a"), dawn);
    sunLight.intensity = 0.55 + dawn * 1.5;
    sunLight.position.set(camera.position.x + 9 - dawn * 7, 16 - dawn * 9, camera.position.z + 8 - dawn * 50);
    sunLight.target.position.set(camera.position.x, 1, camera.position.z - 14);

    floors.forEach((fl) => (fl.position.z = camera.position.z - 90));
    plain.visible = !useMirror;
    if (mirror) mirror.visible = useMirror;

    pillarSet.select(film.skill);
    for (const { set, shot } of sets) {
      const vis = camera.position.z <= set.near && camera.position.z >= set.far;
      set.group.visible = vis;
      if (!vis) continue;
      const g = motion ? within(shot) : 1;
      prog[shot] = motion ? (prog[shot] ?? g) + (g - (prog[shot] ?? g)) * (1 - Math.exp(-dt * 5)) : g;
      set.update?.(time, prog[shot], camera.position.z);
    }
    // Always through the composer: fog and sky only match when both are tone mapped at the end.
    grade.uniforms.uTime.value = motion ? time % 10 : 0;
    composer.render(dt);
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (document.hidden) {
      last = now;
      return;
    }
    const raw = now - last;
    last = now;
    if (!motion && !dirty) return;
    dirty = false;
    draw(Math.min(0.05, raw / 1000));
    // Step quality down if this machine can't hold a smooth frame rate.
    if (motion && raw < 250) {
      frames++;
      spent += raw;
      if (raw > 24) slow++;
      if (frames >= 30) {
        if (slow > 8 && level < LEVELS.length - 1) {
          // Far off the pace: skip a rung, so slow machines settle in a few seconds.
          level = Math.min(LEVELS.length - 1, level + (spent / frames > 40 ? 2 : 1));
          // Skip rungs that change nothing on this screen.
          if (level === 1 && maxDpr <= 1) level++;
          try {
            localStorage.setItem(LEVEL_KEY, String(level));
          } catch {}
          resize();
        }
        frames = slow = spent = 0;
      }
    }
  };

  const poke = () => (dirty = true);
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    px = (e.clientX / W) * 2 - 1;
    py = (e.clientY / H) * 2 - 1;
  };
  film.poke = poke;
  const ro = new ResizeObserver(measure);
  ro.observe(document.body);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", poke, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  resize();
  // Compile every set up front so nothing hitches mid-shot.
  sets.forEach((s) => (s.set.group.visible = true));
  renderer.compile(scene, camera);
  raf = requestAnimationFrame(loop);

  return {
    setTheme(t) {
      opts.theme = t;
      L = LOOKS[t];
      applyTheme();
      poke();
    },
    setMotion(on) {
      motion = on;
      resize();
      poke();
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      film.poke = () => {};
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", poke);
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        for (const x of ([] as THREE.Material[]).concat(m.material ?? [])) {
          (x as THREE.MeshStandardMaterial).map?.dispose?.();
          x.dispose();
        }
      });
      mirror?.dispose();
      envRT.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
