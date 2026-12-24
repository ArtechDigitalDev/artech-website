// Builds the deployable site into dist/. Vercel or Cloudflare Pages runs this ("npm run build") on every push.
//
//   npm run build             the live site: draft posts are left out
//   npm run build:drafts      also builds draft posts, for checking them locally (never on a production build)
//
// Steps: copy the static home page files, copy public/ (blog and case study images) on top, then write the
// blog pages, the case study pages (content/projects), the industry pages (content/industries), the 404 page,
// sitemap.xml, llms.txt and blog/rss.xml, and put the newest posts and the case studies first in the home page sliders.
// Industry pages marked "review" are built but hidden; "waiting" ones are built only with --drafts.
// Service pages (content/services) are the same kind of page, served from the top of the site (/<slug>).
// Pages in content/pages are plain text (/privacy) or company pages (/about, /contact); one marked "review" is hidden.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL } from './blog/config.mjs';
import { cloudflareFiles } from './cloudflare.mjs';
import { llms } from './llms.mjs';
import { loadPosts } from './blog/posts.mjs';
import { blogIndexPage, notFoundPage, postPage, rss, sitemap, takeChrome, withHomePosts, withFounderLink, withHomeSeo } from './blog/pages.mjs';
import { loadProjects } from './projects/projects.mjs';
import { projectPage, projectsIndexPage, withHomeProjects } from './projects/pages.mjs';
import { loadIndustries } from './industries/industries.mjs';
import { industryPage, industryPath, industryUrls, withIndustryMenu } from './industries/pages.mjs';
import { companyPage, loadPages, pageUrls, TAKEN, textPage, withFooterLinks, withServiceFooterLinks, withToolLinks } from './pages/pages.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [key, value] = a.replace(/^--/, '').split('=');
  return [key, value ?? true];
}));
const fromRoot = (p) => path.resolve(ROOT, p);
const CONTENT = fromRoot(args.content || 'content/blog');     // --content=… and --public=… are for tests
const PROJECTS = fromRoot(args.projects || 'content/projects');
const INDUSTRIES = fromRoot(args.industries || 'content/industries');
const SERVICES = fromRoot(args.services || 'content/services');
const PAGES = fromRoot(args.pages || 'content/pages');
const PUBLIC = fromRoot(args.public || 'public');
const OUT = fromRoot(args.out || 'dist');
const STATIC = ['index.html', 'css', 'js', 'assets'];          // the hand-built home page

// Production: Vercel's production build, or Cloudflare (Pages or Workers Builds) building the main branch.
const production = process.env.VERCEL_ENV === 'production' || process.env.CF_PAGES_BRANCH === 'main'
  || process.env.WORKERS_CI_BRANCH === 'main';
const includeDrafts = Boolean(args.drafts || process.env.BLOG_DRAFTS === '1') && !production;

// Old article addresses that redirect to the old site are listed in vercel.json; a new post may not reuse one.
const vercel = JSON.parse(readFileSync(fromRoot('vercel.json'), 'utf8'));
const legacySlugs = new Set((vercel.redirects || [])
  .map((r) => /^\/blog\/([a-z0-9-]+)$/.exec(r.source))
  .filter(Boolean)
  .map((m) => m[1]));

// The same for older project pages: their addresses still forward to the old site, one by one.
const legacyProjectSlugs = new Set((vercel.redirects || [])
  .map((r) => /^\/projects\/([^/:*()]+)$/.exec(r.source))
  .filter(Boolean)
  .map((m) => m[1]));

const { posts, errors, warnings, drafts } = loadPosts({ contentDir: CONTENT, publicDir: PUBLIC, includeDrafts, legacySlugs });
const loaded = loadProjects({ contentDir: PROJECTS, publicDir: PUBLIC, siteDir: ROOT, legacySlugs: legacyProjectSlugs });
const { projects } = loaded;
warnings.push(...loaded.warnings);
errors.push(...loaded.errors);
const verticals = loadIndustries({ contentDir: INDUSTRIES, publicDir: PUBLIC, includeWaiting: includeDrafts });
const industries = verticals.pages;
warnings.push(...verticals.warnings);
errors.push(...verticals.errors);
const plain = loadPages({ contentDir: PAGES, publicDir: PUBLIC });       // text pages such as /privacy, company pages such as /about
warnings.push(...plain.warnings);
errors.push(...plain.errors);
// Service pages: built like industry pages, served from the top of the site, so their addresses must be free.
const solo = loadIndustries({
  contentDir: SERVICES, publicDir: PUBLIC, includeWaiting: includeDrafts, kind: 'services', basePath: '',
  others: industries, taken: new Set([...TAKEN, ...plain.pages.map((p) => p.slug)]),
});
const services = solo.pages;
warnings.push(...solo.warnings);
errors.push(...solo.errors);
const landing = [...industries, ...services];         // every page that uses the industry page layout
for (const w of warnings) console.warn(`warning  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error    ${e}`);
  console.error(`\nBuild stopped: ${errors.length} problem${errors.length === 1 ? '' : 's'} to fix in the files above. The live site was not changed.`);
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

