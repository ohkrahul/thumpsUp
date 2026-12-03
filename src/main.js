import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import './styles/base.css';

import * as deck from './deck.js';
import * as slides from './sections/slides.js';
import './variants/storm.css';
import storm from './variants/storm.js';
import * as track from './track.js';
import { venues, hosts, creators, pushes, phases, runOfShow, sumFollowers, fmtFollowers } from './data/content.js';

// One look: Storm Night, the client's pick (Red Thunder and Steel Warehouse are retired). /storm, /red and /steel
// still serve this page (vercel.json), so links already sent keep working; <html data-variant="storm"> scopes its CSS.

const face = ({ name, img }, extra = '') => `<li data-reveal>${img ? `<img src="/img/${img}.webp" alt="" loading="lazy" />` : '<span class="no-photo" aria-hidden="true"></span>'}<b>${name}</b>${extra}</li>`;
const stats = (c) => (c.handle
  ? `<small>@${c.handle}</small><span class="stats"><span><i>${fmtFollowers(c.followers)}</i>followers</span><span><i>${c.er == null ? '–' : c.er + '%'}</i>ER</span><span><i>${c.views}</i>avg views</span></span>`
  : '');
const push = ([time, title, body]) => `<li><span class="app" aria-hidden="true">blinkit</span><div><b>${title}</b>${body ? `<span>${body}</span>` : ''}</div><time>${time}</time></li>`;
const ros = (part) => runOfShow.filter((r) => r.part === part)
  .map((r) => `<li data-reveal><time>${r.time}<small>${phases[r.phase]}</small></time><b>${r.segment}</b>${r.detail ? `<p>${r.detail}</p>` : ''}</li>`).join('');
const lists = {
  venues: () => venues.map((v) => `<li data-reveal><b>${v.name}</b><span>${v.area}</span>${v.drift ? '<em class="tag">Drifting friendly</em>' : ''}</li>`).join(''),
  venuePhotos: () => venues.filter((v) => v.img)
    .map((v) => `<li class="zoomable" data-reveal><div class="frame"><img src="/img/${v.img}.webp" alt="${v.name}, ${v.area}: a past event at the venue" loading="lazy" /></div><b>${v.name}</b><span>${v.area}</span></li>`).join(''),
  hosts: () => hosts.map((h) => face(h, stats(h))).join(''),
  creators1: () => creators.filter((c) => c.set === 1).map((c) => face(c, stats(c))).join(''),
  creators2: () => creators.filter((c) => c.set === 2).map((c) => face(c, stats(c))).join(''),
  pushPre: () => pushes.pre.map(push).join(''),
  pushDay: () => pushes.day.map(push).join(''),
  phases: () => phases.map((p) => `<li>${p}</li>`).join(''),
  ros1: () => ros(1),
  ros2: () => ros(2),
};
const totals = { creators: sumFollowers(creators) };

async function start() {
  document.querySelectorAll('[data-list]').forEach((ul) => (ul.innerHTML = lists[ul.dataset.list]()));
  document.querySelectorAll('.reach[data-of]').forEach((r) => (r.dataset.total = totals[r.dataset.of]));
  await document.fonts.ready;
  Object.assign(deck.config, { enter: storm.enter, strike: storm.strike, bolt: storm.bolt });

  slides.init();
  document.documentElement.classList.remove('is-loading');
  deck.start(0.2);
  track.start(); // who watched which slide, for how long (api/track.js)
  document.documentElement.classList.add('is-ready'); // read by scripts/smoke.mjs
}

start();
