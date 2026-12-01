import gsap from 'gsap';
import { ding, zap } from '../sound.js';
import { add, once } from '../points.js';

// Slide 13 · Floor Is Thunder, playable. A 6 × 4 LED floor; every 0.9 s the tiles change. Click a safe tile for +100,
// a danger tile zaps you (−100). 15 seconds. Mouse only, so the clicker keeps changing slides. The first round's
// score goes on the wristband.

const COLS = 6;
const ROWS = 4;
const ROUND = 15;
const SHUFFLE = 0.9;

let game = null; // the round being played

export function init() {
  const el = document.getElementById('floor');
  const grid = el.querySelector('.tiles');
  grid.style.setProperty('--cols', COLS);
  grid.innerHTML = Array.from({ length: COLS * ROWS }, (_, i) => `<button class="tile" type="button" style="--i:${i}" aria-label="Tile ${i + 1}"></button>`).join('');
  const tiles = [...grid.children];
  const time = el.querySelector('.g-time');
  const score = el.querySelector('.g-score');
  const over = el.querySelector('.game-over');
  const result = el.querySelector('.g-result');

  const shuffle = () => tiles.forEach((t) => {
    t.classList.toggle('is-safe', Math.random() < 0.58);
    t.classList.remove('is-hit');
  });

  function start() {
    stop();
    over.hidden = true;
    el.querySelector('.g-start').hidden = true;
    el.classList.add('is-playing');
    const g = (game = { score: 0, t0: performance.now(), next: 0, raf: 0 });
    score.textContent = '0';
    const tick = (now) => {
      const t = (now - g.t0) / 1000;
      time.textContent = Math.max(0, ROUND - t).toFixed(1);
      if (t >= g.next) {
        shuffle();
        g.next += SHUFFLE;
      }
      if (t >= ROUND) return end();
      g.raf = requestAnimationFrame(tick);
    };
    g.raf = requestAnimationFrame(tick);
  }

  function end() {
    const g = game;
    stop();
    tiles.forEach((t) => t.classList.remove('is-safe', 'is-hit'));
    result.innerHTML = `<b>${g.score.toLocaleString('en-IN')}</b> Thunder Points`;
    over.hidden = false;
    gsap.from(over, { scale: 0.8, opacity: 0, duration: 0.5, ease: 'back.out(2)' });
    if (g.score > 0 && once('floor-game')) add(g.score, over);
  }

  tiles.forEach((t) => t.addEventListener('click', () => {
    if (!game || t.classList.contains('is-hit')) return;
    if (t.classList.contains('is-safe')) {
      game.score += 100;
      t.classList.add('is-hit');
      ding(1 + (game.score % 500) / 1000);
    } else {
      game.score = Math.max(0, game.score - 100);
      zap();
      gsap.fromTo(grid, { x: 0 }, { keyframes: { x: [-8, 6, -3, 0] }, duration: 0.25 });
    }
    score.textContent = game.score.toLocaleString('en-IN');
  }));
  el.querySelectorAll('.g-play').forEach((b) => b.addEventListener('click', (e) => (e.stopPropagation(), start())));
}

/** End a round without scoring (the slide was left). */
export function stop() {
  if (!game) return;
  cancelAnimationFrame(game.raf);
  game = null;
  document.getElementById('floor').classList.remove('is-playing');
}

export function build() {
  return () => {
    if (!game) return;
    stop();
    const el = document.getElementById('floor');
    el.querySelectorAll('.tile').forEach((t) => t.classList.remove('is-safe', 'is-hit'));
    el.querySelector('.g-start').hidden = false;
  };
}
