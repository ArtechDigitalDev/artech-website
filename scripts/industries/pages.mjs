// HTML for the industry pages (/industries/<slug>), the "Industries" item in the top menu and the search
// engine data on each page. Layout, header, footer and search tags are shared with the blog (../blog/pages.mjs).
import { SITE_NAME, SITE_URL } from '../blog/config.mjs';
import { jsonLd, layout, ORGANIZATION_ID, seoHead } from '../blog/pages.mjs';
import { escapeHtml as esc } from '../blog/posts.mjs';
import { BASE_PATH, MENU_LABEL, countTodos, inline, plain, splitLead } from './industries.mjs';

export const industryPath = (page) => `${BASE_PATH}/${page.slug}`;
const CONTACT = '/#Contact';
// True once the site is served from the company's own domain. Until then it is the preview site, where the
// menu also lists pages that are still in review, so the team can reach them. On the real domain the menu
// lists published pages only: an unfinished page is never offered to visitors there.
const ON_LIVE_DOMAIN = /(^|\.)artech-digital\.com$/i.test(new URL(SITE_URL).hostname);
const inMenu = (page) => page.status === 'published' || (page.status === 'review' && !ON_LIVE_DOMAIN);

const figure = (image, { lazy = true } = {}) => (image
  ? `
        <figure class="industry-figure">
          <img src="${esc(image.src)}" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async">${image.caption ? `
          <figcaption>${esc(image.caption)}</figcaption>` : ''}
        </figure>`
  : '');
const todoNote = (item) => `
        <p class="industry-todo">${inline(item.text)}</p>`;
// The client's own words under the project story. A video is shown as its cover with a play button: the cover
// is a link to the video, and js/main.js (section 9) swaps it for the player on click. The same markup is in
// the reviews wall on the home page (_tools/build.py).
const voice = (v) => (v ? `
          <figure class="industry-voice${v.video ? '' : ' industry-voice--text'}">${v.video ? `
            <a class="clip" href="https://streamable.com/${esc(v.video.id)}" rel="noopener" data-clip="${esc(v.video.id)}" data-clip-title="${esc(v.name)}: video testimonial">
              <img class="clip__cover" src="${esc(v.video.cover.src)}" width="${v.video.cover.width}" height="${v.video.cover.height}" alt="" loading="lazy" decoding="async">
              <span class="clip__play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
              <span class="clip__time" aria-hidden="true">${esc(v.video.length)}</span>
              <span class="visually-hidden">Play the video testimonial from ${esc(v.name)}, ${esc(v.video.spoken)}</span>
            </a>` : ''}
            <blockquote class="industry-voice__text">${inline(v.quote)}</blockquote>
            <figcaption class="industry-voice__head">${v.photo ? `
              <img class="review__photo" src="${esc(v.photo.src)}" width="${v.photo.width}" height="${v.photo.height}" alt="" loading="lazy" decoding="async">` : ''}
              <div class="review__author">
                <p class="review__name">${inline(v.name)}</p>${v.role ? `
                <p class="review__role">${inline(v.role)}</p>` : ''}
              </div>
            </figcaption>
          </figure>` : '');

