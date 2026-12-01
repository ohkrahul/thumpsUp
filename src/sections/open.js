import gsap from 'gsap';
import { config, next, reduced } from '../deck.js';
import { strike as sky } from '../lightning.js';
import { glass, cue } from '../sound.js';

// Slide 0 · Break the glass (the creator invite's line). The title waits, blurred, behind a pane of glass.
// First click: the glass cracks from the middle and shatters outward, thunder, and Thunder Land slams forward.
// The shatter is a build in the slide's timeline, so the clicker drives it and ← puts the glass back.

const RAYS = 14;

/** Shard polygons: rays from the impact point, cut by two rings, out past the screen's corners. */
function shards(cx, cy, W, H) {
  const R = Math.hypot(W, H);
  const a0 = Math.random() * Math.PI;
  const rays = Array.from({ length: RAYS }, (_, i) => a0 + ((i + 0.2 + Math.random() * 0.6) / RAYS) * Math.PI * 2);
  const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const rings = [0, R * (0.07 + Math.random() * 0.03), R * (0.24 + Math.random() * 0.06), R * 1.2];
  const polys = [];
  rays.forEach((a, i) => {
    const b = rays[(i + 1) % RAYS];
    for (let k = 0; k < 3; k++) {
      const p = k === 0 ? [[cx, cy], at(a, rings[1]), at(b, rings[1])] : [at(a, rings[k]), at(a, rings[k + 1]), at(b, rings[k + 1]), at(b, rings[k])];
      polys.push({ p, ring: k, mid: (a + b) / 2 });
    }
  });
  return { polys, rays, rings, at };
}

export function build(tl, el) {
  const behind = el.querySelector('.open-behind');
  const pane = el.querySelector('.glass-pane');
  const cracks = el.querySelector('.cracks');
  const box = el.querySelector('.shards');
  const hint = el.querySelector('.glass-hint');
  const W = el.clientWidth;
  const H = el.clientHeight;
  const cx = W * 0.5;
  const cy = H * 0.5;
  const { polys, rays, rings, at } = shards(cx, cy, W, H);

  // cracks: jagged lines along each ray, and the inner ring
  cracks.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const jag = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(x + (i ? (Math.random() - 0.5) * 14 : 0)).toFixed(1)} ${(y + (i ? (Math.random() - 0.5) * 14 : 0)).toFixed(1)}`).join(' ');
  cracks.innerHTML = rays.map((a) => `<path pathLength="1" d="${jag([[cx, cy], at(a, rings[1] * 0.5), at(a, rings[1]), at(a, rings[2] * 0.6), at(a, rings[2])])}"/>`).join('')
    + `<path pathLength="1" d="${jag(rays.map((a) => at(a, rings[1])))} Z"/>`;
  box.innerHTML = polys.map(({ p }) => `<i style="clip-path:polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})"></i>`).join('');
  const pieces = [...box.children];

  const lines = cracks.querySelectorAll('path');
  gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(pieces, { opacity: 0 });
  gsap.set(behind, { filter: 'blur(12px)' }); // behind the glass until it breaks
  gsap.set(el.querySelector('.open-sub'), { opacity: 0, y: 20 });

  // Arrive: the title glows through the glass, the hint pulses.
  tl.fromTo(behind, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0)
    .from(pane, { opacity: 0, duration: 0.8 }, 0)
    .from(hint, { opacity: 0, y: 20, duration: 0.8, ease: 'power3.out' }, 0.5)
    .addLabel('break', 1.3);

  // Click: crack, shatter, thunder. The cues sit just after the label: the label is where the intro stops, so a cue
  // exactly on it would fire on arrival, before anyone has clicked.
  cue(tl, glass, 'break+=0.01');
  cue(tl, () => reduced || sky({ ...config.bolt, forks: 5 }, { from: [cx + (Math.random() - 0.5) * W * 0.3, -20], to: [cx, cy], sound: 1 }), 'break+=0.28');
  tl.to(hint, { opacity: 0, scale: 0.9, duration: 0.25 }, 'break')
    .to(lines, { strokeDashoffset: 0, duration: 0.14, ease: 'power2.in', stagger: 0.008 }, 'break')
    .set(pieces, { opacity: 1 }, 'break+=0.2')
    .set([pane, cracks], { opacity: 0 }, 'break+=0.2');
  polys.forEach(({ p, ring, mid }, i) => {
    const [mx, my] = p.reduce(([sx, sy], [x, y]) => [sx + x / p.length, sy + y / p.length], [0, 0]);
    const d = (ring + 1) * (140 + Math.random() * 260);
    tl.to(pieces[i], {
      x: Math.cos(mid) * d, y: Math.sin(mid) * d + 160 + Math.random() * 220, rotation: (Math.random() - 0.5) * 110,
      opacity: 0, transformOrigin: `${mx}px ${my}px`, duration: reduced ? 0.01 : 0.9 + Math.random() * 0.5, ease: 'power2.out',
    }, 'break+=0.2');
  });
  tl.fromTo(behind, { filter: 'blur(12px)' }, { filter: 'blur(0px)', duration: 0.5, immediateRender: false }, 'break+=0.2')
    .fromTo('.flash', { opacity: 0 }, { opacity: 0.7, duration: 0.07, yoyo: true, repeat: 1, ease: 'none', immediateRender: false }, 'break+=0.3')
    .fromTo(behind.querySelector('.open-title'), { scale: 0.86 }, { scale: 1, duration: 0.9, ease: 'expo.out', immediateRender: false }, 'break+=0.25')
    .to(el.querySelector('.open-sub'), { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 'break+=0.8');
}

export function init() {
  const el = document.getElementById('open');
  // a click anywhere on the glass breaks it (and, once broken, moves on, like the clicker)
  el.addEventListener('click', () => next());
}
