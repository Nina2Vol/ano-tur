import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const pages = readdirSync(root).filter(name => name.endsWith('.html') && name !== '404.html');
const photos = new Set();
const sitemap = existsSync(new URL('sitemap.xml', root)) ? read('sitemap.xml') : '';
let placements = 0;
for (const name of pages) {
  const html = read(name);
  assert.equal((html.match(/<h1>/g) ?? []).length, 1, name);
  for (const [,content] of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)) {
    const paragraph = content.replace(/<[^>]+>/g, '').trimEnd();
    assert.doesNotMatch(paragraph, /(?<!\.)\.$/, name + ' — ' + paragraph);
  }
  const address = 'hello@startnauka.ru';
  assert(html.includes('id="contact"') && html.includes('data-address="' + address + '"'), name);
  assert(html.includes('href="mailto:' + address + '">' + address + '</a>'), name);
  assert.deepEqual([...new Set(html.match(/[\w.+-]+@[a-z\d.-]+\.[a-z]{2,}/ig))], [address], name);
  assert(!html.includes('tel:'), name);
  assert(html.includes('class="rays menu-rays"') && html.includes('data-origin=""'), name);
  for (const [,svg] of html.matchAll(/<svg class="rays [^"]+"([^]*?)<\/svg>/g)) {
    assert(svg.includes('aria-hidden="true"') && svg.includes('class="ray" pathLength="1"'), name);
  }
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  if (sitemap) {
    assert(canonical?.startsWith('https://'), name);
    assert(canonical.endsWith(name === 'index.html' ? '/' : '/' + name), canonical);
    assert(sitemap.includes('<loc>' + canonical + '</loc>'), canonical);
  } else assert(!canonical, name);
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https:|mailto:)/.test(url)) continue;
    const [target, anchor] = url.split('#');
    const page = target || name;
    assert(!page.startsWith('/') && !page.includes('..'), page);
    assert(page.startsWith('assets/') || page.endsWith('.html'), page);
    assert(existsSync(new URL(page, root)), name + ' → ' + page);
    if (anchor) assert(read(page).includes('id="' + anchor + '"'), name + ' → ' + url);
    if (url.startsWith('assets/photos/')) {
      assert(existsSync(new URL(url.replace('.webp','-800.webp'),root)), url);
      photos.add(url);
      placements++;
    }
  }
}
for (const [, url] of read('assets/site.css').matchAll(/url\(([^)]+)\)/g)) {
  assert(existsSync(new URL('assets/' + url,root)), url);
}
console.log('Страниц — ' + pages.length + ', фотографий — ' + photos.size + ', размещений — ' + placements);
