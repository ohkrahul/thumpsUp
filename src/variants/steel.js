import { strike as sky } from '../lightning.js';
import { thunder, zap, cue } from '../sound.js';
import { reduced } from '../deck.js';

/** Steel Warehouse: industrial. Panels slide in on rails and flicker on like strip lights; openers buzz with a neon bolt. */
const bolt = { glow: 26, width: 1.6, jag: 0.12, depth: 6 };
// a fluorescent tube catching: off, on, off, half, on
const flicker = (p) => (p < 0.15 ? 0 : p < 0.25 ? 1 : p < 0.35 ? 0.1 : p < 0.5 ? 0.6 : 1);

export default {
  name: 'Steel Warehouse',
  bolt,
  enter(tl, els, pos = 0.1) {
    tl.from(els, { opacity: 0, duration: 0.7, ease: flicker, stagger: 0.08 }, pos)
      .from(els, { x: -36, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, pos);
  },
  strike(tl, el) {
    if (reduced) return;
    cue(tl, () => (sky(bolt), zap(), thunder(0.5)), 0.05);
    tl.fromTo(el, { opacity: 0.25 }, { opacity: 1, duration: 0.5, ease: flicker }, 0)
      .fromTo('.flash', { opacity: 0 }, { opacity: 0.35, duration: 0.05, yoyo: true, repeat: 1 }, 0.05);
  },
};
