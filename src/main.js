import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import './styles/base.css';

import * as deck from './deck.js';
import * as points from './points.js';
import * as slides from './sections/slides.js';
import { venues, hosts, mainActs, performers, creators, fmtFollowers } from './data/content.js';

// Three looks of one pitch: /storm, /red, /steel (or ?v=). Same slides and content; each look brings its own CSS
// (palette, type, layout) and motion preset. T, or the look's name in the presenter bar, switches to the next one
// on the same slide.

const LOOKS = {
  storm: () => Promise.all([import('./variants/storm.css'), import('./variants/storm.js')]),
  red: () => Promise.all([import('./variants/red.css'), import('./variants/red.js')]),
  steel: () => Promise.all([import('./variants/steel.css'), import('./variants/steel.js')]),
};
const names = Object.keys(LOOKS);
const fromPath = location.pathname.split('/').filter(Boolean).pop();
const look = names.includes(fromPath) ? fromPath : names.includes(new URLSearchParams(location.search).get('v')) ? new URLSearchParams(location.search).get('v') : 'storm';
document.documentElement.dataset.variant = look;

const face = ({ name, img }, extra = '') => `<li data-reveal>${img ? `<img src="/img/${img}.webp" alt="" loading="lazy" />` : '<span class="no-photo" aria-hidden="true"></span>'}<b>${name}</b>${extra}</li>`;
const lists = {
  venues: () => venues.map((v) => `<li data-reveal><b>${v.name}</b><span>${v.area}</span>${v.drift ? '<em class="tag">Drifting friendly</em>' : ''}</li>`).join(''),
  hosts: () => hosts.map((h) => face(h)).join(''),
  mainActs: () => mainActs.map((h) => face(h, '<small>Main act</small>')).join(''),
  performers: () => performers.map((h) => face(h)).join(''),
  creators: () => creators.map((c) => face(c, c.handle
    ? `<small>@${c.handle}</small><span class="stats"><span><i>${fmtFollowers(c.followers)}</i>followers</span><span><i>${c.er}%</i>ER</span><span><i>${c.views}</i>avg views</span></span>`
    : '')).join(''),
};

async function start() {
  document.querySelectorAll('[data-list]').forEach((ul) => (ul.innerHTML = lists[ul.dataset.list]()));
  const [, { default: v }] = await LOOKS[look]();
  await document.fonts.ready;
  Object.assign(deck.config, { name: v.name, enter: v.enter, strike: v.strike, bolt: v.bolt, arrive: points.arrive });

  let resumed = false;
  try {
    resumed = !!sessionStorage.getItem('resume');
  } catch {}
  points.load(resumed);
  deck.config.switchVariant = () => {
    try {
      sessionStorage.setItem('resume', window.deck.state.id);
    } catch {}
    location.href = `/${names[(names.indexOf(look) + 1) % names.length]}${location.search}`;
  };

  slides.init();
  document.documentElement.classList.remove('is-loading');
  deck.start(0.2);
  document.documentElement.classList.add('is-ready'); // read by scripts/smoke.mjs
}

start();
