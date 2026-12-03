// The /admin dashboard: reads api/admin.js. Everything a viewer's browser sent is treated as text (escaped).
import '@fontsource/anton/400.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import './admin.css';

const SITES = { main: 'Main pitch', mural: 'Mural link', tsbi: 'TSBI Events' }; // tsbi: the Events & Activation credentials site (tsbi-events-activation.vercel.app)
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dur = (ms) => {
  const s = Math.round((ms || 0) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
  return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`;
};
const when = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const ago = (t) => {
  const m = Math.round((Date.now() - new Date(t)) / 60000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : when(t);
};
const place = (v) => [v?.city, v?.country].filter(Boolean).join(', ');
const gear = (v) => (v ? [v.device, v.os, v.browser].filter(Boolean).join(' · ') : '');
const company = (email) => email.split('@')[1] || '';

let people = [];
let site = '';
let open = null;

async function get(url) {
  const r = await fetch(url, { cache: 'no-store' });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401) return void location.replace('/login?next=/admin');
  if (!r.ok) throw Object.assign(new Error(data.error || 'error'), { data });
  return data;
}

function tiles(list) {
  const emails = new Set(list.map((p) => p.email));
  const sum = (k) => list.reduce((s, p) => s + (p[k] || 0), 0);
  $('tiles').innerHTML = [
    ['People', emails.size],
    ['Visits', sum('visits')],
    ['Active time', dur(sum('ms'))],
    ['Capture signals', sum('captures')],
  ].map(([k, v]) => `<div class="a-tile"><span>${k}</span><b>${esc(v)}</b></div>`).join('');
}

function table() {
  const list = people.filter((p) => !site || p.site === site);
  tiles(list);
  $('people').innerHTML = list.length ? list.map((p) => `
    <tr class="${open === p.email ? 'is-open' : ''}">
      <td><button type="button" class="a-person" data-email="${esc(p.email)}">${esc(p.email)}</button><small>${esc(company(p.email))}</small></td>
      <td>${esc(SITES[p.site] || p.site)}</td>
      <td class="num">${p.visits}</td>
      <td class="num">${dur(p.ms)}</td>
      <td class="num">${p.furthest ? `${p.furthest} / ${p.slides}` : '–'}</td>
      <td class="num">${p.captures ? `<span class="a-flag">${p.captures}</span>` : '0'}</td>
      <td>${esc(gear(p.last_visit))}<small>${esc(place(p.last_visit))}</small></td>
      <td>${ago(p.last_seen)}</td>
    </tr>`).join('') : '<tr><td colspan="8" class="a-empty">Nobody yet.</td></tr>';
}

function bars(rows) {
  const max = Math.max(...rows.map((r) => r.ms), 1);
  return `<table class="a-bars"><caption class="sr-only">Active time per slide</caption>
    <thead class="sr-only"><tr><th>Slide</th><th>Active time</th><th>Times entered</th></tr></thead><tbody>${rows.map((r) => `
    <tr title="${esc(r.label || r.slide_id)}: ${dur(r.ms)} active, entered ${r.entries} time${r.entries === 1 ? '' : 's'}">
      <th scope="row"><i>${r.i ?? ''}</i>${esc(r.label || r.slide_id)}</th>
      <td><span class="a-bar" style="--w:${(r.ms / max) * 100}%"></span><b>${dur(r.ms)}</b></td>
      <td class="num">${r.entries > 1 ? `×${r.entries}` : ''}</td>
    </tr>`).join('')}</tbody></table>`;
}

async function detail(email) {
  open = email;
  table();
  const box = $('detail');
  box.hidden = false;
  box.innerHTML = '<p class="a-empty">Loading…</p>';
  const d = await get(`/api/admin?email=${encodeURIComponent(email)}`);
  const sites = [...new Set(d.slides.map((s) => s.site))].filter((s) => !site || s === site);
  box.innerHTML = `
    <div class="a-detail-head"><h2>${esc(email)}</h2><button type="button" class="a-ghost" id="close">Close</button></div>
    ${sites.map((s) => `
      <section class="a-block"><h3>${esc(SITES[s] || s)} · time per slide</h3>
        ${bars(d.slides.filter((r) => r.site === s && r.slide_id))}</section>`).join('') || '<p class="a-empty">No slides recorded yet.</p>'}
    <div class="a-cols">
      <section class="a-block"><h3>Capture signals</h3>
        ${d.captures.filter((c) => !site || c.site === site).map((c) => `<p class="a-line"><span class="a-flag">${esc(c.kind)}</span> on <b>${esc(c.slide_id)}</b> · ${when(c.at)} · ${esc(SITES[c.site])}</p>`).join('') || '<p class="a-empty">None.</p>'}
        <p class="a-note">Phone screenshots and screen recording can't be seen by any website, so they never show here.</p>
      </section>
      <section class="a-block"><h3>Pictures enlarged</h3>
        ${d.zooms.filter((z) => !site || z.site === site).map((z) => `<p class="a-line a-zoom">${z.site !== 'tsbi' && /^\/img\/[\w.-]+$/.test(z.src) ?`<img src="${esc(z.src)}" alt="" loading="lazy" />` : ''}<span>${esc(z.src?.split('/').pop())}</span><b>${dur(z.ms)}</b></p>`).join('') || '<p class="a-empty">None.</p>'}
      </section>
    </div>
    <section class="a-block"><h3>Visits</h3>
      ${d.visits.filter((v) => !site || v.site === site).map((v) => `
        <div class="a-visit"><p><b>${when(v.start)}</b> · ${[SITES[v.site], `${dur(v.ms)} active`, gear(v.info), place(v.info)].filter(Boolean).map(esc).join(' · ')}</p>
          <p class="a-path">${(v.path || []).map((l) => `<span>${esc(l)}</span>`).join('')}</p></div>`).join('') || '<p class="a-empty">None.</p>'}
    </section>`;
  $('close').addEventListener('click', () => ((open = null), (box.hidden = true), table()));
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function load() {
  try {
    const d = await get('/api/admin');
    people = d.people;
    $('me').textContent = `Logged in as ${d.me}`;
    table();
    if (open) detail(open);
  } catch (err) {
    $('people').innerHTML = `<tr><td colspan="8" class="a-empty">${err.message === 'not-admin'
      ? `${esc(err.data?.email)} isn't on the admin list.` : 'Could not load. Try Refresh.'}</td></tr>`;
  }
}

document.querySelector('.a-filters').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-site]');
  if (!b) return;
  site = b.dataset.site;
  document.querySelectorAll('[data-site]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  table();
  if (open) detail(open);
});
$('refresh').addEventListener('click', load);
$('people').addEventListener('click', (e) => {
  const b = e.target.closest('.a-person');
  if (b) detail(b.dataset.email);
});
load();
