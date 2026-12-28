import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const mime = {
  html:'text/html;charset=utf-8', txt:'text/plain;charset=utf-8', xml:'application/xml',
  css:'text/css', js:'text/javascript', svg:'image/svg+xml', png:'image/png', webp:'image/webp', woff2:'font/woff2'
};
createServer(async (req, res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  const type = mime[name.split('.').pop()];
  try {
    if (!type || !/^[a-z0-9_/-]+\.[a-z0-9]+$/i.test(name) || name.startsWith('/')) throw new Error();
    const file = await readFile(new URL(name, root));
    res.writeHead(200, {'Content-Type':type, 'Cache-Control':'no-store'});
    res.end(file);
  } catch {
    res.writeHead(404, {'Content-Type':mime.html});
    res.end(await readFile(new URL('404.html', root)));
  }
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'));
