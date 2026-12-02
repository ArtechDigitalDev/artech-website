// Plain text pages such as /privacy: content/pages/<slug>.md, with a title, a description and Markdown text.
//
// Front matter:
//   title: Privacy Policy                the page heading and the start of the browser title
//   slug: privacy                        the address (/privacy); must match the file name
//   description: One sentence.           for Google results and link previews
//   updated: 2026-12-02                  optional; the date the text last changed, for the sitemap
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { SITE_NAME, SITE_URL } from '../blog/config.mjs';
import { backdrop, layout, seoHead } from '../blog/pages.mjs';
import { escapeHtml as esc, parseFrontMatter } from '../blog/posts.mjs';
import { renderMarkdown } from '../projects/projects.mjs';

const FIELDS = new Set(['title', 'slug', 'description', 'updated']);
const TAKEN = new Set(['index', 'blog', 'projects', 'industries', '404', 'sitemap', 'robots', 'assets', 'css', 'js']);

export function loadPages({ contentDir }) {
  const errors = [];
  const warnings = [];
  const pages = [];
  if (!existsSync(contentDir)) return { pages, errors, warnings };
  for (const file of readdirSync(contentDir).filter((f) => f.endsWith('.md') && !f.startsWith('_') && !f.startsWith('.')).sort()) {
    const where = `content/pages/${file}`;
    const problems = { error: (msg) => errors.push(`${where}: ${msg}`), warn: (msg) => warnings.push(`${where}: ${msg}`) };
    const { data, body } = parseFrontMatter(readFileSync(path.join(contentDir, file), 'utf8'), problems, FIELDS);
    for (const key of ['title', 'slug', 'description']) if (!data[key] || typeof data[key] !== 'string') problems.error(`"${key}" is missing`);
    const slug = typeof data.slug === 'string' ? data.slug : '';
    if (slug && slug !== file.replace(/\.md$/, '')) problems.error(`slug "${slug}" must match the file name`);
    if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) problems.error(`slug "${slug}" may use only lowercase letters, numbers and single hyphens`);
    if (TAKEN.has(slug)) problems.error(`slug "${slug}" is the address of another part of the site`);
    if (data.updated && !/^\d{4}-\d{2}-\d{2}$/.test(data.updated)) problems.error(`updated "${data.updated}" must be written YYYY-MM-DD`);
    if (!body.trim()) problems.error('the page has no text');
    pages.push({ title: data.title || '', slug, description: data.description || '', updated: typeof data.updated === 'string' ? data.updated : '', html: renderMarkdown(body) });
  }
  return { pages, errors, warnings };
}

export function textPage(page, chrome) {
  const head = seoHead({ title: `${page.title} | ${SITE_NAME}`, description: page.description, url: `${SITE_URL}/${page.slug}` });
  const main = `  <main id="main" class="blog-page">
${backdrop}
    <article class="post">
      <header class="post__header">
        <h1 class="post__title">${esc(page.title)}</h1>
      </header>
      <div class="post__body prose">
${page.html.trim()}
      </div>
    </article>
  </main>`;
  return layout({ head, chrome, main });
}

export function pageUrls(pages) {
  const today = new Date().toISOString().slice(0, 10);
  return pages.map((page) => ({ loc: `${SITE_URL}/${page.slug}`, lastmod: page.updated || today }));
}
