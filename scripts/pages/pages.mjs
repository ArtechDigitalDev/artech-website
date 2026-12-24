// Pages that stand alone at the top of the site: content/pages/<slug>.md.
// Two kinds. A plain text page such as /privacy is a title, a description and Markdown text. A company page
// such as /about or /contact ("layout: company") is wide, has a hero, and is built from sections (see
// company.mjs for how its text is written).
//
// Front matter:
//   title: Privacy Policy                the page heading and the start of the browser title
//   slug: privacy                        the address (/privacy); must match the file name
//   description: One sentence.           for Google results and link previews
//   updated: 2026-12-02                  optional; the date the text last changed, for the sitemap
//   status: review                       optional. "review": built and reachable by its address, hidden from
//                                        search engines and the sitemap, with a note at the top. Left out or
//                                        "published": public
//   seoTitle: About | Artech Digital     optional; the whole browser title, when "title | Artech Digital" reads badly
//   layout: company                      optional; the wide layout. It adds:
//     kicker: Company                      the small label above the heading
//     lead: One or two sentences.          under the heading (required)
//     button: Book a Strategy Call         optional; a button under the lead, to the booking calendar
//     schema: AboutPage                    optional; AboutPage or ContactPage, or WebPage for any other page
//                                          (a free tool, say); for search engines
//     footer: About                        optional; once the page is public, a link with this word in the footer
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { SITE_NAME, SITE_URL } from '../blog/config.mjs';
import { backdrop, breadcrumbList, layout, ldScript, seoHead } from '../blog/pages.mjs';
import { escapeHtml as esc, parseFrontMatter } from '../blog/posts.mjs';
import { countTodos } from '../industries/industries.mjs';
import { renderMarkdown } from '../projects/projects.mjs';
import { companyMain, companySchema, faqSchema, hasTool, parseSections, toolKeys } from './company.mjs';

const FIELDS = new Set(['title', 'slug', 'description', 'updated', 'status', 'seoTitle', 'layout', 'kicker', 'lead', 'button', 'schema', 'footer']);
const STATUSES = new Set(['review', 'published']);
const SCHEMAS = new Set(['AboutPage', 'ContactPage', 'WebPage']);
const TITLE_MAX = 60;            // the same limits as the industry pages
const DESCRIPTION_MAX = 155;
// Addresses at the top of the site that belong to something else. Service pages (content/services) check it too.
export const TAKEN = new Set(['index', 'blog', 'projects', 'industries', '404', 'sitemap', 'robots', 'assets', 'css', 'js']);

export const browserTitle = (page) => page.seoTitle || `${page.title} | ${SITE_NAME}`;

export function loadPages({ contentDir, publicDir }) {
  const errors = [];
  const warnings = [];
  const pages = [];
  if (!existsSync(contentDir)) return { pages, errors, warnings };
  for (const file of readdirSync(contentDir).filter((f) => f.endsWith('.md') && !f.startsWith('_') && !f.startsWith('.')).sort()) {
    const where = `content/pages/${file}`;
    const problems = { error: (msg) => errors.push(`${where}: ${msg}`), warn: (msg) => warnings.push(`${where}: ${msg}`) };
    const { data, body } = parseFrontMatter(readFileSync(path.join(contentDir, file), 'utf8'), problems, FIELDS);
    const text = (key) => (typeof data[key] === 'string' ? data[key] : '');
    for (const key of ['title', 'slug', 'description']) if (!text(key)) problems.error(`"${key}" is missing`);
    const slug = text('slug');
    if (slug && slug !== file.replace(/\.md$/, '')) problems.error(`slug "${slug}" must match the file name`);
    if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) problems.error(`slug "${slug}" may use only lowercase letters, numbers and single hyphens`);
    if (TAKEN.has(slug)) problems.error(`slug "${slug}" is the address of another part of the site`);
    if (data.updated && !/^\d{4}-\d{2}-\d{2}$/.test(data.updated)) problems.error(`updated "${data.updated}" must be written YYYY-MM-DD`);
    if (!body.trim()) problems.error('the page has no text');
    const status = text('status') || 'published';
    if (!STATUSES.has(status)) problems.error(`status "${status}" must be one of: ${[...STATUSES].join(', ')}`);
    const wide = text('layout') === 'company';
    if (data.layout && !wide) problems.error(`layout "${data.layout}" is not known; the only one is "company"`);
    if (data.schema && !SCHEMAS.has(data.schema)) problems.error(`schema "${data.schema}" must be one of: ${[...SCHEMAS].join(', ')}`);

    const page = {
      title: text('title'), slug, description: text('description'), updated: text('updated'), status,
      seoTitle: text('seoTitle'), layout: wide ? 'company' : '', kicker: text('kicker'), lead: text('lead'),
      button: text('button'), schema: text('schema'), footer: text('footer'), todos: 0, html: '', sections: [],
    };
    if (wide) {
      if (!page.lead) problems.error('"lead" is missing');
      page.sections = parseSections(body, problems, publicDir);
      // A missing fact is written in [SQUARE BRACKETS] and highlighted for reviewers; it may never go public.
      page.todos = countTodos([page.lead, body].join('\n'));
      if (status === 'published' && page.todos) problems.error(`a published page may not have missing facts in [SQUARE BRACKETS]; ${page.todos} left`);
      if (browserTitle(page).length > TITLE_MAX) problems.warn(`the browser title is ${browserTitle(page).length} characters; search results cut it after about ${TITLE_MAX}`);
      if (page.description.length > DESCRIPTION_MAX) problems.warn(`the description is ${page.description.length} characters; search results cut it after about ${DESCRIPTION_MAX}`);
    } else {
      page.html = renderMarkdown(body);
    }
    pages.push(page);
  }
  return { pages, errors, warnings };
}

