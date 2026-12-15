// llms.txt: the site in one plain Markdown file, for AI assistants that look for it (the format is at
// llmstxt.org). Nothing is written by hand here: names and descriptions are the ones the pages already give
// to search engines, so the file follows the site by itself. Only public pages are listed.
import { COMPANY, FOUNDER, SITE_NAME, SITE_URL } from './blog/config.mjs';
import { industryPath } from './industries/pages.mjs';

const plain = (text) => String(text).replace(/\s+/g, ' ').trim();
const name = (title) => plain(title).replace(` | ${SITE_NAME}`, '').replace(/[[\]]/g, '');
const link = (title, path, text) => `- [${name(title)}](${SITE_URL}${path})${text ? `: ${plain(text)}` : ''}`;
const section = (title, lines) => (lines.length ? `## ${title}\n\n${lines.join('\n')}\n` : '');

export function llms({ posts, projects, industries, services, pages }) {
  const open = (list) => list.filter((page) => page.status === 'published');
  const landing = (page) => link(page.title, industryPath(page), page.description);
  const company = open(pages).filter((page) => page.layout === 'company');
  const about = company.find((page) => page.schema === 'AboutPage');
  const isTool = (page) => page.schema === 'WebPage';
  const single = (page) => link(page.title, `/${page.slug}`, page.description);
  const article = (post) => link(post.title, `/blog/${post.slug}`, post.excerpt);
  // The founder's own posts (they began on LinkedIn) are for the people Artech Digital builds for. The older
  // articles are for engineers; "Optional" is the format's word for what a reader short of room may skip.
  const listed = posts.filter((post) => !post.draft);
  const founders = listed.filter((post) => post.linkedinUrl);
  const engineers = listed.filter((post) => !post.linkedinUrl);
  const { street, city, region, postalCode, country } = COMPANY.address;
  const facts = [
    `- Founder: ${FOUNDER.name}, ${FOUNDER.title}`,
    COMPANY.founded ? `- Founded: ${COMPANY.founded}` : '',
    `- Address: ${street}, ${city}, ${region} ${postalCode}, ${country}`,
    `- Email: ${COMPANY.email}`,
    `- Profiles: ${[COMPANY.linkedin, ...COMPANY.profiles].filter(Boolean).join(', ')}`,
  ].filter(Boolean);

  return [
    `# ${SITE_NAME}\n`,
    about ? `> ${plain(about.lead)}\n\n${plain(about.description)}\n` : '',
    `${facts.join('\n')}\n`,
    section('What we do', [...open(services).map(landing), ...company.filter(isTool).map(single)]),
    section('Industries', open(industries).map(landing)),
    section('Case studies', projects.map((project) => link(project.title, `/projects/${project.slug}`, project.summary))),
    section('Company', company.filter((page) => !isTool(page)).map(single)),
    section('Articles for founders', founders.map(article)),
    // Titles only: the descriptions of these older articles are lists of keywords.
    section('Optional', engineers.map((post) => link(post.title, `/blog/${post.slug}`))),
  ].filter(Boolean).join('\n');
}
