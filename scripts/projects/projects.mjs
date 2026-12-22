// Reads content/projects/*.md, checks every case study and turns its Markdown into HTML.
//
// Optional front matter:
//   website: https://example.com/         the product's own site; shown as a "Visit example.com" button
//   images:                                screenshots, one per line, written  path | alt text | caption
//     - /assets/img/projects/<slug>/name.webp | What the image shows, in one sentence | One short line
//   moved: true                          a page moved from the old Webflow site as it was: its address keeps the
//                                        old spelling (repeated hyphens), its link may start with http://, images
//                                        need no caption, and the home page already has its card (_tools/build.py)
//   updated: 2026-12-11                  the day the text last changed in a way that matters; told to search engines
//                                        (the sitemap and the page's data). Never earlier than "date"
//   minutes: 5                           reading time to show instead of the counted one
//   featured: 1                          shown on the home page's "Projects" section, in this place (1, 2 or 3;
//                                        exactly three case studies carry it)
//   video: ebpwhs | Title | Caption      a Streamable video (the code at the end of its streamable.com address); it
//                                        leads the page, and the screenshots follow the text
//   videos:                              YouTube videos, one per line, written  address | length | caption
//     - https://youtu.be/1Y15FS2Nkj0 | 1:06 | Buying a 3D plan and editing it
//                                        Each is shown as a cover picture with a play button; YouTube loads only on
//                                        click. The first leads the page with the first screenshot as its cover; the
//                                        others follow the text. More parts may follow the caption, in any order:
//                                        the video's size when it is not 16:9 (1280x582, or 576x1280 for a phone
//                                        recording), a cover image of its own (/assets/img/projects/<slug>/name.webp),
//                                        and the word  muted  for a video that starts without sound (the visitor
//                                        can still turn the sound on in the player).
//                                        Every video after the first needs its own cover.
// Card tags are read from the text: the build time ("took about 2 months") and the first two items under "## Stack".
// The first image leads the page (up to 1600 px wide, 300 KB); the rest follow the text (1200 px, 200 KB).
// Works like the blog posts (see ../blog/posts.mjs): problems are collected and any error stops the build.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { imageSize } from '../blog/image-size.mjs';
import { escapeHtml, parseFrontMatter, readingMinutes } from '../blog/posts.mjs';

const FIELDS = new Set(['title', 'slug', 'order', 'category', 'client', 'summary', 'cover', 'coverAlt', 'date', 'updated', 'website', 'images', 'moved', 'minutes', 'featured', 'video', 'videos']);
const REQUIRED = ['title', 'slug', 'category', 'summary', 'cover', 'coverAlt'];
const IMAGE = /\.(webp|avif|jpe?g|png)$/i;

