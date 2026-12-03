// GET /api/admin → every viewer of both sites; GET /api/admin?email=… → one viewer's slides, pictures, captures and
// visits. Only for ADMIN_EMAILS (Vercel env var).
import { sql, json } from '../lib/server.js';
import { viewer, isAdmin } from '../lib/session.js';

export async function GET(request) {
  const me = await viewer(request);
  if (!isAdmin(me)) return json({ error: 'not-admin', email: me }, me ? 403 : 401);
  const email = new URL(request.url).searchParams.get('email');

  if (!email) {
    const people = await sql`
      with per as (
        select email, site, count(distinct session_id)::int as visits, min(at) as first_seen, max(at) as last_seen,
               coalesce(sum(ms) filter (where type = 'time'), 0)::int as ms,
               count(*) filter (where type = 'capture')::int as captures,
               max((meta->>'i')::int) filter (where type = 'enter') as furthest,
               max((meta->>'n')::int) filter (where type = 'enter') as slides
        from events group by email, site),
      last_visit as (
        select distinct on (email, site) email, site, meta from events where type = 'session' order by email, site, at desc)
      select per.*, lv.meta as last_visit from per left join last_visit lv using (email, site) order by last_seen desc`;
    return json({ me, people });
  }

  const [slides, zooms, captures, visits] = await Promise.all([
    sql`select site, slide_id, coalesce(sum(ms) filter (where type = 'time'), 0)::int as ms,
               count(*) filter (where type = 'enter')::int as entries,
               min((meta->>'i')::int) filter (where type = 'enter') as i,
               max(meta->>'label') filter (where type = 'enter') as label
        from events where email = ${email} and type in ('time', 'enter') group by site, slide_id order by site, i nulls last`,
    sql`select site, slide_id, meta->>'src' as src, sum(ms)::int as ms
        from events where email = ${email} and type = 'zoom' group by site, slide_id, src order by ms desc`,
    sql`select site, at, slide_id, meta->>'kind' as kind
        from events where email = ${email} and type = 'capture' order by at desc`,
    sql`select site, session_id, min(at) as start, max(at) as last,
               coalesce(sum(ms) filter (where type = 'time'), 0)::int as ms,
               array_agg(meta->>'label' order by id) filter (where type = 'enter') as path,
               (array_agg(meta order by id) filter (where type = 'session'))[1] as info
        from events where email = ${email} group by site, session_id order by start desc`,
  ]);
  return json({ email, slides, zooms, captures, visits });
}
