import { strike as sky } from '../lightning.js';
import { cue } from '../sound.js';
import { reduced, scrollMode } from '../deck.js';

/** Storm Night: cinematic. Content rises out of a blur; chapter openers get a lightning strike, a flash and a shudder. */
const bolt = { glow: 18, width: 2.2, jag: 0.24, depth: 7 };

export default {
  name: 'Storm Night',
  bolt,
  enter(tl, els, pos = 0.15) {
    // Text rises out of a blur. Pictures and video only rise and fade: blurring a large image every frame is what
    // stutters on a modest laptop GPU.
    const heavy = (e) => e.matches('figure, .step, .act, .coil-stage, .infinity, .game, img, video') || e.querySelector('img, video');
    const text = els.filter((e) => !heavy(e));
    tl.from(els, { y: 46, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: 0.09 }, pos);
    if (text.length) tl.from(text, { filter: 'blur(10px)', duration: 1, ease: 'power2.out', stagger: (i, t) => els.indexOf(t) * 0.09, clearProps: 'filter' }, pos);
  },
  strike(tl, el) {
    if (reduced) return;
    cue(tl, () => sky(bolt, { sound: 0.8 }), 0.02);
    tl.fromTo('.flash', { opacity: 0 }, { opacity: 0.5, duration: 0.06, yoyo: true, repeat: 3, ease: 'none' }, 0.02);
    if (!scrollMode) tl.fromTo(el, { x: 0 }, { keyframes: { x: [-9, 7, -4, 2, 0] }, duration: 0.4, ease: 'none' }, 0.04); // a shake on a scrolling page would widen it
  },
};
