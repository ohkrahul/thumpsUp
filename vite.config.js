import { defineConfig } from 'vite';

// Three pages: the deck, the login page and the /admin dashboard (vercel.json maps /login and /admin to them).
const page = (name) => new URL(name, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
export default defineConfig({
  build: { rollupOptions: { input: { main: page('index.html'), login: page('login.html'), admin: page('admin.html') } } },
});
