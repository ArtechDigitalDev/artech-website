// Reads content/industries/*.md: one industry ("vertical") landing page per file.
//
// A file is front matter plus blocks. Each block starts with "## <block name>" and may hold one
// "### <heading>", "- " bullets, "1. " steps and plain paragraphs:
//
//   ## The problem                 heading + bullets
//   ## What we build               heading + bullets written "**Lead.** text"; an icon is optional and comes
//                                  first, "{compass} **Lead.** text" (the names are in icons.mjs)
//   ## How it works in practice    heading + numbered steps
//   ## A real project              heading + paragraphs and bullets   (also "## Real projects"). A paragraph
//                                  with a screenshot on the line above it, "![what it shows](/assets/img/…)",
//                                  becomes a picture card; paragraphs written so stand side by side
//   ## How we work                 heading + five steps written "1. **Name.** text"
//   ## FAQ                         each "### question" followed by its answer
//   ## Final call to action        heading + one paragraph
//
// A client's own words can stand under "A real project", named in the front matter:
//   quote, quoteName, quoteRole, quotePhoto      the written quote, who said it, and a square photo
//   video, videoLength, videoCover               a video testimonial on Streamable: the code at the end of its
//                                                streamable.com address, its length (1:09) and a 16:9 cover picture
// A video always needs the quote too: it is the text for people who cannot play the video.
//
// Text in [SQUARE BRACKETS] is a fact that is still missing. Following the page SOP, a page with brackets
// can be built for review but cannot be published: the build stops if one is marked "status: published".
//
// The same kind of file in content/services/ makes a page that is not about one industry, such as the page
// for founders who know their field. It is served from the top of the site (/<slug>, not /industries/<slug>),
// is not listed in the "Industries" menu, and its "related" list names industry pages. Its images go in
// public/assets/img/services/<slug>/, or it may show a picture that a case study already has
// (/assets/img/projects/…). "kicker" is the small label above its heading ("name" is used when
// there is none). "schema: WebPage" tells search engines the page is a guide or a checklist, not a service
// that is sold (the default is Service).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { imageSize } from '../blog/image-size.mjs';
import { escapeHtml, parseFrontMatter } from '../blog/posts.mjs';
import { hasIcon, ICON_NAMES } from './icons.mjs';

// Where the pages live. The SOP still has this open ("/industries/" in the copy doc, "/solutions/" in the
// SEO plan): to switch, change BASE_PATH and MENU_LABEL here; nothing else holds the address.
export const BASE_PATH = '/industries';
export const MENU_LABEL = 'Industries';

const TITLE_MAX = 60;            // from the SOP's checklist: page title under 60 characters,
const DESCRIPTION_MAX = 155;     // description under 155
const IMAGE_MAX_KB = 200;        // images under 200 KB, the hero under 300 KB
const HERO_MAX_KB = 300;

const IMAGES = ['hero', 'steps', 'project', 'share'];
const FIELDS = new Set(['title', 'description', 'slug', 'name', 'kicker', 'order', 'status', 'schema', 'h1', 'lead', 'button', 'caseStudy', 'related',
  'quote', 'quoteName', 'quoteRole', 'quotePhoto', 'video', 'videoLength', 'videoCover',
  ...IMAGES.flatMap((k) => [`${k}Image`, `${k}Alt`, `${k}Caption`])]);
const REQUIRED = ['title', 'description', 'slug', 'name', 'status', 'h1', 'lead', 'button'];
const STATUSES = new Set(['review', 'published', 'waiting']);
const SCHEMAS = new Set(['Service', 'WebPage']);
const BLOCKS = {
  'the problem': 'problem', 'what we build': 'build', 'how it works in practice': 'steps', 'a real project': 'project',
  'real projects': 'project', 'how we work': 'process', faq: 'faq', 'final call to action': 'cta',
};
const TODO = /\[[^\]\n]+\](?!\()/g;                 // [MISSING FACT]; a Markdown link is [text](address)
const LEAD = /^(?:\{([a-z-]+)\}\s*)?\*\*(.+?)\*\*\s*(.*)$/;   // "**Lead.** text", or "{icon} **Lead.** text"
const IMAGE = /^!\[([^\]]*)\]\((\S+)\)$/;             // a picture on its own line: ![what it shows](/assets/img/…)

