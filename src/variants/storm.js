import { strike as sky } from '../lightning.js';
import { thunder, cue } from '../sound.js';
import { reduced } from '../deck.js';

/** Storm Night: cinematic. Content rises out of a blur; chapter openers get a lightning strike, a flash and a shudder. */
const bolt = { glow: 18, width: 2.2, jag: 0.24, depth: 7 };

export default {
  name: 'Storm Night',
  bolt,
  enter(tl, els, pos = 0.15) {
    tl.from(els, { y: 46, opacity: 0, filter: 'blur(10px)', duration: 1.2, ease: 'power3.out', stagger: 0.09, clearProps: 'filter' }, pos);
  },
  strike(tl, el) {
    if (reduced) return;
    cue(tl, () => (sky(bolt), thunder(0.8)), 0.02);
    tl.fromTo('.flash', { opacity: 0 }, { opacity: 0.5, duration: 0.06, yoyo: true, repeat: 3, ease: 'none' }, 0.02)
      .fromTo(el, { x: 0 }, { keyframes: { x: [-9, 7, -4, 2, 0] }, duration: 0.4, ease: 'none' }, 0.04);
  },
};