// For a page that is not public yet: the tag that keeps search engines away, and the note reviewers see.
export const hidden = (page) => (page.status === 'published' ? '' : '<meta name="robots" content="noindex, nofollow">');
export const reviewNote = (page) => (page.status === 'published' ? '' : `
      <aside class="review-note" aria-label="Note for reviewers">
        <p><strong>Draft for review, not public.</strong> Search engines and the sitemap do not show this page, and no page links to it yet. ${page.todos
    ? `${page.todos} missing ${page.todos === 1 ? 'fact is' : 'facts are'} marked like <mark class="todo">[THIS]</mark>.`
    : 'No facts are missing.'}</p>
      </aside>`);

export function textPage(page, chrome) {
  const url = `${SITE_URL}/${page.slug}`;
  const crumbs = ldScript(breadcrumbList([{ name: 'Home', path: '/' }, { name: page.title, path: `/${page.slug}` }]));
  const head = seoHead({ title: browserTitle(page), description: page.description, url, extra: [crumbs, hidden(page)].filter(Boolean).join('\n  ') });
  const main = `  <main id="main" class="blog-page">
${backdrop}
    <article class="post">${reviewNote(page)}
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

// home: the finished home page, for the sections a company page shows; pages: every page in content/pages.
export function companyPage(page, { home, pages }, chrome) {
  const url = `${SITE_URL}/${page.slug}`;
  const ld = [companySchema(page, url), faqSchema(page), breadcrumbList([{ name: 'Home', path: '/' }, { name: page.title, path: `/${page.slug}` }])]
    .filter(Boolean).map((data) => ldScript(data));
  const head = seoHead({
    title: browserTitle(page),
    description: page.description,
    url,
    // A page that shows one of the home page's free tools loads the script that runs them.
    extra: [...ld, hidden(page), hasTool(page) ? '<script src="/js/tools.js" defer></script>' : ''].filter(Boolean).join('\n  '),
  });
  // On the contact page itself "Contact" in the top menu goes to the calendar on this page, not the home page's.
  const own = page.schema === 'ContactPage' ? { ...chrome, header: chrome.header.replace(/href="\/#Contact"/g, 'href="#Contact"') } : chrome;
  return layout({ head, chrome: own, main: companyMain(page, { home, pages, note: reviewNote(page) }) });
}

/* ---- footer: a link to each public page that asks for one ------------------------------------------ */
// Added to the home page's footer, which every other page then copies. A page in review gets no link.
export function withFooterLinks(homeHtml, pages) {
  // Company pages first (About, Contact), then pages that hold a tool.
  const linked = pages.filter((p) => p.footer && p.status === 'published').sort((a, b) => hasTool(a) - hasTool(b));
  if (!linked.length) return homeHtml;
  const anchor = '<a class="site-footer__legal-link" href="/privacy">Privacy Policy</a>';
  if (!homeHtml.includes(anchor)) throw new Error('index.html: could not find the "Privacy Policy" link in the footer to put the page links before');
  return homeHtml.replace(anchor, `${linked.map((p) => `<a class="site-footer__legal-link" href="/${p.slug}">${esc(p.footer)}</a>`).join('\n        ')}
        ${anchor}`);
}

// The two commercial pages, once they are public: every page copies this footer from the home page.
const SERVICE_FOOTER = [
  ['ai-mvp-development', 'AI MVP Development'],
  ['ai-mvp-development-cost', 'AI MVP Cost'],
];
export function withServiceFooterLinks(homeHtml, services) {
  const published = new Set(services.filter((p) => p.status === 'published').map((p) => p.slug));
  const links = SERVICE_FOOTER.filter(([slug]) => published.has(slug));
  if (!links.length) return homeHtml;
  const anchor = '<a class="site-footer__legal-link" href="/privacy">Privacy Policy</a>';
  if (!homeHtml.includes(anchor)) throw new Error('index.html: could not find the "Privacy Policy" link in the footer to put the service links before');
  return homeHtml.replace(anchor, `${links.map(([slug, label]) => `<a class="site-footer__legal-link" href="/${slug}">${esc(label)}</a>`).join('\n        ')}
        ${anchor}`);
}

/* ---- home page: a free tool that has a page of its own links to it ---------------------------------- */
// The tool's card on the home page keeps its "Try it" button, which opens the tool in place. Its title becomes
// a link to the tool's page once that page is public, so the page is reachable from the home page. A page in
// review gets no link.
export function withToolLinks(homeHtml, pages) {
  let html = homeHtml;
  for (const page of pages.filter((p) => p.status === 'published')) {
    for (const key of toolKeys(page)) {
      const card = new RegExp(`(<li class="tool-card" data-tool-card="${key}">\\s*<h3 class="tool-card__title">)([^<]+)(</h3>)`);
      if (!card.test(html)) throw new Error(`index.html: could not find the "${key}" tool card to link to /${page.slug}`);
      html = html.replace(card, `$1<a class="tool-card__link" href="/${page.slug}">$2</a>$3`);
    }
  }
  return html;
}

/** Sitemap entries: public pages only. */
export function pageUrls(pages) {
  const today = new Date().toISOString().slice(0, 10);
  return pages.filter((p) => p.status === 'published').map((page) => ({ loc: `${SITE_URL}/${page.slug}`, lastmod: page.updated || today }));
}
