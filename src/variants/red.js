import { strike as sky } from '../lightning.js';
import { cue } from '../sound.js';
import { reduced, scrollMode } from '../deck.js';

/** Red Thunder: a loud poster. Everything slams in oversized and snaps to place; openers cut hard with a flat white bolt. */
const bolt = { glow: 0, width: 5, jag: 0.34, depth: 3 };

export default {
  name: 'Red Thunder',
  bolt,
  enter(tl, els, pos = 0.05) {
    tl.from(els, { scale: 1.35, opacity: 0, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.06 }, pos);
  },
  strike(tl, el) {
    if (reduced) return;
    cue(tl, () => sky(bolt, { sound: 1 }), 0);
    tl.fromTo('.flash', { opacity: 0 }, { opacity: 0.9, duration: 0.08, yoyo: true, repeat: 1, ease: 'steps(1)' }, 0);
    if (!scrollMode) tl.fromTo(el, { scale: 1.08 }, { scale: 1, duration: 0.25, ease: 'steps(3)' }, 0);
  },
};