// The menu item and the footer links reach every page through the header and footer. A free tool with a
// public page of its own gets a link to it from its card on the home page.
const home = withToolLinks(withServiceFooterLinks(withFooterLinks(withIndustryMenu(readFileSync(fromRoot('index.html'), 'utf8'), industries), plain.pages), services), plain.pages);
const chrome = takeChrome(home);
const homePage = withHomeSeo(withFounderLink(withHomeProjects(withHomePosts(home, posts), projects)));
write('index.html', homePage);
write('blog.html', blogIndexPage(posts, chrome));                // served at /blog
posts.forEach((post, i) => {
  write(`blog/${post.slug}.html`, postPage(post, { newer: posts[i - 1], older: posts[i + 1] }, chrome));
});
write('projects.html', projectsIndexPage(projects, chrome));    // served at /projects
projects.forEach((project, i) => {
  // A case study links to the industry page built on it, once that page is public.
  const vertical = industries.find((p) => p.status === 'published' && p.caseStudy === `/projects/${project.slug}`);
  const industry = vertical ? { href: industryPath(vertical), name: vertical.name } : null;
  write(`projects/${project.slug}.html`, projectPage(project, { previous: projects[i - 1], next: projects[i + 1], industry }, chrome));
});
for (const page of landing) write(`${industryPath(page).slice(1)}.html`, industryPage(page, landing, chrome));
for (const page of plain.pages) {
  // A company page shows sections of the finished home page (the team, the booking calendar).
  write(`${page.slug}.html`, page.layout === 'company' ? companyPage(page, { home: homePage, pages: plain.pages }, chrome) : textPage(page, chrome));
}
write('404.html', notFoundPage(chrome));
write('sitemap.xml', sitemap(posts, projects, [...industryUrls(landing), ...pageUrls(plain.pages)]));
// Every crawler may read every page (search engines and AI assistants alike), and is told where the sitemap is.
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
write('llms.txt', llms({ posts, projects, industries, services, pages: plain.pages }));   // the site in short, for AI assistants
write('blog/rss.xml', rss(posts));
// Cloudflare (Pages, or a Worker serving static files) takes redirects and headers from these two files (made from vercel.json). Vercel uses
// vercel.json itself and would only serve them as plain files, so they are left out there.
if (!process.env.VERCEL) {
  const cloudflare = cloudflareFiles(vercel, SITE_URL);
  write('_redirects', cloudflare.redirects);
  write('_headers', cloudflare.headers);
  for (const w of cloudflare.warnings) console.warn(`warning  ${w}`);
}

const skipped = includeDrafts ? 0 : drafts;
console.log(`Built ${posts.length} post${posts.length === 1 ? '' : 's'}${includeDrafts && drafts ? ` (including ${drafts} draft${drafts === 1 ? '' : 's'})` : ''}`
  + `${skipped ? `, left out ${skipped} draft${skipped === 1 ? '' : 's'}` : ''}`
  + `, ${projects.length} case stud${projects.length === 1 ? 'y' : 'ies'}`
  + ` and ${industries.length} industry page${industries.length === 1 ? '' : 's'}`
  + ` (${industries.filter((p) => p.status === 'published').length} public, ${industries.filter((p) => p.status !== 'published').length} hidden for review`
  + `${verticals.waiting && !includeDrafts ? `, ${verticals.waiting} waiting and not built` : ''})`
  + `${services.length ? `, plus ${services.length} service page${services.length === 1 ? '' : 's'} (${services.filter((p) => p.status === 'published').length} public)` : ''}`
  + `, ${plain.pages.length} other page${plain.pages.length === 1 ? '' : 's'} (${plain.pages.filter((p) => p.status === 'published').length} public)`
  + ` -> ${path.relative(ROOT, OUT)}/ (site address ${SITE_URL})`);
