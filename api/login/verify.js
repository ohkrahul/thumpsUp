// POST { email, code } → checks the latest unused code and sets the 30-day session cookie. TSBI gets an email alert.
import { geolocation, waitUntil } from '@vercel/functions';
import { sql, mail, cleanEmail, device, json, SITE_NAME } from '../../lib/server.js';
import { hashCode, sameHash } from '../../lib/codes.js';
import { sessionCookie, isAdmin } from '../../lib/session.js';

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = cleanEmail(body.email);
  const code = String(body.code || '').replace(/\D/g, '');
  if (!email) return json({ error: 'Enter a valid email address.' }, 400);

  // any live code works (someone who pressed "Send a new code" may type the first one); the newest sets the try limit
  const rows = await sql`select id, code_hash, attempts from login_codes
    where email = ${email} and used_at is null and expires_at > now() order by created_at desc limit 5`;
  if (!rows.length) return json({ error: 'That code has expired. Ask for a new one.' }, 400);
  if (rows[0].attempts >= 5) return json({ error: 'Too many wrong tries. Ask for a new code.' }, 429);
  const hit = code.length === 6 && rows.find((r) => sameHash(r.code_hash, hashCode(email, code)));
  if (!hit) {
    await sql`update login_codes set attempts = attempts + 1 where id = any(${rows.map((r) => r.id)})`;
    return json({ error: "That code isn't right. Check the email and try again." }, 400);
  }
  await sql`update login_codes set used_at = now() where id = ${hit.id}`;
  await sql`insert into viewers (email) values (${email})
    on conflict (email) do update set last_login = now(), logins = viewers.logins + 1`;

  if (!isAdmin(email) && process.env.ALERT_TO) {
    const geo = geolocation(request);
    const d = device(request.headers.get('user-agent') || '');
    const where = [geo.city, geo.countryRegion, geo.country].filter(Boolean).join(', ') || 'unknown location';
    waitUntil(mail({
      to: process.env.ALERT_TO,
      subject: `${email} logged in to ${SITE_NAME}`,
      text: `${email} just logged in to ${SITE_NAME}.\n\nFrom: ${where}\nDevice: ${d.device}, ${d.os}, ${d.browser}\n\nSlide-by-slide viewing: https://thums-up-thunder-land.vercel.app/admin`,
    }).catch(() => {}));
  }
  return json({ ok: true }, 200, { 'set-cookie': await sessionCookie(email) });
}
