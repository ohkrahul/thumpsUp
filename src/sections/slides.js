import gsap from 'gsap';
import { slide, go, config, scrollMode } from '../deck.js';
import { hoverZoom } from '../zoom.js';
import { creators, fmtFollowers } from '../data/content.js';
import * as open from './open.js';
import * as coil from './coil.js';
import * as floor from './floor.js';

// Every slide's build: the shared behaviour (videos play while it's on, creatives enlarge on hover) plus its own.

const slides = [...document.querySelectorAll('main > .slide')];
const indexOf = (hash) => slides.findIndex((s) => '#' + s.id === hash);

/** Entry: the four steps arrive one click at a time; the wristband step lights up the points counter. */
function entry(tl, el) {
  const steps = [...el.querySelectorAll('.step')];
  steps.forEach((s, i) => {
    if (i) tl.addLabel('step' + i, '>');
    config.enter(tl, [s], i ? 'step' + i : 0.4);
    if (i === 1) tl.fromTo('.points', { scale: 1 }, { keyframes: { scale: [1.35, 1, 1.2, 1] }, duration: 1, immediateRender: false }, 'step1+=0.3');
  });
  tl.from(el.querySelector('.hunt-hint'), { opacity: 0, y: 10, duration: 0.6 }, '>');
}

/** Creators: the combined following counts up. */
function creatorsBuild(tl, el) {
  const out = el.querySelector('.reach');
  const sum = creators.reduce((s, c) => s + (c.followers ?? 0), 0);
  const roll = { v: 0 };
  out.textContent = fmtFollowers(0);
  tl.to(roll, { v: sum, duration: 1.6, ease: 'power2.out', onUpdate: () => (out.textContent = fmtFollowers(roll.v)) }, 0.4);
}

/** Infinite Thunder Wall: nested frames that lean toward the cursor, like looking into an infinity mirror. */
function photo(tl, el) {
  const box = el.querySelector('.infinity');
  const ctl = new AbortController();
  box.addEventListener('pointermove', (e) => {
    const r = box.getBoundingClientRect();
    gsap.to(box, { '--mx': (e.clientX - r.left) / r.width - 0.5, '--my': (e.clientY - r.top) / r.height - 0.5, duration: 0.6, ease: 'power3.out' });
  }, { signal: ctl.signal });
  box.addEventListener('pointerleave', () => gsap.to(box, { '--mx': 0, '--my': 0, duration: 1, ease: 'power3.out' }), { signal: ctl.signal });
  return () => ctl.abort();
}

const own = { open: open.build, coil: coil.build, floor: floor.build, entry, creators: creatorsBuild, photo };

/** Videos run only while their slide is on; a long reel loads only when its slide is near. */
function videos(tl, el) {
  const vids = [...el.querySelectorAll('video')];
  if (!vids.length) return;
  tl.call(() => vids.forEach((v) => {
    v.preload = 'auto';
    v.play().catch(() => {});
  }), null, 0.3);
  return () => vids.forEach((v) => v.pause());
}

function zoom(el) {
  const items = [...el.querySelectorAll('.zoomable')];
  return items.length ? hoverZoom(el, items, (it) => it.querySelector('.frame') ?? it) : null;
}

export function init() {
  open.init();
  floor.init();
  for (const el of slides) {
    slide(el.id, (tl, el) => {
      const leaves = [videos(tl, el), scrollMode ? null : zoom(el), own[el.id]?.(tl, el)];
      return () => leaves.forEach((f) => f?.());
    });
  }
  // Journey and game cards are links to slides.
  document.querySelectorAll('.journey a, .game-cards a').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    go(indexOf(a.getAttribute('href')));
  }));
  // Infinite wall: twelve frames, each a step deeper.
  document.querySelector('.inf-frames').innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="--d:${i + 1}"></i>`).join('');
}