const marked = new Marked({ gfm: true });
marked.use({ renderer: { html(token) { return escapeHtml(token.text); } } });

export const countTodos = (text) => (String(text).match(TODO) || []).length;
/** Inline Markdown to HTML. Missing facts are highlighted so a reviewer can see what is still open. */
export function inline(text) {
  return marked.parseInline(text).replace(/\[[^\]\n<]+\]/g, (m) => `<mark class="todo">${m}</mark>`);
}
/** The same text with no markup at all, for search engines' structured data. */
export function plain(text) {
  return marked.parseInline(text).replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}
/** "{search} **Reads the quote documents.** The tool…" -> { icon: "search", lead: "Reads the quote documents", text: "The tool…" } */
export function splitLead(text) {
  const m = LEAD.exec(text);
  return m ? { icon: m[1] || '', lead: m[2].replace(/\.$/, ''), text: m[3] } : { icon: '', lead: '', text };
}
/** Says so when a card names an icon that does not exist. */
export function checkIcon(name, problems) {
  if (name && !hasIcon(name)) problems.error(`there is no icon "{${name}}"; the icons are: ${ICON_NAMES.join(', ')}`);
}

function parseBlocks(body, problems) {
  const blocks = [];
  let block = null;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    let m = /^## (.+)$/.exec(line);
    if (m) {
      const type = BLOCKS[m[1].trim().toLowerCase()];
      if (!type) problems.error(`unknown block "## ${m[1]}"; use one of: ${Object.keys(BLOCKS).join(', ')}`);
      block = { type: type || 'unknown', name: m[1].trim(), heading: '', items: [] };
      blocks.push(block);
      continue;
    }
    if (!block) { problems.error(`text before the first "## " block: ${line.slice(0, 60)}`); continue; }
    m = /^### (.+)$/.exec(line);
    if (m) {
      if (block.type === 'faq') block.items.push({ kind: 'qa', question: m[1].trim(), answer: [] });
      else if (!block.heading) block.heading = m[1].trim();
      else problems.error(`block "${block.name}" has a second heading: ${m[1]}`);
      continue;
    }
    if (block.type === 'faq') {
      const qa = block.items[block.items.length - 1];
      if (!qa) problems.error(`FAQ text before the first "### question": ${line.slice(0, 60)}`);
      else qa.answer.push(line);
      continue;
    }
    if ((m = /^- (.+)$/.exec(line))) block.items.push({ kind: 'bullet', text: m[1] });
    else if ((m = /^\d+\. (.+)$/.exec(line))) block.items.push({ kind: 'step', text: m[1] });
    else if ((m = IMAGE.exec(line))) block.items.push({ kind: 'image', alt: m[1].trim(), src: m[2] });
    else if (/^\[[^\]]+\]$/.test(line)) block.items.push({ kind: 'todo', text: line });
    else block.items.push({ kind: 'text', text: line });
  }
  return blocks;
}