/* ---- the blocks, in the order the page file gives them --------------------------------------- */
const render = {
  problem(b) {
    return `
    <section class="industry-block industry-problem">
      <div class="industry-block__inner">
        <h2 class="industry-block__title">${inline(b.heading)}</h2>
        <ul class="industry-problem__list">${b.items.filter((i) => i.kind === 'bullet').map((i) => `
          <li class="industry-problem__item">${inline(i.text)}</li>`).join('')}
        </ul>${b.items.filter((i) => i.kind !== 'bullet').map((i) => (i.kind === 'todo' ? todoNote(i) : `
        <p class="industry-note">${inline(i.text)}</p>`)).join('')}
      </div>
    </section>`;
  },

  build(b) {
    return `
    <section class="industry-block industry-build">
      <div class="industry-block__inner">
        <h2 class="industry-block__title">${inline(b.heading)}</h2>
        <ul class="industry-build__grid">${b.items.filter((i) => i.kind === 'bullet').map((i) => {
    const { lead, text } = splitLead(i.text);
    return `
          <li class="industry-card">
            <h3 class="industry-card__title">${inline(lead)}</h3>
            <p class="industry-card__text">${inline(text)}</p>
          </li>`;
  }).join('')}
        </ul>${b.items.filter((i) => i.kind === 'todo').map(todoNote).join('')}
      </div>
    </section>`;
  },

  steps(b, page) {
    const steps = b.items.filter((i) => i.kind === 'step');
    return `
    <section class="industry-block industry-steps">
      <div class="industry-block__inner">
        <h2 class="industry-block__title">${inline(b.heading)}</h2>
        <ol class="industry-steps__list">${steps.map((i, n) => `
          <li class="industry-steps__item"><span class="step__number" aria-hidden="true">${n + 1}</span><p class="industry-steps__text">${inline(i.text)}</p></li>`).join('')}
        </ol>${figure(page.images.steps)}${b.items.filter((i) => i.kind === 'todo').map(todoNote).join('')}
      </div>
    </section>`;
  },

  project(b, page) {
    const out = [];
    let list = [];
    const flush = () => {
      if (list.length) out.push(`
          <ul class="industry-project__list">${list.map((t) => `
            <li>${inline(t)}</li>`).join('')}
          </ul>`);
      list = [];
    };
    for (const i of b.items) {
      if (i.kind === 'bullet') { list.push(i.text); continue; }
      flush();
      out.push(i.kind === 'todo' ? `
          <p class="industry-todo">${inline(i.text)}</p>` : `
          <p>${inline(i.text)}</p>`);
    }
    flush();
    const link = page.caseStudy ? `
          <p class="industry-project__more"><a class="button button--outline" href="${esc(page.caseStudy)}">Read the case study</a></p>` : '';
    return `
    <section class="industry-block industry-project">
      <div class="industry-block__inner">
        <div class="industry-project__panel">
          <h2 class="industry-project__title">${inline(b.heading)}</h2>
          <div class="industry-project__body">${out.join('')}${link}
          </div>${voice(page.voice)}${figure(page.images.project)}
        </div>
      </div>
    </section>`;
  },

  process(b) {
    const steps = b.items.filter((i) => i.kind === 'step');
    return `
    <section class="industry-block industry-process">
      <div class="industry-block__inner">
        <h2 class="industry-block__title">${inline(b.heading)}</h2>
        <ol class="steps">${steps.map((i, n) => {
    const { lead, text } = splitLead(i.text);
    return `
          <li class="step">
            <p class="step__label"><span class="step__num">${String(n + 1).padStart(2, '0')}</span></p>
            <h3 class="step__title">${inline(lead)}</h3>
            <p class="step__text">${inline(text)}</p>
          </li>`;
  }).join('')}
        </ol>
      </div>
    </section>`;
  },

  // Questions and answers are real text on the page; the same pairs go into the FAQ data in the <head>.
  faq(b) {
    return `
    <section class="industry-block industry-faq" id="faq">
      <div class="industry-block__inner">
        <h2 class="industry-block__title">${esc(b.name)}</h2>
        <div class="faq__list industry-faq__list">${b.items.map((qa, n) => `
          <details class="faq__item" name="faq"${n === 0 ? ' open' : ''}>
            <summary class="faq__question"><h3 class="faq__label">${inline(qa.question)}</h3><span class="faq__icon" aria-hidden="true"></span></summary>${qa.answer.map((a) => `
            <p class="faq__answer">${inline(a)}</p>`).join('')}
          </details>`).join('')}
        </div>
      </div>
    </section>`;
  },

  cta(b, page) {
    return `
    <section class="industry-block industry-block--cta" aria-labelledby="industry-cta-title">
      <div class="post-cta industry-cta">
        <h2 class="post-cta__title" id="industry-cta-title">${inline(b.heading)}</h2>${b.items.filter((i) => i.kind === 'text').map((i) => `
        <p class="industry-cta__text">${inline(i.text)}</p>`).join('')}
        <a class="button" href="${CONTACT}">${esc(page.button)}</a>
      </div>
    </section>`;
  },

  unknown() { return ''; },
};

