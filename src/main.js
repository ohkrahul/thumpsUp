import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import './styles/base.css';

import * as deck from './deck.js';
import * as slides from './sections/slides.js';
import { venues, hosts, creators, memePages, mediaPages, pushes, phases, runOfShow, sumFollowers, fmtFollowers } from './data/content.js';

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
const stats = (c) => (c.handle
  ? `<small>@${c.handle}</small><span class="stats"><span><i>${fmtFollowers(c.followers)}</i>followers</span><span><i>${c.er == null ? '–' : c.er + '%'}</i>ER</span><span><i>${c.views}</i>avg views</span></span>`
  : '');
const page = (p) => `<li><span>${p.name}</span><i>${fmtFollowers(p.followers)}</i></li>`;
const push = ([time, title, body]) => `<li><span class="app" aria-hidden="true">blinkit</span><div><b>${title}</b>${body ? `<span>${body}</span>` : ''}</div><time>${time}</time></li>`;
const ros = (part) => runOfShow.filter((r) => r.part === part)
  .map((r) => `<li data-reveal><time>${r.time}<small>${phases[r.phase]}</small></time><b>${r.segment}</b><p>${r.detail}</p></li>`).join('');
const lists = {
  venues: () => venues.map((v) => `<li data-reveal><b>${v.name}</b><span>${v.area}</span>${v.drift ? '<em class="tag">Drifting friendly</em>' : ''}</li>`).join(''),
  venuePhotos: () => venues.filter((v) => v.img)
    .map((v) => `<li class="zoomable" data-reveal><div class="frame"><img src="/img/${v.img}.webp" alt="${v.name}, ${v.area}: a past event at the venue" loading="lazy" /></div><b>${v.name}</b><span>${v.area}</span></li>`).join(''),
  hosts: () => hosts.map((h) => face(h, stats(h))).join(''),
  creators1: () => creators.filter((c) => c.set === 1).map((c) => face(c, stats(c))).join(''),
  creators2: () => creators.filter((c) => c.set === 2).map((c) => face(c, stats(c))).join(''),
  memePages: () => memePages.map(page).join(''),
  mediaPages: () => mediaPages.map(page).join(''),
  pushPre: () => pushes.pre.map(push).join(''),
  pushDay: () => pushes.day.map(push).join(''),
  phases: () => phases.map((p) => `<li>${p}</li>`).join(''),
  ros1: () => ros(1),
  ros2: () => ros(2),
};
const totals = { creators: sumFollowers(creators), meme: sumFollowers(memePages), media: sumFollowers(mediaPages) };

async function start() {
  document.querySelectorAll('[data-list]').forEach((ul) => (ul.innerHTML = lists[ul.dataset.list]()));
  document.querySelectorAll('.reach[data-of]').forEach((r) => (r.dataset.total = totals[r.dataset.of]));
  const [, { default: v }] = await LOOKS[look]();
  await document.fonts.ready;
  Object.assign(deck.config, { name: v.name, enter: v.enter, strike: v.strike, bolt: v.bolt });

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
