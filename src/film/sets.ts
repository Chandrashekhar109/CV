import * as THREE from "three";
import { motionOn } from "./state";

/** Materials shared by every set, so a theme change is a handful of colour swaps. */
export type Mats = ReturnType<typeof makeMats>;
export type FilmSet = {
  group: THREE.Group;
  /** Camera z range in which the set is drawn and updated. */
  near: number;
  far: number;
  update?: (time: number, progress: number, camZ: number) => void;
};

const WARM = new THREE.Color("#ffab5e");
const rnd = (() => {
  let s = 11;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A printed page: heading, paragraphs and a small table. */
const pageTex = () =>
  canvasTex(256, 360, (c) => {
    c.fillStyle = "#f7f8f6";
    c.fillRect(0, 0, 256, 360);
    c.fillStyle = "#27343b";
    c.fillRect(26, 30, 120, 13);
    c.fillStyle = "#8b979c";
    for (let y = 66; y < 190; y += 13) c.fillRect(26, y, y % 52 === 14 ? 120 : 175 + ((y * 7) % 30), 5);
    c.strokeStyle = "#a4afb3";
    c.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      c.strokeRect(26, 212 + i * 22, 204, 22);
      c.fillRect(36, 220 + i * 22, 60, 5);
      c.fillRect(150, 220 + i * 22, 40, 5);
    }
  });

/** Front of a server rack: stacked units with vents. */
const rackTex = () =>
  canvasTex(128, 512, (c) => {
    c.fillStyle = "#5a666d";
    c.fillRect(0, 0, 128, 512);
    for (let y = 6; y < 512; y += 32) {
      c.fillStyle = "#222b31";
      c.fillRect(8, y, 112, 26);
      c.fillStyle = "#3b474e";
      for (let x = 40; x < 114; x += 7) c.fillRect(x, y + 6, 3, 14);
    }
  });

const glowTex = () =>
  canvasTex(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });

