// The lock (Vercel Routing Middleware): the deck, its pictures and videos only reach a signed-in viewer.
// Pages without a session go to /login; media get a 401. /login, /api and the JS/CSS bundles stay open.
import { next } from '@vercel/functions';
import { viewer } from './lib/session.js';

export const config = {
  matcher: ['/', '/index.html', '/storm', '/red', '/steel', '/admin', '/admin.html', '/img/:path*', '/video/:path*'],
};

const OPEN = new Set(['/img/thums-up-logo.webp', '/img/bg-lightning.webp']); // the login page's own logo and background

export default async function middleware(request) {
  const url = new URL(request.url);
  if (OPEN.has(url.pathname) || (await viewer(request))) return next();
  if (/^\/(img|video)\//.test(url.pathname)) return new Response('Log in to view this.', { status: 401 });
  return Response.redirect(new URL(`/login?next=${encodeURIComponent(url.pathname + url.search)}`, url), 307);
}
