import gsap from 'gsap';
import { slide, go, config, scrollMode } from '../deck.js';
import { hoverZoom } from '../zoom.js';
import { fmtFollowers } from '../data/content.js';
import { ding, cue } from '../sound.js';
import * as open from './open.js';
import * as coil from './coil.js';
import * as floor from './floor.js';

// Every slide's build: the shared behaviour (videos play while it's on, creatives enlarge on hover) plus its own.

const slides = [...document.querySelectorAll('main > .slide')];
const indexOf = (hash) => slides.findIndex((s) => '#' + s.id === hash);

/** Entry, rewards: the steps arrive one click at a time. */
function steps(tl, el) {
  [...el.querySelectorAll('.step, .reward')].forEach((s, i) => {
    if (i) tl.addLabel('step' + i, '>');
    config.enter(tl, [s], i ? 'step' + i : 0.4);
  });
}

/** Creators: the combined following (data-total, set by main.js) counts up. */
function reach(tl, el) {
  el.querySelectorAll('.reach').forEach((out) => {
    const roll = { v: 0 };
    out.textContent = fmtFollowers(0);
    tl.to(roll, { v: +out.dataset.total, duration: 1.6, ease: 'power2.out', onUpdate: () => (out.textContent = fmtFollowers(roll.v)) }, 0.4);
  });
}

/** Thunder Push: the day-before notifications land on one click, the event-day ones on the next, each with a ding. */
function push(tl, el) {
  el.querySelectorAll('.phone').forEach((phone, i) => {
    const at = 'phone' + i;
    tl.addLabel(at, i ? '>' : 0.6);
    phone.querySelectorAll('li').forEach((li, k) => {
      tl.from(li, { y: -28, opacity: 0, scale: 0.95, duration: 0.5, ease: 'back.out(1.6)' }, `${at}+=${k * 0.35}`);
      cue(tl, () => ding(1 + k * 0.12), `${at}+=${k * 0.35 + 0.01}`); // just after the label: on it, it would fire on arrival
    });
  });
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

/** The grand reveal: four moments in the arena, one per click: the picture crossfades and its step lights up. */
function grandReveal(tl, el) {
  if (scrollMode) return; // the phone page shows all four
  const shots = [...el.querySelectorAll('.reveal-shots img')];
  const steps = [...el.querySelectorAll('.reveal-steps li')];
  gsap.set(shots.slice(1), { opacity: 0 });
  gsap.set(steps.slice(1), { opacity: 0.3 });
  steps.forEach((step, i) => {
    if (!i) return;
    const at = 'moment' + i;
    tl.addLabel(at, i === 1 ? tl.duration() : '>') // the first stop waits for the whole entrance (and a chapter strike)
      .to(shots[i], { opacity: 1, duration: 0.8, ease: 'power2.out' }, at) // stacked in order, so each covers the last
      .to(steps[i - 1], { opacity: 0.3, duration: 0.4 }, at)
      .to(step, { opacity: 1, duration: 0.4 }, at);
  });
}

/** Morphing: if the prompt ever has to scroll (an odd screen shape), the wheel scrolls it instead of changing slide. */
function morph(tl, el) {
  const box = el.querySelector('.prompt-text');
  const ctl = new AbortController();
  box.addEventListener('wheel', (e) => box.scrollHeight > box.clientHeight + 1 && e.stopPropagation(), { signal: ctl.signal, passive: true });
  return () => ctl.abort();
}

const own = { open: open.build, morph, reveal: grandReveal, coil: coil.build, floor: floor.build, entry: steps, rewards: steps, creators: reach, push, photo };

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