function checkBlocks(blocks, problems) {
  const seen = new Set();
  for (const b of blocks) {
    if (b.type === 'unknown') continue;
    if (seen.has(b.type)) problems.error(`block "${b.name}" appears twice`);
    seen.add(b.type);
    const count = (kind) => b.items.filter((i) => i.kind === kind).length;
    if (b.type !== 'faq' && !b.heading) problems.error(`block "${b.name}" needs a "### heading"`);
    if (b.type === 'problem' && !count('bullet')) problems.error('"The problem" needs "- " bullets');
    if (b.type === 'build' && (!count('bullet') || b.items.some((i) => i.kind === 'bullet' && !LEAD.test(i.text)))) problems.error('"What we build" needs bullets written "- **Lead.** text"');
    if (b.type === 'build') for (const i of b.items) if (i.kind === 'bullet') checkIcon(splitLead(i.text).icon, problems);
    b.items.forEach((i, n) => {
      if (i.kind !== 'image') return;
      if (b.type !== 'project') problems.error(`a picture in the text is only shown under "A real project" or "Real projects": ${i.src}`);
      else if (!b.items[n + 1] || b.items[n + 1].kind !== 'text') problems.error(`the picture ${i.src} needs its paragraph on the next line`);
    });
    if (b.type === 'steps' && !count('step')) problems.error('"How it works in practice" needs numbered steps');
    if (b.type === 'process' && (count('step') !== 5 || b.items.some((i) => i.kind === 'step' && !LEAD.test(i.text)))) problems.error('"How we work" needs five steps written "1. **Name.** text"');
    if (b.type === 'faq' && (!b.items.length || b.items.some((i) => !i.answer.length))) problems.error('every FAQ "### question" needs an answer under it');
    if (b.type === 'cta' && !count('text')) problems.error('"Final call to action" needs a line of text under its heading');
  }
  for (const need of ['problem', 'build', 'project', 'process', 'faq', 'cta']) {
    if (!seen.has(need)) problems.error(`the "${Object.keys(BLOCKS).find((k) => BLOCKS[k] === need)}" block is missing`);
  }
}

function checkImage(data, key, { slug, publicDir, problems, kind }) {
  const src = data[`${key}Image`];
  if (!src) return null;
  const folder = `/assets/img/${kind}/${slug}/`;
  // A service page is about no single product, so it may also show a picture a case study already has.
  const borrowed = kind === 'services' && typeof src === 'string' && src.startsWith('/assets/img/projects/');
  if (typeof src !== 'string' || !(src.startsWith(folder) || borrowed) || !/\.(webp|avif|jpe?g|png)$/i.test(src)) {
    problems.error(`${key}Image "${src}" must be an image inside ${folder} (put the file in public${folder})`);
    return null;
  }
  const file = path.join(publicDir, decodeURI(src));
  if (!existsSync(file)) { problems.error(`${key}Image "${src}" was not found (expected public${decodeURI(src)})`); return null; }
  const alt = typeof data[`${key}Alt`] === 'string' ? data[`${key}Alt`] : '';
  if (!alt) problems.error(`${key}Alt is missing: one sentence that says what the image shows`);
  const size = imageSize(file);
  if (!size) { problems.error(`${key}Image "${src}" could not be read`); return null; }
  if (key !== 'share' && !/\.webp$/i.test(src)) problems.warn(`${key}Image "${src}" should be a WebP file`);
  const kb = Math.round(statSync(file).size / 1024);
  const limit = key === 'hero' ? HERO_MAX_KB : IMAGE_MAX_KB;
  if (kb > limit) problems.warn(`${key}Image "${src}" is ${kb} KB; the limit is ${limit} KB`);
  if ((key === 'steps' || key === 'project') && !data[`${key}Caption`]) problems.warn(`${key}Caption is missing: one short line under the screenshot`);
  return { src, ...size, alt, caption: typeof data[`${key}Caption`] === 'string' ? data[`${key}Caption`] : '' };
}

// A picture named by its site address. Files that are not built live in the project folder, the rest in public/.
function checkPicture(data, key, { publicDir, problems }) {
  const src = data[key];
  if (!src) return null;
  if (typeof src !== 'string' || !src.startsWith('/assets/img/') || !/\.(webp|avif|jpe?g|png)$/i.test(src)) {
    problems.error(`${key} "${src}" must be the address of an image under /assets/img/`);
    return null;
  }
  const file = [publicDir, path.dirname(publicDir)].map((dir) => path.join(dir, decodeURI(src))).find((f) => existsSync(f));
  if (!file) { problems.error(`${key} "${src}" was not found`); return null; }
  const size = imageSize(file);
  if (!size) { problems.error(`${key} "${src}" could not be read`); return null; }
  return { src, ...size };
}