/* ---- /industries/<slug> ------------------------------------------------------------------------ */
export function industryPage(page, pages, chrome) {
  const url = `${SITE_URL}${industryPath(page)}`;
  const isPublic = page.status === 'published';
  const bySlug = new Map(pages.map((p) => [p.slug, p]));
  // A public page links only to other public pages; a link to a page still in review appears once that page is published.
  const related = page.related.map((slug) => bySlug.get(slug)).filter((p) => p && (!isPublic || p.status === 'published'));

  // Search engine data: the service, and the questions with their answers (never one that is still missing).
  const service = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: page.title.replace(new RegExp(`\\s*\\|\\s*${SITE_NAME}$`), ''),
    serviceType: page.name,
    description: page.description,
    url,
    provider: { '@type': 'Organization', '@id': ORGANIZATION_ID, name: SITE_NAME, url: `${SITE_URL}/` },
  };
  const faqBlock = page.blocks.find((b) => b.type === 'faq');
  const answered = (faqBlock ? faqBlock.items : []).filter((qa) => !countTodos(qa.question + qa.answer.join(' ')));
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: answered.map((qa) => ({ '@type': 'Question', name: plain(qa.question), acceptedAnswer: { '@type': 'Answer', text: plain(qa.answer.join(' ')) } })),
  };
  const share = page.images.share;
  const head = seoHead({
    title: page.title,
    description: page.description,
    url,
    image: share ? { src: share.src, width: share.width, height: share.height, alt: share.alt } : null,
    extra: [
      `<script type="application/ld+json">${jsonLd(service)}</script>`,
      answered.length ? `<script type="application/ld+json">${jsonLd(faq)}</script>` : '',
      isPublic ? '' : '<meta name="robots" content="noindex, nofollow">',
    ].filter(Boolean).join('\n  '),
  });

  const review = isPublic ? '' : `
      <aside class="review-note" aria-label="Note for reviewers">
        <p><strong>${page.status === 'waiting' ? 'Waiting page, not on the live site.' : 'Draft for review, not public.'}</strong> Search engines and the sitemap do not show this page${page.status === 'review' && !ON_LIVE_DOMAIN ? ', and the menu lists it only on this preview site' : ''}. ${page.todos
    ? `${page.todos} missing ${page.todos === 1 ? 'fact is' : 'facts are'} marked like <mark class="todo">[THIS]</mark>.`
    : 'No facts are missing.'}</p>
      </aside>`;
  const hero = page.images.hero;
  const main = `  <main id="main" class="industry">
    <div class="blog-page__backdrop" aria-hidden="true">
      <span class="glow glow--hero-2"></span>
      <span class="glow glow--hero-3"></span>
    </div>
    <section class="industry-hero${hero ? ' industry-hero--media' : ''}">${review}
      <div class="industry-hero__inner">
        <div class="industry-hero__copy">
          <p class="industry-hero__kicker">${esc(page.name)}</p>
          <h1 class="industry-hero__title">${inline(page.h1)}</h1>
          <p class="industry-hero__lead">${inline(page.lead)}</p>
          <a class="button" href="${CONTACT}">${esc(page.button)}</a>
        </div>${hero ? `
        <div class="industry-hero__media"><img src="${esc(hero.src)}" width="${hero.width}" height="${hero.height}" alt="${esc(hero.alt)}" fetchpriority="high" decoding="async"></div>` : ''}
      </div>
    </section>
${page.blocks.map((b) => render[b.type](b, page)).join('\n')}${related.length ? `
    <section class="industry-block industry-block--related">
      <nav class="post-nav" aria-label="More industries">${related.map((p, n) => `
        <a class="post-nav__link post-nav__link--${n === 0 ? 'prev' : 'next'}" href="${industryPath(p)}"><span class="post-nav__label">${esc(MENU_LABEL)}</span><span class="post-nav__title">${esc(p.name)}</span></a>`).join('')}
      </nav>
    </section>` : ''}
  </main>`;
  return layout({ head, chrome, main });
}

/* ---- top menu: "Industries" with the pages under it ------------------------------------------------ */
// Added to the home page's header, which every other page then copies. Published pages are always listed;
// pages in review are listed too, marked "Draft", but only on the preview site (see ON_LIVE_DOMAIN).
// With nothing to list there is no item.
export function withIndustryMenu(homeHtml, pages) {
  const published = pages.filter(inMenu);
  if (!published.length) return homeHtml;
  const anchor = '<a class="site-nav__link" href="#Projects">Projects</a>';
  if (!homeHtml.includes(anchor)) throw new Error('index.html: could not find the "Projects" link in the top menu to put "Industries" after');
  const menu = `${anchor}
          <div class="site-nav__group" data-nav-group>
            <button class="site-nav__link site-nav__toggle" type="button" aria-expanded="false" aria-controls="nav-industries">${esc(MENU_LABEL)}</button>
            <ul class="site-nav__menu" id="nav-industries">${published.map((p) => `
              <li><a class="site-nav__menu-link" href="${industryPath(p)}">${esc(p.name)}${p.status === 'published' ? '' : ' <span class="site-nav__badge">Draft</span>'}</a></li>`).join('')}
            </ul>
          </div>`;
  return homeHtml.replace(anchor, menu);
}

/** Sitemap entries: published pages only. */
export function industryUrls(pages) {
  const today = new Date().toISOString().slice(0, 10);
  return pages.filter((p) => p.status === 'published').map((p) => ({ loc: `${SITE_URL}${industryPath(p)}`, lastmod: today }));
}
