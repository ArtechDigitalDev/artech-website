// Serves dist/ locally and follows vercel.json the way Vercel does for this site: trailing-slash removal,
// redirects (in order, with their host conditions), clean URLs (/blog -> blog.html), headers, and 404.html.
// It is a close stand-in for checking the site before pushing, not an exact copy of Vercel.
//
//   npm run build && npm run preview          then open http://localhost:4173
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIST = path.join(ROOT, process.env.DIST || 'dist');
const PORT = Number(process.env.PORT || 4173);
const config = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.xml': 'application/xml; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

// Turn a vercel.json "source" such as "/projects/:path*" into a regular expression.
function compile(source) {
  let re = '';
  const parts = source.split(/(\/:[A-Za-z_]\w*\*?|\([^)]*\))/);
  for (const part of parts) {
    const param = /^\/:([A-Za-z_]\w*)(\*?)$/.exec(part);
    if (param) re += param[2] ? `(?:/(?<${param[1]}>.*))?` : `/(?<${param[1]}>[^/]+)`;
    else re += part.replace(/[.+?^${}|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}
const conditionMet = (rule, host) => {
  const test = (c) => c.type === 'host' && new RegExp(`^${c.value}$`).test(host);
  return (rule.has || []).every(test) && !(rule.missing || []).some(test);
};
const redirects = (config.redirects || []).map((r) => ({ ...r, re: compile(r.source) }));
const headerRules = (config.headers || []).map((h) => ({ ...h, re: compile(h.source.replace('(.*)', ':all*')) }));

function findFile(urlPath) {
  const candidates = [urlPath, `${urlPath}.html`, path.posix.join(urlPath, 'index.html')];
  for (const c of candidates) {
    const file = path.join(DIST, decodeURIComponent(c));
    if (!file.startsWith(DIST)) return null;
    if (existsSync(file) && statSync(file).isFile()) return file;
  }
  return null;
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://local');
  const host = (req.headers.host || 'localhost').replace(/:\d+$/, '');
  let p = url.pathname;
  const send = (status, headers, body) => { res.writeHead(status, headers); res.end(body); };

  if (config.trailingSlash === false && p.length > 1 && p.endsWith('/')) return send(308, { Location: p.replace(/\/+$/, '') + url.search });
  for (const r of redirects) {
    const m = r.re.exec(p);
    if (!m || !conditionMet(r, host)) continue;
    const dest = r.destination.replace(/:([A-Za-z_]\w*)\*?/g, (_, name) => m.groups?.[name] ?? '');
    return send(r.permanent ? 308 : 307, { Location: dest });
  }
  if (config.cleanUrls && /\.html$/.test(p)) return send(308, { Location: p.replace(/(\/index)?\.html$/, '') || '/' });

  const file = findFile(p === '/' ? '/index.html' : p);
  const extra = {};
  for (const h of headerRules) if (h.re.test(p) && conditionMet(h, host)) for (const { key, value } of h.headers) extra[key] = value;
  if (file) return send(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', ...extra }, readFileSync(file));
  const notFound = path.join(DIST, '404.html');
  return send(404, { 'Content-Type': TYPES['.html'] }, existsSync(notFound) ? readFileSync(notFound) : 'Not found');
}).listen(PORT, () => console.log(`Previewing dist/ at http://localhost:${PORT}  (Ctrl+C to stop)`));
