// HTML for the case study pages (/projects/<slug>), the list of all case studies (/projects) and the three
// cards in the home page's "Projects" section (the ones marked featured: 1, 2, 3). Layout, header, footer and search tags are shared with the blog (../blog/pages.mjs).
import { POST_CTA, SITE_NAME, SITE_URL } from '../blog/config.mjs';
import { absolute, backdrop, breadcrumbList, browserTitle, collectionPage, layout, ldScript, ORGANIZATION_ID, organizationRef, seoHead, SERVICE_CTA_LINKS } from '../blog/pages.mjs';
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
    ...(project.updated || project.date ? { dateModified: project.updated || project.date } : {}),
    author: { '@type': 'Organization', '@id': ORGANIZATION_ID, name: SITE_NAME, url: `${SITE_URL}/` },
    publisher: organizationRef(),
    ...(image ? { image: [absolute(image.src)] } : {}),
    mainEntityOfPage: url,
    articleSection: project.category,
  };
  const head = seoHead({
    title: browserTitle(project.title),
    description: project.summary,
    url,
    image,
    type: 'article',
    published: project.date,
    extra: [
      project.updated ? `<meta property="article:modified_time" content="${project.updated}">` : '',
      ldScript(article),
      ldScript(breadcrumbList([
        { name: 'Home', path: '/' },
        { name: 'Case studies', path: '/projects' },
        { name: project.title, path: projectPath(project) },
      ])),
    ].filter(Boolean).join('\n  '),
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
  // A video, when the case study has one, leads the page; then every screenshot follows the text.
  const video = project.video ? `<figure class="project__shot project__shot--lead project__wide">
          <div class="project__video"><iframe src="https://streamable.com/o/${esc(project.video.id)}" title="${esc(project.video.title)} (video)" scrolling="no" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>${project.video.caption ? `
          <figcaption>${esc(project.video.caption)}</figcaption>` : ''}
        </figure>` : '';
  // YouTube videos are shown as a cover with a play button: the cover is a link to the video, and on click
  // js/main.js (section 9) opens the player in a large viewer over the page (data-clip-viewer). The first
  // leads the page; the others follow the text. The box has the video's own shape, which the viewer takes
  // from it, so the player fills it without black bars. A video marked  muted  starts without sound
  // (data-clip-muted).
  const clip = (v, lead) => `<figure class="project__shot${lead ? ' project__shot--lead project__wide' : ''}${v.height > v.width ? ' project__shot--portrait' : ''}">
          <a class="clip" style="aspect-ratio: ${v.width} / ${v.height}" href="https://youtu.be/${esc(v.id)}" rel="noopener" data-clip="${esc(v.id)}" data-clip-host="youtube" data-clip-title="${esc(v.caption)}" data-clip-viewer${v.muted ? ' data-clip-muted' : ''}>
            <img class="clip__cover" src="${esc(v.cover.src)}" width="${v.cover.width}" height="${v.cover.height}" alt=""${lead ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">
            <span class="clip__play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
            <span class="clip__time" aria-hidden="true">${esc(v.length)}</span>
            <span class="visually-hidden">Play the video: ${esc(v.caption)}, ${esc(v.spoken)}${v.muted ? ', starts without sound' : ''}</span>
          </a>
          <figcaption>${esc(v.caption)}</figcaption>
        </figure>`;
  const [leadClip, ...moreClips] = project.videos;
  // A screenshot that is the first video's cover is not shown a second time.
  const shots = leadClip && leadClip.cover === project.images[0] ? project.images.slice(1) : project.images;
  const [leadImage, ...moreImages] = video || leadClip ? [null, ...shots] : shots;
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
      <a class="post__back" href="/projects">← All case studies</a>
      <header class="post__header">
        <p class="project__meta"><span class="card__tag">${esc(project.category)}</span>${client}<span class="project__time">${project.minutes} min read</span></p>
        <h1 class="post__title">${esc(project.title)}</h1>
        <p class="project__summary">${esc(project.summary)}</p>${links.length ? `
        <p class="project__links">${links.join('')}</p>` : ''}
      </header>${video ? `
      ${video}` : leadClip ? `
      ${clip(leadClip, true)}` : leadImage ? `
      ${shot(leadImage, true)}` : ''}
      <div class="post__body prose">
${project.html.trim()}
      </div>${moreClips.length ? `
      <div class="project__clips project__wide">
        ${moreClips.map((v) => clip(v, false)).join('\n        ')}
      </div>` : ''}${moreImages.length ? `
      <div class="project__gallery project__wide${moreImages.length === 1 ? ' project__gallery--single' : ''}">
        ${moreImages.map((image) => shot(image, false)).join('\n        ')}
      </div>` : ''}
    </article>
    <section class="post-cta" aria-labelledby="post-cta-title">
      <h2 class="post-cta__title" id="post-cta-title">${esc(POST_CTA.title)}</h2>
      <a class="button" href="${esc(POST_CTA.href)}">${esc(POST_CTA.button)}</a>
      ${SERVICE_CTA_LINKS}
    </section>${nav}
  </main>`;
  return layout({ head, chrome, main });
}

/* ---- case study card: a product screen, tags, title and summary ------------------------------ */
// The picture is the first screenshot when there is one (a real product screen), otherwise the cover.
// Tags: industry, build time, first two technologies; each is a value, so they are plain text, not links.
export function caseCard(project, { level = 3, eager = false } = {}) {
  const shot = project.images[0] || project.cover;
  const image = shot
    ? `<img class="case__image" src="${esc(shot.src)}" width="${shot.width}" height="${shot.height}" alt=""${eager ? '' : ' loading="lazy"'} decoding="async">`
    : '';
  const tags = [project.category, project.duration, project.stack.join(' · ')].filter(Boolean)
    .map((tag, i) => `<li class="case__tag${i === 0 ? ' case__tag--industry' : ''}">${esc(tag)}</li>`).join('');
  return `<a class="case" href="${projectPath(project)}">
                <span class="case__shot">${image}</span>
                <span class="case__body">
                  <ul class="case__tags">${tags}</ul>
                  <h${level} class="case__title">${esc(project.title)}</h${level}>
                  <p class="case__text">${esc(project.summary)}</p>
                </span>
              </a>`;
}

/* ---- /projects: every case study ------------------------------------------------------------- */
// Above the grid: one tag per industry (each case study's "category"), the industry with the most case studies
// first. A tag shows only that industry's cards; "All", or the same tag again, brings the rest back
// (js/blog.js section 3). The row stays hidden until that script runs, so without JavaScript the page is the
// full list. A new category in a case study's front matter gets its tag by itself.
const industryKey = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
function industryFilter(projects) {
  const counts = new Map();
  for (const project of projects) counts.set(project.category, (counts.get(project.category) || 0) + 1);
  if (counts.size < 2) return '';
  const industries = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const tag = (key, label, count, pressed) => `
        <button class="case-filter__tag" type="button" aria-pressed="${pressed}" data-industry="${esc(key)}" data-label="${esc(label)}">${esc(label)}<span class="case-filter__count" aria-hidden="true">${count}</span><span class="visually-hidden">, ${count} case ${count === 1 ? 'study' : 'studies'}</span></button>`;
  return `
      <div class="case-filter" role="group" aria-label="Filter case studies by industry" data-case-filter hidden>${tag('', 'All', projects.length, true)}${industries.map(([name, count]) => tag(industryKey(name), name, count, false)).join('')}
      </div>
      <p class="visually-hidden" role="status" data-case-filter-status></p>`;
}
export function projectsIndexPage(projects, chrome) {
  const title = 'Case studies';
  const intro = `${projects.length} products we built with founders and business owners: what each one does, how long it took and what it runs on.`;
  const projectsUrl = `${SITE_URL}/projects`;
  const head = seoHead({
    title: `${title} | ${SITE_NAME}`,
    description: intro,
    url: projectsUrl,
    extra: [
      ldScript(collectionPage({
        name: title,
        description: intro,
        url: projectsUrl,
        items: projects.map((project) => ({ path: projectPath(project), name: project.title })),
      })),
      ldScript(breadcrumbList([{ name: 'Home', path: '/' }, { name: title, path: '/projects' }])),
    ].join('\n  '),
  });
  const items = projects.map((project, i) => `
          <li class="cases__item" data-industry="${esc(industryKey(project.category))}">
              ${caseCard(project, { level: 2, eager: i < 3 })}
          </li>`).join('');
  const main = `  <main id="main" class="blog-page">
${backdrop}
    <div class="blog-page__inner">
      <header class="blog-heading">
        <h1 class="blog-heading__title">${title}</h1>
        <p class="blog-heading__intro">${esc(intro)}</p>
      </header>${industryFilter(projects)}
      <ul class="cases__grid">${items}
      </ul>
    </div>
  </main>`;
  return layout({ head, chrome, main });
}

/* ---- home page: every case study in a slider, the three featured ones first -------------------- */
// The first view is the three "featured" case studies, in their places; the arrows under the row bring the
// others, in the order of /projects. Pictures past the first view load as they come near the screen.
export function withHomeProjects(homeHtml, projects) {
  if (!homeHtml.includes(HOME_MARKER)) throw new Error(`index.html: the "${HOME_MARKER}" marker is missing from "Projects"`);
  const featured = projects.filter((project) => project.featured).sort((a, b) => a.featured - b.featured);
  const others = projects.filter((project) => !project.featured);
  return homeHtml.replace(HOME_MARKER, [...featured, ...others].map((project) => `
            <li class="slider__slide cases__item">
              ${caseCard(project)}
            </li>`).join(''));
}
