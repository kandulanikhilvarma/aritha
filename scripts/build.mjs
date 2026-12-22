// Builds the whole site into dist/. No packages, no framework: text + data + templates.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import en from '../src/en.mjs';
import hi from '../src/hi.mjs';
import te from '../src/te.mjs';
import { CHECKED } from '../src/data.mjs';
import { clean, farm, home, layout, missing, passport, schemes, why } from '../src/pages.mjs';

const SITE = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:4173')).replace(/\/$/, '');
const LANGS = [en, hi, te];
const PAGES = { '': home, farm, clean, passport, schemes };

const out = async (path, body) => { await mkdir(dirname(join('dist', path)), { recursive: true }); await writeFile(join('dist', path), body); };

await rm('dist', { recursive: true, force: true });
await cp('site', 'dist', { recursive: true });

const urls = [];
for (const t of LANGS) {
  const base = t.code === 'en' ? '/' : `/${t.code}/`;
  for (const [slug, page] of Object.entries(PAGES)) {
    const url = (base + slug).replace(/(.)\/$/, '$1');
    urls.push(url);
    await out(`${url === '/' ? 'index' : url.slice(1)}.html`, layout({ t, slug, url, base, site: SITE, langs: LANGS, body: page(t, base, CHECKED) }));
  }
}
urls.push('/why');
await out('why.html', layout({ t: en, slug: 'why', url: '/why', base: '/', site: SITE, langs: [en], body: why(en, CHECKED) }));
await out('404.html', layout({ t: en, slug: '404', url: '/404', base: '/', site: SITE, langs: LANGS, body: missing(LANGS), index: false }));
await out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>\n`);
await out('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

// The offline copy changes name whenever any page, style or script changes.
const shell = [...urls, '/app.css', ...(await readdir('site/js')).map((f) => `/js/${f}`), '/img/icon.svg', '/manifest.webmanifest'];
const hash = createHash('sha256');
for (const u of shell) hash.update(await readFile(join('dist', u === '/' ? 'index.html' : /\.\w+$/.test(u) ? u : `${u}.html`)));
const sw = await readFile('site/sw.js', 'utf8');
await out('sw.js', sw.replace("'dev'", `'${hash.digest('hex').slice(0, 10)}'`).replace('[]', JSON.stringify(shell)));
console.log(`Built ${urls.length + 1} pages for ${SITE}`);
