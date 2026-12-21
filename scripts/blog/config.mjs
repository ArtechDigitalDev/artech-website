// Settings for the blog. Change text and links here, not in the templates.

const env = process.env;

export const SITE_NAME = 'Artech Digital';

// Used for canonical links, sharing links, the sitemap and the RSS feed. On Vercel this follows the
// project's production address automatically (a custom domain once one is added); set SITE_URL to override.
// Vercel reports the shortest custom domain, which would be the bare artech-digital.com; the old site's
// address, the one Google has indexed, is www.artech-digital.com, so that one is used.
const productionHost = (env.VERCEL_PROJECT_PRODUCTION_URL || '').replace(/^artech-digital\.com$/, 'www.artech-digital.com');
// Cloudflare Pages only reports this build's own address (https://<id>.<project>.pages.dev); without the
// first part it is the project's steady address. Once the domain is added there, set SITE_URL to
// https://www.artech-digital.com in the project's settings (Variables and Secrets).
const cloudflareHost = (/^https:\/\/[^./]+\.([^./]+\.pages\.dev)\/?$/.exec(env.CF_PAGES_URL || '') || [])[1];
export const SITE_URL = (env.SITE_URL
  || (productionHost ? `https://${productionHost}` : '')
  || (cloudflareHost ? `https://${cloudflareHost}` : '')
  || 'https://artechwebsite.vercel.app'
).replace(/\/+$/, '');

export const FOUNDER = {
  name: 'Artur Abdullin',
  // The same title as on his card in the team section (_tools/build.py). Artur confirmed it on 9 Dec 2026.
  title: 'Founder & Managing Director',
  photo: '/assets/img/team/artur-a.webp',
  // Artur's LinkedIn profile (supplied by the user on 7 Dec 2026). His card in the team section opens it,
  // his name on post pages links to it and search engines are told about it. Empty = none of the three.
  linkedin: 'https://www.linkedin.com/in/artech-digital',
  // The page on this site about him, given to search engines as his address. It must be a public page.
  page: '/about',
};

// The company, as the home page describes it to search engines and AI assistants (Organization data).
// The address is the one in the site footer (_tools/build.py): change both places together. There is no
// email address here on purpose: none is shown anywhere on the site (on request, 22 Dec 2026).
export const COMPANY = {
  // The year the company was founded (Artur, 9 Dec 2026). The About page says it in its text as well.
  founded: '2023',
  // The full logo (mark and name) on navy, 640 x 240. Google asks for at least 112 x 112 px. It is drawn by
  // "Logo sources/make_schema_logo.py" from the header logo; the site icons stay as they are.
  logo: { src: '/assets/img/artech-digital-logo.png', width: 640, height: 240 },
  address: { street: '2900 W Anderson Lane, Ste C 200 PMB 1063', city: 'Austin', region: 'TX', postalCode: '78757', country: 'US' },
  // The company's LinkedIn page (supplied 8 Dec 2026). If this is ever empty the company data lists only the
  // profiles below. Do not put Artur's own profile here, that is FOUNDER.linkedin.
  linkedin: 'https://www.linkedin.com/company/artech-digital-ai',
  // Other public profiles of the company. Upwork and Fiverr are the links on the home page. Add Clutch and
  // Crunchbase here once those profiles exist.
  profiles: ['https://www.upwork.com/freelancers/aisoftwaredeveloper', 'https://www.fiverr.com/art_ab'],
};

// Home page search and sharing tags. The description is the one the live site uses.
export const HOME_PAGE = {
  description: 'You know your industry. We build your AI product. A first working version in front of real users in 8 weeks.',
};

export const BLOG_PAGE = {
  kicker: 'From our founder',
  title: 'Blog',
  // Shown under the heading and used as the page's description in Google results and link previews.
  intro: 'Insights on AI product development, AI agents and automation from Artur Abdullin, Founder & Managing Director of Artech Digital.',
  empty: 'New posts are coming soon.',
};

export const POSTS_PER_PAGE = 9;     // grid cards shown before "Load more posts" (the featured post is extra)
export const HOME_POSTS = 9;         // newest posts in the home page's "Our Latest Posts" slider (three fit a wide screen; the arrows bring the rest)
export const WORDS_PER_MINUTE = 200; // for "X min read"
export const EXCERPT_MAX = 160;

// Shown by social networks when a page has no cover image. JPEG, because not every network reads WebP/AVIF.
export const DEFAULT_SHARE_IMAGE = { src: '/assets/img/og-default.jpg', width: 1200, height: 630, alt: 'Artech Digital' };

// Call to action at the end of each post. The heading is the site's existing "Contact" section heading.
export const POST_CTA = {
  title: 'Book a 30-minute call. You leave with a clear next step, a rough budget and an honest view of what is possible.',
  button: 'Book a Strategy Call',
  href: '/#Contact',
};
