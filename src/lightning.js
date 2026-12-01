// Lightning, drawn on a 2D canvas. Every variant uses the same bolt; only its style differs (variant `bolt`):
// { glow: blur px (0 = flat), width: px, jag: how far it wanders, depth: subdivisions (low = sharp zigzag) }.
// Colours always come from CSS: --bolt (the body) and --bolt-core (the hot centre).
import { thunder } from './sound.js';

/** Midpoint-displacement bolt from (x1, y1) to (x2, y2): the main path plus a few forks. */
export function bolt(x1, y1, x2, y2, { jag = 0.22, depth = 6, forks = 2 } = {}) {
  let pts = [[x1, y1], [x2, y2]];
  let off = Math.hypot(x2 - x1, y2 - y1) * jag;
  for (let d = 0; d < depth; d++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const r = (Math.random() * 2 - 1) * off;
      next.push([(ax + bx) / 2 - ((by - ay) / len) * r, (ay + by) / 2 + ((bx - ax) / len) * r], pts[i]);
    }
    pts = next;
    off /= 2;
  }
  const branches = [];
  const L = Math.hypot(x2 - x1, y2 - y1);
  for (let k = 0; k < forks && depth > 2; k++) {
    const [px, py] = pts[1 + Math.floor(Math.random() * (pts.length - 2))];
    const a = Math.atan2(y2 - y1, x2 - x1) + (Math.random() - 0.5) * 1.8;
    const l = L * (0.12 + Math.random() * 0.22);
    branches.push(bolt(px, py, px + Math.cos(a) * l, py + Math.sin(a) * l, { jag, depth: depth - 2, forks: 0 }).main);
  }
  return { main: pts, branches };
}

/** Colours from the current variant's CSS. Read once per use: the variant never changes inside a page. */
export function colors(el = document.documentElement) {
  const cs = getComputedStyle(el);
  return { body: cs.getPropertyValue('--bolt').trim() || '#3DB8FF', core: cs.getPropertyValue('--bolt-core').trim() || '#fff' };
}

/** Stroke one bolt: a wide body (glowing or flat) and a thin core. */
export function draw(ctx, { main, branches }, style, c, alpha = 1) {
  ctx.save();
  ctx.lineCap = ctx.lineJoin = style.glow ? 'round' : 'miter';
  ctx.globalAlpha = alpha;
  const path = (pts) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  };
  for (const [pts, k] of [[main, 1], ...branches.map((b) => [b, 0.45])]) {
    ctx.shadowColor = c.body;
    ctx.shadowBlur = style.glow;
    ctx.strokeStyle = c.body;
    ctx.lineWidth = style.width * k * 2.4;
    path(pts);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = c.core;
    ctx.lineWidth = Math.max(1, style.width * k * 0.7);
    path(pts);
  }
  ctx.restore();
}

/** Keep a canvas the size of its box, at the screen's pixel density. Returns its 2D context. */
export function fit(canvas) {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(r.width * dpr);
  const h = Math.round(r.height * dpr);
  if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/** A strike on the full-screen #sky canvas: a few flickering bolts over ~0.35 s, then gone. `sound` (0–1) plays
 * thunder in step with it: the crack on the first bright frame, crackles on the flickers. */
export function strike(style, { from, to, sound = 0 } = {}) {
  const sky = document.getElementById('sky');
  const ctx = fit(sky);
  const c = colors();
  const W = innerWidth;
  const H = innerHeight;
  const [x1, y1] = from ?? [W * (0.25 + Math.random() * 0.5), -20];
  const [x2, y2] = to ?? [x1 + (Math.random() - 0.5) * W * 0.4, H * (0.55 + Math.random() * 0.35)];
  let f = 0;
  if (sound) thunder(sound);
  const frame = () => {
    ctx.clearRect(0, 0, W, H);
    if (f < 7) {
      if (f % 2 === 0 || f < 3) draw(ctx, bolt(x1, y1, x2, y2, { ...style, forks: 4 }), style, c, f < 3 ? 1 : 0.55);
      f++;
      setTimeout(() => requestAnimationFrame(frame), 50);
    }
  };
  frame();
}
