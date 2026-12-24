// HTML for the blog pages, the 404 page, the home page cards, the sitemap and the RSS feed.
// The header and footer are taken from the home page itself, so every page shares one copy of them.
import {
  BLOG_PAGE, COMPANY, DEFAULT_SHARE_IMAGE, FOUNDER, HOME_PAGE, HOME_POSTS, POST_CTA, POSTS_PER_PAGE, SITE_NAME, SITE_URL,
} from './config.mjs';
import { escapeHtml as esc } from './posts.mjs';

const HOME_MARKER = '<!-- native-posts -->';
export const absolute = (p) => (/^https?:\/\//.test(p) ? p : `${SITE_URL}${p}`);
const postPath = (post) => `/blog/${post.slug}`;
const shortDate = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
const formatDate = (iso) => shortDate.format(new Date(`${iso}T00:00:00Z`));
export const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
export const ldScript = (data) => `<script type="application/ld+json">${jsonLd(data)}</script>`;

// Browser titles stay unique with the brand when they fit in about 60 characters. Longer titles keep
// the page name and drop the suffix, so search results still show the words that identify the page.
export function browserTitle(title) {
  const branded = `${title} | ${SITE_NAME}`;
  return branded.length <= 60 ? branded : title;
}

const absoluteUrl = (path) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path === '/' ? '/' : path}`);

// BreadcrumbList for search engines. crumbs: [{ name, path }], home first.
export function breadcrumbList(crumbs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function collectionPage({ name, description, url, items }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: absoluteUrl(item.path),
        name: item.name,
      })),
    },
  };
}

// Next step under the booking button on posts and case studies: the two commercial pages.
export const SERVICE_CTA_LINKS = `<p class="post-cta__more">See <a href="/ai-mvp-development">how we build AI products with industry experts</a> and <a href="/ai-mvp-development-cost">what decides the cost of an AI MVP</a>.</p>`;

/* ---- who the company and its founder are, for search engines and AI assistants ---------------- */
// Every page names the same two things by the same address ("@id"), so a reader of the data knows that the
// publisher of an article, the provider of a service and the company on the home page are one company, and
// that the author of a post is its founder. The full description of the company is on the home page.
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const FOUNDER_ID = `${SITE_URL}/#founder`;
// The company in short, for the "publisher" of an article and the "provider" of a service.
export const organizationRef = () => ({
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: { '@type': 'ImageObject', url: absolute(COMPANY.logo.src), width: COMPANY.logo.width, height: COMPANY.logo.height },
});
// The founder. His address ("url") is the page about him on this site; his LinkedIn profile is the proof it is
// the same person ("sameAs").
export const founderData = () => ({
  '@type': 'Person',
  '@id': FOUNDER_ID,
  name: FOUNDER.name,
  jobTitle: FOUNDER.title,
  image: absolute(FOUNDER.photo),
  url: absolute(FOUNDER.page),
  ...(FOUNDER.linkedin ? { sameAs: [FOUNDER.linkedin] } : {}),
  worksFor: { '@id': ORGANIZATION_ID },
});

// The company in full: what the home page tells search engines, and what /about and /contact repeat.
export const companyData = () => ({
  ...organizationRef(),
  description: HOME_PAGE.description,
  ...(COMPANY.founded ? { foundingDate: COMPANY.founded } : {}),
  founder: founderData(),
  sameAs: [...(COMPANY.linkedin ? [COMPANY.linkedin] : []), ...COMPANY.profiles],
});

