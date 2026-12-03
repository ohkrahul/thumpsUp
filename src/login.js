// The login page: email → 6-digit code by email (api/login/send.js) → code checked (api/login/verify.js), which sets
// the session cookie → back to the page that was asked for.
import '@fontsource/anton/400.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import './login.css';

const $ = (id) => document.getElementById(id);
const asked = new URLSearchParams(location.search).get('next') || '/';
const next = /^\/(?!\/)/.test(asked) ? asked : '/'; // only a path on this site
let email = '';
let wait = 0;

async function call(path, body) {
  const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data;
}

function busy(form, on) {
  form.querySelectorAll('button, input').forEach((el) => (el.disabled = on));
  form.classList.toggle('is-busy', on);
}

const say = (text, good = false) => {
  $('message').textContent = text;
  $('message').classList.toggle('is-good', good);
};

function countdown() {
  wait = 60;
  const b = $('resend');
  b.disabled = true;
  const t = setInterval(() => {
    b.textContent = --wait > 0 ? `Send a new code (${wait}s)` : 'Send a new code';
    if (wait <= 0) (clearInterval(t), (b.disabled = false));
  }, 1000);
}

async function sendCode() {
  await call('/api/login/send', { email });
  $('sent-to').textContent = email;
  $('email-form').hidden = true;
  $('code-form').hidden = false;
  $('code').value = '';
  $('code').focus();
  countdown();
  say('Code sent. It can take a minute to arrive; check spam too.', true);
}

$('email-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  email = $('email').value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say('Enter a valid email address.');
  busy(e.target, true);
  say('');
  try {
    await sendCode();
  } catch (err) {
    say(err.message);
  } finally {
    busy(e.target, false);
  }
});

$('code-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = $('code').value.replace(/\D/g, '');
  if (code.length !== 6) return say('The code has 6 digits.');
  busy(e.target, true);
  say('');
  try {
    await call('/api/login/verify', { email, code });
    say('Welcome. Opening the deck…', true);
    location.replace(next);
  } catch (err) {
    say(err.message);
    busy(e.target, false);
    if (wait > 0) $('resend').disabled = true;
    $('code').select();
  }
});

$('code').addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
  if (e.target.value.length === 6) $('code-form').requestSubmit();
});

$('resend').addEventListener('click', async () => {
  say('');
  try {
    await sendCode();
  } catch (err) {
    say(err.message);
  }
});

$('change').addEventListener('click', () => {
  $('code-form').hidden = true;
  $('email-form').hidden = false;
  $('email').focus();
  say('');
});

$('email').focus();
