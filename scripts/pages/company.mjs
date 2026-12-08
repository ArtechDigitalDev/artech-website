// The wide layout for company pages such as /about and /contact ("layout: company" in content/pages/<slug>.md).
// The hero and the blocks reuse the industry pages' styles, so the pages look like one family.
//
// The text under the front matter is cut into sections:
//
//   ## A heading                           a text section: paragraphs, lists and links, as in a post
//
//   ## A heading                           a section of cards: every line is a bullet written "- **Lead.** text".
//   - {star} **26 case studies.** Each…    An icon is optional and comes first, in curly brackets (the names are
//                                          in ../industries/icons.mjs)
//
//   ## A heading                           a row of product screenshots: every line is a bullet that starts with
//   - ![What it shows](/assets/img/…) **Name.** text      a picture, then its short story
//
//   ## A heading                           the company's email, address and LinkedIn pages as cards, taken from
//   <!-- company details -->               scripts/blog/config.mjs so they always match the footer
//
//   <!-- home: team -->                    a section of the home page, shown here as it is there: "team" (the
//                                          eight people) or "contact" (the booking calendar and the message form)
//
//   ## Final call to action                the closing panel with a button to the booking calendar
//   ### The panel's heading
//   One or two sentences.
//
// A fact that is still missing is written in [SQUARE BRACKETS]: it is highlighted while the page is in review,
// and the build refuses to publish the page until it is filled in or taken out.
import { COMPANY, FOUNDER, SITE_NAME } from '../blog/config.mjs';
import { companyData, forSubpage } from '../blog/pages.mjs';
import { escapeHtml as esc } from '../blog/posts.mjs';
import { cardIcon } from '../industries/icons.mjs';
import { checkIcon, checkShot, inline, splitLead } from '../industries/industries.mjs';
import { shots } from '../industries/pages.mjs';
import { renderMarkdown } from '../projects/projects.mjs';

const HOME = /^<!--\s*home:\s*([a-z-]+)\s*-->$/;
const DETAILS = /^<!--\s*company details\s*-->$/;
const CARD = /^- (?:\{[a-z-]+\}\s*)?\*\*.+?\*\*\s*\S/;
const SHOT = /^- !\[([^\]]*)\]\((\S+)\)\s+(\S.*)$/;
const HOME_SECTIONS = {
  team: /<section class="team">[\s\S]*?<\/section>/,
  contact: /<section class="contact" id="Contact">[\s\S]*?<\/section>/,
};
const COUNTRIES = { US: 'United States' };
const BOOKING = '/#Contact';     // the booking calendar on the home page

// publicDir: the folder the site's pictures are in, to check the screenshots a page shows.
export function parseSections(body, problems, publicDir) {
  const sections = [];
  let open = null;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    let m = HOME.exec(line);
    if (m) {
      if (!HOME_SECTIONS[m[1]]) problems.error(`"${line}": the home page sections that can be shown are ${Object.keys(HOME_SECTIONS).join(' and ')}`);
      else sections.push({ kind: 'home', name: m[1] });
      open = null;
      continue;
    }
    m = /^## (.+)$/.exec(line);
    if (m) {
      open = { kind: 'text', heading: m[1].trim(), lines: [] };
      sections.push(open);
      continue;
    }
    if (!open) {
      if (!line) continue;
      open = { kind: 'text', heading: '', lines: [] };
      sections.push(open);
    }
    open.lines.push(raw);
  }
  for (const s of sections) {
    if (s.kind !== 'text') continue;
    const filled = s.lines.map((l) => l.trim()).filter(Boolean);
    if (!filled.length) { problems.error(`"## ${s.heading}" has no text under it`); continue; }
    if (s.heading.toLowerCase() === 'final call to action') {
      const title = /^### (.+)$/.exec(filled[0]);
      if (!title || filled.length < 2) problems.error('"Final call to action" needs a "### heading" and a line of text under it');
      Object.assign(s, { kind: 'cta', title: title ? title[1].trim() : '', text: filled.slice(1) });
    } else if (filled.length === 1 && DETAILS.test(filled[0])) {
      s.kind = 'details';
    } else if (filled.every((l) => CARD.test(l))) {
      Object.assign(s, { kind: 'cards', items: filled.map((l) => splitLead(l.slice(2))) });
      for (const i of s.items) checkIcon(i.icon, problems);
    } else if (filled.every((l) => SHOT.test(l))) {
      const items = filled.map((l) => {
        const [, alt, src, text] = SHOT.exec(l);
        return { picture: checkShot({ alt: alt.trim(), src }, { publicDir, problems }), ...splitLead(text) };
      });
      Object.assign(s, { kind: 'shots', items: items.filter((i) => i.picture) });
    }
  }
  return sections;
}

// Where "Book a Strategy Call" leads: the contact page once there is one this page may link to (a public page
// links only to public pages), otherwise the calendar on the home page.
function bookingHref(page, pages) {
  if (page.schema === 'ContactPage') return '#Contact';
  const contact = pages.find((p) => p.schema === 'ContactPage' && (p.status === 'published' || page.status !== 'published'));
  return contact ? `/${contact.slug}` : BOOKING;
}