/** A screenshot written in the text as ![what it shows](/assets/img/…): the picture with its size, or null. */
export function checkShot(shot, context) {
  if (!shot.alt) context.problems.error(`the picture ${shot.src} needs a few words that say what it shows: ![what it shows](${shot.src})`);
  const found = checkPicture({ picture: shot.src }, 'picture', context);
  return found ? { ...found, alt: shot.alt } : null;
}

// The client's quote and video testimonial for "A real project". Publish them only with the client's approval.
function checkVoice(data, context) {
  const { problems } = context;
  const text = (key) => (typeof data[key] === 'string' ? data[key].trim() : '');
  const quote = text('quote');
  const id = text('video');
  if (!quote && !id) return null;
  if (!quote) problems.error('"video" needs a "quote" too: the client\'s words as text, for people who cannot play the video');
  if (!text('quoteName')) problems.error('"quoteName" is missing: the name of the person quoted');
  let video = null;
  if (id) {
    const length = /^(\d{1,2}):([0-5]\d)$/.exec(text('videoLength'));
    if (!/^[a-z0-9]+$/i.test(id)) problems.error(`video "${id}" must be the Streamable code only, e.g.  video: nr9tbd`);
    if (!length) problems.error('videoLength is missing or not written as minutes:seconds, e.g.  videoLength: 1:09');
    if (!data.videoCover) problems.error('videoCover is missing: the 16:9 picture shown before the video plays');
    const cover = checkPicture(data, 'videoCover', context);
    if (length && cover) {
      const spoken = [[Number(length[1]), 'minute'], [Number(length[2]), 'second']].filter(([n]) => n).map(([n, word]) => `${n} ${word}${n === 1 ? '' : 's'}`).join(' ');
      video = { id, length: text('videoLength'), spoken, cover };
    }
  }
  return { quote, name: text('quoteName'), role: text('quoteRole'), photo: checkPicture(data, 'quotePhoto', context), video };
}

