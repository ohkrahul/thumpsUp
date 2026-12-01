// Sound, synthesised with Web Audio: no files to license, download or forget on a pitch laptop.
// Browsers only allow audio after a click or key press; the first one (breaking the glass) unlocks it.

let ac = null;
let muted = false;
try {
  muted = localStorage.getItem('tu-muted') === '1';
} catch {}

const btn = document.querySelector('.sound-btn');
const show = () => {
  btn.setAttribute('aria-pressed', String(!muted));
  btn.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
};
show();
btn.addEventListener('click', () => {
  muted = !muted;
  try {
    localStorage.setItem('tu-muted', muted ? '1' : '0');
  } catch {}
  show();
});

const unlock = () => {
  ac ??= new AudioContext();
  if (ac.state === 'suspended') ac.resume();
};
addEventListener('pointerdown', unlock, { capture: true });
addEventListener('keydown', unlock, { capture: true });

// A context unlocked by this very click may still be resuming: sounds scheduled now play the moment it runs.
const ready = () => {
  if (muted || !ac) return false;
  if (ac.state === 'suspended') ac.resume();
  return true;
};

function noise(sec, brown = false) {
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    d[i] = brown ? (last = (last + 0.02 * w) / 1.02) * 3.5 : w;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  return src;
}

function chain(src, nodes, env) {
  const g = ac.createGain();
  [src, ...nodes, g].reduce((a, b) => a.connect(b));
  g.connect(ac.destination);
  env(g.gain, ac.currentTime);
  return src;
}

function filter(type, f, q = 0.7) {
  const n = ac.createBiquadFilter();
  n.type = type;
  n.frequency.value = f;
  n.Q.value = q;
  return n;
}

/** Thunder shaped to the drawn bolt (lightning.js strike): a sharp crack with the first bright flash, a crackle on
 * each flicker after it (to ~0.35 s), and a rumble that rolls off by ~1.7 s. */
export function thunder(power = 1) {
  if (!ready()) return;
  const t = ac.currentTime + 0.01;
  chain(noise(0.15), [filter('bandpass', 2600, 0.6)], (g) => {
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(0.9 * power, t + 0.004);
    g.exponentialRampToValueAtTime(0.0001, t + 0.13);
  }).start(t);
  for (const [at, v] of [[0.1, 0.45], [0.2, 0.3], [0.3, 0.2]]) {
    chain(noise(0.08), [filter('bandpass', 1800, 0.7)], (g) => {
      g.setValueAtTime(0.0001, t + at);
      g.exponentialRampToValueAtTime(v * power, t + at + 0.004);
      g.exponentialRampToValueAtTime(0.0001, t + at + 0.07);
    }).start(t + at);
  }
  chain(noise(1.9, true), [filter('lowpass', 220)], (g) => {
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(1.3 * power, t + 0.05);
    g.exponentialRampToValueAtTime(0.7 * power, t + 0.45);
    g.exponentialRampToValueAtTime(0.0001, t + 1.75);
  }).start(t);
}

/** Glass breaking: a burst of noise and bright pings falling away. */
export function glass() {
  if (!ready()) return;
  const t = ac.currentTime;
  chain(noise(0.5), [filter('highpass', 2500)], (g) => {
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(0.5, t + 0.005);
    g.exponentialRampToValueAtTime(0.0001, t + 0.45);
  }).start(t);
  for (let i = 0; i < 14; i++) {
    const at = t + Math.random() * 0.35;
    const o = ac.createOscillator();
    o.frequency.value = 2200 + Math.random() * 4800;
    chain(o, [], (g) => {
      g.setValueAtTime(0.0001, at);
      g.exponentialRampToValueAtTime(0.06, at + 0.004);
      g.exponentialRampToValueAtTime(0.0001, at + 0.08 + Math.random() * 0.3);
    });
    o.start(at);
    o.stop(at + 0.5);
  }
}

/** An electric zap (tesla coil, red tile). */
export function zap() {
  if (!ready()) return;
  const t = ac.currentTime;
  const o = ac.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(90, t);
  o.frequency.linearRampToValueAtTime(60, t + 0.2);
  chain(o, [filter('lowpass', 1800)], (g) => {
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(0.25, t + 0.01);
    g.exponentialRampToValueAtTime(0.0001, t + 0.22);
  });
  o.start(t);
  o.stop(t + 0.25);
  chain(noise(0.2), [filter('bandpass', 3000, 2)], (g) => {
    g.setValueAtTime(0.25, t);
    g.exponentialRampToValueAtTime(0.0001, t + 0.18);
  }).start(t);
}

/** A short bright blip (points, a safe tile). */
export function ding(up = 1) {
  if (!ready()) return;
  const t = ac.currentTime;
  const o = ac.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(880 * up, t);
  o.frequency.exponentialRampToValueAtTime(1760 * up, t + 0.08);
  chain(o, [], (g) => {
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(0.12, t + 0.01);
    g.exponentialRampToValueAtTime(0.0001, t + 0.25);
  });
  o.start(t);
  o.stop(t + 0.3);
}

/** Play `fn` when a slide timeline passes `pos` going forward only (stepping back through a build stays quiet). */
const direction = new WeakMap(); // timeline → { last, forward }
export function cue(tl, fn, pos) {
  if (!direction.has(tl)) {
    const d = { last: 0, forward: true };
    direction.set(tl, d);
    tl.eventCallback('onUpdate', () => {
      const now = tl.time();
      d.forward = now >= d.last;
      d.last = now;
    });
  }
  tl.call(() => direction.get(tl).forward && fn(), null, pos);
}
