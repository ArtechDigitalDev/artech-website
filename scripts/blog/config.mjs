// Settings for the blog. Change text and links here, not in the templates.

const env = process.env;

export const SITE_NAME = 'Artech Digital';

// Used for canonical links, sharing links, the sitemap and the RSS feed. On Vercel this follows the
// project's production address automatically (a custom domain once one is added); set SITE_URL to override.
export const SITE_URL = (env.SITE_URL
  || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://artechwebsite.vercel.app')
).replace(/\/+$/, '');

// The old Webflow blog. "Browse older articles" links here.
export const LEGACY_BLOG_URL = 'https://www.artech-digital.com/blog';

export const FOUNDER = {
  name: 'Artur Abdullin',
  title: 'Founder & CEO',
  photo: '/assets/img/team/artur-a.webp',
  // Artur's LinkedIn profile, e.g. 'https://www.linkedin.com/in/...'. Left empty because it was not
  // supplied. When filled in, his name on post pages links here and search engines are told about it.
  linkedin: '',
};

// Home page search and sharing tags. The description is the hero text already on the page.
export const HOME_PAGE = {
  description: 'We design and build AI-powered products, agents, and automation systems that increase revenue, reduce manual work, and turn your expertise into scalable software.',
};

export const BLOG_PAGE = {
  kicker: 'From our founder',
  title: 'Blog',
  // Shown under the heading and used as the page's description in Google results and link previews.
  intro: 'Insights on AI product development, AI agents and automation from Artur Abdullin, Founder & CEO of Artech Digital.',
  empty: 'New posts are coming soon.',
  legacyLink: 'Browse older articles',
};

export const POSTS_PER_PAGE = 9;     // grid cards shown before "Load more posts" (the featured post is extra)
export const HOME_POSTS = 3;         // newest posts shown first in the home page's "Our Latest Posts"
export const WORDS_PER_MINUTE = 200; // for "X min read"
export const EXCERPT_MAX = 160;

// Shown by social networks when a page has no cover image. JPEG, because not every network reads WebP/AVIF.
export const DEFAULT_SHARE_IMAGE = { src: '/assets/img/og-default.jpg', width: 1200, height: 630, alt: 'Artech Digital' };

// Call to action at the end of each post. The heading is the site's existing "Contact" section heading.
export const POST_CTA = {
  title: 'Schedule a call today to see if we are the right partner',
  button: 'Book an AI Strategy Call',
  href: '/#Contact',
};
