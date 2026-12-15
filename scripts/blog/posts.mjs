// Reads content/blog/*.md, checks every post and turns its Markdown into HTML.
// Problems are collected and reported together; any error stops the build, so a broken post never
// replaces the live site (Vercel keeps the previous deployment when a build fails).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { EXCERPT_MAX, WORDS_PER_MINUTE } from './config.mjs';
import { imageSize } from './image-size.mjs';

const FIELDS = new Set(['title', 'slug', 'date', 'updated', 'excerpt', 'cover', 'coverAlt', 'cardImage', 'cardImageAlt', 'linkedinUrl', 'tags', 'draft']);
const REQUIRED = ['title', 'slug', 'date', 'excerpt'];
const RESERVED_SLUGS = new Set(['index', 'rss', 'page', 'feed', 'tag', 'tags', 'drafts']);
const MODERN_IMAGE = /\.(webp|avif)$/i;
const ANY_IMAGE = /\.(webp|avif|jpe?g|png|gif)$/i;

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---- front matter: the simple YAML subset the post files use -------------------------------- */
function unquote(value) {
  const v = value.trim();
  if (v.length >= 2 && v[0] === '"' && v[v.length - 1] === '"') return v.slice(1, -1).replace(/\\(["\\])/g, '$1');
  if (v.length >= 2 && v[0] === "'" && v[v.length - 1] === "'") return v.slice(1, -1).replace(/''/g, "'");
  return v;
}

function parseValue(raw) {
  const v = raw.trim();
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v.startsWith('[') && v.endsWith(']')) {
    return (v.slice(1, -1).match(/"(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^,]+/g) || []).map(unquote).filter(Boolean);
  }
  return unquote(v);
}

export function parseFrontMatter(text, problems, fields = FIELDS) {
  const match = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(text);
  if (!match) {
    problems.error('the file must start with front matter between two "---" lines');
    return { data: {}, body: text };
  }
  const data = {};
  const lines = match[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = /^([A-Za-z][\w-]*)[ \t]*:(.*)$/.exec(line);
    if (!kv) { problems.error(`front matter line ${i + 2} is not "name: value": ${line.trim()}`); continue; }
    const [, key, rest] = kv;
    if (!fields.has(key)) problems.warn(`unknown front matter field "${key}" is ignored`);
    if (rest.trim() === '') {
      const items = [];                                   // block list:  tags:\n  - AI\n  - Automation
      while (i + 1 < lines.length && /^\s*-\s+/.test(lines[i + 1])) items.push(unquote(lines[(i += 1)].replace(/^\s*-\s+/, '')));
      data[key] = items.length ? items : '';
    } else {
      data[key] = parseValue(rest);
    }
  }
  return { data, body: match[2] };
}

/* ---- hashtags at the end of a post become tags ----------------------------------------------- */
const HASHTAG = /(?:hashtag)?#([\p{L}\p{N}_]+)/gu;                     // LinkedIn copies "#AI" as "hashtag#AI"
const HASHTAG_LINE = /^\s*(?:(?:hashtag)?#[\p{L}\p{N}_]+[\s,]*)+$/u;

function takeTrailingHashtags(body) {
  const lines = body.split(/\r?\n/);
  let end = lines.length;
  const tags = [];
  while (end > 0) {
    const line = lines[end - 1];
    if (!line.trim()) { end -= 1; continue; }
    if (!HASHTAG_LINE.test(line)) break;
    tags.unshift(...[...line.matchAll(HASHTAG)].map((m) => m[1]));
    end -= 1;
  }
  return tags.length ? { body: lines.slice(0, end).join('\n'), tags } : { body, tags };
}

function mergeTags(...lists) {
  const seen = new Map();
  for (const tag of lists.flat()) {
    const clean = String(tag).replace(/^(?:hashtag)?#/, '').trim();
    if (clean && !seen.has(clean.toLowerCase())) seen.set(clean.toLowerCase(), clean);
  }
  return [...seen.values()];
}

/* ---- images ---------------------------------------------------------------------------------- */
function checkImage(src, { slug, publicDir, problems, what }) {
  const folder = `/assets/img/blog/${slug}/`;
  if (!src.startsWith(folder)) {
    problems.error(`${what} "${src}" must be inside ${folder} (put the file in public${folder})`);
    return null;
  }
  if (!ANY_IMAGE.test(src)) { problems.error(`${what} "${src}" is not a WebP, AVIF, JPEG, PNG or GIF file`); return null; }
  const file = path.join(publicDir, decodeURI(src));
  if (!existsSync(file)) { problems.error(`${what} "${src}" was not found (expected public${decodeURI(src)})`); return null; }
  if (!MODERN_IMAGE.test(src) && what !== 'cover share copy') problems.warn(`${what} "${src}" would load faster as WebP or AVIF`);
  const size = imageSize(file);
  if (!size) { problems.error(`${what} "${src}" could not be read`); return null; }
  return { src, ...size };
}

/* ---- Markdown -------------------------------------------------------------------------------- */
function renderMarkdown(markdown, context) {
  const marked = new Marked({ gfm: true, breaks: true });           // breaks: single line breaks stay, as on LinkedIn
  marked.use({
    renderer: {
      // The post title is the page's only <h1>, so headings in the text start at <h2>.
      heading(token) {
        const level = Math.min(6, token.depth + 1);
        return `<h${level}>${this.parser.parseInline(token.tokens)}</h${level}>\n`;
      },
      // A quote that starts with "**In the graphic:**" is the words of the image above it, written out so search engines
      // and AI assistants can read them (they cannot read text inside a picture). It shows as a small panel under the image.
      blockquote(token) {
        const body = this.parser.parse(token.tokens);
        if (/^\*\*In the graphic:?\*\*/.test(token.text.trim())) return `<div class="prose__graphic-text">${body}</div>
`;
        return `<blockquote>
${body}</blockquote>
`;
      },
      // Raw HTML in a post is shown as text, so the post reads exactly as written and cannot break the page.
      html(token) { return escapeHtml(token.text); },
      image(token) {
        if (!token.text.trim()) context.problems.error(`image "${token.href}" has no alt text: write it as ![what the image shows](${token.href})`);
        const img = checkImage(token.href, { ...context, what: 'image' });
        if (!img) return '';
        const title = token.title ? ` title="${escapeHtml(token.title)}"` : '';
        return `<img src="${escapeHtml(img.src)}" alt="${escapeHtml(token.text)}" width="${img.width}" height="${img.height}" loading="lazy" decoding="async"${title}>`;
      },
      // An image on a line of its own becomes a figure. Text in quotes after the address is its caption:
      // ![what the image shows](/assets/img/blog/slug/file.webp "What the reader is looking at")
      paragraph(token) {
        const parts = token.tokens.filter((t) => !(t.type === 'text' && !t.text.trim()) && t.type !== 'br');
        if (parts.length === 1 && parts[0].type === 'image') {
          const image = parts[0];
          const caption = image.title;
          const img = this.parser.parseInline([{ ...image, title: null }]);
          if (!img) return '';
          return `<figure class="prose__figure">${img}${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}</figure>\n`;
        }
        return `<p>${this.parser.parseInline(token.tokens)}</p>\n`;
      },
    },
  });
  return marked.parse(markdown);
}

export function readingMinutes(html) {
  const words = html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/* ---- load all posts -------------------------------------------------------------------------- */
export function loadPosts({ contentDir, publicDir, includeDrafts, legacySlugs }) {
  const errors = [];
  const warnings = [];
  const posts = [];
  if (!existsSync(contentDir)) return { posts, errors, warnings, drafts: 0 };

  const files = readdirSync(contentDir).filter((f) => f.endsWith('.md') && !f.startsWith('_') && !f.startsWith('.')).sort();
  let drafts = 0;
  for (const file of files) {
    const where = `content/blog/${file}`;
    const problems = {
      error: (msg) => errors.push(`${where}: ${msg}`),
      warn: (msg) => warnings.push(`${where}: ${msg}`),
    };
    const { data, body } = parseFrontMatter(readFileSync(path.join(contentDir, file), 'utf8'), problems);

    const draft = data.draft === true;
    if (data.draft !== undefined && data.draft !== '' && typeof data.draft !== 'boolean') problems.error('draft must be true or false');
    if (draft) { drafts += 1; if (!includeDrafts) continue; }

    for (const key of REQUIRED) if (!data[key] || typeof data[key] !== 'string') problems.error(`"${key}" is missing`);
    const slug = typeof data.slug === 'string' ? data.slug : '';
    const fileSlug = file.replace(/\.md$/, '');
    if (slug && slug !== fileSlug) problems.error(`slug "${slug}" must match the file name (${fileSlug}.md)`);
    if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) problems.error(`slug "${slug}" may use only lowercase letters, numbers and single hyphens`);
    if (RESERVED_SLUGS.has(slug)) problems.error(`slug "${slug}" is reserved; choose another`);
    if (legacySlugs.has(slug)) problems.error(`slug "${slug}" belongs to an older article that redirects to the old site (see vercel.json); choose another`);
    if (data.date && !isRealDate(data.date)) problems.error(`date "${data.date}" must be a real date written YYYY-MM-DD`);
    // updated: the day the text last changed in a way that matters to a reader. For search engines and the sitemap.
    if (data.updated && !isRealDate(data.updated)) problems.error(`updated "${data.updated}" must be a real date written YYYY-MM-DD`);
    else if (data.updated && data.date && data.updated < data.date) problems.error(`updated "${data.updated}" is earlier than date "${data.date}"`);
    if (typeof data.excerpt === 'string' && [...data.excerpt].length > EXCERPT_MAX) {
      problems.error(`excerpt is ${[...data.excerpt].length} characters; the limit is ${EXCERPT_MAX}`);
    }
    const linkedinUrl = typeof data.linkedinUrl === 'string' ? data.linkedinUrl : '';
    if (linkedinUrl && !/^https:\/\/(www\.)?linkedin\.com\//.test(linkedinUrl)) problems.error(`linkedinUrl "${linkedinUrl}" must start with https://www.linkedin.com/`);
    if (!linkedinUrl && !draft) problems.warn('no linkedinUrl, so the "View original post on LinkedIn" button is left out');
    if (data.tags !== undefined && data.tags !== '' && !Array.isArray(data.tags)) problems.error('tags must be a list, e.g. tags: [AI, Automation]');

    let cover = null;
    if (typeof data.cover === 'string' && data.cover) {
      if (!data.coverAlt) problems.error('coverAlt is missing: describe the cover image for people who cannot see it');
      cover = checkImage(data.cover, { slug, publicDir, problems, what: 'cover' });
      if (cover) cover.alt = typeof data.coverAlt === 'string' ? data.coverAlt : '';
      // A JPEG copy next to a WebP/AVIF cover (same name, .jpg) is what social networks are given:
      // not every network reads WebP or AVIF.
      const jpeg = cover && data.cover.replace(/\.(webp|avif)$/i, '.jpg');
      if (jpeg && jpeg !== data.cover && existsSync(path.join(publicDir, decodeURI(jpeg)))) {
        cover.share = checkImage(jpeg, { slug, publicDir, problems, what: 'cover share copy' });
      }
    }

    // cardImage: the picture on the post's card (home page and blog list) when it should differ from the cover.
    // The posts from LinkedIn show their LinkedIn graphic there; the post page and link previews keep the cover.
    let card = null;
    if (typeof data.cardImage === 'string' && data.cardImage) {
      if (!data.cardImageAlt) problems.error('cardImageAlt is missing: describe the card image for people who cannot see it');
      card = checkImage(data.cardImage, { slug, publicDir, problems, what: 'card image' });
      if (card) card.alt = typeof data.cardImageAlt === 'string' ? data.cardImageAlt : '';
    }

    const { body: text, tags: hashtags } = takeTrailingHashtags(body);
    const html = renderMarkdown(text, { slug, publicDir, problems });
    posts.push({
      file: where,
      title: data.title || '',
      slug,
      date: data.date || '',
      updated: data.updated || '',
      excerpt: data.excerpt || '',
      cover,
      card,
      linkedinUrl,
      tags: mergeTags(Array.isArray(data.tags) ? data.tags : [], hashtags),
      draft,
      html,
      minutes: readingMinutes(html),
    });
  }

  const seen = new Map();
  for (const post of posts) {
    if (seen.has(post.slug)) errors.push(`${post.file}: slug "${post.slug}" is also used by ${seen.get(post.slug)}`);
    seen.set(post.slug, post.file);
  }
  posts.sort((a, b) => (b.date.localeCompare(a.date)) || a.slug.localeCompare(b.slug));
  return { posts, errors, warnings, drafts };
}
