// Applies db/schema.sql to the Neon database in .env.local (from `vercel env pull`). Safe to re-run.
import fs from 'node:fs';
import { neon } from '@neondatabase/serverless';

const env = Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l))
  .map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')]; }));
const sql = neon(env.DATABASE_URL_UNPOOLED || env.DATABASE_URL);
const statements = fs.readFileSync('db/schema.sql', 'utf8').replace(/--.*$/gm, '').split(';').map((s) => s.trim()).filter(Boolean);
for (const s of statements) await sql.query(s);
console.log(`applied ${statements.length} statements;`, (await sql.query(`select string_agg(table_name, ', ' order by table_name) as t from information_schema.tables where table_schema = 'public'`))[0].t);
