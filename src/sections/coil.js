import gsap from 'gsap';
import { config } from '../deck.js';
import { bolt, colors, draw, fit } from '../lightning.js';
import { thunder, zap } from '../sound.js';

// Slide 8 · Be the thunder. Live arcs over the tesla-coil render: idle crackle from both coil tops, an arc between
// them now and then, and when the cursor comes near, the coils reach for it. Click = a full strike.

const TOPS = [[0.262, 0.345], [0.752, 0.345]]; // the two toroids in tesla-coil.webp, as fractions of the square

export function build(tl, el) {
  const stage = el.querySelector('.coil-stage');
  const canvas = stage.querySelector('canvas');
  const style = config.bolt;
  const c = colors();
  let p = null; // pointer, in stage px
  let burst = 0;
  let raf = 0;
  let frame = 0;

  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (frame++ % 2) return; // 30 re-rolls a second reads as crackle; 60 reads as noise
    const ctx = fit(canvas);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    ctx.clearRect(0, 0, W, H);
    const tops = TOPS.map(([x, y]) => [x * W, y * H]);
    for (const [tx, ty] of tops) {
      const near = p && Math.hypot(p[0] - tx, p[1] - ty) < W * 0.42;
      if (near || burst) {
        for (let k = burst ? 2 : 1; k--; ) draw(ctx, bolt(tx, ty, p[0], p[1], { ...style, forks: 3 }), style, c);
      } else if (Math.random() < 0.55) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
        const r = W * (0.07 + Math.random() * 0.16);
        draw(ctx, bolt(tx, ty, tx + Math.cos(a) * r, ty + Math.sin(a) * r, { ...style, forks: 1 }), style, c, 0.85);
      }
    }
    if (!p && Math.random() < 0.12) {
      const [[ax, ay], [bx, by]] = tops;
      draw(ctx, bolt(ax, ay, bx, by, { ...style, forks: 3 }), style, c, 0.9);
    }
    if (burst) burst--;
  };

  const ctl = new AbortController();
  const on = (type, fn) => stage.addEventListener(type, fn, { signal: ctl.signal });
  on('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    p = [e.clientX - r.left, e.clientY - r.top];
  });
  on('pointerleave', () => (p = null));
  on('click', (e) => {
    const r = stage.getBoundingClientRect();
    p = [e.clientX - r.left, e.clientY - r.top];
    burst = 14;
    zap();
    thunder(0.6);
    gsap.fromTo('.flash', { opacity: 0 }, { opacity: 0.35, duration: 0.06, yoyo: true, repeat: 1 });
  });

  tl.call(() => !raf && loop(), null, 0.4);
  return () => {
    cancelAnimationFrame(raf);
    raf = 0;
    ctl.abort();
  };
}
