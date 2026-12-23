# Artech Digital - home page replica and blog

A hand-written copy of the home page of https://www.artech-digital.com/, built on 26 Nov 2026 from the capture in `../site-research`. Plain HTML, CSS and JavaScript: no Webflow, jQuery, Swiper or any other library.

Since 30 Nov 2026 it also has its own blog at `/blog`, built from Markdown files (see "Blog" below).

It was first built to match the live site as closely as possible. Eight faults of the live site were then fixed on request (see "Fixed on purpose" below), so the page now differs from the live site in those places.

## How to open it

- Home page only: double-click `index.html`.
- The whole site, blog included: needs Node.js 20 or newer. In a terminal in this folder run `npm install` once, then:

```
npm run build       # writes the site to dist/
npm run preview     # serves dist/ at http://localhost:4173, following vercel.json
```

`npm run build:drafts` also builds posts marked `draft: true`, so you can read them before publishing.

## What is in the folder

| Path | What it is |
|---|---|
| `index.html` | The home page: header, 10 sections, footer. Also the source of the header and footer on every blog page |
| `css/styles.css` | All styles. Design tokens are at the top (section 1); the blog is section 17 |
| `js/main.js` | Menu, the three sliders, Calendly loader, subscribe form |
| `js/blog.js` | "Load more posts" and "Copy link" on blog pages |
| `assets/img/`, `assets/fonts/` | 1.6 MB of images and the Roboto font (the live home page loads about 180 MB) |
| `content/blog/` | One Markdown file per blog post |
| `public/assets/img/blog/<slug>/` | Images for each post. Everything in `public/` is published at the top of the site |
| `scripts/` | The build (`build.mjs`), the blog code and settings (`blog/`), and the local preview server (`preview.mjs`) |
| `package.json`, `package-lock.json` | The build's one dependency: `marked`, which turns Markdown into HTML |
| `_tools/` | Optional. The scripts that generated the home page's repeating blocks and measured the result. Not needed to run or deploy the site |
| `vercel.json`, `.vercelignore` | Settings for deploying to Vercel (see below) |
| `dist/` | The built site. Created by `npm run build`, not kept in Git |

## Deploying to Vercel

Vercel runs `npm ci` and `npm run build` on every push and publishes `dist/`. From a terminal in this folder:

```
npx vercel          # first time: log in and answer the questions; gives a preview address
npx vercel --prod   # publish it as the project's main address
```