// "This build took about 2.5 months" -> "2.5 months"
function buildTime(markdown) {
  const m = /took about (\d+(?:\.\d+)?) (weeks?|months?)/i.exec(markdown);
  return m ? `${m[1]} ${m[2].toLowerCase()}` : '';
}
// First two technologies under "## Stack". "- **Backend:** Python, FastAPI" counts as "Python".
// Items longer than a short name ("HIPAA-ready architecture") are skipped: a tag must fit on one line.
function stackTags(markdown) {
  const section = /^## Stack\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(markdown);
  if (!section) return [];
  const names = section[1].split('\n')
    .map((line) => /^\s*[-*]\s+(.*)$/.exec(line)?.[1] || '')
    .map((item) => item.replace(/^\*\*[^*]+\*\*\s*/, '').split(/,|\+/)[0].replace(/[*`]/g, '').trim())
    .filter((name) => /^[A-Z0-9]/.test(name) && name.length <= 14);   // a product name, not a phrase such as "iframe embed"
  return [...new Set(names)].slice(0, 2);
}

export function renderMarkdown(markdown) {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      // The case study title is the page's only <h1>, so headings in the text start at <h2>.
      heading(token) {
        const level = Math.min(6, Math.max(2, token.depth));
        return `<h${level}>${this.parser.parseInline(token.tokens)}</h${level}>\n`;
      },
      // Raw HTML is shown as text, so a file reads exactly as written and cannot break the page.
      html(token) { return escapeHtml(token.text); },
    },
  });
  return marked.parse(markdown);
}

// legacySlugs: project addresses that still forward to the old site (vercel.json); a new case study may not reuse one.
// siteDir: the folder with the home page's own assets; a cover may be one of the card images kept there.
export function loadProjects({ contentDir, publicDir, siteDir, legacySlugs }) {
  const errors = [];
  const warnings = [];
  const projects = [];
  if (!existsSync(contentDir)) return { projects, errors, warnings };

  const files = readdirSync(contentDir).filter((f) => f.endsWith('.md') && !f.startsWith('_') && !f.startsWith('.')).sort();
  for (const file of files) {
    const where = `content/projects/${file}`;
    const problems = {
      error: (msg) => errors.push(`${where}: ${msg}`),
      warn: (msg) => warnings.push(`${where}: ${msg}`),
    };
    const { data, body } = parseFrontMatter(readFileSync(path.join(contentDir, file), 'utf8'), problems, FIELDS);

    for (const key of REQUIRED) if (!data[key] || typeof data[key] !== 'string') problems.error(`"${key}" is missing`);
    const slug = typeof data.slug === 'string' ? data.slug : '';
    const fileSlug = file.replace(/\.md$/, '');
    if (slug && slug !== fileSlug) problems.error(`slug "${slug}" must match the file name (${fileSlug}.md)`);
    const moved = data.moved === true;
    if (data.moved !== undefined && typeof data.moved !== 'boolean') problems.error('moved must be true or false');
    if (slug && !(moved ? /^[a-z0-9]+(?:-+[a-z0-9]+)*$/ : /^[a-z0-9]+(?:-[a-z0-9]+)*$/).test(slug)) problems.error(`slug "${slug}" may use only lowercase letters, numbers and single hyphens`);
    if (legacySlugs.has(slug)) problems.error(`slug "${slug}" belongs to an older project page that forwards to the old site (see vercel.json); choose another`);
    const order = Number(data.order);
    if (data.order !== undefined && !Number.isFinite(order)) problems.error(`order "${data.order}" must be a number (1 comes first)`);
    if (data.date && !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) problems.error(`date "${data.date}" must be written YYYY-MM-DD`);
    if (data.updated && !/^\d{4}-\d{2}-\d{2}$/.test(data.updated)) problems.error(`updated "${data.updated}" must be written YYYY-MM-DD`);
    else if (data.updated && data.date && data.updated < data.date) problems.error(`updated "${data.updated}" is earlier than date "${data.date}"`);
    const featured = Number(data.featured);
    if (data.featured !== undefined && ![1, 2, 3].includes(featured)) problems.error(`featured "${data.featured}" must be 1, 2 or 3 (its place on the home page)`);
    const minutes = Number(data.minutes);
    if (data.minutes !== undefined && !(Number.isInteger(minutes) && minutes > 0)) problems.error(`minutes "${data.minutes}" must be a whole number above 0`);

    let cover = null;
    if (typeof data.cover === 'string' && data.cover) {
      const folder = '/assets/img/projects/';
      const file2 = [publicDir, siteDir].filter(Boolean).map((dir) => path.join(dir, decodeURI(data.cover))).find(existsSync) || '';
      if (!data.cover.startsWith(folder) || !IMAGE.test(data.cover)) problems.error(`cover "${data.cover}" must be an image inside ${folder} (put the file in public${folder})`);
      else if (!file2) problems.error(`cover "${data.cover}" was not found (expected public${decodeURI(data.cover)})`);
      else {
        const size = imageSize(file2);
        if (!size) problems.error(`cover "${data.cover}" could not be read`);
        else cover = { src: data.cover, ...size, alt: typeof data.coverAlt === 'string' ? data.coverAlt : '' };
      }
    }

    const website = typeof data.website === 'string' ? data.website : '';
    if (website && !(moved ? /^https?:\/\/[^\s/]+\.[^\s]+$/ : /^https:\/\/[^\s/]+\.[^\s]+$/).test(website)) problems.error(`website "${website}" must be a full address starting with https://`);
    if (data.images !== undefined && data.images !== '' && !Array.isArray(data.images)) problems.error('images must be a list, one "- path | alt text | caption" per line');
    const images = [];
    (Array.isArray(data.images) ? data.images : []).forEach((line, n) => {
      const [src = '', alt = '', caption = ''] = String(line).split(' | ').map((part) => part.trim());
      const folder = `/assets/img/projects/${slug}/`;
      const file2 = path.join(publicDir, decodeURI(src));
      if (!src.startsWith(folder) || !IMAGE.test(src)) { problems.error(`image "${src}" must be inside ${folder} (put the file in public${folder})`); return; }
      if (!existsSync(file2)) { problems.error(`image "${src}" was not found (expected public${decodeURI(src)})`); return; }
      if (!alt) problems.error(`image "${src}" has no alt text: write it as  path | what the image shows | caption`);
      const size = imageSize(file2);
      if (!size) { problems.error(`image "${src}" could not be read`); return; }
      if (!/\.webp$/i.test(src)) problems.warn(`image "${src}" should be a WebP file`);
      const kb = Math.round(statSync(file2).size / 1024);
      const limit = n === 0 ? 300 : 200;
      if (kb > limit) problems.warn(`image "${src}" is ${kb} KB; the limit is ${limit} KB`);
      if (!caption && !moved) problems.warn(`image "${src}" has no caption: add one short line after the alt text`);
      images.push({ src, ...size, alt, caption });
    });

    let video = null;
    if (data.video !== undefined && data.video !== '') {
      const [id = '', title = '', caption = ''] = String(data.video).split(' | ').map((part) => part.trim());
      if (!/^[a-z0-9]+$/i.test(id)) problems.error(`video "${data.video}" must start with the Streamable code, e.g.  video: ebpwhs | Title | Caption`);
      else if (!title) problems.error(`video "${id}" has no title: write it as  code | what the video shows | caption`);
      else video = { id, title, caption };
    }

    if (data.videos !== undefined && data.videos !== '' && !Array.isArray(data.videos)) problems.error('videos must be a list, one "- address | length | caption" per line');
    const videos = [];
    (Array.isArray(data.videos) ? data.videos : []).forEach((line, n) => {
      const [address = '', length = '', caption = '', ...rest] = String(line).split(' | ').map((part) => part.trim());
      const id = /^https:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/watch\?v=)([\w-]{11})$/.exec(address)?.[1];
      const time = /^(\d{1,2}):([0-5]\d)$/.exec(length);
      if (!id) { problems.error(`video "${address}" must be a YouTube address, e.g.  https://youtu.be/1Y15FS2Nkj0 | 1:06 | caption`); return; }
      if (!time) { problems.error(`video "${address}" needs its length as minutes:seconds after the address, e.g.  ${address} | 1:06 | caption`); return; }
      if (!caption) { problems.error(`video "${address}" has no caption: write it as  address | length | what the video shows`); return; }
      const folder = `/assets/img/projects/${slug}/`;
      let [width, height] = [16, 9];
      let cover = n === 0 ? images[0] : null;                 // the first video takes the first screenshot
      let bad = false;
      let muted = false;
      for (const part of rest.filter(Boolean)) {
        if (part.toLowerCase() === 'muted') { muted = true; continue; }
        const size = /^(\d{2,5})x(\d{2,5})$/.exec(part);
        if (size) { [width, height] = [Number(size[1]), Number(size[2])]; continue; }
        const file2 = path.join(publicDir, decodeURI(part));
        const dims = part.startsWith(folder) && IMAGE.test(part) && existsSync(file2) ? imageSize(file2) : null;
        if (dims) cover = { src: part, ...dims };
        else { problems.error(`video "${address}": "${part}" is neither the video's size (e.g. 1280x720), the word muted, nor a cover image found in public${folder}`); bad = true; }
      }
      if (bad) return;
      if (!cover) {
        problems.error(n === 0
          ? `video "${address}" needs a cover: the first screenshot under "images" is used, and this case study has none`
          : `video "${address}" needs its own cover image after the caption, e.g.  | ${folder}name.webp  (only the first video uses the first screenshot)`);
        return;
      }
      const spoken = [[Number(time[1]), 'minute'], [Number(time[2]), 'second']].filter(([count]) => count).map(([count, word]) => `${count} ${word}${count === 1 ? '' : 's'}`).join(' ');
      videos.push({ id, length, spoken, caption, width, height, cover, muted });
    });
    if (video && videos.length) problems.error('"video" (Streamable) and "videos" (YouTube) cannot be used together; keep one');

    const html = renderMarkdown(body);
    projects.push({
      file: where,
      title: data.title || '',
      slug,
      order: Number.isFinite(order) ? order : Number.MAX_SAFE_INTEGER,
      category: data.category || '',
      client: typeof data.client === 'string' ? data.client : '',
      summary: data.summary || '',
      cover,
      website,
      images,
      video,
      videos,
      date: typeof data.date === 'string' ? data.date : '',
      updated: typeof data.updated === 'string' ? data.updated : '',
      html,
      minutes: Number.isInteger(minutes) && minutes > 0 ? minutes : readingMinutes(html),
      moved,
      featured: [1, 2, 3].includes(featured) ? featured : 0,
      duration: buildTime(body),
      stack: stackTags(body),
    });
  }

  const seen = new Map();
  for (const project of projects) {
    if (seen.has(project.slug)) errors.push(`${project.file}: slug "${project.slug}" is also used by ${seen.get(project.slug)}`);
    seen.set(project.slug, project.file);
  }
  const featured = projects.filter((p) => p.featured);
  if (projects.length && featured.length !== 3) errors.push(`content/projects: ${featured.length} case studies carry "featured"; the home page needs exactly 3 (featured: 1, 2 and 3)`);
  for (const n of [1, 2, 3]) {
    const same = featured.filter((p) => p.featured === n);
    if (same.length > 1) errors.push(`content/projects: "featured: ${n}" is used by ${same.map((p) => p.file).join(' and ')}`);
  }
  projects.sort((a, b) => (a.order - b.order) || a.slug.localeCompare(b.slug));
  return { projects, errors, warnings };
}
