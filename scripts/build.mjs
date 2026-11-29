// Builds the deployable site into dist/. Vercel runs this ("npm run build") on every push.
//
//   npm run build             the live site: draft posts are left out
//   npm run build:drafts      also builds draft posts, for checking them locally (never on Vercel production)
//
// Steps: copy the static home page files, copy public/ (blog images) on top, then write the blog pages,
// the 404 page, sitemap.xml and blog/rss.xml, and put the newest posts first in the home page slider.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL } from './blog/config.mjs';
import { loadPosts } from './blog/posts.mjs';
import { blogIndexPage, notFoundPage, postPage, rss, sitemap, takeChrome, withHomePosts, withHomeSeo } from './blog/pages.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [key, value] = a.replace(/^--/, '').split('=');
  return [key, value ?? true];
}));
const fromRoot = (p) => path.resolve(ROOT, p);
const CONTENT = fromRoot(args.content || 'content/blog');     // --content=… and --public=… are for tests
const PUBLIC = fromRoot(args.public || 'public');
const OUT = fromRoot(args.out || 'dist');
const STATIC = ['index.html', 'css', 'js', 'assets'];          // the hand-built home page

const production = process.env.VERCEL_ENV === 'production';
const includeDrafts = Boolean(args.drafts || process.env.BLOG_DRAFTS === '1') && !production;

// Old article addresses that redirect to the old site are listed in vercel.json; a new post may not reuse one.
const vercel = JSON.parse(readFileSync(fromRoot('vercel.json'), 'utf8'));
const legacySlugs = new Set((vercel.redirects || [])
  .map((r) => /^\/blog\/([a-z0-9-]+)$/.exec(r.source))
  .filter(Boolean)
  .map((m) => m[1]));

const { posts, errors, warnings, drafts } = loadPosts({ contentDir: CONTENT, publicDir: PUBLIC, includeDrafts, legacySlugs });
for (const w of warnings) console.warn(`warning  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error    ${e}`);
  console.error(`\nBuild stopped: ${errors.length} problem${errors.length === 1 ? '' : 's'} to fix in the posts above. The live site was not changed.`);
  process.exit(1);
}

if (!OUT.startsWith(ROOT + path.sep)) throw new Error(`refusing to write outside the project: ${OUT}`);
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const item of STATIC) cpSync(fromRoot(item), path.join(OUT, item), { recursive: true });
if (existsSync(PUBLIC)) cpSync(PUBLIC, OUT, { recursive: true });

const write = (file, text) => {
  const target = path.join(OUT, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, text);
};

const home = readFileSync(fromRoot('index.html'), 'utf8');
const chrome = takeChrome(home);
write('index.html', withHomeSeo(withHomePosts(home, posts)));
write('blog.html', blogIndexPage(posts, chrome));                // served at /blog
posts.forEach((post, i) => {
  write(`blog/${post.slug}.html`, postPage(post, { newer: posts[i - 1], older: posts[i + 1] }, chrome));
});
write('404.html', notFoundPage(chrome));
write('sitemap.xml', sitemap(posts));
write('blog/rss.xml', rss(posts));

const skipped = includeDrafts ? 0 : drafts;
console.log(`Built ${posts.length} post${posts.length === 1 ? '' : 's'}${includeDrafts && drafts ? ` (including ${drafts} draft${drafts === 1 ? '' : 's'})` : ''}`
  + `${skipped ? `, left out ${skipped} draft${skipped === 1 ? '' : 's'}` : ''} -> ${path.relative(ROOT, OUT)}/ (site address ${SITE_URL})`);