Or import the GitHub repository (https://github.com/msajeeb003/Artech-Website) in Vercel. The site sits at the top of the repository, so leave the project's Root Directory empty and the framework on "Other".

What `vercel.json` does:

- **Build**: `npm ci`, then `npm run build`, which writes `dist/`. If a post has a problem the build stops and lists it, and Vercel keeps the previous version online. `_tools` and this README are left out of the upload (`.vercelignore`).
- **Old blog articles**: each of the 114 articles on the old site has its own redirect, `/blog/<slug>` to www.artech-digital.com/blog/<slug>. Every other `/blog/...` address is served by this site: a post page if one exists, otherwise the 404 page.
- **Project and privacy pages** are part of this site since 2 Dec 2026 (see "Case studies" below), so nothing under `/projects/` or `/privacy` is forwarded to the old site any more. `/projects` lists every case study (since 4 Dec 2026; before that it led to the home page's Projects section).
- **Search engines are told not to index** any address other than artech-digital.com, so a `*.vercel.app` copy does not compete with the live site.
- The redirect and no-index rules switch themselves off on artech-digital.com and www.artech-digital.com. **Do not point the real domain at this project until the old blog articles have a new home**: on the real domain their 114 addresses would end in "page not found". The plan (keep a few, send the rest to `/blog`) waits for the approved keep list.
- **Caching**: fonts for a year, images for a day. The page, stylesheet and script are checked for changes on every visit, so edits show at once.
- **Safety headers**: other sites cannot embed the page in a frame, and browsers may not guess file types.

## Blog

The blog republishes Artur Abdullin's LinkedIn posts as pages on this site. Each post is a Markdown file; Vercel turns them into finished pages when it builds, so the pages load with no extra requests.

### Adding a post

1. **Write the file.** Copy `content/blog/sample-post.md` to `content/blog/<slug>.md`, where `<slug>` is the web address you want (lowercase words joined by hyphens, e.g. `why-we-start-with-the-workflow`). Fill in the fields at the top, set `draft: false`, and paste the LinkedIn text underneath exactly as written. Hashtags on the last lines become tags.
2. **Add images (optional).** Put them in `public/assets/img/blog/<slug>/`, preferably as `.webp`. Use one as the cover with `cover: /assets/img/blog/<slug>/cover.webp` and `coverAlt: what the picture shows`; put others in the text as `![what the picture shows](/assets/img/blog/<slug>/name.webp)`.
3. **Publish.** Commit and push to GitHub (or upload the files on github.com). Vercel builds and publishes the post, usually within a few minutes. If something is wrong with the file, the deployment shows an error that names the file and the problem, and the live site stays as it was.

Fields at the top of each post:

| Field | Required | Notes |
|---|---|---|
| `title` | yes | The headline. If the LinkedIn post has none, write one from its first line |
| `slug` | yes | Must be the same as the file name. May not be one of the old blog's 114 addresses |
| `date` | yes | The original LinkedIn date, `YYYY-MM-DD` |
| `updated` | no | The day the text last changed in a way that matters to a reader, `YYYY-MM-DD`. Told to search engines and the sitemap; the page does not show it |
| `excerpt` | yes | One or two sentences, at most 160 characters. Used on cards and by search engines |
| `cover`, `coverAlt` | no | Cover image and its description. Without a cover, cards show a blue branded panel |
| `cardImage`, `cardImageAlt` | no | A different picture for the post's card on the home page and the blog list, and its description. The posts from LinkedIn show the top of their LinkedIn graphic there (made by `python _tools/blog_card_images.py`); the post page and link previews keep the cover |
| `linkedinUrl` | no | The original post. Without it, the "View original post on LinkedIn" button is left out |
| `tags` | no | Tags, e.g. `[Idea stage]`. The first one is the label on the post's card (blog list and home page); all of them show under the post's text. Hashtags at the end of the text are added after them automatically |
| `draft` | no | `true` keeps the post off the live site completely |

### What the blog includes

- `/blog`: the newest post as a large card, then the others in a grid (3 columns on desktop, 2 on tablets, 1 on phones), 9 at a time with "Load more posts". "Browse older articles" links to the old blog. With no posts it says "New posts are coming soon."
- `/blog/<slug>`: title, Artur's photo, name, date and reading time, the cover, the text, tags, "View original post on LinkedIn", share buttons (LinkedIn, X, Copy link), a "Book a Strategy Call" panel, and links to the previous and next posts.
- Home page: the window in the hero shows one case study (`HERO_CASE` and `HERO_SHOT` in `_tools/build.py`, with its three facts in the markup below them). Since 7 Dec 2026 it is Touchbase AI; before that it was MediFlow AI. The picture is cut from the dark dashboard screenshot to the shape 1065 x 618, with private data blurred first; all the Touchbase AI screenshots were blurred this way (lead names, message text, email address).
- Home page: "Our Latest Posts" is a slider of the 9 newest posts (`HOME_POSTS` in `scripts/blog/config.mjs`); the arrows under it move one post at a time, and "All posts" leads to `/blog`. Until 7 Dec 2026 it held 3 posts, which all fit a wide screen, so the arrows had nothing to move. The case studies above it are a slider too: the three `featured` ones first, then the rest, three per view, with the same arrows moving a full view. An arrow with nothing left on its side is dimmed. The old Webflow posts are not listed.
- Search engines and sharing: every page has its own title, description, canonical address, and preview image for LinkedIn, X and others; post pages describe themselves as articles to search engines. The home page also carries Organization data (name, logo, founder, Upwork and Fiverr profiles, from `COMPANY` in `scripts/blog/config.mjs`) and FAQ data read from its own FAQ block. Since 8 Dec 2026 (SEO plan, week 1) the company and the founder each have one address in that data (`/#organization`, `/#founder`): the publisher of every article and case study, the provider on every industry page and the author of every post point to them, so all pages describe the same company and person. The logo in the data is the full logo on navy (`assets/img/artech-digital-logo.png`, 640 x 240, drawn by `Logo sources/make_schema_logo.py`), not the phone icon. The founder's entry has his title, photo and LinkedIn profile. The company's own LinkedIn page is `COMPANY.linkedin` (`https://www.linkedin.com/company/artech-digital-ai`, supplied 8 Dec 2026); it is listed first among the company's profiles, before Upwork and Fiverr. `/sitemap.xml` lists the home page, `/blog`, every post, every project page, the public industry pages and `/privacy`; `/robots.txt` lets every crawler in and points to the sitemap. `/blog/rss.xml` is a feed for readers and newsletters.
- `/llms.txt` (15 Dec 2026, backlog of the SEO/GEO plan): the site in one plain text file for AI assistants, written by `scripts/llms.mjs` on every build from the titles and descriptions of the public pages. Nothing in it is edited by hand.
- A designed 404 page for any address that does not exist.

### Settings

Text and links the blog uses are in `scripts/blog/config.mjs`: the page heading and intro line, the number of posts per page, the company details for search engines (`COMPANY`), and Artur's name, title, photo and LinkedIn profile. **His LinkedIn profile address is empty there because it was not supplied**; once filled in, his name on each post links to it.

## Reference material used, and what was missing

Used: full-page screenshots at 1920, 1440, 1280, 992, 768 and 390 px; per-section and per-element screenshots; hover and menu-open screenshots; the measured position and size of every element at 1440 and 390 px; the site's fonts, logos, icons and images; the captured text.

Missing, so not reproduced or only approximated:

- The inside of the Calendly booking widget (it belongs to Calendly).
- What the subscribe form does after "Join" (nothing was submitted during the capture).
- Element-by-element measurements of the footer at 1440 px (it was compared by screenshot instead).
- Hover screenshots exist for desktop only.
- Pages other than the home page. Only the home page is built here.

No font had to be substituted: the site uses Roboto, which is free, and the same font files are served from `assets/fonts/`.

## Design tokens

All in `:root` at the top of `css/styles.css`.

- Colours: background `#000211`, text white, button gradient `#2061a8` → `#282c6c`, orange `#f4bd30`, green `#76cd44`, lime `#bcf34d`, link blue `#6ea8e7`, glow `#3138a8`, glass panels white at 10% with a 30% white border.
- Type: Roboto 300 / 400 / 500 / 700, and 900 for the counters. Sizes from 0.75rem to 2.8rem, line heights 1.1 to 1.58.
- Shape: radius 0.25rem (small button), 0.5rem (images), 0.5625rem (main button), 1.94rem and 2rem (panels), full circle.
- Layout: content width 75rem (72.25rem for the sliders), side padding 1.5rem (1rem on phones).

## Screen sizes

Every size is in rem and the root font size follows the screen width, as on the live site.

| Screen width | Layout | Root font size |
|---|---|---|
| 1560px and up | Desktop | 17.33px, fixed |
| 1260–1559px | Desktop, scales like a picture | 14–17.3px (16px at 1440) |
| 992–1259px | Desktop, text stays at 14px, margins and columns narrow | 14px |
| 768–991px | Tablet: "Menu" button, stacked hero, two service columns, two reviews per view | 14px |
| 480–767px | Phone layout, wider cards; two columns for services and team from 600px | 18px |
| up to 479px | Phone layout | about 16.6px at 390, never more than 18px |

The rows from 1260px up and the phone row match the live site. The rows from 480 to 1259px are new (see fix 7).

## How close it is to the live site

Measured with the same screenshot method as the capture (headless Chromium).

**Before the fixes**, the page matched the live site like this:

| Width | Page height, original → replica | Pixels matching |
|---|---|---|
| 1920 | 10004 → 10004 | 99.7% |
| 1440 | 9313 → 9313 | 99.7% |
| 1280 | 8373 → 8373 | 99.7% |
| 992 | 6696 → 6696 | 99.7% |
| 768 | 5375 → 5375 | 99.5% |
| 390 | 11213 → 11213 | 99.0% |

All 11 section heights matched at all six widths, and about 100 elements at 1440 and at 390 matched in position and size to within 0.02px.

**After the fixes:**

- At 1920, 1440, 1280 and 390 the page still matches the live site section by section (1440: every section from Services to Reviews at 99.96–100%). The exceptions are the fixed items: heavier counter numbers, a shorter "Our Latest Posts" section (20–26px, because the 12 remaining cards are less tall than the tallest of 100), and the phone footer line.
- At 992 and 768 the page no longer matches the live site, on purpose: that is the tablet fix.

Checked by script after the fixes: no sideways scrolling at any tested width; menu opens and closes (button, link, outside click, Escape); in-page links land on their section; sliders step by the same distance as the original, stop at the end, follow a mouse drag; the reviews area resizes to the tallest visible review; the subscribe message appears.

Checked by eye only: hover states, and the new layouts at 480, 600, 768, 834, 900, 991, 992, 1024, 1100 and 1259px.

**Re-measured against the live site itself** (fresh screenshots of both, taken on 26 Nov 2026 after the fixes, with the moving logo row frozen in both):

| Width | All sections | Hero (`#AI-Solutions`) |
|---|---|---|
| 1440 | 99.95% | 100.00% |
| 390 | 98.49% | 98.63% |
| 390, replica given the font file Google serves to phones | 99.63% | 100.00% |
| 768 | not comparable: new tablet layout (fix 7) | |

Pixel differences that are not one of the listed fixes:

1. **Phone text edges.** Google Fonts gives phones a different build of Roboto than desktops. The live site therefore uses another font file on phones, while the replica ships the desktop file to everyone. Letter shapes differ by a fraction of a pixel; position and size are identical. This is the whole 98.6% → 100% gap in the phone hero.
2. Photos were re-saved as WebP, which changes fine detail slightly.
3. On the phone layout, two screenshots of the replica are not always identical to each other inside the blurred glass panels (team, process, reviews): some text lines land one pixel higher or lower (99.5% match between two shots). Two screenshots of the live site are identical. I have not found the cause.
4. On the phone layout, the "WHAT WE BUILD" heading and service titles are drawn with a different text-smoothing mode. Position and size are identical. I have not found the cause.
5. The client-logo row moves, so ordinary screenshots never catch it in the same place.

## Every place it differs from the live site

### Fixed on purpose (on request, 26 Nov 2026)

1. **Phone footer** read "© 2024 Company Name. All rights reserved." It now reads "© 2026 Artech Digital. All rights reserved." on every screen size.
2. **Footer links.** The footer logo goes to the home page. The email address was removed from the footer on 22 Dec 2026 (see "No email address on the site"). The postal address under the tagline was removed on 23 Dec 2026 (see "No postal address on the site"). The tagline is plain text (it was a link to nowhere).
3. **Hero down arrow** goes to the next section (it jumped to Contact).
4. **The Contact section's button** ("Book a Strategy Call") scrolls to the booking calendar (it linked to the section it was already in). If you would rather open the Calendly page itself, change its `href` in `index.html`.
5. **Counters** (15+, 50+, 10,000+) now show at weight 900, which the design asked for but the live site never loaded. They look slightly heavier than on the live site.
6. **Logo row on phones** no longer jumps each time it loops.
7. **Tablets and small laptops (480–1259px).** On the live site the whole layout shrinks, so text is 8.5px tall at 768px and about 5px at 480px. Now the text stops shrinking at 14px and the layout adapts, as listed under "Screen sizes". This is new design work, not a copy: please look at it on a tablet.
8. **"Our Latest Posts" shows the 12 newest posts**, not 100. The number is `POSTS_ON_HOME` in `_tools/build.py`. Note: this removes 88 links from the home page to older posts, which may matter for search ranking. The Blog page still lists them.

### Content changed on request

- **About section**: removed on 7 Dec 2026 on request ("Why Artech / Proof, not promises": three paragraphs and the Fiverr Pro and Upwork badges), together with the "About Us" link in the top menu, its styles and the two badge images. The home page now goes from Contact straight to Reviews. To bring it back, see the commit before that date.
- **Reviews figure**: "150+ verified five-star reviews on Upwork and Fiverr" since 7 Dec 2026 (was 120+), changed on request from the launch update list. It appears twice on the home page: the cell at the end of the reviews and the "Track record you can check" row of the comparison table. One older blog post still says 120+ and was left as written.
- **Testimonials**: six, in the `REVIEWS` list in `_tools/build.py`. The first view is David Gurnett, Antoine Harvengt and April Whitson (supplied on 1 Dec 2026) and stays in place; new ones go after them. Karol Djana, Talal Abulshamat and Nicolas Løkken were added on 2 Dec 2026 from the launch checklist, after the site owner confirmed the clients had approved them. Each has a round photo in `assets/img/reviews/` (initials show if a photo is missing) and five stars under the role. For the first three the stars are on request and are not Upwork or Fiverr ratings; the last three come from Fiverr reviews. The six from the live site were added on 1 Dec and removed again on 2 Dec 2026, on request.
- **FAQ section**: the live site's eight questions and answers, between the process section and the booking section. Here it is an accordion; the live site added its own FAQ later as a grid of numbered cards after the reviews. The questions are the `FAQ` list in `_tools/build.py`; the styles are section 18 of `css/styles.css`.
- **Home page copy** was brought up to date on 1 Dec 2026 with the live site as published on 30 Nov 2026: hero, first counter (“8 weeks”), services subtitle and five service texts, team heading, process section and contact heading. The design did not change. The live hero's last sentence, "Projects from $25K.", is left out on request. The home page description and the call to action on blog posts use the same new copy.
- **Second copy sync, 1 Dec 2026.** The live site was published again on 30 Nov 2026 at 22:13 UTC with new copy in almost every section, and the home page now uses it everywhere: page title and description, hero, first counter label, "Trusted by" line, services subtitle and all six service texts, projects subtitle and two project texts (Touchbase AI, Home Show AI), the process section, FAQ, contact heading and button, About, the reviews heading and the "120+ verified five-star reviews" line under the reviews. The process section was rebuilt to carry the new copy, following the live design: five numbered steps with a "You get" line each, then "After launch, we stay" with two cards (`PROCESS` and `AFTER_LAUNCH` in `_tools/build.py`). Not taken from the live site: its team list (it still shows Sabina A and not Mos R.) and the order of its sections. Its six testimonials are not used (added on request on 1 Dec, removed on request on 2 Dec). The call to action on blog posts uses the new contact heading and button text.
- **Contact form** ("Contact Form - Home"), in the Contact section under the booking calendar: Name, Email, "What do you want to build?" and Budget range, all required, then "Send message". It is one glass panel in the site's own style: the question on the left over a blue glow, dark fields on the right that light up in the accent colour when in use (first built with white fields like the footer's; restyled on request). Messages are delivered by Web3Forms (web3forms.com, free up to 250 a month), which emails each one to the inbox its access key was created for, with the subject "Contact Form - Home". The access key is `WEB3FORMS_KEY` in `_tools/build.py` (the first key was added on 1 Dec 2026 and tested; it was replaced the same day by a second key at the site owner's request). If it is ever emptied, nothing is sent and the visitor sees "Something went wrong. Please try again in a moment, or book a call in the calendar above." To send to a different inbox: request a new key at web3forms.com for that address (it arrives in that inbox), put it in `WEB3FORMS_KEY`, run `python _tools/build.py`, and send a test message. The key is made to sit in a web page, so it is not a secret. `js/main.js` (part 5) posts the fields as JSON. Visitors' messages pass through Web3Forms, which is worth a line in the privacy policy. Spam protection in the page: a hidden box that people never tick, and nothing is sent in the first three seconds after the page opens. The styles are in section 11 of `css/styles.css`.
- **Case studies** (added 2 Dec 2026): UrbanView, Athletico, NALO and the AI Insurance Quote Comparison Tool. Each is a Markdown file in `content/projects/<slug>.md` (front matter: `title`, `slug`, `order`, `category`, `client`, `summary`, `cover`, `coverAlt`, `date`; then the text under `##` headings) with its cover in `public/assets/img/projects/<slug>.webp`. `npm run build` turns each into a page at `/projects/<slug>`, lists all of them as cards at `/projects` in `order` (1 first), and puts the three marked `featured: 1`, `2` and `3` on the home page's "Projects" section (the build stops unless exactly three carry it); it also lists the pages in `sitemap.xml`. Since 4 Dec 2026 the home page shows only those three cards, no slider. A card shows the first screenshot (or the cover), then tags read from the text: the category, the build time ("took about 2 months") and the first two short names under `## Stack`. The code is in `scripts/projects/`. A case study can also carry screenshots and a link to the product's own site, both in the front matter: `website: https://…` shows a "Visit …" button under the summary, and `images:` lists screenshots one per line as `- path | alt text | caption`, with the files in `public/assets/img/projects/<slug>/`. The first image leads the page; the rest follow the text. `video: <code> | title | caption` adds a Streamable video (the code ends its streamable.com address); it then leads the page and every screenshot follows the text. The insurance tool carries one (since 4 Dec 2026). `videos:` lists YouTube videos, one per line as `- address | length | caption` (for example `- https://youtu.be/1Y15FS2Nkj0 | 1:06 | Buying a 3D plan and editing it`). Each is shown as a cover picture with a play button and its length; the YouTube player (youtube-nocookie.com) loads only on click (`js/main.js` section 9), and without JavaScript the cover is a link to the video. Since 22 Dec 2026 a click on a case study video opens the player in a large viewer over the page (`.clip-viewer`, a `<dialog>`: Escape, its close button or a click beside the video closes it; `data-clip-viewer` on the cover turns it on), while the videos of the reviews wall and the industry pages still play in the cover's place. A line can end with `| muted` for a video that starts without sound. The first video leads the page with the first screenshot as its cover, so that screenshot is not repeated under the text; further videos follow the text in a centred row. Two more parts may follow the caption, in any order: the video's size when it is not 16:9 (`1280x582`, or `576x1280` for a phone recording, which gets a narrow upright box) and a cover image of its own in `public/assets/img/projects/<slug>/`; every video after the first needs its own cover. `video` and `videos` cannot be used together. Added on 7 Dec 2026 with unlisted videos from the Artech Digital YouTube channel, matched by their titles; nine are shown: Psychology Today, Intent2Lead (three: the web platform, and two phone recordings whose covers are frames cut from the videos), UrbanView, NALO, MediFlow AI, Athletico and Happy Diab ("AI Medical Assistant", the one match not made by name). A tenth, "AI Agent Follow Up Automation SOP" (youtu.be/p4uRAUyTLFY), was first placed on Touchbase AI and removed the same day on request: it shows something else, so it is on no page. The build checks that each file exists and has alt text, and warns about a missing caption, a file that is not WebP, or one over 200 KB (the first: 300 KB). UrbanView, NALO and the insurance tool have screenshots; UrbanView and NALO link to their sites. The text of the four was taken unchanged from the supplied Word files; the card summaries and category tags were written for the site. **The 22 older project pages were moved here on 2 Dec 2026** from the Webflow site, each at its old address (for example `/projects/intent2lead---leadership-platform`) with its text unchanged. Their files carry `moved: true`, which allows the old spelling of the address (repeated hyphens), a link starting with `http://` and images without captions, ; `minutes:` keeps the reading time the old page showed. Their cover is the card image in `assets/img/projects/`. Carried over: the first image of each page and the real screenshots (40 images); in two of them personal details that showed on the old site are blurred (a name, email address and phone number on the MediFlow dashboard, an account name in the Psychology Today "Add New Profile" window). Not carried over: the stock pictures the old pages repeated, monitor mock-ups that only repeat the first screenshot, and one "view live site" link that answers "not found" (Touchbase AI). One summary was written new because the old one was a placeholder (the legal services platform); it is also set for that card in `_tools/build.py`.
- **Industry tags on `/projects`** (added 7 Dec 2026, on request): a row of tags above the grid, one per `category` in the front matter of the case studies plus "All", each with its number of case studies. A tag shows only that industry; "All" or the same tag again shows every one. The choice is kept in the address (`/projects?industry=law`). Built in `scripts/projects/pages.mjs` (`industryFilter`), run by `js/blog.js` section 3; the row is hidden without JavaScript. On the same day twelve case studies that carried the category "SaaS" (a product type, not an industry) were given an industry, approved by the user: Medical, Law, Sales, Finance, Marketplace, Manufacturing, Coaching, Emergency Training and Research. Sovereign Memory Stack has no clear industry and keeps "SaaS". Change the `category` of a case study to move it to another tag.
- **Tags on blog posts** (added 23 Dec 2026, on request): every post has a tag. It shows as a small label on the post's card (blog list and home page, before the date) and under the post's text. The 46 articles from the old blog are tagged `Technical`. Each of the founder's posts has one topic tag: where his LinkedIn graphic carries a topic label in its top right corner ("BEFORE YOU BUILD", "AI-BUILT APPS", "IDEA STAGE", "PRODUCT MARKET FIT", "AFTER LAUNCH"), the tag is that label in sentence case; the other posts got the closest of these, and the post about server bills got `Infrastructure costs`. Only the first tag in `tags` shows on the card (`postCard` in `scripts/blog/pages.mjs`, style `.post-card__tag`). Give a new post one of the tags already in use before making a new one.
- **Text pages** (`/privacy`): a Markdown file in `content/pages/<slug>.md` with `title`, `slug` and `description`; the code is in `scripts/pages/`. The privacy policy was moved from the Webflow site with its text unchanged.
- **Industry pages** (added 2 Dec 2026, task 2 of the launch checklist). One Markdown file per page in `content/industries/<slug>.md`, built into `/industries/<slug>` by `scripts/industries/`. The copy was carried over unchanged from the Notion page "Vertical Landing Pages - Copy for SEO and GEO". Every page uses one template: hero, the problem, what we build, how it works, a real project, how we work, FAQ, call to action, two more industries. A page's `status` decides who sees it:
  - `review`: built and reachable by its address, but hidden from search engines (`noindex`) and the sitemap. A note at the top says so, and every missing fact, written in `[SQUARE BRACKETS]`, is highlighted. While the site is on its preview address (anything but artech-digital.com) the "Industries" menu also lists review pages, each marked "Draft", so the team can reach them; once the site is served from artech-digital.com the menu lists published pages only, with no setting to change. The five December pages (insurance-brokers, healthcare, coaches-and-consultants, sports-video-analysis, law-firms) were in this state until they were published on 2 Dec 2026.
  - `published`: public. It joins the sitemap and an "Industries" item appears in the top menu listing the published pages; a case study links to the industry page built on it. **The build refuses to publish a page that still has `[SQUARE BRACKETS]`**, as the SOP requires.
  - `waiting`: not built on the live site at all (construction waits for NALO to launch, real-estate for the NDA check and the client's OK). `npm run build:drafts` builds them locally.

  **Published on 2 Dec 2026, at the site owner's request, with facts still missing.** Because a page cannot be public with a bracket in it, the 17 open items were taken out of the five pages, never filled in or reworded: four screenshot slots, five FAQ questions that had no answer, the client quotes and names awaiting approval, one status line, and one "how it works" step that ended in a missing fact. Each is listed, page by page, in `content/industries/_open-facts.md` (files starting with `_` are not built), so it can be put back when the answer arrives. Until then each page has four FAQ questions (the SOP asks for five to seven) and no screenshots.

  To publish a page: fill in or remove every bracket in its file, get Artur's approval, set `status: published`, push. Images go in `public/assets/img/industries/<slug>/` and are named in the front matter: `heroImage` + `heroAlt`, `stepsImage` + `stepsAlt` + `stepsCaption`, `projectImage` + `projectAlt` + `projectCaption`, `shareImage` + `shareAlt`; the build warns about a missing caption, a file that is not WebP, or one over 200 KB (hero 300 KB). A client's own words can stand under "A real project" (added 7 Dec 2026, first on the insurance page): `quote`, `quoteName`, `quoteRole`, `quotePhoto`, and for a video testimonial `video` (the code at the end of its streamable.com address), `videoLength` (`1:09`) and `videoCover` (a 16:9 picture); a video needs the quote too, as its text for people who cannot play it, and both go up only with the client's approval. The video shows as a cover with a play button and the Streamable player loads on click (`js/main.js` section 9, `.clip` in the stylesheet); the home page's first review uses the same piece (`video` in `REVIEWS`, `_tools/build.py`). Each page carries Service and FAQ data for search engines; a question whose answer is still missing is left out of that data. The build also warns when a title is over 60 characters or a description over 155 (three of the copy doc's titles are). The address prefix and the menu word are `BASE_PATH` and `MENU_LABEL` at the top of `scripts/industries/industries.mjs`: the SOP has not yet settled between `/industries/` and `/solutions/`. "How we work" on pages 2 to 7 uses the page's own wording for the first one or two steps and the home page's wording for the rest, as the copy doc asks. One name is not linked on purpose: the law firm chatbot, whose project page address names the firm.
- **Service pages** (added 8 Dec 2026, week 2 of the SEO/GEO 90-day plan). A page that is not about one industry but uses the industry page layout goes in `content/services/<slug>.md`. It has the same blocks, the same `status` rules and the same Service and FAQ data as an industry page, with three differences: it is served from the site root (`/<slug>`), the "Industries" menu does not list it, and its `related` names industry pages. `kicker` in the front matter is the small label above the heading (an industry page shows its name there). Images go in `public/assets/img/services/<slug>/`. A slug that is already the address of another part of the site (`blog`, `projects`, `industries`, a text page) stops the build. The code is the industry code: `loadIndustries` is called a second time in `scripts/build.mjs` with `kind: 'services'`. The first page is `/ai-mvp-development` ("Turn Your Industry Expertise Into an AI Product"), in `review` until Artur approves it, and no page links to it yet. Every fact on it is already public on the home page, an industry page or a case study. It names no price: Artur's rule (9 Dec 2026) is that the site does not state prices, because a price depends on the scope and the modules, so its cost question answers with how the estimate is made.
- **Company pages: `/about` and `/contact`** (added 8 Dec 2026, week 2 of the SEO/GEO 90-day plan). Two more files in `content/pages/`, with `layout: company` in the front matter: a wide page with a hero, built from sections. How the text is written is at the top of `scripts/pages/company.mjs`: a `## heading` with paragraphs is a text section; a `## heading` with only `- **Lead.** text` bullets is a row of cards; `<!-- company details -->` under a heading is the LinkedIn card (the company's page and the founder's profile), taken from `scripts/blog/config.mjs`; `<!-- home: team -->` and `<!-- home: contact -->` show the home page's own team section and its booking calendar with the message form, copied at build time, so a change on the home page reaches these pages too; `## Final call to action` is the closing panel. A message sent from `/contact` has the subject "Contact Form - /contact", so it can be told from one sent on the home page. Each page tells search engines what it is (`schema: AboutPage` or `ContactPage`, with the company's full details). Pages in `content/pages/` now have a `status`: `review` hides the page from search engines and the sitemap and shows the reviewers' note; no status means public, as `/privacy` is. Both new pages are in `review` until Artur approves them. To publish one: fill in or remove every `[SQUARE BRACKET]` (the build refuses otherwise; none is left since Artur gave the founding year, 2023, on 9 Dec 2026), set `status: published`, push. A public page with `footer: About` gets a link with that word in the footer of every page, next to "Privacy Policy", and joins the sitemap; "Book a Strategy Call" on `/about` then leads to `/contact`. Every fact on `/about` is already on the home page or in a case study. The top menu is unchanged: "Contact" there still goes to the calendar on the home page.
- **No email address on the site** (22 Dec 2026, on request). Both addresses were taken out: the company address (footer of every page, the Email card on `/contact`, the two forms' error messages, the company data for search engines and `llms.txt`) and the older address in section 10 of the privacy policy. Visitors reach us through the booking calendar, the message form and the subscribe form; these still arrive in the same inbox, because the Web3Forms key decides the inbox and the address is not in the page. `COMPANY` in `scripts/blog/config.mjs` has no `email` any more. To check after a build: search `dist/` for `@artech-digital.com`, `@gmail.com` and `mailto:`; there should be no match.
- **No postal address on the site** (23 Dec 2026, on request). The company's street address was taken out everywhere: the footer of every page (`_tools/build.py`), the Address card on `/about` and `/contact` (`details` in `scripts/pages/company.mjs`), the company data for search engines on the home page, `/about` and `/contact` (`companyData` in `scripts/blog/pages.mjs`) and `llms.txt` (`scripts/llms.mjs`). `COMPANY` in `scripts/blog/config.mjs` no longer holds an address. The company details section now has one card, LinkedIn, and a single card sits in the middle under its heading (`.company-details > :only-child`). Do not add the address back without being asked.
- **Icons and product pictures on these pages** (added 9 Dec 2026, asked for by Artur). A card on an industry, service or company page can carry a small icon: write its name in curly brackets before the lead, `- {compass} **Discovery first.** text`. The names and drawings are in `scripts/industries/icons.mjs` (Feather icons, MIT licence); a name that is not there stops the build. The LinkedIn card gets its icon by itself. A product screenshot is written as a Markdown picture, `![what it shows](/assets/img/…)`: under "Real projects" on a service or industry page it goes on its own line above its paragraph, and paragraphs written so stand side by side as picture cards; on a company page a `## heading` with only `- ![what it shows](/assets/img/…) **Name.** text` bullets is a row of the same cards. A service page may also name a case study's picture as its `heroImage`, with `heroCaption` for the line under it. Use only pictures a case study on the site already shows, and none that shows a price.
- **The "How it works in practice" steps are a timeline, and these pages move like the home page** (9 Dec 2026, on request). The numbered steps on a service or industry page used to be boxes with a dashed amber outline, which read as a placeholder (the reviewers' note uses the same outline) and did not show that one step leads to the next. Each step is now a numbered node (`01`, `02`, in lime) with its sentence, and a thin line joins it to the next one: in one row on a wide screen when a page has two to four steps, top to bottom on a tablet or a phone. The page files did not change; `steps()` in `scripts/industries/pages.mjs` writes the new markup. Motion uses the site's own rules (section 21 of the stylesheet), nothing new: the hero of an industry, service or company page arrives line by line like the home hero; the timeline plays once when it scrolls into view (steps in order, 120ms apart, each line drawing to the next step); picture cards, the long text of a company page, the screenshot under the steps and the closing panel rise in as the other blocks do; a card's icon and a step's number tint under the pointer. Nothing loops, nothing is hidden without JavaScript, and visitors who ask for reduced motion see everything in place at once.
- **Team.** "Sabina A, Head Of Delivery" is removed and **"Mos R., FullStack Automation Engineer/VA"** is added, so there are still eight cards. The order was set by the site owner: left column Artur A, Kristina D, Dmytro Z, Dmitry S; right column Dmitry K, Tony B, Mosh H, Mos R. (Kristina D took Sabina's place and the right column moved up one row.) On phones the cards run top to bottom in row order. The new photo was prepared to match the others: the background was rebuilt to the same blue-to-purple gradient (the supplied photo had a duller gradient with a dark patch) and it was cropped to the same 865 × 817 shape. All of this is recorded in `TEAM_REMOVED`, `TEAM_ADDED` and `TEAM_ORDER` in `_tools/build.py`.
- **Team, new design (7 Dec 2026, from a reference the user sent).** Heading "The team you get: eight people, no subcontractors, no bench." with the intro under it; Artur Abdullin in a wide card of his own (photo, full name, "Founder & Managing Director", one line about him, LinkedIn link at the right); the other seven as a row of cards, names written "Dmitry K.". Their photos are re-framed copies (`*-card.webp`, made by `portrait()` from the `TEAM_FRAME` numbers) so that every head has the same size and sits at the same height, and each card shows its photo whole; Kristina D's photo is a close-up and is shown as it is. Artur's photo in his wide card is framed the same way and is exactly as large as the photos in the cards under it (the CSS works its width out from the grid's columns). Text and order are `TEAM_LEAD`, `TEAM_ROLE`, `TEAM_INTRO` and `TEAM_ORDER` in `_tools/build.py`. The LinkedIn link is written by `scripts/build.mjs` (`withFounderLink`) from `FOUNDER.linkedin` in `scripts/blog/config.mjs` (set to `https://www.linkedin.com/in/artech-digital` on 7 Dec 2026); a click anywhere on Artur's card opens it in a new tab, and his name on post pages links to it too. While the address is empty the card has no link. "Ex-engineer at Google and NGINX/F5" is the reference’s wording and needs Artur’s approval.
- **Section order (7 Dec 2026, the site owner's list).** Top to bottom: header and hero, client logos, results ("Shipped, not slides"), case studies, reviews, who we work with, how we work, why us, free tools, FAQ, strategy call, footer. Three sections the list does not name are kept where they fit: "What we build" after "Who we work with"; the team before the comparison table (together they are "Why us"); the latest posts between the free tools and the FAQ. The free tools used to sit inside the strategy call section and are a section of their own now (`.tools-section`). The order is the order of the sections in the page template in `_tools/build.py`.
- **Backgrounds and spacing after the reorder (7 Dec 2026, on request).** With the sections in a new order, the blue lights behind Reviews, What we build, How we work, the team and the FAQ were cut off in a straight line where one section met the next, and the dots behind "Who we work with" started and stopped in a line too. Now every backdrop spans its whole section and fades to plain navy before the section's top and bottom edge (`--backdrop-fade` and `--backdrop-mask` in part 20 of `css/styles.css`), and the dots fade toward every edge like the hero grid (`.audience::before`). The lights sit inside their sections (`.glow--services-*`, `.glow--process-*`, `.glow--team`); the two olive lights that were already hidden are gone from the markup. Spacing: every section has the same space above and below (the comparison table and the free tools used to sit closer to the section before them), and every section header has the same gap to its content. The team section has the same header as the others: the label "The team" and the title in the shared size. The intro lines under the team, comparison and free tools titles have the colour and weight of the other intros. `DESIGN-SYSTEM.md` ("Texture and imagery") lists the backdrop of each section.

### Changed for speed, privacy or access

9. **Images re-saved.** Blog and project covers and team photos are WebP. Logos, icons and the hero image are the original files.
10. **Slider cover images load only when needed.** Every other image loads with the page, as on the live site. (An earlier version also delayed the team photos, icons and badges. They take no room until loaded, so the page grew while scrolling and menu links such as "Reviews" stopped up to 550px short. Fixed.)
11. **Roboto is served from this folder**, not from Google Fonts. Rubik is not loaded because no text uses it.
12. **No third-party scripts.** Webflow, jQuery, Swiper, Waypoints, counterUp and typed.js are replaced by about 200 lines in `js/main.js`.
13. **Google Analytics (G-P224QRCRFW) loads only on artech-digital.com** (last part of `js/main.js`), so preview addresses send nothing. A booking made in the Calendly calendar is sent as the event `calendly_booking`; mark it as a key event in Google Analytics to count it as a conversion. Ahrefs Web Analytics (added 14 Dec 2026) is loaded in the same place and by the same rule; its key is `AHREFS_KEY` in `js/main.js`.
14. **Calendly** is a plain embedded frame that loads when the visitor scrolls near it, instead of Calendly's own script at page load. Same booking page, same 800px height.
15. **Subscribe form** (connected on 7 Dec 2026, on request; until then it sent nothing and still said thank you). "Join" now posts the address to Web3Forms with the contact form's access key (`SUBSCRIBE_HIDDEN` in `_tools/build.py`, `js/main.js` part 4), which emails each sign-up to the same inbox with the subject "Subscribe - Footer". This is not a mailing list: the addresses have to be copied from those emails, and a mailing-list service can replace it later. The field is required, the button reads "Joining…" while sending, and the form has the contact form's spam protection (hidden box, three-second wait). On success the field gives way to "Thank you! Your submission has been received!" in the site's own style (it was Webflow's grey box); on failure a line asking to try again shows and the typed address stays. The footer is shared, so this holds on every page.
16. **Slider arrows are real buttons**, so they work with the keyboard. They look the same.
17. **Image descriptions added** for screen readers. Not visible.
18. **The logo row pauses** for visitors whose device asks for reduced motion.

### Rebuilt by hand, so behaviour may differ in detail

19. **Sliders.** Step size, gaps, end stop, drag and review height match. Swiper's drag "feel" (momentum, rubber-band strength) is approximated.
20. **Menu drop-down.** Slides in from the right in 0.4s like the original. At 390px it matches the live site's menu-open screenshot.
21. **Smooth scrolling** for in-page links uses the browser's built-in behaviour, so speed and easing differ slightly from Webflow's.

### Outside this build

22. The old blog's 114 articles are not part of this folder; their addresses are forwarded to the old site.
23. The earlier research notes chose Next.js + Tailwind for the rebuild. This build is plain HTML, CSS and JavaScript, as the brief for this task asked.
24. Only Chromium was measured. The custom scrollbar and the frosted-glass blur depend on the browser, as they do on the live site.

## Re-running the checks (optional)

These check the home page against the live-site capture. The blog has its own safety checks inside `npm run build`.

Needs Python with Pillow, Node with `playwright-core` (`npm install playwright-core`, or set `PLAYWRIGHT_CORE` to the path of an existing copy), and the `site-research` capture folder placed next to this one. The capture is not in this repository (about 1.4 GB).

```
python _tools/extract.py           # captured page -> home-data.json
python _tools/build.py --debug     # index.html with measuring hooks
node _tools/measure.mjs wide-1920 desktop-1440 laptop-1280 mobile-390
node _tools/measure.mjs w768 w992  # any other width: w<pixels>
python _tools/diff.py desktop-1440 mobile-390
node _tools/states.mjs             # menu, sliders, hover, form
python _tools/build.py             # final index.html, no hooks
```
