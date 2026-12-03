// POST { email } → emails a 6-digit login code. Limits: one a minute and five an hour per email, twenty an hour per IP.
import crypto from 'node:crypto';
import { ipAddress } from '@vercel/functions';
import { sql, mail, cleanEmail, json, SITE_NAME } from '../../lib/server.js';
import { hashCode } from '../../lib/codes.js';

export async function POST(request) {
  const email = cleanEmail((await request.json().catch(() => ({}))).email);
  if (!email) return json({ error: 'Enter a valid email address.' }, 400);
  const ip = ipAddress(request) || '';

  const [limits] = await sql`
    select count(*) filter (where email = ${email} and created_at > now() - interval '1 minute') as minute,
           count(*) filter (where email = ${email}) as hour,
           count(*) filter (where ip = ${ip}) as ip_hour
    from login_codes where created_at > now() - interval '1 hour'`;
  if (+limits.minute) return json({ error: 'A code was just sent. Wait a minute before asking for another.' }, 429);
  if (+limits.hour >= 5 || +limits.ip_hour >= 20) return json({ error: 'Too many codes asked for. Try again in an hour.' }, 429);

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  const [{ id }] = await sql`insert into login_codes (email, code_hash, ip, expires_at)
    values (${email}, ${hashCode(email, code)}, ${ip}, now() + interval '10 minutes') returning id`;
  try {
    await mail({
      to: email,
      subject: `${code} is your ${SITE_NAME} login code`,
      text: `Your login code for ${SITE_NAME} is ${code}\n\nIt works for 10 minutes. If you didn't ask for it, you can ignore this email.\n\nTSBI`,
      html: `<div style="font-family:Arial,sans-serif;color:#0C1438">
        <p>Your login code for <b>${SITE_NAME}</b> is</p>
        <p style="font-size:32px;font-weight:700;letter-spacing:6px;margin:12px 0">${code}</p>
        <p style="color:#5A6380">It works for 10 minutes. If you didn't ask for it, you can ignore this email.</p>
        <p style="color:#5A6380">TSBI</p></div>`,
    });
  } catch {
    await sql`delete from login_codes where id = ${id}`; // don't count a code that never left
    return json({ error: "We couldn't send the email just now. Try again in a minute." }, 502);
  }
  return json({ ok: true });
}
