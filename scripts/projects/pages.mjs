// HTML for the case study pages (/projects/<slug>) and their cards at the front of the home page's
// "Projects" slider. Layout, header, footer and search tags are shared with the blog (../blog/pages.mjs).
import { POST_CTA, SITE_NAME, SITE_URL } from '../blog/config.mjs';
import { absolute, backdrop, jsonLd, layout, seoHead } from '../blog/pages.mjs';
import { escapeHtml as esc } from '../blog/posts.mjs';

const HOME_MARKER = '<!-- native-projects -->';
const projectPath = (project) => `/projects/${project.slug}`;

/* ---- /projects/<slug> ------------------------------------------------------------------------ */
export function projectPage(project, { previous, next, industry }, chrome) {
  const url = `${SITE_URL}${projectPath(project)}`;
  const image = project.cover ? { src: project.cover.src, width: project.cover.width, height: project.cover.height, alt: project.cover.alt } : null;
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: project.title.slice(0, 110),
    description: project.summary,
    ...(project.date ? { datePublished: project.date } : {}),
    author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
    publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: absolute('/assets/img/apple-touch-icon.png') } },
    ...(image ? { image: [absolute(image.src)] } : {}),
    mainEntityOfPage: url,
    articleSection: project.category,
  };
  const head = seoHead({
    title: `${project.title} | ${SITE_NAME}`,
    description: project.summary,
    url,
    image,
    type: 'article',
    published: project.date,
    extra: `<script type="application/ld+json">${jsonLd(article)}</script>`,
  });

  const client = project.client ? `<span class="project__client">Client: ${esc(project.client)}</span>` : '';
  // Buttons under the summary: the industry page built on this project, and the product's own site.
  const links = [
    industry ? `<a class="button button--outline" href="${esc(industry.href)}">What we build for: ${esc(industry.name)}</a>` : '',
    project.website ? `<a class="button button--outline" href="${esc(project.website)}" target="_blank" rel="noopener">Visit ${esc(new URL(project.website).hostname.replace(/^www\./, ''))}<span class="visually-hidden"> (opens in a new tab)</span></a>` : '',
  ].filter(Boolean);
  const shot = (image, lead) => `<figure class="project__shot${lead ? ' project__shot--lead project__wide' : ''}">
          <img src="${esc(image.src)}" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}"${lead ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">${image.caption ? `
          <figcaption>${esc(image.caption)}</figcaption>` : ''}
        </figure>`;
  const [leadImage, ...moreImages] = project.images;
  const navLink = (target, rel, label) => (target
    ? `<a class="post-nav__link post-nav__link--${rel}" href="${projectPath(target)}" rel="${rel}"><span class="post-nav__label">${label}</span><span class="post-nav__title">${esc(target.title)}</span></a>`
    : '');
  const nav = previous || next
    ? `
    <nav class="post-nav" aria-label="More projects">
      ${navLink(previous, 'prev', '← Previous project')}
      ${navLink(next, 'next', 'Next project →')}
    </nav>`
    : '';

  const main = `  <main id="main" class="blog-page">
${backdrop}
    <article class="post project">
      <a class="post__back" href="/#Projects">← Back to projects</a>
      <header class="post__header">
        <p class="project__meta"><span class="card__tag">${esc(project.category)}</span>${client}<span class="project__time">${project.minutes} min read</span></p>
        <h1 class="post__title">${esc(project.title)}</h1>
        <p class="project__summary">${esc(project.summary)}</p>${links.length ? `
        <p class="project__links">${links.join('')}</p>` : ''}
      </header>${leadImage ? `
      ${shot(leadImage, true)}` : ''}
      <div class="post__body prose">
${project.html.trim()}
      </div>${moreImages.length ? `
      <div class="project__gallery project__wide${moreImages.length === 1 ? ' project__gallery--single' : ''}">
        ${moreImages.map((image) => shot(image, false)).join('\n        ')}
      </div>` : ''}
    </article>
    <section class="post-cta" aria-labelledby="post-cta-title">
      <h2 class="post-cta__title" id="post-cta-title">${esc(POST_CTA.title)}</h2>
      <a class="button" href="${esc(POST_CTA.href)}">${esc(POST_CTA.button)}</a>
    </section>${nav}
  </main>`;
  return layout({ head, chrome, main });
}

/* ---- home page: case studies first in "Projects" ---------------------------------------------- */
// Same markup as the older project cards that _tools/build.py writes after the marker.
function projectCard(project) {
  const image = project.cover
    ? `<img class="card__image" src="${esc(project.cover.src)}" width="${project.cover.width}" height="${project.cover.height}" alt="">`
    : '';
  return `
            <li class="slider__slide">
              <a class="card" href="${projectPath(project)}">
                ${image}
                <p class="card__meta"><span class="card__tag">${esc(project.category)}</span><span class="card__time">${project.minutes} min read</span></p>
                <h3 class="card__title">${esc(project.title)}</h3>
                <p class="card__text">${esc(project.summary)}</p>
                <span class="card__more"><span class="card__more-label">Read more</span><span class="card__more-icon"><img class="card__chevron" src="/assets/img/icons/chevron-right.svg" width="24" height="24" alt=""></span></span>
              </a>
            </li>`;
}

// Pages moved from the old site are left out here: the home page already has their cards, after the marker.
export function withHomeProjects(homeHtml, projects) {
  if (!homeHtml.includes(HOME_MARKER)) throw new Error(`index.html: the "${HOME_MARKER}" marker is missing from "Projects"`);
  return homeHtml.replace(HOME_MARKER, projects.filter((project) => !project.moved).map(projectCard).join(''));
}
