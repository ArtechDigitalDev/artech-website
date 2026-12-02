// Reads content/projects/*.md, checks every case study and turns its Markdown into HTML.
// Works like the blog posts (see ../blog/posts.mjs): problems are collected and any error stops the build.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { imageSize } from '../blog/image-size.mjs';
import { escapeHtml, parseFrontMatter, readingMinutes } from '../blog/posts.mjs';

const FIELDS = new Set(['title', 'slug', 'order', 'category', 'client', 'summary', 'cover', 'coverAlt', 'date']);
const REQUIRED = ['title', 'slug', 'category', 'summary', 'cover', 'coverAlt'];
const IMAGE = /\.(webp|avif|jpe?g|png)$/i;

function renderMarkdown(markdown) {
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
export function loadProjects({ contentDir, publicDir, legacySlugs }) {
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
    if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) problems.error(`slug "${slug}" may use only lowercase letters, numbers and single hyphens`);
    if (legacySlugs.has(slug)) problems.error(`slug "${slug}" belongs to an older project page that forwards to the old site (see vercel.json); choose another`);
    const order = Number(data.order);
    if (data.order !== undefined && !Number.isFinite(order)) problems.error(`order "${data.order}" must be a number (1 comes first)`);
    if (data.date && !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) problems.error(`date "${data.date}" must be written YYYY-MM-DD`);

    let cover = null;
    if (typeof data.cover === 'string' && data.cover) {
      const folder = '/assets/img/projects/';
      const file2 = path.join(publicDir, decodeURI(data.cover));
      if (!data.cover.startsWith(folder) || !IMAGE.test(data.cover)) problems.error(`cover "${data.cover}" must be an image inside ${folder} (put the file in public${folder})`);
      else if (!existsSync(file2)) problems.error(`cover "${data.cover}" was not found (expected public${decodeURI(data.cover)})`);
      else {
        const size = imageSize(file2);
        if (!size) problems.error(`cover "${data.cover}" could not be read`);
        else cover = { src: data.cover, ...size, alt: typeof data.coverAlt === 'string' ? data.coverAlt : '' };
      }
    }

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
      date: typeof data.date === 'string' ? data.date : '',
      html,
      minutes: readingMinutes(html),
    });
  }

  const seen = new Map();
  for (const project of projects) {
    if (seen.has(project.slug)) errors.push(`${project.file}: slug "${project.slug}" is also used by ${seen.get(project.slug)}`);
    seen.set(project.slug, project.file);
  }
  projects.sort((a, b) => (a.order - b.order) || a.slug.localeCompare(b.slug));
  return { projects, errors, warnings };
}
