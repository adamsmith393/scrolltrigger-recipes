import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 72;
const FRAME_SIZE = 900; // procedural frames are square, in px
const BG = '#f4f1ea'; // matches --bg in shared/base.css
const STATIC_FRAME = 10; // reduced motion shows this one

const section = document.querySelector<HTMLElement>('.sequence')!;
const canvas = section.querySelector<HTMLCanvasElement>('.sequence__canvas')!;
const frameLabel = section.querySelector<HTMLElement>('.sequence__frame')!;
section.querySelector<HTMLElement>('.sequence__total')!.textContent = String(FRAME_COUNT);
const ctx2d = canvas.getContext('2d')!;

type Frame = ImageBitmap | HTMLImageElement;

// ---- The one function to swap for a real sequence -------------------------------------------
// Returns frame i as something drawImage() accepts. Procedural here; for real files:
//
//   const img = new Image();
//   img.src = `/frames/${String(i + 1).padStart(4, '0')}.webp`;
//   await img.decode();            // decoded off the main thread before first draw
//   return img;
async function loadFrame(i: number): Promise<Frame> {
  return createImageBitmap(drawObject(i / FRAME_COUNT));
}
// ----------------------------------------------------------------------------------------------

const frames: (Frame | undefined)[] = new Array(FRAME_COUNT);
let loaded: Promise<void> | undefined;

// First frame first, so there is something on screen immediately; then the rest, yielding to the
// browser between frames so loading never blocks scroll or input.
function loadAll(): Promise<void> {
  loaded ??= (async () => {
    frames[0] = await loadFrame(0);
    draw(current, true);
    for (let i = 1; i < FRAME_COUNT; i++) {
      frames[i] = await loadFrame(i);
      if (i % 6 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    draw(current, true); // a frame we were waiting on may now exist
  })().catch((err: unknown) => {
    loaded = undefined; // let a later call retry instead of caching the failure
    console.error('[05 image-sequence] frame loading failed', err);
  });
  return loaded;
}

// ---- Drawing --------------------------------------------------------------------------------
let current = 0; // frame index we want
let drawn = -1; // frame index actually on the canvas

function fit() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (canvas.width === w && canvas.height === h) return;
  canvas.width = w; // resizing clears the canvas...
  canvas.height = h;
  draw(current, true); // ...so redraw
}

function draw(index: number, force = false) {
  // Only touch the canvas when the frame index changed.
  if (!force && index === drawn) return;
  // Not loaded yet? Fall back to the nearest earlier frame that is.
  let src = index;
  while (src > 0 && !frames[src]) src--;
  const frame = frames[src];
  if (!frame) return;
  drawn = index;
  const { width: cw, height: ch } = canvas;
  const scale = Math.min(cw, ch) / FRAME_SIZE; // "contain"
  const w = FRAME_SIZE * scale;
  const h = FRAME_SIZE * scale;
  ctx2d.fillStyle = BG;
  ctx2d.fillRect(0, 0, cw, ch);
  ctx2d.drawImage(frame, (cw - w) / 2, (ch - h) / 2, w, h);
  frameLabel.textContent = String(index + 1);
}

new ResizeObserver(fit).observe(canvas);

// Declared before the motion code on purpose: mm.add() runs immediately and starts loading frames,
// and these consts must exist by then (a const used before its line throws).
// ---- Procedural stand-in: four slabs turning at different phases, drawn with 2D canvas -------
type V3 = [number, number, number];
const SLABS = [
  { color: [17, 17, 17], phase: 0 },
  { color: [255, 77, 26], phase: 0.5 },
  { color: [226, 216, 195], phase: 1.0 },
  { color: [17, 17, 17], phase: 1.5 },
] as const;
const LIGHT: V3 = [-0.4, 0.8, 0.45];
const FACES: { idx: [number, number, number, number]; n: V3 }[] = [
  { idx: [0, 1, 2, 3], n: [0, 0, 1] }, // front
  { idx: [5, 4, 7, 6], n: [0, 0, -1] }, // back
  { idx: [4, 0, 3, 7], n: [-1, 0, 0] },
  { idx: [1, 5, 6, 2], n: [1, 0, 0] },
  { idx: [4, 5, 1, 0], n: [0, 1, 0] }, // top
];

function drawObject(t: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = FRAME_SIZE;
  const g = c.getContext('2d')!;
  const unit = FRAME_SIZE * 0.2;
  const pitch = 0.5;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  const rot = (v: V3, a: number): V3 => {
    const x = v[0] * Math.cos(a) + v[2] * Math.sin(a);
    const z = -v[0] * Math.sin(a) + v[2] * Math.cos(a);
    // then tilt towards the camera
    return [x, v[1] * cp - z * sp, v[1] * sp + z * cp];
  };

  SLABS.forEach((slab, k) => {
    const a = t * Math.PI * 2 + slab.phase * 0.6; // one full turn over the sequence
    const yMid = (1.5 - k) * 0.62;
    const hw = 1.25 - k * 0.1, hh = 0.22;
    const corners: V3[] = [
      [-hw, hh, hw], [hw, hh, hw], [hw, -hh, hw], [-hw, -hh, hw],
      [-hw, hh, -hw], [hw, hh, -hw], [hw, -hh, -hw], [-hw, -hh, -hw],
    ];
    const pts = corners.map((p) => rot([p[0], p[1] + yMid, p[2]], a));
    // normals are rotated without the translation
    for (const f of FACES) {
      const n = rot(f.n, a);
      if (n[2] <= 0) continue; // faces away from the camera
      const lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const s = 0.55 + 0.45 * lit;
      g.fillStyle = `rgb(${slab.color.map((v) => Math.round(v * s)).join(',')})`;
      g.strokeStyle = 'rgba(17,17,17,0.25)';
      g.beginPath();
      f.idx.forEach((vi, j) => {
        const p = pts[vi]!;
        const persp = 8 / (8 - p[2]);
        const px = FRAME_SIZE / 2 + p[0] * unit * persp;
        const py = FRAME_SIZE / 2 - p[1] * unit * persp;
        if (j === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      });
      g.closePath();
      g.fill();
      g.stroke();
    }
  });
  return c;
}

// ---- Motion ---------------------------------------------------------------------------------
const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
  },
  (mq) => {
    // Reduced motion: one static frame, no pin, no scrub.
    if (mq.conditions?.reduce) {
      current = STATIC_FRAME;
      void loadAll().then(() => draw(current, true));
      return;
    }

    current = 0;
    void loadAll();
    const playhead = { frame: 0 };
    gsap.to(playhead, {
      frame: FRAME_COUNT - 1,
      snap: 'frame', // whole frames only
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=300%',
        pin: true,
        scrub: 0.4,
      },
      onUpdate: () => {
        current = playhead.frame;
        draw(current);
      },
    });

    return () => {
      current = 0;
      draw(0, true);
    };
  },
);