const title = (s) => (s.heading ? `
        <h2 class="industry-block__title">${inline(s.heading)}</h2>` : '');
const card = (name, html, icon = '') => `
          <li class="industry-card">
            ${cardIcon(icon)}<h3 class="industry-card__title">${name}</h3>
            ${html}
          </li>`;

const render = {
  text(s) {
    // Missing facts are highlighted here as they are on the industry pages.
    const html = renderMarkdown(s.lines.join('\n')).replace(/\[[^\]\n<]+\]/g, (m) => `<mark class="todo">${m}</mark>`);
    return `
    <section class="industry-block company-text">
      <div class="industry-block__inner">${title(s)}
        <div class="company-text__body prose">
${html.trim()}
        </div>
      </div>
    </section>`;
  },

  cards(s) {
    return `
    <section class="industry-block company-cards">
      <div class="industry-block__inner">${title(s)}
        <ul class="industry-build__grid">${s.items.map((i) => card(inline(i.lead), `<p class="industry-card__text">${inline(i.text)}</p>`, i.icon)).join('')}
        </ul>
      </div>
    </section>`;
  },

  shots(s) {
    return `
    <section class="industry-block company-shots">
      <div class="industry-block__inner">${title(s)}${shots(s.items)}
      </div>
    </section>`;
  },

  details(s) {
    const a = COMPANY.address;
    const profiles = [
      COMPANY.linkedin ? `<a href="${esc(COMPANY.linkedin)}" target="_blank" rel="noopener">${esc(SITE_NAME)}<span class="visually-hidden"> on LinkedIn (opens in a new tab)</span></a>` : '',
      FOUNDER.linkedin ? `<a href="${esc(FOUNDER.linkedin)}" target="_blank" rel="noopener">${esc(FOUNDER.name)}<span class="visually-hidden"> on LinkedIn (opens in a new tab)</span></a>` : '',
    ].filter(Boolean);
    return `
    <section class="industry-block company-cards">
      <div class="industry-block__inner">${title(s)}
        <ul class="industry-build__grid company-details">${card('Email', `<p class="industry-card__text"><a href="mailto:${esc(COMPANY.email)}">${esc(COMPANY.email)}</a><br>We reply within one business day.</p>`, 'mail')}${card('Address', `<address class="industry-card__text">${esc(a.street)}<br>${esc(a.city)}, ${esc(a.region)} ${esc(a.postalCode)}<br>${esc(COUNTRIES[a.country] || a.country)}</address>`, 'pin')}${profiles.length ? card('LinkedIn', `<p class="industry-card__text">${profiles.join('<br>')}</p>`, 'linkedin') : ''}
        </ul>
      </div>
    </section>`;
  },

  home(s, page, { home }) {
    const found = HOME_SECTIONS[s.name].exec(home);
    if (!found) throw new Error(`index.html: could not find the "${s.name}" section to show on /${page.slug}`);
    // A message sent from this page says so, so a lead can be traced to the page it came from.
    return `
    ${forSubpage(found[0]).replace(/Contact Form - Home/g, `Contact Form - /${page.slug}`)}`;
  },

  cta(s, page, { pages }) {
    return `
    <section class="industry-block industry-block--cta" aria-labelledby="company-cta-title">
      <div class="post-cta industry-cta">
        <h2 class="post-cta__title" id="company-cta-title">${inline(s.title)}</h2>${s.text.map((t) => `
        <p class="industry-cta__text">${inline(t)}</p>`).join('')}
        <a class="button" href="${bookingHref(page, pages)}">Book a Strategy Call</a>
      </div>
    </section>`;
  },
};

/** The page between the header and the footer. `note` is the reviewers' note, empty on a public page. */
export function companyMain(page, { home, pages, note }) {
  return `  <main id="main" class="industry company">
    <div class="blog-page__backdrop" aria-hidden="true">
      <span class="glow glow--hero-2"></span>
      <span class="glow glow--hero-3"></span>
    </div>
    <section class="industry-hero">${note}
      <div class="industry-hero__inner">
        <div class="industry-hero__copy">${page.kicker ? `
          <p class="industry-hero__kicker">${esc(page.kicker)}</p>` : ''}
          <h1 class="industry-hero__title">${inline(page.title)}</h1>
          <p class="industry-hero__lead">${inline(page.lead)}</p>${page.button ? `
          <a class="button" href="${bookingHref(page, pages)}">${esc(page.button)}</a>` : ''}
        </div>
      </div>
    </section>
${page.sections.map((s) => render[s.kind](s, page, { home, pages })).join('\n')}
  </main>`;
}

/** What the page tells search engines: an About or Contact page about the company, with its full details. */
export function companySchema(page, url) {
  if (!page.schema) return null;
  const company = companyData();
  if (page.schema === 'ContactPage') company.contactPoint = { '@type': 'ContactPoint', contactType: 'sales', email: COMPANY.email, url };
  return { '@context': 'https://schema.org', '@type': page.schema, name: page.title, description: page.description, url, mainEntity: company };
}