/* ---- header and footer, copied from the home page ------------------------------------------ */
// A piece of the home page, made to work on any other page.
export const forSubpage = (html) => html
  .replace(/\b(src|href)="assets\//g, '$1="/assets/')                  // the home page uses relative paths
  .replace(/href="#AI-Solutions"/g, 'href="#top"')                      // footer "back to top"
  .replace(/href="#([A-Za-z][\w-]*)"/g, (m, id) => (id === 'top' ? m : `href="/#${id}"`)); // section links go to the home page
export function takeChrome(homeHtml) {
  const header = /<header class="site-header"[\s\S]*?<\/header>/.exec(homeHtml);
  const footer = /<footer class="site-footer"[\s\S]*?<\/footer>/.exec(homeHtml);
  if (!header || !footer) throw new Error('index.html: could not find the site header and footer');
  return { header: forSubpage(header[0]), footer: forSubpage(footer[0]) };
}

export function layout({ head, chrome, main, current }) {
  let header = chrome.header;
  if (current === 'blog') header = header.replace('<a class="site-nav__link" href="/blog">', '<a class="site-nav__link" href="/blog" aria-current="page">');
  if (current === 'ai-mvp') header = header.replace('<a class="site-nav__link" href="/ai-mvp-development">', '<a class="site-nav__link" href="/ai-mvp-development" aria-current="page">');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
${head}
  <link rel="icon" href="/assets/img/artech-icon-48.png" type="image/png" sizes="48x48">
  <link rel="icon" href="/assets/img/artech-icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="/assets/img/artech-touch-icon.png">
  <link rel="stylesheet" href="/css/styles.css">
  <script src="/js/main.js" defer></script>
  <script src="/js/blog.js" defer></script>
</head>
<body id="top">

  ${header}

${main}

  ${chrome.footer}

</body>
</html>
`;
}

export function seoHead({ title, description, url, image, type = 'website', published, extra = '' }) {
  const img = image || DEFAULT_SHARE_IMAGE;
  const lines = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<link rel="alternate" type="application/rss+xml" title="${esc(SITE_NAME)} Blog" href="/blog/rss.xml">`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(absolute(img.src))}">`,
    `<meta property="og:image:width" content="${img.width}">`,
    `<meta property="og:image:height" content="${img.height}">`,
    `<meta property="og:image:alt" content="${esc(img.alt)}">`,
    published ? `<meta property="article:published_time" content="${published}">` : '',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${esc(absolute(img.src))}">`,
    `<meta name="twitter:image:alt" content="${esc(img.alt)}">`,
  ];
  return [...lines.filter(Boolean), extra].filter(Boolean).map((l) => `  ${l}`).join('\n');
}

export const backdrop = `  <div class="blog-page__backdrop" aria-hidden="true">
    <span class="glow glow--hero-2"></span>
    <span class="glow glow--hero-3"></span>
  </div>`;

/* ---- post card (blog index and home page) ---------------------------------------------------- */
export function postCard(post, { level = 2, idPrefix = '', eager = false, featured = false } = {}) {
  const titleId = `${idPrefix}post-${post.slug}`;
  const picture = post.card || post.cover;                      // cardImage, when the post names one
  const media = picture
    ? `<img class="post-card__image" src="${esc(picture.src)}" width="${picture.width}" height="${picture.height}" alt="${esc(picture.alt)}"${eager ? (featured ? ' fetchpriority="high"' : '') : ' loading="lazy"'} decoding="async">`
    : '<span class="post-card__placeholder"></span>';
  const tag = post.tags.length ? `<span class="card__tag post-card__tag">${esc(post.tags[0])}</span>` : '';   // the first tag is the card's label
  return `<a class="post-card${featured ? ' post-card--featured' : ''}" href="${postPath(post)}" aria-labelledby="${titleId}">
                <div class="post-card__media">${media}</div>
                <div class="post-card__body">
                  <p class="post-card__meta">${tag}<time class="post-card__date" datetime="${post.date}">${formatDate(post.date)}</time><span class="post-card__time">${post.minutes} min read</span></p>
                  <h${level} class="post-card__title" id="${titleId}">${esc(post.title)}</h${level}>
                  <p class="post-card__excerpt">${esc(post.excerpt)}</p>
                  <span class="post-card__more"><span class="post-card__more-label">Read more</span><span class="post-card__more-icon"><img class="card__chevron" src="/assets/img/icons/chevron-right.svg" width="24" height="24" alt=""></span></span>
                </div>
              </a>`;
}

