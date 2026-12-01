import gsap from 'gsap';
import { ding } from './sound.js';

// Thunder Points: the event's wristband mechanic, played by the client during the pitch.
// +100 the first time each zone slide (data-zone) is reached, +250 for each hidden thunderbolt, plus the Floor Is
// Thunder score. Kept in sessionStorage so switching the look mid-pitch (a reload) keeps the score.

const KEY = 'tu-points';
const counter = document.querySelector('.points');
const out = counter.querySelector('.points-n');
let state = { total: 0, seen: [] };

export function load(resumed) {
  try {
    if (resumed) state = JSON.parse(sessionStorage.getItem(KEY)) ?? state;
    else sessionStorage.removeItem(KEY);
  } catch {}
  out.textContent = state.total.toLocaleString('en-IN');
  document.querySelectorAll('.hbolt').forEach((b, i) => {
    b.dataset.bolt = i;
    if (state.seen.includes('bolt' + i)) b.hidden = true;
    b.addEventListener('click', () => {
      if (!once('bolt' + i)) return;
      add(250, b);
      gsap.to(b, { scale: 2.4, opacity: 0, duration: 0.5, ease: 'power2.out', onComplete: () => (b.hidden = true) });
    });
  });
}

const save = () => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
};

/** true the first time `id` is passed */
export function once(id) {
  if (state.seen.includes(id)) return false;
  state.seen.push(id);
  save();
  return true;
}

export const total = () => state.total;

/** Add points: the counter rolls up, and a "+n" floats from `from` (an element) to it. */
export function add(n, from) {
  if (!n) return;
  const before = state.total;
  state.total += n;
  save();
  const roll = { v: before };
  gsap.to(roll, { v: state.total, duration: 0.9, ease: 'power2.out', onUpdate: () => (out.textContent = Math.round(roll.v).toLocaleString('en-IN')) });
  gsap.fromTo(counter, { scale: 1.18 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
  ding();
  if (!from) return;
  const a = from.getBoundingClientRect();
  const b = counter.getBoundingClientRect();
  const tag = Object.assign(document.createElement('span'), { className: 'points-fly', textContent: `+${n}` });
  document.body.append(tag);
  gsap.fromTo(tag, { x: a.left + a.width / 2, y: a.top + a.height / 2, xPercent: -50, yPercent: -50, scale: 1.3 },
    { x: b.left + b.width / 2, y: b.top + b.height / 2, scale: 0.6, opacity: 0.2, duration: 0.9, ease: 'power3.in', onComplete: () => tag.remove() });
}

/** A zone slide was reached. */
export function arrive(el) {
  if (el.hasAttribute('data-zone') && once('zone:' + el.id)) setTimeout(() => add(100, el.querySelector('h2')), 900);
  el.querySelectorAll('.points-total').forEach((t) => {
    const roll = { v: 0 };
    gsap.to(roll, { v: state.total, duration: 1.6, delay: 0.8, ease: 'power2.out', onUpdate: () => (t.textContent = Math.round(roll.v).toLocaleString('en-IN')) });
  });
}