// includeWaiting: also build pages marked "status: waiting" (local checks only, never on the live site).
// The last four are for content/services/: kind is the folder name ("services"), basePath is where its pages
// are served ("" = the top of the site), others are the industry pages its "related" lists may name, and
// taken holds the addresses at the top of the site that are already in use.
export function loadIndustries({ contentDir, publicDir, includeWaiting, kind = 'industries', basePath = BASE_PATH, others = [], taken = new Set() }) {
  const errors = [];
  const warnings = [];
  const pages = [];
  let waiting = 0;
  if (!existsSync(contentDir)) return { pages, errors, warnings, waiting };

  const files = readdirSync(contentDir).filter((f) => f.endsWith('.md') && !f.startsWith('_') && !f.startsWith('.')).sort();
  for (const file of files) {
    const where = `content/${kind}/${file}`;
    const problems = {
      error: (msg) => errors.push(`${where}: ${msg}`),
      warn: (msg) => warnings.push(`${where}: ${msg}`),
    };
    const { data, body } = parseFrontMatter(readFileSync(path.join(contentDir, file), 'utf8'), problems, FIELDS);

    for (const key of REQUIRED) if (!data[key] || typeof data[key] !== 'string') problems.error(`"${key}" is missing`);
    const status = typeof data.status === 'string' ? data.status : '';
    if (status && !STATUSES.has(status)) problems.error(`status "${status}" must be review, published or waiting`);
    if (status === 'waiting') { waiting += 1; if (!includeWaiting) continue; }
    if (data.schema !== undefined && !SCHEMAS.has(data.schema)) problems.error(`schema "${data.schema}" must be one of: ${[...SCHEMAS].join(', ')}`);

    const slug = typeof data.slug === 'string' ? data.slug : '';
    const fileSlug = file.replace(/\.md$/, '');
    if (slug && slug !== fileSlug) problems.error(`slug "${slug}" must match the file name (${fileSlug}.md)`);
    if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) problems.error(`slug "${slug}" may use only lowercase letters, numbers and single hyphens`);
    if (!basePath && taken.has(slug)) problems.error(`slug "${slug}" is the address of another part of the site`);
    const order = Number(data.order);
    if (data.order !== undefined && !Number.isFinite(order)) problems.error(`order "${data.order}" must be a number (1 comes first)`);
    if (data.related !== undefined && data.related !== '' && !Array.isArray(data.related)) problems.error('related must be a list of two page slugs, e.g. related: [healthcare, law-firms]');
    if (data.caseStudy && !/^\/projects\/[^/\s]+$/.test(data.caseStudy)) problems.error(`caseStudy "${data.caseStudy}" must be a project page address such as /projects/name`);

    const blocks = parseBlocks(body, problems);
    checkBlocks(blocks, problems);
    for (const b of blocks) for (const i of b.items) if (i.kind === 'image') i.picture = checkShot(i, { publicDir, problems });

    const todos = countTodos(body) + countTodos(data.h1 || '') + countTodos(data.lead || '') + countTodos(data.title || '') + countTodos(data.description || '')
      + countTodos(data.quote || '') + countTodos(data.quoteName || '') + countTodos(data.quoteRole || '');
    if (status === 'published' && todos) {
      problems.error(`cannot be published: ${todos} [SQUARE BRACKETS] ${todos === 1 ? 'is' : 'are'} still open. Fill them in or remove them, or set "status: review".`);
    }
    const title = data.title || '';
    const description = data.description || '';
    if ([...title].length > TITLE_MAX) problems.warn(`title is ${[...title].length} characters; the SOP asks for under ${TITLE_MAX}`);
    if ([...description].length > DESCRIPTION_MAX) problems.warn(`description is ${[...description].length} characters; the SOP asks for under ${DESCRIPTION_MAX}`);
    if (/\$\s?\d/.test(body)) problems.warn('the text contains a price; the SOP says no prices on these pages');

    const images = Object.fromEntries(IMAGES.map((key) => [key, checkImage(data, key, { slug, publicDir, problems, kind })]));
    pages.push({
      file: where, slug, status, title, description,
      path: `${basePath}/${slug}`,                       // the page's address on the site
      listed: basePath === BASE_PATH,                    // true = an industry page, offered in the "Industries" menu
      name: data.name || '',
      kicker: typeof data.kicker === 'string' ? data.kicker : '',
      schema: SCHEMAS.has(data.schema) ? data.schema : 'Service',
      order: Number.isFinite(order) ? order : Number.MAX_SAFE_INTEGER,
      h1: data.h1 || '', lead: data.lead || '', button: data.button || '',
      caseStudy: typeof data.caseStudy === 'string' ? data.caseStudy : '',
      related: Array.isArray(data.related) ? data.related : [],
      blocks, todos, images,
      voice: checkVoice(data, { publicDir, problems }),
    });
  }

  const bySlug = new Map(others.map((p) => [p.slug, p]));
  for (const page of pages) {
    if (bySlug.has(page.slug)) errors.push(`${page.file}: slug "${page.slug}" is also used by ${bySlug.get(page.slug).file}`);
    bySlug.set(page.slug, page);
  }
  for (const page of pages) {
    for (const slug of page.related) {
      const other = bySlug.get(slug);
      if (!other || slug === page.slug) errors.push(`${page.file}: related page "${slug}" does not exist${includeWaiting ? '' : ' or is waiting'}`);
      else if (page.status === 'published' && other.status !== 'published') warnings.push(`${page.file}: related page "${slug}" is not published yet, so its link is left out until it is`);
    }
    if (page.related.length !== 2) warnings.push(`${page.file}: the SOP asks for links to two other industry pages; "related" has ${page.related.length}`);
  }
  pages.sort((a, b) => (a.order - b.order) || a.slug.localeCompare(b.slug));
  return { pages, errors, warnings, waiting };
}