/* ---- /blog ------------------------------------------------------------------------------------ */
export function blogIndexPage(posts, chrome) {
  const [featured, ...rest] = posts;
  const heading = `<header class="blog-heading">
        <p class="blog-heading__kicker">${esc(BLOG_PAGE.kicker)}</p>
        <h1 class="blog-heading__title">${esc(BLOG_PAGE.title)}</h1>
        <p class="blog-heading__intro">${esc(BLOG_PAGE.intro)}</p>
      </header>`;
  let content;
  if (!featured) {
    content = `<div class="blog-empty">
        <p>${esc(BLOG_PAGE.empty)}</p>
      </div>`;
  } else {
    const items = rest.map((post, i) => {
      const hidden = i >= POSTS_PER_PAGE ? ' data-more hidden' : '';
      return `
          <li class="post-grid__item"${hidden}>
              ${postCard(post, { level: 2 })}
          </li>`;
    }).join('');
    const more = rest.length > POSTS_PER_PAGE
      ? `
      <div class="blog-index__more">
        <button class="button" type="button" data-load-more="${POSTS_PER_PAGE}">Load more posts</button>
        <p class="visually-hidden" role="status" data-load-more-status></p>
      </div>`
      : '';
    content = `<div class="blog-index__featured">
              ${postCard(featured, { level: 2, eager: true, featured: true })}
      </div>${rest.length ? `
      <ul class="post-grid">${items}
      </ul>${more}` : ''}`;
  }

  const blogUrl = `${SITE_URL}/blog`;
  const head = seoHead({
    title: `${BLOG_PAGE.title} | ${SITE_NAME}`,
    description: BLOG_PAGE.intro,
    url: blogUrl,
    extra: [
      ldScript(collectionPage({
        name: BLOG_PAGE.title,
        description: BLOG_PAGE.intro,
        url: blogUrl,
        items: posts.map((post) => ({ path: postPath(post), name: post.title })),
      })),
      ldScript(breadcrumbList([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }])),
      '<noscript><style>.post-grid__item[data-more][hidden] { display: block !important; } .blog-index__more { display: none; }</style></noscript>',
    ].join('\n  '),
  });
  const main = `  <main id="main" class="blog-page">
${backdrop}
    <div class="blog-page__inner">
      ${heading}
      ${content}
    </div>
  </main>`;
  return layout({ head, chrome, main, current: 'blog' });
}

/* ---- /blog/<slug> ----------------------------------------------------------------------------- */
export function postPage(post, { newer, older }, chrome) {
  const url = `${SITE_URL}${postPath(post)}`;
  const author = FOUNDER.linkedin
    ? `<a class="post__author-link" href="${esc(FOUNDER.linkedin)}" target="_blank" rel="noopener">${esc(FOUNDER.name)}</a>`
    : esc(FOUNDER.name);
  const cover = post.cover
    ? `
      <figure class="post__cover"><img src="${esc(post.cover.src)}" width="${post.cover.width}" height="${post.cover.height}" alt="${esc(post.cover.alt)}" fetchpriority="high" decoding="async"></figure>`
    : '';
  const tags = post.tags.length
    ? `
      <ul class="post__tags" aria-label="Tags">${post.tags.map((t) => `<li><span class="card__tag">${esc(t)}</span></li>`).join('')}</ul>`
    : '';
  const original = post.linkedinUrl
    ? `<a class="button button--outline" href="${esc(post.linkedinUrl)}" target="_blank" rel="noopener">View original post on LinkedIn</a>`
    : '';
  const share = `<div class="share" role="group" aria-label="Share this post">
          <span class="share__label">Share</span>
          <a class="button button--outline" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener">LinkedIn</a>
          <a class="button button--outline" href="https://x.com/intent/tweet?url=${encodeURIComponent(url)}&amp;text=${encodeURIComponent(post.title)}" target="_blank" rel="noopener">X</a>
          <button class="button button--outline" type="button" data-copy-link="${esc(url)}">Copy link</button>
          <span class="visually-hidden" role="status" data-copy-status></span>
        </div>`;
  const navLink = (target, rel, label) => (target
    ? `<a class="post-nav__link post-nav__link--${rel}" href="${postPath(target)}" rel="${rel}"><span class="post-nav__label">${label}</span><span class="post-nav__title">${esc(target.title)}</span></a>`
    : '');
  const nav = older || newer
    ? `
    <nav class="post-nav" aria-label="More posts">
      ${navLink(older, 'prev', '← Previous post')}
      ${navLink(newer, 'next', 'Next post →')}
    </nav>`
    : '';

  const shared = post.cover && (post.cover.share || post.cover);
  const image = shared ? { src: shared.src, width: shared.width, height: shared.height, alt: post.cover.alt } : null;
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title.slice(0, 110),
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: founderData(),
    publisher: organizationRef(),
    image: [absolute((image || DEFAULT_SHARE_IMAGE).src)],
    mainEntityOfPage: url,
    ...(post.tags.length ? { keywords: post.tags.join(', ') } : {}),
  };
  const head = seoHead({
    title: browserTitle(post.title),
    description: post.excerpt,
    url,
    image,
    type: 'article',
    published: post.date,
    extra: [
      post.updated ? `<meta property="article:modified_time" content="${post.updated}">` : '',
      ldScript(article),
      ldScript(breadcrumbList([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: post.title, path: postPath(post) },
      ])),
      post.draft ? '<meta name="robots" content="noindex">' : '',
    ].filter(Boolean).join('\n  '),
  });

  const main = `  <main id="main" class="blog-page">
${backdrop}
    <article class="post">
      <a class="post__back" href="/blog">← Back to blog</a>
      <header class="post__header">
        <h1 class="post__title">${esc(post.title)}</h1>
        <div class="post__byline">
          <img class="post__avatar" src="${esc(FOUNDER.photo)}" width="865" height="817" alt="${esc(FOUNDER.name)}">
          <div>
            <p class="post__author">${author}, ${esc(FOUNDER.title)}</p>
            <p class="post__meta"><time datetime="${post.date}">${formatDate(post.date)}</time> · ${post.minutes} min read</p>
          </div>
        </div>
      </header>${cover}
      <div class="post__body prose">
${post.html.trim()}
      </div>${tags}
      <div class="post__actions">
        ${original}
        ${share}
      </div>
    </article>
    <section class="post-cta" aria-labelledby="post-cta-title">
      <h2 class="post-cta__title" id="post-cta-title">${esc(POST_CTA.title)}</h2>
      <a class="button" href="${esc(POST_CTA.href)}">${esc(POST_CTA.button)}</a>
      ${SERVICE_CTA_LINKS}
    </section>${nav}
  </main>`;
  return layout({ head, chrome, main, current: 'blog' });
}