const wordTex = (word: string, font: string, w: number, h: number, px: number) =>
  canvasTex(w, h, (c) => {
    c.fillStyle = "#fff";
    c.font = `800 ${px}px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(word, w / 2, h / 2 + px * 0.04, w - 16);
  });

export function makeMats() {
  const paper = new THREE.MeshStandardMaterial({ map: pageTex(), roughness: 0.8, side: THREE.DoubleSide });
  const metal = new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.75 });
  const rack = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.5, map: rackTex() });
  const stone = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.05 });
  const glow = new THREE.MeshBasicMaterial({ color: WARM.clone().multiplyScalar(2.6) });
  const paperLit = new THREE.MeshStandardMaterial({
    map: paper.map,
    emissiveMap: paper.map,
    emissive: WARM,
    emissiveIntensity: 0.5,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.SpriteMaterial({
    map: glowTex(),
    color: WARM,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity: 0.55,
    fog: false,
  });
  const led = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const amber = new THREE.MeshStandardMaterial({ color: "#c9803a", emissive: WARM, emissiveIntensity: 0.55, roughness: 0.5 });
  // Shared colours for lettering, so a theme change recolours every sign at once.
  const sign = { gate: new THREE.Color(), lit: new THREE.Color(), dim: new THREE.Color(), answer: new THREE.Color() };
  return { paper, metal, rack, stone, glow, amber, paperLit, halo, led, sign };
}

function sheetGeo() {
  const g = new THREE.PlaneGeometry(0.72, 1, 1, 6);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos(p.getY(i) * Math.PI) * 0.09);
  g.computeVertexNormals();
  return g;
}

const d = new THREE.Object3D();
const put = (m: THREE.InstancedMesh, i: number) => {
  d.updateMatrix();
  m.setMatrixAt(i, d.matrix);
};
const box = (w: number, h: number, l: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), m);
  b.position.set(x, y, z);
  return b;
};
const instanced = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => {
  const x = new THREE.InstancedMesh(g, m, n);
  x.frustumCulled = false;
  return x;
};

/* ------------------------------------------------------------------ */
/* 1 · Generation: documents in, model, answer out                     */
/* ------------------------------------------------------------------ */
const ANSWER = "I build AI that reads your documents, answers with sources, and asks a person before it acts.".split(" ");
const WORD_GAP = 0.24; // seconds between words
const FLIGHT = 0.7; // seconds a token takes from model to page
const CYCLE = 18;

export function generation(m: Mats, n: number, font: string): FilmSet & { layout: (aspect: number) => void } {
  const group = new THREE.Group();
  const pages = instanced(sheetGeo(), m.paper, n);
  const seed = Array.from({ length: n }, () => ({ u: rnd(), a: rnd() * 6.283, r: 0.35 + rnd() * 0.65, t: rnd() * 6.283, k: 0.6 + rnd() * 0.6 }));

  const model = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.8, 32, 24), m.glow);
  const wire = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0.5 });
  wire.color = m.glow.color;
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 1), wire);
  const halo = new THREE.Sprite(m.halo);
  halo.scale.setScalar(10);
  const NB = 90;
  const bits = instanced(new THREE.BoxGeometry(0.16, 0.1, 0.03), m.glow, NB);
  model.add(core, shell, halo, bits);

  // Every word of the answer is a quad cut from one lettering sheet.
  const px = 96;
  const measure = document.createElement("canvas").getContext("2d")!;
  const face = `700 ${px}px ${font}`;
  measure.font = face;
  const widths = ANSWER.map((w) => measure.measureText(w).width);
  const space = measure.measureText(" ").width;
  const TW = 1024, ROW = 128;
  let cx = 0, cy = 0;
  const cells = widths.map((w) => {
    if (cx + w + 16 > TW) {
      cx = 0;
      cy += ROW;
    }
    const c = { x: cx + 8, y: cy, w };
    cx += w + 24;
    return c;
  });
  const TH = cy + ROW;
  const tex = canvasTex(TW, TH, (c) => {
    c.fillStyle = "#fff";
    c.font = face;
    c.textBaseline = "middle";
    cells.forEach((q, i) => c.fillText(ANSWER[i], q.x, q.y + ROW / 2));
  });
  const ink = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false });
  ink.color = m.sign.answer;
  const words = cells.map((q) => {
    const g = new THREE.PlaneGeometry(q.w / px, ROW / px);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < 4; i++) uv.setXY(i, (q.x + uv.getX(i) * q.w) / TW, 1 - (q.y + (1 - uv.getY(i)) * ROW) / TH);
    const w = new THREE.Mesh(g, ink);
    group.add(w);
    return w;
  });
  const tokens = ANSWER.map(() => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.05), m.glow);
    group.add(t);
    return t;
  });
  const caret = box(0.09, 0.62, 0.02, m.glow);
  group.add(pages, model, caret);

  let isTall = false;
  let size = 1;
  const slots = ANSWER.map(() => new THREE.Vector3());
  const layout = (aspect: number) => {
    const tall = aspect < 1;
    isTall = tall;
    // Squarer screens see less width, so the whole scene shrinks around the model's height.
    const fit = tall ? 1 : Math.min(1, aspect / 1.5);
    group.scale.setScalar(fit);
    group.position.y = 5.5 * (1 - fit);
    model.position.set(tall ? 0 : -2.3, tall ? 6.7 : 5.5, 0);
    model.scale.setScalar(tall ? 0.85 : 1);
    size = tall ? 0.95 : 0.98;
    const left = tall ? -3.9 : 0.9;
    const maxW = tall ? 7.8 : 7.2;
    let x = 0, line = 0;
    widths.forEach((w, i) => {
      const ww = (w / px) * size;
      if (x + ww > maxW) {
        x = 0;
        line++;
      }
      slots[i].set(left + x + ww / 2, line, 0.4);
      x += ww + (space / px) * size;
    });
    caret.position.set(left + x + 0.05, line, 0.4);
    const step = size * 1.06;
    const top = tall ? 3.7 : 5.5 + (line * step) / 2;
    slots.forEach((v) => (v.y = top - v.y * step));
    caret.position.y = top - line * step;
  };
  layout(1.6);

  const v = new THREE.Vector3();
  return {
    group,
    near: 60,
    far: -20,
    layout,
    update(t) {
      const still = !motionOn();
      seed.forEach((s, i) => {
        // Pages spiral down a funnel into the model, shrinking as they are read.
        const u = (s.u + t * 0.032) % 1;
        const e = 1 - u;
        const r = 0.35 + Math.pow(e, 0.85) * s.r * 6;
        const a = s.a + u * 7;
        const along = e * (isTall ? 9 : 15);
        const o = model.position;
        if (isTall) d.position.set(o.x + Math.cos(a) * r * 0.8, o.y + along * 0.75, Math.sin(a) * r);
        else d.position.set(o.x - along, Math.max(0.3, o.y + Math.sin(a) * r * 0.85), Math.cos(a) * r);
        d.rotation.set(s.t + t * 0.4, -a, s.t * 2 + t * 0.25);
        d.scale.setScalar(s.k * Math.min(1, e * 5) * Math.min(1, u * 12));
        put(pages, i);
      });
      pages.instanceMatrix.needsUpdate = true;

      core.scale.setScalar(1 + Math.sin(t * 1.6) * 0.04);
      shell.rotation.set(t * 0.13, t * 0.2, 0);
      for (let i = 0; i < NB; i++) {
        const a = i * 2.4 + t * (0.5 + (i % 5) * 0.12);
        const r = 1.15 + (i % 9) * 0.13;
        const tilt = (i % 7) * 0.45;
        d.position.set(Math.cos(a) * r, Math.sin(a) * r * Math.cos(tilt), Math.sin(a) * r * Math.sin(tilt));
        d.rotation.set(0, -a, tilt);
        d.scale.setScalar(0.5 + (i % 4) * 0.18);
        put(bits, i);
      }
      bits.instanceMatrix.needsUpdate = true;

      // The answer writes itself, holds, clears, and starts again.
      const c = still ? CYCLE * 0.6 : (t - 15) % CYCLE;
      const out = 1 - ease((c - (CYCLE - 0.9)) / 0.7);
      words.forEach((w, i) => {
        const q = (c - i * WORD_GAP) / FLIGHT;
        const land = ease((q - 0.8) / 0.35) * out;
        w.visible = land > 0.01;
        w.position.copy(slots[i]);
        w.scale.set(size * land, size * (0.6 + land * 0.4), 1);
        const k = tokens[i];
        k.visible = q > 0 && q < 1.05;
        if (k.visible) {
          const e = ease(q);
          v.copy(model.position).lerp(slots[i], e);
          v.z += Math.sin(e * Math.PI) * 1.6;
          v.y += Math.sin(e * Math.PI) * 0.5;
          k.position.copy(v);
          k.scale.setScalar(1 - ease((q - 0.75) / 0.3));
        }
      });
      const done = c > ANSWER.length * WORD_GAP + FLIGHT;
      caret.visible = done && out > 0.9 && (still || Math.floor(t * 1.6) % 2 === 0);
    },
  };
}

/* ------------------------------------------------------------------ */
/* 2 · The server hall, where the career began                         */
/* ------------------------------------------------------------------ */
export function hall(m: Mats): FilmSet {
  const group = new THREE.Group();
  group.position.z = -200;
  const rows = 17;
  const racks = instanced(new THREE.BoxGeometry(1.5, 4.8, 2.1), m.rack, rows * 2);
  const leds = instanced(new THREE.BoxGeometry(0.03, 0.05, 0.13), m.led, rows * 2 * 48);
  const on = [new THREE.Color("#8fe3ff").multiplyScalar(1.7), WARM.clone().multiplyScalar(1.9), new THREE.Color("#0d2029")];
  let k = 0;
  for (let i = 0; i < rows; i++)
    for (const s of [-1, 1]) {
      const z = -23 - i * 2.4;
      d.rotation.set(0, 0, 0);
      d.scale.setScalar(1);
      d.position.set(s * 4.1, 2.4, z);
      put(racks, i * 2 + (s > 0 ? 1 : 0));
      for (let j = 0; j < 48; j++) {
        d.position.set(s * 3.33, 0.25 + Math.floor(j / 3) * 0.3, z - 0.85 + (j % 3) * 0.19);
        put(leds, k);
        leds.setColorAt(k++, on[rnd() < 0.62 ? 0 : rnd() < 0.45 ? 1 : 2]);
      }
    }
  group.add(racks, leds);
  for (let i = 0; i < 9; i++) group.add(box(1.5, 0.06, 2.4, m.glow, 0, 5.7, -24 - i * 4.7), box(8.6, 0.16, 0.16, m.metal, 0, 5.9, -24 - i * 4.7));
  return {
    group,
    near: -140,
    far: -272,
    update() {
      for (let i = 0; i < 9; i++) leds.setColorAt(Math.floor(Math.random() * k), on[Math.random() < 0.6 ? 0 : Math.random() < 0.4 ? 1 : 2]);
      leds.instanceColor!.needsUpdate = true;
    },
  };
}

/* ------------------------------------------------------------------ */
/* 3 · RAG: an archive wall that hands over the three pages it needs   */
/* ------------------------------------------------------------------ */
export function archive(m: Mats): FilmSet {
  const group = new THREE.Group();
  group.position.set(-7, 0, -52);
  group.rotation.y = 0.42;
  const nx = 8, ny = 5, nz = 5;
  const mesh = instanced(sheetGeo(), m.paper, nx * ny * nz);
  const picks = [[2, 3, 4], [5, 1, 4], [4, 2, 3]];
  let k = 0;
  d.rotation.set(0, 0, 0);
  for (let x = 0; x < nx; x++)
    for (let y = 0; y < ny; y++)
      for (let z = 0; z < nz; z++) {
        const hit = picks.some((p) => p[0] === x && p[1] === y && p[2] === z);
        d.position.set((x - 3.5) * 0.95, 0.9 + y * 1.28, (z - 2) * 1.05);
        d.scale.setScalar(hit ? 0 : 1);
        put(mesh, k++);
      }
  const hits = picks.map((p) => {
    const s = new THREE.Mesh(sheetGeo(), m.paperLit);
    s.userData.from = new THREE.Vector3((p[0] - 3.5) * 0.95, 0.9 + p[1] * 1.28, (p[2] - 2) * 1.05);
    group.add(s);
    return s;
  });
  const scan = box(8.2, 0.035, 5.6, m.glow);
  group.add(mesh, scan);
  return {
    group,
    near: 14,
    far: -68,
    update(t, p) {
      const out = ease((p - 0.25) * 2);
      hits.forEach((s, i) => {
        const f = s.userData.from as THREE.Vector3;
        const e = ease(out * 1.6 - i * 0.2);
        s.position.set(f.x + ((i - 1) * 1.5 + 0.4 - f.x) * e, f.y + (3.3 - f.y) * e, f.z + (6.1 - f.z) * e + Math.sin(t + i) * 0.05);
        s.scale.setScalar(1 + e * 0.5);
        s.rotation.y = e * (0.16 - i * 0.16);
      });
      scan.position.y = 0.3 + ease(p * 1.7) * 6.4;
      scan.visible = p < 0.62;
    },
  };
}

/* ------------------------------------------------------------------ */
/* 4 · Agents: a supervisor, three workers and a human gate            */
/* ------------------------------------------------------------------ */
export function crew(m: Mats): FilmSet {
  const group = new THREE.Group();
  group.position.set(7, 0, -86);
  group.rotation.y = -0.4;
  const sup = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 0), new THREE.MeshStandardMaterial({ color: 0xdfe8ea, metalness: 1, roughness: 0.16, flatShading: true }));
  sup.position.set(0, 5.3, -1.5);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.035, 10, 90), m.glow);
  ring.position.copy(sup.position);
  group.add(sup, ring);
  const gate = new THREE.Vector3(0, 1.55, 3.6);
  const curves = [-3.4, 0, 3.4].map((x) => {
    const w = new THREE.Vector3(x, 1.7, -0.6);
    const b = box(1.5, 1.5, 1.5, m.metal, x, 0.75, -0.6);
    const lid = box(1.1, 0.05, 1.1, m.glow, x, 1.53, -0.6);
    const a = new THREE.QuadraticBezierCurve3(sup.position.clone(), new THREE.Vector3(x, 5, -0.8), w);
    const c = new THREE.QuadraticBezierCurve3(w, new THREE.Vector3(x * 0.8, 3.4, 2), gate);
    group.add(b, lid, new THREE.Mesh(new THREE.TubeGeometry(a, 40, 0.028, 6), m.metal), new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.028, 6), m.metal));
    return [a, c];
  });
  // The approval gate: work waits here until a person lets it through.
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.09, 14, 80), m.glow);
  arch.position.copy(gate);
  group.add(arch);
  const N = 12;
  const mail = instanced(sheetGeo(), m.paperLit, N);
  group.add(mail);
  const v = new THREE.Vector3();
  return {
    group,
    near: -34,
    far: -102,
    update(t) {
      sup.rotation.set(t * 0.12, t * 0.22, 0);
      ring.rotation.set(Math.PI / 2 + Math.sin(t * 0.4) * 0.35, Math.cos(t * 0.33) * 0.3, 0);
      for (let i = 0; i < N; i++) {
        const u = (t * 0.07 + i / N) % 1;
        const lane = curves[i % 3];
        // out to a worker, on to the gate, pause for review, then through
        if (u < 0.35) lane[0].getPoint(ease(u / 0.35), v);
        else if (u < 0.7) lane[1].getPoint(ease((u - 0.35) / 0.35), v);
        else v.copy(gate).add(new THREE.Vector3(0, 0, Math.max(0, u - 0.84) * 26));
        d.position.copy(v);
        d.rotation.set(0, u < 0.7 ? Math.sin(t + i) * 0.5 : 0, 0);
        d.scale.setScalar(0.6 * ease(u * 12) * ease((1 - u) * 12));
        put(mail, i);
      }
      mail.instanceMatrix.needsUpdate = true;
    },
  };
}

/* ------------------------------------------------------------------ */
/* 5 · Fine-tuning: frozen layers, with thin LoRA adapters sliding in  */
/* ------------------------------------------------------------------ */
export function layers(m: Mats): FilmSet {
  const group = new THREE.Group();
  group.position.set(-7, 0, -120);
  group.rotation.y = 0.55;
  const n = 11;
  const thin: THREE.Mesh[] = [];
  for (let i = 0; i < n; i++) {
    group.add(box(5.4, 0.3, 3.8, m.metal, 0, 0.7 + i * 0.5, 0));
    if (i < n - 1) {
      const a = box(1.15, 0.09, 3.86, m.glow, 0, 0.95 + i * 0.5, 0);
      thin.push(a);
      group.add(a);
    }
  }
  return {
    group,
    near: -66,
    far: -136,
    update(t, p) {
      thin.forEach((a, i) => {
        const e = ease(p * 2.1 - i * 0.09);
        a.position.x = (i % 2 ? 1 : -1) * (6.5 * (1 - e) + 0.9);
        a.position.z = Math.sin(t * 0.5 + i) * 0.04;
        a.scale.x = 0.4 + e * 0.6;
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* 6 · Forecasting: history in stone, the forecast in light            */
/* ------------------------------------------------------------------ */
export function forecast(m: Mats): FilmSet {
  const group = new THREE.Group();
  group.position.set(6.4, 0, -154);
  group.rotation.y = -0.36;
  const nx = 40, nz = 5, cut = 27;
  const past = instanced(new THREE.BoxGeometry(0.2, 1, 0.62), m.stone, cut * nz);
  const next = instanced(new THREE.BoxGeometry(0.2, 1, 0.62), m.amber, (nx - cut) * nz);
  const height = (x: number, z: number) =>
    1.5 + x * 0.035 + Math.sin(x * 0.52 + z * 0.35) * 0.75 + Math.sin(x * 1.7 + z * 2) * 0.2 + (x % 13 === 9 ? 1.1 : 0) + z * 0.14;
  group.add(past, next);
  return {
    group,
    near: -101,
    far: -170,
    update(t, p) {
      let a = 0, b = 0;
      d.rotation.set(0, 0, 0);
      for (let x = 0; x < nx; x++)
        for (let z = 0; z < nz; z++) {
          const future = x >= cut;
          const grow = future ? ease(p * 2.6 - 0.3 - (x - cut) * 0.07) : 1;
          const h = Math.max(0.02, height(x, z) * grow);
          d.position.set((x - nx / 2) * 0.24, h / 2, -z * 0.95 + 1.5);
          d.scale.set(1, h, 1);
          put(future ? next : past, future ? b++ : a++);
        }
      past.instanceMatrix.needsUpdate = next.instanceMatrix.needsUpdate = true;
    },
  };
}

/* ------------------------------------------------------------------ */
/* 7 · Skills: six named pillars; the chosen one rises and lights      */
/* ------------------------------------------------------------------ */
export function pillars(m: Mats, names: string[], font: string): FilmSet & { select: (i: number) => void } {
  const group = new THREE.Group();
  group.position.set(0, 0, -192);
  let on = 0;
  const items = names.map((name, i) => {
    const g = new THREE.Group();
    const x = (i - 2.5) * 1.95;
    g.position.set(x, 0, Math.abs(i - 2.5) * 0.55);
    g.rotation.y = -x * 0.045;
    const strip = box(1.44, 0.08, 1.44, m.glow, 0, 5, 0);
    const base = box(1.44, 0.05, 1.44, m.glow, 0, 0.45, 0);
    const mat = new THREE.MeshBasicMaterial({ map: wordTex(name, font, 640, 128, 104), transparent: true, depthWrite: false });
    const label = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.84), mat);
    label.rotation.z = Math.PI / 2;
    label.position.set(0, 2.7, 0.73);
    g.add(box(1.4, 5, 1.4, m.metal, 0, 2.5, 0), strip, base, label);
    group.add(g);
    return { g, strip, base, mat, k: i === 0 ? 1 : 0 };
  });
  return {
    group,
    near: -128,
    far: -196,
    select: (i) => (on = i),
    update(t) {
      items.forEach((it, i) => {
        it.k += ((i === on ? 1 : 0) - it.k) * (document.documentElement.classList.contains("still") ? 1 : 0.09);
        it.g.position.y = it.k * 0.95 - 0.35 + Math.sin(t * 0.5 + i) * 0.03;
        it.strip.visible = it.base.visible = it.k > 0.25;
        it.mat.color.copy(m.sign.dim).lerp(m.sign.lit, it.k);
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* 8 · Experience: a gate for every role, dated                        */
/* ------------------------------------------------------------------ */
export function gates(m: Mats, years: string[], font: string): FilmSet {
  const group = new THREE.Group();
  years.forEach((y, i) => {
    const z = -280 - i * 20;
    const w = 7.4, h = 5.8;
    for (const s of [-1, 1]) {
      group.add(box(0.7, h, 1.5, m.stone, (s * w) / 2, h / 2, z), box(0.05, h - 0.4, 0.07, m.glow, s * (w / 2 - 0.38), h / 2, z + 0.45));
    }
    group.add(box(w + 0.7, 1.7, 1.5, m.stone, 0, h + 0.85, z));
    const mat = new THREE.MeshBasicMaterial({ map: wordTex(y, font, 512, 256, 230), transparent: true, depthWrite: false });
    mat.color = m.sign.gate;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.5), mat);
    label.position.set(0, h + 0.85, z + 0.77);
    group.add(label);
  });
  return { group, near: -200, far: -368 };
}

/* ------------------------------------------------------------------ */
/* 9 · Sunrise: the storm's pages, now in order                        */
/* ------------------------------------------------------------------ */
export function sunrise(m: Mats, small: boolean): FilmSet {
  const group = new THREE.Group();
  const nx = small ? 11 : 17, nz = small ? 16 : 26;
  const mesh = instanced(sheetGeo(), m.paper, nx * nz);
  const sunMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb878").multiplyScalar(2), fog: false });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(13, 64), sunMat);
  sun.position.set(0, 9, -538);
  const halo = new THREE.Sprite(m.halo);
  halo.position.set(0, 9, -533);
  halo.scale.setScalar(110);
  group.add(mesh, sun, halo);
  return {
    group,
    near: -258,
    far: -999,
    update(t) {
      let k = 0;
      d.scale.setScalar(1);
      for (let x = 0; x < nx; x++)
        for (let z = 0; z < nz; z++) {
          const wz = -401 - z * 2.1;
          d.position.set((x - (nx - 1) / 2) * 1.5, 0.95 + Math.sin(t * 0.7 + x * 0.35 + z * 0.3) * 0.22, wz);
          d.rotation.set(-1.05 + Math.sin(t * 0.7 + z * 0.3) * 0.08, 0, 0);
          put(mesh, k++);
        }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/* Loose pages drifting ahead of the camera for the whole journey. */
export function drift(m: Mats, n: number): FilmSet {
  const group = new THREE.Group();
  const mesh = instanced(sheetGeo(), m.paper, n);
  const seed = Array.from({ length: n }, () => ({ x: (rnd() < 0.5 ? -1 : 1) * (2.6 + rnd() * 9), y: 0.6 + rnd() * 6.5, z: rnd() * 64, r: rnd() * 6.283 }));
  group.add(mesh);
  return {
    group,
    near: -8,
    far: -370,
    update(t, _p, camZ) {
      seed.forEach((s, i) => {
        // wrap in world space, so pages stay put as the camera passes them
        const w = (((-s.z - t * 0.5 - camZ) % 64) + 64) % 64;
        const ahead = 64 - w;
        d.position.set(s.x, s.y + Math.sin(t * 0.5 + s.r) * 0.3, camZ - ahead + 2);
        d.rotation.set(s.r + t * 0.24, s.r * 2 + t * 0.3, t * 0.12);
        d.scale.setScalar(0.55 * ease(w / 8));
        put(mesh, i);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