/* ---- 404 -------------------------------------------------------------------------------------- */
export function notFoundPage(chrome) {
  const head = `  <title>Page not found | ${esc(SITE_NAME)}</title>
  <meta name="robots" content="noindex">`;
  const main = `  <main id="main" class="blog-page">
${backdrop}
    <div class="blog-page__inner not-found">
      <header class="blog-heading">
        <p class="blog-heading__kicker">Error 404</p>
        <h1 class="blog-heading__title">Page not found</h1>
        <p class="blog-heading__intro">This page does not exist or has moved.</p>
      </header>
      <div class="not-found__actions">
        <a class="button" href="/">Go to the home page</a>
        <a class="button button--outline" href="/blog">Read the blog</a>
      </div>
    </div>
  </main>`;
  return layout({ head, chrome, main });
}

/* ---- home page: description, canonical and sharing tags (all addresses from SITE_URL) -------- */
// Organization data (who the company is) and FAQ data. The questions and answers are read from the
// page's own FAQ block, so the data always says what a visitor sees.
const unescapeHtml = (text) => text.replace(/&(amp|lt|gt|quot|#x27|#39);/g, (_, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'", '#39': "'" })[name]);
function homeData(homeHtml) {
  const organization = { '@context': 'https://schema.org', ...companyData() };
  const text = (html) => unescapeHtml(html.replace(/<[^>]+>/g, '')).trim();
  const questions = [...homeHtml.matchAll(/<h3 class="faq__label">([\s\S]*?)<\/h3>[\s\S]*?<p class="faq__answer">([\s\S]*?)<\/p>/g)]
    .map(([, question, answer]) => ({ '@type': 'Question', name: text(question), acceptedAnswer: { '@type': 'Answer', text: text(answer) } }));
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: questions };
  return [organization, ...(questions.length ? [faq] : [])];
}

/* ---- home page: the founder's LinkedIn link in the team section ---------------------------------- */
// _tools/build.py leaves a marker in Artur's card. The link is written here so that its address lives in one
// place: FOUNDER.linkedin in config.mjs, which also links his name on post pages. No address, no link.
const FOUNDER_LINK_MARKER = '<!-- founder-linkedin -->';
// LinkedIn's "in" mark in its own blue with white letters ("add here linkedin in logo"), drawn in the page
// so it needs no image file. It is decoration: the link's words say where it goes.
const LINKEDIN_LOGO = '<svg class="member__link-logo" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">'
  + '<rect x="2" y="2" width="20" height="20" fill="#fff"/>'
  + '<path fill="#0a66c2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>'
  + '</svg>';
export function withFounderLink(homeHtml) {
  if (!homeHtml.includes(FOUNDER_LINK_MARKER)) throw new Error(`index.html: the "${FOUNDER_LINK_MARKER}" marker is missing from the team section`);
  const link = FOUNDER.linkedin
    ? `<a class="member__link" href="${esc(FOUNDER.linkedin)}" target="_blank" rel="noopener">${LINKEDIN_LOGO}<span class="member__link-text">LinkedIn<span class="visually-hidden"> profile of ${esc(FOUNDER.name)} (opens in a new tab)</span> <span aria-hidden="true">&rarr;</span></span></a>`
    : '';
  return homeHtml.replace(FOUNDER_LINK_MARKER, link);
}

export function withHomeSeo(homeHtml) {
  const title = (/<title>([^<]*)<\/title>/.exec(homeHtml) || [])[1] || SITE_NAME;
  const img = DEFAULT_SHARE_IMAGE;
  const tags = [
    `<meta name="description" content="${esc(HOME_PAGE.description)}">`,
    `<link rel="canonical" href="${SITE_URL}/">`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${esc(HOME_PAGE.description)}">`,
    `<meta property="og:url" content="${SITE_URL}/">`,
    `<meta property="og:image" content="${esc(absolute(img.src))}">`,
    `<meta property="og:image:width" content="${img.width}">`,
    `<meta property="og:image:height" content="${img.height}">`,
    `<meta property="og:image:alt" content="${esc(img.alt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ...homeData(homeHtml).map((data) => `<script type="application/ld+json">${jsonLd(data)}</script>`),
  ].map((t) => `  ${t}`).join('\n');
  if (!/<\/title>\n/.test(homeHtml)) throw new Error('index.html: could not find the <title> line');
  return homeHtml.replace(/(<\/title>\n)/, `$1${tags}\n`);
}

/* ---- home page: newest posts first in "Our Latest Posts" ------------------------------------- */
export function withHomePosts(homeHtml, posts) {
  if (!homeHtml.includes(HOME_MARKER)) throw new Error(`index.html: the "${HOME_MARKER}" marker is missing from "Our Latest Posts"`);
  const cards = posts.slice(0, HOME_POSTS).map((post) => `
            <li class="slider__slide">
              ${postCard(post, { level: 3, idPrefix: 'home-' })}
            </li>`).join('');
  return homeHtml.replace(HOME_MARKER, cards);
}

/* ---- sitemap.xml and blog/rss.xml ------------------------------------------------------------- */
export function sitemap(posts, projects = [], extra = []) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: today },
    { loc: `${SITE_URL}/blog`, lastmod: posts.map((p) => p.updated || p.date).sort().pop() || today },
    ...(projects.length ? [{ loc: `${SITE_URL}/projects`, lastmod: today }] : []),
    ...posts.map((p) => ({ loc: `${SITE_URL}${postPath(p)}`, lastmod: p.updated || p.date })),
    ...projects.map((p) => ({ loc: `${SITE_URL}/projects/${p.slug}`, lastmod: p.updated || p.date || today })),
    ...extra,
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
}

export function rss(posts) {
  const rfc822 = (iso) => new Date(`${iso}T00:00:00Z`).toUTCString();
  const items = posts.map((p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE_URL}${postPath(p)}</link>
      <guid isPermaLink="true">${SITE_URL}${postPath(p)}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <dc:creator>${esc(FOUNDER.name)}</dc:creator>
      <description>${esc(p.excerpt)}</description>
${p.tags.map((t) => `      <category>${esc(t)}</category>`).join('\n')}
    </item>`.replace(/\n\n/g, '\n')).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(SITE_NAME)} Blog</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml"/>
    <description>${esc(BLOG_PAGE.intro)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}
