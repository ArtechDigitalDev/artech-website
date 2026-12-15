"""Builds the replica's index.html and asset folder.

    python _tools/extract.py     # read the captured page -> home-data.json
    python _tools/build.py       # copy/optimise assets, write index.html

Repeating blocks (22 project cards, 100 post cards, 12 logos x 3) come from
home-data.json; everything else is written out below by hand. The output is a
plain static page: once index.html exists, this script is not needed to run it.
"""
import json, math, os, re, shutil, sys
from html import escape
from urllib.parse import unquote
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
RESEARCH = os.path.join(os.path.dirname(OUT), 'site-research')
IMG = os.path.join(OUT, 'assets', 'img')
DEBUG = '--debug' in sys.argv        # adds data-o="<original selector>" hooks for the measuring script

data = json.load(open(os.path.join(HERE, 'home-data.json'), encoding='utf-8'))
manifest = {unquote(m['url']): m['file'] for m in json.load(open(os.path.join(RESEARCH, 'data', 'assets-manifest.json'), encoding='utf-8'))}
for m in json.load(open(os.path.join(RESEARCH, 'data', 'images.json'), encoding='utf-8')):
    manifest.setdefault(unquote(m['src']), m['local'])
CDN = 'https://cdn.prod.website-files.com/662900dde231ae49b618dda8/'

def local(url):
    return os.path.join(RESEARCH, manifest[unquote(url)])

def slug(s):
    return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')

def copy(url, name):
    """Copy a small asset unchanged. Returns (relative path, width, height)."""
    dst = os.path.join(IMG, name)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if not os.path.exists(dst):
        shutil.copyfile(local(url), dst)
    if name.endswith('.svg'):
        s = open(dst, encoding='utf-8').read(600)
        w, h = re.search(r'width="([\d.]+)', s), re.search(r'height="([\d.]+)', s)
        size = (int(float(w.group(1))), int(float(h.group(1)))) if w and h else (0, 0)
    else:
        size = Image.open(dst).size
    return 'assets/img/' + name, size[0], size[1]

def webp(url, name, max_w=None, max_h=None, q=82):
    """Re-save a large photo as WebP, never upscaling. Returns (relative path, width, height)."""
    dst = os.path.join(IMG, name)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if not os.path.exists(dst):
        im = Image.open(local(url))
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        w, h = im.size
        k = min((max_w or w) / w, (max_h or h) / h, 1)
        if k < 1:
            im = im.resize((round(w * k), round(h * k)), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=q, method=6)
    w, h = Image.open(dst).size
    return 'assets/img/' + name, w, h

def o(key):
    return f' data-o="{key}"' if DEBUG else ''

def img(src, w, h, cls, alt='', lazy=False, key=None):
    # lazy is only safe where the stylesheet fixes the box (slider covers, backdrop). Images sized by
    # their own file would take no room until loaded and make the page grow under the visitor.
    extra = ' loading="lazy" decoding="async"' if lazy else ''
    return f'<img class="{cls}" src="{src}" width="{w}" height="{h}" alt="{escape(alt)}"{extra}{o(key) if key else ""}>'

# ---------------------------------------------------------------- assets
ui = {
    'logo': copy(data['misc']['logo'], 'logo.avif'),
    'hero': copy(data['misc']['hero'], 'hero.avif'),
    'arrow': copy(data['misc']['arrow'], 'icons/arrow-down.svg'),
    'chevron': copy(data['misc']['chevron'], 'icons/chevron-right.svg'),
    'stars': copy(data['misc']['stars'], 'icons/stars.svg'),
    'about_bg': copy(data['misc']['about_bg'], 'about-bg.avif'),
    'card_bg': copy(data['service_bg'], 'card-bg.avif'),
}
copy(CDN + '68791f69b96dea907465a877_left-arrow.avif', 'icons/slider-prev.avif')
copy(CDN + '687918e0f803033a043c0f4f_right-arrow.png', 'icons/slider-next.png')

# Favicon and fonts were captured into the earlier wireframe folder, not site-research.
WIREFRAME = os.path.join(os.path.dirname(OUT), 'wireframe', 'assets')
for src, dst in [('img/662900dee231ae49b618de46_3222.png', 'img/favicon.png'),
                 ('img/662900dee231ae49b618de47_circle.png', 'img/apple-touch-icon.png'),
                 ('fonts/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2', 'fonts/roboto-latin.woff2'),
                 ('fonts/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3KUBGEe.woff2', 'fonts/roboto-latin-ext.woff2')]:
    os.makedirs(os.path.dirname(os.path.join(OUT, 'assets', dst)), exist_ok=True)
    if not os.path.exists(os.path.join(OUT, 'assets', dst)):
        shutil.copyfile(os.path.join(WIREFRAME, src), os.path.join(OUT, 'assets', dst))

# Client logos: file name, alt text. The number is the size class the original gives each logo.
BRAND_NAMES = ['accuhealth', 'bevager', 'luxe-places', 'zultys', 'jc-undertaking', 'market-hero',
               'happy-diab', 'client-8', 'client-9', 'client-10', 'ice', 'lorenzon']
BRAND_ALT = ['Accuhealth', 'Bevager', 'Luxe Places', 'Zultys', 'JC Undertaking', 'Market Hero',
             'Happy Diab', '', '', '', 'ICE', 'Lorenzon']
brands = []
for b, name, alt in zip(data['brands'], BRAND_NAMES, BRAND_ALT):
    ext = os.path.splitext(unquote(b['src']))[1]
    brands.append((copy(b['src'], f'brands/{name}{ext}'), b['n'], alt))
# Logos added after the live site was copied, newest first and ahead of the others (user's request, 2026-12-04).
# NALO, UK Credit Insurance Brokers and UrbanView were enhanced from screenshots; Intent2Lead was redrawn as
# vectors from a small screenshot, and Atlético Intelligence is a logo we made for that product. Sources,
# enhanced PNGs and the drawing script (make_logos.py) are in "H:\Artech Website\Logo sources".
brands[:0] = [(('assets/img/brands/' + file, w, h), n, alt) for file, w, h, n, alt in [
    ('atletico-intelligence.svg', 212, 64, 17, 'Atlético Intelligence'),
    ('intent2lead.svg', 367, 64, 16, 'Intent2Lead'),
    ('urbanview.webp', 548, 82, 15, 'UrbanView'),
    ('uk-credit-insurance-brokers.webp', 520, 128, 14, 'UK Credit Insurance Brokers'),
    ('nalo.svg', 310, 40, 13, 'NALO')]]

# "Shipped, not slides": every number comes from a case study in content/projects/ (checked 4 Dec 2026).
# Number, what it means, who it was for, link. The case-study count is read from the folder, so it stays true.
PROJECTS_DIR = os.path.join(OUT, 'content', 'projects')
CASE_STUDIES = sum(1 for f in os.listdir(PROJECTS_DIR) if f.endswith('.md') and not f.startswith('_')
                   and 'draft: true' not in open(os.path.join(PROJECTS_DIR, f), encoding='utf-8').read(2000))
def number_words(n):
    """26 -> 'twenty-six' (for headings; up to 99)."""
    ones = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
    tens = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()
    if n < 20: return ones[n]
    if n < 100: return tens[n // 10 - 2] + ('' if n % 10 == 0 else '-' + ones[n % 10])
    return str(n)
PROOF = [
    ('40 → 2 min', 'to build a client-ready quote comparison that a broker used to build by hand', 'UK credit insurance brokerage · quote comparison tool', '/projects/ai-insurance-quote-comparison-tool'),
    ('560M', 'items in the product database behind an AI listing agent, built in 2.5 months', 'Home Show AI · marketplace', '/projects/ai-listing-agent-and-chatbot---home-show-ai'),
    ('+50%', 'more deals closed since we moved our own sales follow-up onto Touchbase AI', 'Touchbase AI · our own SaaS', '/projects/follow-up-agent'),
    (str(CASE_STUDIES), 'documented case studies across health, law, SaaS, real estate and more', 'All on this site, with the timeline of each build', '#Projects'),
]
# Copy updates made on www.artech-digital.com after the 26 Nov 2026 capture. The texts below are the
# live version published on 30 Nov 2026 at 22:13 UTC.
SERVICE_TEXT = {
    'Product Discovery & Roadmap': 'Your first step. You get requirements, wireframes, architecture and a clear estimate before any development starts.',
    'MVP Design & Development': 'We prove the core feature first. Then we build the full product around it.',
    'AI Product Development': 'AI that works on your knowledge and your rules. Not a ChatGPT wrapper.',
    'Launch & Growth Support': 'Payments, legal pages, analytics and onboarding set up, ready for your first paying users.',
    'Client Portals & Internal Tools': 'Hours of manual work replaced by one tool your team uses every day.',
    'Technical Partner for Founders': "Every technical question handled, from your domain to your marketing team's requests. No CTO needed.",
}
PROJECT_TEXT = {
    'Touchbase AI - AI Follow-Up Automation SaaS': 'Our own AI follow-up SaaS. Since we moved our sales onto it, we close 50% more deals - every lead gets a personalized email/SMS cadence, with zero manual sequencing.',
    'Home Show AI - AI Listing Agent and Chatbot': 'AI listing assistant that builds a full product listing from a photo or video - cutting listing creation time by 90% for Home Show marketplace sellers.',
}
assert set(SERVICE_TEXT) <= {s['title'] for s in data['services']} and set(PROJECT_TEXT) <= {p['title'] for p in data['projects']}
for s in data['services']:
    s['text'] = SERVICE_TEXT.get(s['title'], s['text'])
for p in data['projects']:
    p['text'] = PROJECT_TEXT.get(p['title'], p['text'])
service_icons = [copy(s['icon'], f'icons/service-{i + 1}.svg') for i, s in enumerate(data['services'])]

# Process ("pipeline"): since 4 Dec 2026 the wording and design follow a reference the user supplied, word for
# word, in the site's font and colours. It replaces the live site's five steps + "After launch, we stay".
# The banner names a price and the cells make claims (timings, investor intros, first 100 customers) that
# the launch checklist says Artur must approve before going live.
# Audience ("Built for three kinds of teams"): added 4 Dec 2026 from a reference the user supplied, word for
# word. "Blueprint Sprint" is the reference's offer name (the process calls stage 01 "Blueprint"); it needs
# Artur's approval like the process banner.
AUDIENCE_KICKER = 'Who we work with'
AUDIENCE_TITLE = 'Built for three kinds of teams'
AUDIENCE = [
    # title, text, link text, link
    ('Founders with a validated idea and no CTO', 'You know the problem and the customer. We become your product, design and engineering team - and tell you plainly what to build first and what to skip.', 'Start with a Blueprint Sprint', '#Contact'),
    ('SaaS companies adding AI to an existing product', 'You have users and a roadmap. We ship the AI feature - assistant, RAG, document automation - inside your stack, without rebuilding what already works.', 'See AI product work', '/projects'),
    ('Operations-heavy businesses drowning in manual work', 'Intake, quoting, bidding, follow-ups, reports. We turn repeated human work into agents and internal tools your team actually uses.', 'See automation work', '/projects'),
]
PROCESS_KICKER = 'How we work'
PROCESS_TITLE = 'We don’t stop at “it works.” We stay until it sells and raises.'
PROCESS_INTRO = 'Most agencies hand over code and leave. We stay through the stages where products actually die - finding fit, getting to market and getting funded.'
PROCESS = [
    # when, title, text, outcome, highlighted (the stages under the Ongoing Partnership)
    ('Weeks 1–2', 'Blueprint', 'Business and product requirements, clickable prototype, architecture and budget.', 'a plan you can fund', False),
    ('Weeks 3–12', 'MVP build', 'Production-ready product with the features that matter first. Weekly demos.', 'a live product', False),
    ('Months 3–6', 'Product-market fit', 'Usage analytics, user interviews, retention and activation metrics; rapid iteration on what the data says.', 'users who come back', True),
    ('In parallel', 'Go-to-market', 'Positioning and pricing, channel tests, landing pages, outbound and paid campaigns, first 100 customers.', 'a repeatable channel', True),
    ('When ready', 'Fundraising support', 'Pitch deck and data room, technical due-diligence answers, metrics narrative and investor intros from our network.', 'a round you can close', True),
]
PROCESS_BANNER = 'Stages 03–05 run under the Ongoing Partnership - from $3,000 / mo, with the same team that built the product.'
PROCESS_BUTTON = 'Talk about the full journey'

# Comparison table ("Why not just hire a freelancer?"): added 4 Dec 2026 from a reference the user supplied,
# its words kept except the case-study count, which is read from content/projects (the reference said 22).
# 150+ reviews (120+ until 7 Dec 2026) and 96%+ JSS are already on the site; the rest (team roles, "fixed price per phase") is the
# reference's claim and needs Artur's approval like the process banner.
COMPARE_KICKER = 'Comparison'
COMPARE_TITLE = 'You could. Here’s what changes when you don’t.'
COMPARE_SUB = 'Why not just hire a freelancer?'
# Decoration for the "150+ reviews" cell: an original ivy vine hanging from the top (drawn by
# "Logo sources/make_ivy.py", inspired by a reference picture the user sent). Colours and the grow-in are in CSS.
IVY_SVG = '<svg class="ivy" viewBox="0 0 400 360" aria-hidden="true" focusable="false"><defs><g id="ivy-leaf"><path class="ivy__stalk" d="M0,0 V-12"/><g transform="translate(0,-12)"><path class="ivy__light" d="M0,-6 C10,2 26,4 34,-4 C36,-12 34,-18 30,-22 C44,-26 56,-36 58,-46 C46,-52 34,-52 26,-56 C26,-76 12,-90 0,-100 C-12,-90 -26,-76 -26,-56 C-34,-52 -46,-52 -58,-46 C-56,-36 -44,-26 -30,-22 C-34,-18 -36,-12 -34,-4 C-26,4 -10,2 0,-6Z"/><path class="ivy__dark" d="M0,-6 C10,2 26,4 34,-4 C36,-12 34,-18 30,-22 C44,-26 56,-36 58,-46 C46,-52 34,-52 26,-56 C26,-76 12,-90 0,-100Z"/><path class="ivy__vein" d="M0,-4 V-88 M0,-34 L48,-45 M0,-34 L-48,-45 M0,-14 L28,-5 M0,-14 L-28,-5"/></g></g><linearGradient id="ivy-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".42" stop-color="#fff"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="ivy-mask"><rect width="400" height="360" fill="url(#ivy-fade)"/></mask></defs><g mask="url(#ivy-mask)"><path class="ivy__stem" pathLength="1" d="M300,-6 C288,40 318,72 304,114 S278,174 294,216 S310,262 292,312"/><path class="ivy__stem ivy__stem--branch" pathLength="1" d="M300,-4 C270,22 236,8 204,24 S146,50 112,40 S70,30 50,56"/><path class="ivy__tendril" d="M304,94 c12,-6 24,2 20,13 c-3,8 -14,8 -15,1 c-1,-5 5,-7 8,-3"/><path class="ivy__tendril" d="M290,190 c-13,-3 -23,7 -18,17 c4,7 14,6 14,-1 c0,-5 -6,-6 -8,-2"/><path class="ivy__tendril" d="M180,34 c-2,12 8,20 17,14 c6,-5 3,-13 -3,-12 c-4,1 -4,6 0,7"/><g class="ivy__leaf" style="--d:314ms"><use href="#ivy-leaf" transform="translate(298,20) rotate(-50) scale(0.92)"/></g><g class="ivy__leaf ivy__leaf--deep" style="--d:436ms"><use href="#ivy-leaf" transform="translate(304,58) rotate(62) scale(0.84)"/></g><g class="ivy__leaf" style="--d:583ms"><use href="#ivy-leaf" transform="translate(304,104) rotate(-70) scale(0.78)"/></g><g class="ivy__leaf" style="--d:718ms"><use href="#ivy-leaf" transform="translate(292,146) rotate(76) scale(0.68)"/></g><g class="ivy__leaf ivy__leaf--deep" style="--d:853ms"><use href="#ivy-leaf" transform="translate(288,188) rotate(-62) scale(0.58)"/></g><g class="ivy__leaf" style="--d:986ms"><use href="#ivy-leaf" transform="translate(298,230) rotate(70) scale(0.5)"/></g><g class="ivy__leaf" style="--d:1114ms"><use href="#ivy-leaf" transform="translate(296,270) rotate(-36) scale(0.42)"/></g><g class="ivy__leaf ivy__leaf--deep" style="--d:1236ms"><use href="#ivy-leaf" transform="translate(292,308) rotate(160) scale(0.34)"/></g><g class="ivy__leaf" style="--d:411ms"><use href="#ivy-leaf" transform="translate(252,15) rotate(172) scale(0.66)"/></g><g class="ivy__leaf" style="--d:486ms"><use href="#ivy-leaf" transform="translate(228,16) rotate(-18) scale(0.42)"/></g><g class="ivy__leaf ivy__leaf--deep" style="--d:567ms"><use href="#ivy-leaf" transform="translate(204,25) rotate(196) scale(0.6)"/></g><g class="ivy__leaf" style="--d:726ms"><use href="#ivy-leaf" transform="translate(158,44) rotate(166) scale(0.54)"/></g><g class="ivy__leaf" style="--d:795ms"><use href="#ivy-leaf" transform="translate(136,46) rotate(16) scale(0.36)"/></g><g class="ivy__leaf ivy__leaf--deep" style="--d:865ms"><use href="#ivy-leaf" transform="translate(112,40) rotate(192) scale(0.48)"/></g><g class="ivy__leaf" style="--d:982ms"><use href="#ivy-leaf" transform="translate(74,36) rotate(168) scale(0.4)"/></g><g class="ivy__leaf" style="--d:1070ms"><use href="#ivy-leaf" transform="translate(50,56) rotate(204) scale(0.32)"/></g></g></svg>'

COMPARE_COLS = ('What you compare', 'Freelancer', 'In-house hire', 'Artech Digital')
COMPARE = [
    ('Who you get', 'One generalist', 'One senior engineer, 3–6 months to hire', 'PM, architect, ML engineer, designer, BA - from day one'),
    ('Time to production', 'Depends on availability', 'Hiring + ramp-up first', 'Typically ~2 months (see case studies)'),
    ('Scope & price', 'Hourly, open-ended', 'Salary + equity + overhead', 'Fixed scope, fixed price per phase'),
    ('If someone leaves', 'Project stalls', 'Knowledge walks out', 'Team continuity, documented handoff'),
    ('Track record you can check', 'Varies', 'A résumé', f'150+ verified reviews, 96%+ JSS, {CASE_STUDIES} case studies'),
]
# Team changes made after the capture (the live site still shows the old list).
TEAM_REMOVED = {'Sabina A'}
# New members. The photo is a ready-made file in assets/img/team/: 865 x 817 with the same
# blue-to-purple background as the others. It is the original the card photo is cut from, so it stays there.
# Since 11 Dec 2026 the file is the enhanced copy the user sent (2000 x 1889, same framing), see TEAM_PHOTO.
TEAM_ADDED = [
    {'name': 'Mos R', 'role': 'FullStack Automation Engineer/VA', 'photo': 'team/mostafizur-rahman.webp'},
]
# Since 4 Dec 2026 the section follows a reference the user supplied ("replace the current one with these"):
# its order, its role names and its heading words; the number in the heading is counted from the list.
# "No subcontractors, no bench" and "a PM, a solutions architect and an ML engineer by name" are the
# reference's claims and need Artur's approval like the process banner.
# Since 7 Dec 2026 it follows a second reference ("change the design to the new attached design"): heading
# and intro in one column, Artur in a wide card of his own (full name, full title, one line about him and a
# LinkedIn link), then the other seven as a row of cards, their names with a full stop after the initial.
# "Ex-engineer at Google and NGINX/F5" is that reference's claim and needs Artur's approval too.
# The LinkedIn link is written by scripts/build.mjs in place of the marker in his card, from FOUNDER.linkedin
# in scripts/blog/config.mjs (one address for the whole site); while that is empty there is no link.
TEAM_ROLE = {
    'Mosh H': 'Gen AI Engineer',
    'Mos R': 'Full Stack AI Engineer',
    'Dmytro Z': 'UX/UI Designer',
}
TEAM_LEAD = {
    'key': 'Artur A',
    'name': 'Artur Abdullin',
    'role': 'Founder & Managing Director',
    'bio': 'Ex-engineer at Google and NGINX/F5. You talk to him on the first call, not a sales rep.',
}
TEAM_INTRO = 'Every project gets a PM, a solutions architect and an ML engineer by name. The same people from the first call to handoff.'
# Order on the page: Artur's card first, then left to right in one row (four per row on tablets, two on phones).
TEAM_ORDER = ['Artur A', 'Dmitry K', 'Dmitry S', 'Mosh H', 'Mos R', 'Kristina D', 'Dmytro Z', 'Tony B']
# Card photos (7 Dec 2026, "full face are not visible and looks a bit unorganized"). The originals are
# near-square head shots framed every which way: some heads fill the photo, some are small and sit low. A
# wide crop cut hair and chins, and shown whole they looked uneven. So each card gets its own copy, cut from
# the original so that the top of the hair and the chin sit on the same two lines in every card, and the card
# shows that copy whole (.member__photo has the same 18:17 shape).
# TEAM_FRAME: top of the hair, chin and middle of the face as fractions of the original, read off by eye.
# None shows the photo whole: Kristina's is a close-up that fills its photo, so it cannot be set back.
# After changing a line, delete that person's "-card.webp" so it is made again.
# The founder's card has such a copy too since 7 Dec 2026 ("Artur image is smaller than other ... make it
# similar"): same framing, and the CSS gives it the same size as the photos in the cards under it. The
# strategy call box and the post pages keep his photo as it is (founder_photo).
TEAM_CARD = (648, 612)
TEAM_HAIR, TEAM_CHIN = 0.06, 0.85
TEAM_FRAME = {
    'Artur A': (0.106, 0.800, 0.52),
    'Dmitry K': (0.058, 0.850, 0.47),
    'Dmitry S': (0.037, 0.610, 0.52),
    'Mosh H': (0.035, 0.830, 0.50),
    'Mos R': (0.081, 0.840, 0.53),
    'Kristina D': None,
    'Dmytro Z': (0.177, 0.800, 0.51),
    'Tony B': (0.141, 0.730, 0.47),
}

# Two photos on the old site are small pictures that were enlarged before they were uploaded, so they hold
# far less detail than their 865 x 815 pixels, and the old site has no larger file (11 Dec 2026, "this two
# photo look blury"). The user had them enhanced and sent the results the same day ("repalce them with these
# images"): 2000 x 1883, framed exactly like the old files, so the lines in TEAM_FRAME still fit. They are
# ready-made files in assets/img/team/, like the photos of TEAM_ADDED, and the card is cut from them.
# The card gets a new file name ("-card-2"): browsers keep a picture for a day, and under the old name
# visitors would go on seeing the soft photo.
# The photos of Mosh H. and Kristina D. followed later the same day ("replace current image with these
# images"): 2000 x 1912 and 2000 x 1883, again framed exactly like the old files.
TEAM_PHOTO = {
    'Dmitry S': 'team/dmitry-s.webp',
    'Dmytro Z': 'team/dmytro-z.webp',
    'Mosh H': 'team/mosh-h.webp',
    'Kristina D': 'team/kristina-d.webp',
    # A third pair the same day (2000 x 1889 each). Mos R.'s is his ready-made file of TEAM_ADDED, replaced
    # in place (no page uses that file itself); the line here gives his card its new name.
    'Dmitry K': 'team/dmitry-k.webp',
    'Mos R': 'team/mostafizur-rahman.webp',
}

def portrait(src, name, frame):
    """Cut a card photo out of a team photo (see TEAM_FRAME). Returns (relative path, width, height)."""
    dst = os.path.join(IMG, name)
    if not os.path.exists(dst):
        im = Image.open(src).convert('RGB')
        w, h = im.size
        cw, ch = TEAM_CARD
        if frame is None:
            # Less the sliver of background down the left side: 5 px of the 865 px photo this was set on,
            # and the same share of a larger file.
            left, top = round(5 * w / 865), 0
            ww = w - left
            wh = ww * ch / cw
        else:
            hair, chin, mid = frame
            wh = (chin - hair) * h / (TEAM_CHIN - TEAM_HAIR)
            ww = wh * cw / ch
            top = min(hair * h - TEAM_HAIR * wh, h - wh)
            left = mid * w - ww / 2
            if ww <= w:
                left = min(max(left, 0), w - ww)        # stay inside the photo sideways
        assert top + wh <= h + .5, f'{name}: the photo would have to be stretched at the bottom'
        # Where the window reaches past the top or the sides, repeat the edge pixels: the background is a
        # left-to-right gradient, so that continues it without a seam.
        pl, pt, pr = (math.ceil(max(0, v)) for v in (-left, -top, left + ww - w))
        if pl or pt or pr:
            canvas = Image.new('RGB', (w + pl + pr, h + pt))
            canvas.paste(im, (pl, pt))
            if pt:
                canvas.paste(im.crop((0, 0, w, 1)).resize((w, pt)), (pl, 0))
            if pl:
                canvas.paste(canvas.crop((pl, 0, pl + 1, h + pt)).resize((pl, h + pt)), (0, 0))
            if pr:
                canvas.paste(canvas.crop((pl + w - 1, 0, pl + w, h + pt)).resize((pr, h + pt)), (pl + w, 0))
            im, left, top = canvas, left + pl, top + pt
        im.resize(TEAM_CARD, Image.LANCZOS, box=(left, top, left + ww, top + wh)).save(dst, 'WEBP', quality=88, method=6)
    w, h = Image.open(dst).size
    return 'assets/img/' + name, w, h

def team_photo(name, src):
    assert name in TEAM_FRAME, f'TEAM_FRAME has no line for {name}'
    return portrait(src, f"team/{slug(name)}-card{'-2' if name in TEAM_PHOTO else ''}.webp", TEAM_FRAME[name])

members, originals = {}, set()
for t in data['team']:
    if t['name'] not in TEAM_REMOVED:
        photo = TEAM_PHOTO.get(t['name'])
        if photo:
            originals.add(os.path.basename(photo))
        members[t['name']] = (team_photo(t['name'], os.path.join(IMG, photo) if photo else local(t['img'])), t)
        if t['name'] == TEAM_LEAD['key']:
            founder_photo = webp(t['img'], f"team/{slug(t['name'])}.webp", q=88)
            originals.add(os.path.basename(founder_photo[0]))
for t in TEAM_ADDED:
    originals.add(os.path.basename(t['photo']))
    members[t['name']] = (team_photo(t['name'], os.path.join(IMG, t['photo'])), t)
assert set(members) == set(TEAM_ORDER) and len(TEAM_ORDER) == len(members), 'TEAM_ORDER must list every team member once'
team = [members[name] for name in TEAM_ORDER]
shown = {os.path.basename(f[0]) for f, _ in team} | originals
for name in os.listdir(os.path.join(IMG, 'team')):      # drop photos of people who are no longer shown
    if name not in shown:
        os.remove(os.path.join(IMG, 'team', name))
# One card's text on the live site is a placeholder ("AI-powered legal services platform using GPT").
# This is the summary its page uses (content/projects/ai-powered-legal-services-platform.md): keep the two the same.
PROJECT_TEXT = {
    'ai-powered-legal-services-platform': 'A legal services platform built on GPT. It reviews contracts, drafts legal documents and answers legal questions in a chat, for individuals, startups and small businesses.',
}
projects = [(webp(p['img'], f"projects/{p['href'].rsplit('/', 1)[1]}.webp", max_w=800, q=86),
             {**p, 'text': PROJECT_TEXT.get(p['href'].rsplit('/', 1)[1], p['text'])}) for p in data['projects']]

# ---------------------------------------------------------------- repeating blocks
def brand_group(hidden):
    items = ''.join(
        f'\n            <li class="brands__item">{img(f[0], f[1], f[2], f"brands__logo brands__logo--{n}", "" if hidden else alt)}</li>'
        for f, n, alt in brands)
    return f'\n          <ul class="brands__group"{" aria-hidden=" + chr(34) + "true" + chr(34) if hidden else o("div.brands-loop_box")}>{items}\n          </ul>'

def proof(i, num, text, who, href):
    # A "before → after" figure gets a smaller, closer arrow so it fits the card, and is read out as "40 to 2 min".
    value = escape(num)
    if '→' in num:
        before, after = (escape(part.strip()) for part in num.split('→', 1))
        value = (f'<span aria-hidden="true">{before}<span class="proof__arrow">→</span>{after}</span>'
                 f'<span class="visually-hidden">{before} to {after}</span>')
    return f'''
          <a class="proof__item" href="{href}">
            <p class="proof__value">{value}</p>
            <p class="proof__text">{escape(text)}</p>
            <p class="proof__source">{escape(who)}</p>
          </a>'''

def service(i, s):
    f = service_icons[i]
    k = i == 0
    return f'''
          <li class="service"{o("div.content-item_services") if k else ""}>
            {img(f[0], f[1], f[2], "service__icon", lazy=True, key="img.icon-service" if k else None)}
            <h3 class="service__title"{o("div.heading-text_service") if k else ""}>{escape(s["title"])}</h3>
            <p class="service__text"{o("div.description-card-service") if k else ""}>{escape(s["text"])}</p>
          </li>'''

def member(f, t, i):
    name = t["name"]
    if name == TEAM_LEAD["key"]:
        return f'''
          <li class="member member--lead"{o("div.team-item-wrap")}>
            {img(f[0], f[1], f[2], "member__photo", f"Portrait of {TEAM_LEAD['name']}, {TEAM_LEAD['role']}", lazy=True, key="img.member-avatar")}
            <div class="member__about">
              <h3 class="member__name"{o("h3.member-name")}>{escape(TEAM_LEAD["name"])}</h3>
              <p class="member__title"{o("div.member-role")}>{escape(TEAM_LEAD["role"])}</p>
              <p class="member__bio">{escape(TEAM_LEAD["bio"])}</p>
            </div>
            <!-- founder-linkedin -->
          </li>'''
    # "Dmitry K" is shown as "Dmitry K.": the letter stands for a surname
    shown = name + "." if re.fullmatch(r".* [A-Z]", name) else name
    role = TEAM_ROLE.get(name, t["role"])
    return f'''
          <li class="member">
            {img(f[0], f[1], f[2], "member__photo", f"Portrait of {shown}, {role}", lazy=True)}
            <h3 class="member__name">{escape(shown)}</h3>
            <p class="member__role">{escape(role)}</p>
          </li>'''

def audience(i, a):
    title, text, link, href = a
    return f'''
            <li class="team-type">
              <h3 class="team-type__title">{escape(title)}</h3>
              <p class="team-type__text">{escape(text)}</p>
              <a class="team-type__link" href="{href}"><span aria-hidden="true">&rarr; </span>{escape(link)}</a>
            </li>'''

def compare_head(n, c):
    # The first column holds the questions; its heading is for screen readers only.
    return f'<span class="visually-hidden">{c}</span>' if n == 0 else c

def compare_row(r):
    cells = ''.join(f'<td class="compare__cell{" compare__cell--us" if n == 3 else ""}" data-label="{COMPARE_COLS[n]}">{escape(v)}</td>' for n, v in enumerate(r) if n)
    return f'''
              <tr class="compare__row"><th class="compare__metric" scope="row">{escape(r[0])}</th>{cells}</tr>'''

def step(i, s):
    when, title, text, outcome, lit = s
    return f'''
            <li class="step{" step--lit" if lit else ""}">
              <p class="step__label"><span class="step__num">{i + 1:02d}</span> {escape(when)}</p>
              <h3 class="step__title">{escape(title)}</h3>
              <p class="step__text">{escape(text)}</p>
              <p class="step__outcome"><span aria-hidden="true">&rarr; </span>{escape(outcome)}</p>
            </li>'''

# Client testimonials, in order. The first three (supplied on 1 Dec 2026) fill the first view and stay in place;
# new ones go after them. The six that the live site shows were removed on request on 2 Dec 2026.
#   photo: a file in assets/img/reviews/ (square, 160x160 or larger; it is shown as a circle); None shows the initials instead
#   stars: True shows five stars under the role (the first three show them on request, 1 Dec 2026)
#   video: the client's video testimonial (optional, added 7 Dec 2026 from the launch checklist). id is the code
#          at the end of its streamable.com address, length is what the cover shows, cover is a 16:9 picture in
#          assets/img/reviews/. The card then shows the video beside the quote; it plays on click only.
REVIEWS = [
    {'name': 'David Gurnett', 'role': 'UK Credit Insurance Brokers', 'photo': 'david-gurnett.webp', 'stars': True,
     'video': {'id': 'nr9tbd', 'length': '1:09', 'cover': 'david-gurnett-video.webp'},
     'text': 'Before we were using the tool, it would probably take us 30 to 40 minutes to put the presentation together. Now it probably takes two minutes. I drag and drop my bits in and 95% of it is done.'},
    {'name': 'Antoine Harvengt', 'role': 'HappyDoc', 'photo': 'antoine-harvengt.webp', 'stars': True,
     'text': 'I just tried the chatbot with different medical situations. Very good work, the answers are good, the explanations provided are correct and precise.'},
    {'name': 'April Whitson', 'role': 'Leadership coach and author', 'photo': 'april-whitson.webp', 'stars': True,
     'text': 'The app and chatbot is looking great. I had a nice chat with it today and all works very nicely.'},
    # Added 2 Dec 2026 from the launch checklist (task 6), after the site owner confirmed the clients' approval.
    {'name': 'Karol Djana', 'role': 'Founder, Silver Arc', 'photo': 'karol-djana.webp', 'stars': True,
     'text': 'Artur and Artech were amazing to work with. The AI agent they built now automates about 90% of our customer support ..super impressed!'},
    {'name': 'Talal Abulshamat', 'role': 'Founder, TAS', 'photo': 'talal-abulshamat.webp', 'stars': True,
     'text': 'They seamlessly built our HIPAA-compliant EHR integration, configured our AWS with HIPAA architecture, created a vector based on our docs, and created a medical document pipeline. Highly responsive, on time, and very satisfied!'},
    {'name': 'Nicolas Løkken', 'role': 'Founder, Nystrom Digital', 'photo': 'nicolas-lokken.webp', 'stars': True,
     'text': "Artur's team built our prototype fast, cut maintenance costs by 80%, and gave us great go-to-market tips. We'll definitely work with them in the future."},
]

def review(i, r):
    # Shown all at once on a wall (since 4 Dec 2026, at the user's request; it was a slider). The first and the
    # sixth card are wide and show the quote larger; the first three stay first.
    k = i == 0
    if r['photo']:
        photo = img('assets/img/reviews/' + r['photo'], 160, 160, 'review__photo', ', '.join(filter(None, ['Photo of ' + r['name'], r['role']])), lazy=True)
    else:
        photo = f'<span class="review__photo" aria-hidden="true">{escape("".join(w[0] for w in r["name"].split()[:2]).upper())}</span>'
    role = f'''
                <p class="review__role"{o("div.client-position_text") if k else ""}>{escape(r["role"])}</p>''' if r['role'] else ''
    stars = f'''
                {img(ui["stars"][0], 116, 19, "review__stars", "Rated 5 out of 5", key="img.icon_stars" if k else None)}''' if r['stars'] else ''
    wide = ' review--wide' if i in (0, 5) else ''
    clip = ''
    video = r.get('video')
    if video:
        # The cover is a link to the video; js/main.js (section 9) swaps it for the player on click.
        mins, secs = (int(n) for n in video['length'].split(':'))
        spoken = ' '.join(f'{n} {word}{"" if n == 1 else "s"}' for n, word in ((mins, 'minute'), (secs, 'second')) if n)
        wide += ' review--video'
        clip = f'''
              <a class="clip review__clip" href="https://streamable.com/{video["id"]}" rel="noopener" data-clip="{video["id"]}" data-clip-title="{escape(r["name"])}: video testimonial">
                {img('assets/img/reviews/' + video['cover'], 1280, 720, 'clip__cover', '', lazy=True)}
                <span class="clip__play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
                <span class="clip__time" aria-hidden="true">{video["length"]}</span>
                <span class="visually-hidden">Play the video testimonial from {escape(r["name"])}, {spoken}</span>
              </a>'''
    return f'''
          <li class="wall__item">
            <figure class="review{wide}"{o("div.auto-height_content") if k else ""}>{clip}
              <blockquote class="review__text"{o("div.reviews_text") if k else ""}>{escape(r["text"])}</blockquote>
              <figcaption class="review__head">
                {photo}
                <div class="review__author">
                  <p class="review__name"{o("div.client-name_text") if k else ""}>{escape(r["name"])}</p>{role}{stars}
                </div>
              </figcaption>
            </figure>
          </li>'''

# Contact form under the booking calendar ("Contact Form - Home"), delivered by Web3Forms (web3forms.com):
# js/main.js posts the fields as JSON to its address and Web3Forms emails them to the inbox the access key
# was created for. WEB3FORMS_KEY is that key. It is made to sit in a web page (it can only send to its own
# inbox), so it is not a secret. While it is empty nothing is sent and the visitor sees the error message
# with the email address.
WEB3FORMS_KEY = 'd11d7272-818c-457d-8626-56134d8d240f'
CONTACT_ENDPOINT = 'https://api.web3forms.com/submit' if WEB3FORMS_KEY else ''
CONTACT_HIDDEN = {k: v for k, v in {'access_key': WEB3FORMS_KEY, 'subject': 'Contact Form - Home', 'from_name': 'Artech Digital website'}.items() if v}
CONTACT_EMAIL = 'artur@artech-digital.com'
# The footer's "Subscribe" form goes the same way (js/main.js part 4): each sign-up is an email to that inbox
# with this subject. It is not a mailing list; the addresses have to be copied from those emails.
SUBSCRIBE_HIDDEN = {**CONTACT_HIDDEN, 'subject': 'Subscribe - Footer'}
# Left of the booking calendar, in the words of the user's reference design (2026-12-04).
CALL_KICKER = 'Strategy call'
CALL_TITLE = 'What you get from 30 minutes with us'
CALL_STEPS = [
    'We map your problem to what AI can and cannot do today - including “you don’t need AI for this”.',
    'You get a rough architecture and a realistic budget range on the call.',
    'Within 48 hours you receive a written summary with a recommended next step.',
]
CALL_NOTE = 'No slides, no pressure. If we’re not the right partner, we’ll say so and point you somewhere better.'
CALL_HOST_ROLE = 'Founder & Managing Director - you’ll talk to him, not a sales rep'

# Free tools under the booking calendar, after the user's reference design (2026-12-04): three cards, each
# opening a small form whose results update as you type (js/tools.js). Every money figure is build hours
# times TOOLS_RATE, the hourly rate the user gave. The hour ranges below are my estimates (full products in
# content/projects took about 2-3 months); Artur should confirm them before launch.
TOOLS_KICKER = 'Free tools'
TOOLS_TITLE = 'Not ready for a call? Start with a number.'
TOOLS_INTRO = 'Free, no signup, and nothing you type leaves your browser. Rough figures at $60 per hour of build time.'
TOOLS_RATE = 60
TOOLS_TYPES = {      # key: (name, low hours, high hours) at standard complexity
    'automation': ('Workflow automation', 40, 100),
    'chatbot': ('Chatbot or AI assistant', 60, 120),
    'documents': ('Document processing', 80, 160),
    'feature': ('AI feature in an existing product', 80, 200),
    'mvp': ('Full AI web app or MVP', 240, 480),
}
TOOLS_COMPLEXITY = [('simple', 'Simple', 0.8), ('standard', 'Standard', 1.0), ('advanced', 'Advanced', 1.5)]
TOOLS_INTEGRATIONS = [('0', 'None', 0, 0), ('2', '1 or 2', 20, 40), ('3', '3 or more', 60, 120)]
TOOLS_DESIGN_HOURS = (20, 60)      # custom interface design
TOOLS_SENSITIVE = 1.15             # health, legal or financial data: extra security and review work
TOOLS_CARDS = [
    ('roi', 'AI ROI Calculator', 'Estimate savings and break-even in 3 minutes.'),
    ('cost', 'Implementation Cost Estimator', 'Get a budget range for your use case.'),
    ('usecase', 'AI Use Case Finder', 'See where AI pays off in your industry.'),
]
TOOLS_PAINS = [
    ('questions', 'Answering the same questions'),
    ('documents', 'Reading or writing documents'),
    ('data', 'Copying data between systems'),
    ('leads', 'Following up with leads'),
    ('scheduling', 'Scheduling and shifts'),
    ('reports', 'Building reports'),
]
# Use cases per industry: (name, one line, build type, pains it helps with, similar case study slug or '').
_FOLLOW_UP = ('Lead follow-up agent', 'Every lead gets a personal email and SMS follow-up, with no manual sequencing.', 'automation', ['leads'], 'follow-up-agent')
TOOLS_INDUSTRIES = [
    ('healthcare', 'Healthcare and clinics', 'healthcare', [
        ('Patient intake assistant', 'A guided chat collects patient history and hands staff a summary before the visit.', 'documents', ['documents', 'data'], 'intake-agent--medical-paperwork-automation'),
        ('Clinical answer chatbot', 'Staff ask questions and get answers drawn from trusted medical sources.', 'chatbot', ['questions'], 'medical-app-ai-chatbot--happy-diab'),
        ('Shift scheduling app', 'Organise, swap and coordinate shifts in one place.', 'feature', ['scheduling'], 'shiftrx---medical-shift-optimization-platform'),
        ('Patient FAQ assistant', 'Answers questions about bookings, opening hours and preparation on your site.', 'chatbot', ['questions', 'scheduling'], ''),
    ]),
    ('insurance', 'Insurance brokers', 'insurance-brokers', [
        ('Quote comparison tool', 'Reads insurer quote PDFs and lines them up side by side for the client.', 'documents', ['documents', 'data', 'reports'], 'ai-insurance-quote-comparison-tool'),
        ('Compliance document generator', 'Drafts risk reports and policies from your templates.', 'documents', ['documents', 'reports'], 'ai-document-generation-system--advisor-armor'),
        _FOLLOW_UP,
        ('Client question assistant', 'Answers policy questions from your own documents.', 'chatbot', ['questions'], ''),
    ]),
    ('legal', 'Law firms', 'law-firms', [
        ('Client intake chatbot', 'Answers first questions securely and books consultations.', 'chatbot', ['questions', 'scheduling'], 'mccarthy-tetrault---client-interaction-chatbot'),
        ('Contract review assistant', 'Reviews contracts, flags risky clauses and drafts first versions.', 'documents', ['documents'], 'ai-powered-legal-services-platform'),
        ('Case law search', 'Search court rulings in plain language.', 'feature', ['documents', 'questions'], 'fine-tuned-llm-for-qatar-court-case-law'),
        ('Tender and bid automation', 'Finds tenders and prepares submissions with little manual work.', 'mvp', ['documents', 'data'], 'ai-procurement-agent'),
    ]),
    ('property', 'Real estate and construction', '', [
        ('Listing assistant and chatbot', 'Writes listings and answers buyer questions around the clock.', 'chatbot', ['questions', 'documents', 'leads'], 'ai-listing-agent-and-chatbot---home-show-ai'),
        ('Permit plan checker', 'Checks plans against the rules before they are submitted.', 'mvp', ['documents'], 'nalo-ai-construction-permitting-saas'),
        ('Planning data map', 'Zoning and site data together on one map.', 'mvp', ['data', 'reports'], 'urbanview-ai-gis-platform-for-urban-planning'),
        _FOLLOW_UP,
    ]),
    ('coaching', 'Coaches and consultants', 'coaches-and-consultants', [
        ('Your method as an app', 'Turns your programme into lessons, check-ins and progress you can see.', 'mvp', ['questions', 'reports'], 'intent2lead---leadership-platform'),
        ('Session and interview analysis', 'Transcribes sessions and turns them into insight reports.', 'documents', ['reports', 'documents'], 'cj-analytics-suite---interview-survey-analytics-platform'),
        ('Client question assistant', 'Answers client questions from your own material, between sessions.', 'chatbot', ['questions'], ''),
        _FOLLOW_UP,
    ]),
    ('sales', 'B2B sales and agencies', '', [
        _FOLLOW_UP,
        ('Engagement signal tracker', 'Spots prospects who engage with you on LinkedIn, so you reach out at the right time.', 'mvp', ['leads', 'data'], 'lead-gen-ai-tracking-app'),
        ('Research report builder', 'Turns interviews and surveys into clear reports.', 'documents', ['reports', 'documents'], 'cj-analytics-suite---interview-survey-analytics-platform'),
        ('Profile and content refresher', 'Keeps listings and profiles fresh on a schedule, with AI-written updates.', 'automation', ['documents'], 'psychology-today---automation-platform'),
    ]),
    ('other', 'Another industry', '', []),
]
TOOLS_GENERIC = [     # offered in every industry, after its own ideas
    ('Customer support assistant', 'Answers common questions from your own documents, day and night.', 'chatbot', ['questions'], ''),
    ('Document data extraction', 'Pulls the fields you need out of PDFs, emails and forms.', 'documents', ['documents', 'data'], ''),
    ('Workflow automation', 'Moves data between the tools you already use and builds the routine reports.', 'automation', ['data', 'reports'], ''),
    ('Booking and scheduling assistant', 'Offers times, books appointments and sends reminders.', 'automation', ['scheduling'], ''),
    _FOLLOW_UP,
]

def tools_data():
    def case(c):
        name, line, kind, pains, slug = c
        return {'name': name, 'line': line, 'type': kind, 'pains': pains, 'href': f'/projects/{slug}' if slug else ''}
    return {
        'rate': TOOLS_RATE,
        'types': {k: {'name': n, 'low': lo, 'high': hi} for k, (n, lo, hi) in TOOLS_TYPES.items()},
        'complexity': {k: m for k, _, m in TOOLS_COMPLEXITY},
        'integrations': {k: [lo, hi] for k, _, lo, hi in TOOLS_INTEGRATIONS},
        'design': list(TOOLS_DESIGN_HOURS),
        'sensitive': TOOLS_SENSITIVE,
        'industries': {k: {'name': n, 'page': f'/industries/{page}' if page else '', 'cases': [case(c) for c in cases]} for k, n, page, cases in TOOLS_INDUSTRIES},
        'generic': [case(c) for c in TOOLS_GENERIC],
    }

def tools_html():
    def opts(pairs, selected=None):
        return ''.join(f'<option value="{escape(k)}"{" selected" if k == selected else ""}>{escape(n)}</option>' for k, n in pairs)
    type_opts = opts([(k, v[0]) for k, v in TOOLS_TYPES.items()], 'chatbot')
    def out(label, key, note=''):
        note_html = f'<dd class="tool__note">{escape(note)}</dd>' if note else ''
        return f'''
                  <div class="tool__stat"><dt class="tool__label">{escape(label)}</dt><dd class="tool__value" data-out="{key}">–</dd>{note_html}</div>'''
    foot = f'''
              <p class="tool__foot">Estimate only, at ${TOOLS_RATE} per hour of build time. <a class="tool__link" href="#booking">Book a call for a real quote →</a></p>'''
    cards = ''.join(f'''
          <li class="tool-card" data-tool-card="{k}">
            <h3 class="tool-card__title">{escape(t)}</h3>
            <p class="tool-card__text">{escape(d)}</p>
            <button class="tool-card__run" type="button" aria-expanded="false" aria-controls="tool-{k}" data-tool-open="{k}"><span class="tool-card__open">Try it →</span><span class="tool-card__close">Close</span><span class="visually-hidden"> {escape(t)}</span></button>
          </li>''' for k, t, d in TOOLS_CARDS)
    roi = f'''
          <div class="tool" id="tool-roi" role="region" aria-label="AI ROI Calculator" data-tool="roi" hidden>
            <form class="tool__form" novalidate>
              <label class="field"><span class="field__label">Hours a week your team spends on the task</span><input class="field__input" type="number" name="hours" min="0" max="2000" step="1" value="20" inputmode="numeric"></label>
              <label class="field"><span class="field__label">Cost of one hour of their time ($)</span><input class="field__input" type="number" name="cost" min="0" max="1000" step="1" value="35" inputmode="numeric"></label>
              <label class="field"><span class="field__label">Share of the work AI could take over: <output class="tool__range-value" name="shareOut">60%</output></span><input class="tool__range" type="range" name="share" min="10" max="90" step="5" value="60"></label>
              <label class="field"><span class="field__label">What you would build</span><select class="field__input field__input--select" name="type">{type_opts}</select></label>
            </form>
            <div class="tool__result" aria-live="polite">
              <dl class="tool__stats">{out('Hours saved a month', 'saved')}{out('Savings a month', 'monthly')}{out('One-time build cost', 'build')}{out('Break-even', 'breakeven', 'At the middle of the build range')}{out('First-year net', 'net')}
              </dl>{foot}
            </div>
          </div>'''
    cost = f'''
          <div class="tool" id="tool-cost" role="region" aria-label="Implementation Cost Estimator" data-tool="cost" hidden>
            <form class="tool__form" novalidate>
              <label class="field"><span class="field__label">What you want to build</span><select class="field__input field__input--select" name="type">{type_opts}</select></label>
              <label class="field"><span class="field__label">How complex is it?</span><select class="field__input field__input--select" name="complexity">{opts([(k, n) for k, n, _ in TOOLS_COMPLEXITY], 'standard')}</select></label>
              <label class="field"><span class="field__label">Other systems it must connect to</span><select class="field__input field__input--select" name="integrations">{opts([(k, n) for k, n, _, _ in TOOLS_INTEGRATIONS], '0')}</select></label>
              <fieldset class="tool__checks">
                <legend class="field__label">Extras</legend>
                <label class="check"><input class="check__box" type="checkbox" name="design"><span>Custom interface design</span></label>
                <label class="check"><input class="check__box" type="checkbox" name="sensitive"><span>Health, legal or financial data</span></label>
              </fieldset>
            </form>
            <div class="tool__result" aria-live="polite">
              <dl class="tool__stats">{out('Build time', 'hours')}{out('Budget range', 'budget')}{out('Time to launch', 'weeks', 'With one full-time engineer')}
              </dl>{foot}
            </div>
          </div>'''
    usecase = f'''
          <div class="tool" id="tool-usecase" role="region" aria-label="AI Use Case Finder" data-tool="usecase" hidden>
            <form class="tool__form" novalidate>
              <label class="field"><span class="field__label">Your industry</span><select class="field__input field__input--select" name="industry">{opts([(k, n) for k, n, _, _ in TOOLS_INDUSTRIES], 'healthcare')}</select></label>
              <fieldset class="tool__checks">
                <legend class="field__label">What takes up your team's time?</legend>{''.join(f"""
                <label class="check"><input class="check__box" type="checkbox" name="pain" value="{k}"><span>{escape(n)}</span></label>""" for k, n in TOOLS_PAINS)}
              </fieldset>
            </form>
            <div class="tool__result" aria-live="polite">
              <ol class="tool__ideas" data-out="ideas"></ol>
              <p class="tool__more" data-out="more" hidden></p>{foot}
            </div>
          </div>'''
    payload = json.dumps(tools_data(), ensure_ascii=False).replace('</', '<\\/')   # safe inside <script>
    return f'''
      <div class="tools" id="Tools" role="region" aria-labelledby="tools-title">
        <div class="tools__panel">
          <header class="tools__head">
            <p class="split-head__kicker">{escape(TOOLS_KICKER)}</p>
            <h2 class="tools__title" id="tools-title">{escape(TOOLS_TITLE)}</h2>
            <p class="tools__intro">{escape(TOOLS_INTRO)}</p>
            <p class="section-more"><a class="split-head__link" href="/ai-mvp-development-cost">What decides the cost of an AI MVP<span aria-hidden="true">&nbsp;&rarr;</span></a></p>
          </header>
          <ul class="tools__grid">{cards}
          </ul>{roi}{cost}{usecase}
        </div>
        <script type="application/json" id="tools-data">{payload}</script>
      </div>'''

BUDGETS = ['Not sure yet', 'Under $10K', '$10K - $25K', '$25K - $50K', '$50K+']

# Questions and answers shown above the booking section. The first one starts open.
FAQ = [
    ('Is the estimate a ceiling?', 'Yes, for the agreed scope. If the same scope takes us longer, we absorb it. New features are scoped and priced before we start them.'),
    ('How do I pay?', 'In steps. Discovery first. Then a prepaid block of hours or a weekly rate. No large payment upfront.'),
    ('Can I pause the project?', 'Yes. If work or life gets in the way, we pause the work and the billing. We pick up when you are ready.'),
    ('Who owns the code and the accounts?', 'You do. The code is yours. We set up accounts like payments and the database under your name.'),
    ('What if a developer leaves?', 'A team runs your project, not one person. Your project manager and our documentation keep the work moving through a handover.'),
    ('How is this different from ChatGPT?', 'ChatGPT gives general answers. Your product runs on your knowledge, your rules and your process. It does the full job for your users.'),
    ('How much of my time do you need?', 'A few hours a week. You give feedback on each update and answer questions about your field.'),
    ('I am not technical. Is that a problem?', 'No. That is who we work with. We explain things in plain words and make the technical decisions with you.'),
]
def faq_item(i, q, a):
    return f'''
          <details class="faq__item" name="faq"{" open" if i == 0 else ""}>
            <summary class="faq__question"><h3 class="faq__label">{escape(q)}</h3><span class="faq__icon" aria-hidden="true"></span></summary>
            <p class="faq__answer">{escape(a)}</p>
          </details>'''

# Hero showcase: a real case study (facts from content/projects/<HERO_CASE>.md). The screenshot lives in
# public/, which the blog build copies to the top of dist/, so the relative path works on the built site.
# Since 7 Dec 2026 it is Touchbase AI (before that MediFlow AI). The picture is cut from the dark dashboard
# screenshot with lead names and message text blurred.
HERO_CASE = 'follow-up-agent'
HERO_SHOT = f'assets/img/projects/{HERO_CASE}/touchbase-ai-hero.webp'

# "Projects" shows three case-study cards: scripts/build.mjs puts the ones marked featured: 1-3 in
# content/projects/*.md at its <!-- native-projects --> marker. All case studies are listed at /projects.
# "Our Latest Posts" holds a <!-- native-posts --> marker: at deploy time scripts/build.mjs puts the newest
# blog posts (content/blog/*.md) there. The block shows only those: the old Webflow posts are not listed.
# (The 22 older project cards in home-data.json are no longer written; their covers are still made above.)
# Section order since 7 Dec 2026 (the site owner's list, "New section order, top to bottom"): header and
# hero, client logos, results, case studies, reviews, who we work with, how we work, why us, free tools,
# FAQ, strategy call, footer. Three sections the list does not name are kept where they fit: "What we
# build" after "Who we work with", the team before the comparison (together they are "Why us"), and the
# latest posts between the free tools and the FAQ. The free tools used to sit inside the strategy call
# section; they are a section of their own now.
NL = '\n'
html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Artech Digital | AI Products for Non-Technical Founders</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" href="/assets/img/artech-icon-48.png" type="image/png" sizes="48x48">
  <link rel="icon" href="/assets/img/artech-icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="/assets/img/artech-touch-icon.png">
  <link rel="stylesheet" href="css/styles.css">
  <script src="js/main.js" defer></script>
  <script src="js/tools.js" defer></script>
</head>
<body>

  <header class="site-header"{o("div.header.w-nav")}>
    <div class="site-header__bar"{o("div.container-main.is-header")}>
      <a class="site-header__brand" href="/" aria-label="Artech Digital, home"{o("a.w-nav-brand.w--current")}>
        {img(ui["logo"][0], ui["logo"][1], ui["logo"][2], "site-header__logo", key="img.image_brand")}
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Main"{o("nav.nav-menu.w-nav-menu")}>
        <div class="site-nav__panel"{o("div.navmenu_content")}>
          <a class="site-nav__link" href="#Services"{o("a.header_nav-link.w-inline-block")}>Services</a>
          <a class="site-nav__link" href="#Projects">Projects</a>
          <a class="site-nav__link" href="#Reviews">Reviews</a>
          <a class="site-nav__link" href="/blog">Blog</a>
          <a class="button button--outline" href="#Contact"{o("a.button-main.is-header.w-inline-block")}>Contact</a>
        </div>
      </nav>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav"{o("div.menu-button.menu_button.w-nav-button")}>Menu</button>
    </div>
  </header>

  <main>
    <div class="intro"{o("div.overflow-wrapper")}>

      <section class="hero" id="AI-Solutions"{o("section.section_hero")}>
        <div class="hero__inner"{o("div.container-main.hero")}>
          <div class="hero__copy"{o("div.column-wrapper.is-hero-static")}>
            <h1 class="hero__title"{o("h1.h1-hero")}>You Know Your Industry. We Build Your AI Product.<span class="hero__cursor" aria-hidden="true"></span></h1>
            <p class="hero__lead"{o("div.subtitle-text_hero")}>For non-technical founders. We turn your expertise into a working product, with a first version in front of real users in 8 weeks.</p>
            <div class="hero__actions"{o("div.align-left.mobile-flex-vertical")}>
              <a class="button" href="#Contact"{o("a.button-main.w-inline-block")}>Book a Strategy Call</a>
              <a class="button button--ghost" href="#Process">See how we work</a>
            </div>
            <p class="hero__note">A 30-minute call. You leave with a clear next step and a rough budget.</p>
          </div>
          <figure class="hero__media"{o("div.column-wrapper.is-hero-img")}>
            <a class="hero__window" href="/projects/{HERO_CASE}" aria-label="Touchbase AI, read the case study">
              <span class="hero__chrome" aria-hidden="true"><span class="hero__dots"><i></i><i></i><i></i></span><span class="hero__address">Touchbase AI dashboard</span><span class="hero__open">Case study</span></span>
              {img(HERO_SHOT, 1327, 770, "hero__shot", alt="Touchbase AI dashboard with drafts waiting for approval and follow-ups grouped by status")}
            </a>
            <figcaption class="hero__facts">
              <dl class="hero__fact"><dt>Our own SaaS</dt><dd>Touchbase AI</dd></dl>
              <dl class="hero__fact"><dt>Deals closed</dt><dd>50% more</dd></dl>
              <dl class="hero__fact"><dt>Kickoff to production</dt><dd>About 2 months</dd></dl>
            </figcaption>
          </figure>
        </div>
        <div class="hero__backdrop" aria-hidden="true">
          <span class="hero__grid"></span>
          <span class="glow glow--hero-1"></span>
          <span class="glow glow--hero-2"></span>
          <span class="glow glow--hero-3"></span>
          <span class="glow glow--hero-4"></span>
          <span class="glow glow--hero-5"></span>
          <span class="rule rule--hero"><span class="rule__line"></span></span>
        </div>
      </section>

      <section class="stats" id="Benefits"{o("section.section_counter")}>
        <div class="brands">
          <p class="brands__title"{o("div.subtitle-color_text.bold")}>Trusted by founders and business owners:</p>
          <div class="brands__viewport"{o("div.brands-loop_wrapper")}>
            <div class="brands__track">{brand_group(False)}{brand_group(True)}{brand_group(True)}
            </div>
          </div>
        </div>
        <div class="proof">
          <div class="split-head">
            <div>
              <p class="split-head__kicker">Track record</p>
              <h2 class="split-head__title">Shipped, not slides</h2>
            </div>
            <a class="split-head__link split-head__link--mono" href="#Projects">Every number below comes from a case study<span aria-hidden="true"> &rarr;</span></a>
          </div>
          <div class="proof__grid"{o("div.wrapper-content_counter")}>{"".join(proof(i, *p) for i, p in enumerate(PROOF))}
          </div>
        </div>
        <span class="rule rule--stats" aria-hidden="true"><span class="rule__line"></span></span>
      </section>

    </div>

    <section class="cases" id="Projects"{o("section.section_projects")}>
      <div class="cases__inner" data-slider="pages"{o("div.container-main.projects")}>
        <div class="split-head">
          <div>
            <p class="split-head__kicker">Case studies</p>
            <h2 class="split-head__title"{o("h2.title-section_projects")}>Three of {number_words(CASE_STUDIES)}</h2>
          </div>
          <a class="split-head__link" href="/projects">All case studies</a>
        </div>
        <div class="slider" data-slider-viewport>
          <ul class="slider__track cases__track" data-slider-track><!-- native-projects -->
          </ul>
        </div>
        <div class="slider-nav">
          <button class="round-button round-button--prev" type="button" data-slider-prev aria-label="Previous case studies"></button>
          <button class="round-button round-button--next" type="button" data-slider-next aria-label="Next case studies"></button>
        </div>
      </div>
    </section>

    <section class="reviews" id="Reviews"{o("section.section_reviews")}>
      <div class="reviews__inner">
        <div class="split-head">
          <div>
            <p class="split-head__kicker">Reviews</p>
            <h2 class="split-head__title"{o("h2.title-section_reviews")}>What founders say about us</h2>
          </div>
          <p class="split-head__note">{len(REVIEWS)} founders, in their own words</p>
        </div>
        <ul class="wall"{o("div.swiper-wrapper.auto-height-list.w-dyn-items")}>{"".join(review(i, r) for i, r in enumerate(REVIEWS))}
          <li class="wall__item">
            <div class="wall__stat">
              {IVY_SVG}
              <p class="wall__value">150+</p>
              <p class="wall__label">verified five-star reviews on <a class="reviews__verified-link" href="https://www.upwork.com/freelancers/aisoftwaredeveloper" rel="noopener">Upwork</a> and <a class="reviews__verified-link" href="https://www.fiverr.com/art_ab" rel="noopener">Fiverr</a></p>
            </div>
          </li>
        </ul>
      </div>
      <div class="reviews__backdrop" aria-hidden="true"><span class="glow glow--reviews"></span></div>
    </section>

    <section class="audience" id="Audience">
      <div class="audience__inner">
        <div class="audience__head">
          <p class="split-head__kicker">{escape(AUDIENCE_KICKER)}</p>
          <h2 class="split-head__title">{escape(AUDIENCE_TITLE)}</h2>
        </div>
        <ul class="audience__grid">{"".join(audience(i, a) for i, a in enumerate(AUDIENCE))}
        </ul>
      </div>
    </section>

    <section class="services" id="Services"{o("section.section_services")}>
      <div class="services__inner"{o("div.container-main.is-relative")}>
        <div class="split-head split-head--intro">
          <div>
            <p class="split-head__kicker">Services</p>
            <h2 class="split-head__title"{o("h2.title-section_services")}>What we build</h2>
          </div>
          <p class="split-head__intro">Everything technical, from idea to paying users.</p>
        </div>
        <ul class="services__grid"{o("div.inner-container.is-services")}>{"".join(service(i, s) for i, s in enumerate(data["services"]))}
        </ul>
        <p class="section-more"><a class="split-head__link" href="/ai-mvp-development">How we build AI products with industry experts<span aria-hidden="true">&nbsp;&rarr;</span></a></p>
      </div>
      <div class="services__backdrop" aria-hidden="true">
        <span class="glow glow--services-1"></span>
        <span class="glow glow--services-2"></span>
      </div>
    </section>

    <section class="process" id="Process"{o("section.section_process")}>
      <div class="process__inner">
        <div class="split-head split-head--intro">
          <div>
            <p class="split-head__kicker">{escape(PROCESS_KICKER)}</p>
            <h2 class="split-head__title split-head__title--wide">{escape(PROCESS_TITLE)}</h2>
          </div>
          <p class="split-head__intro">{escape(PROCESS_INTRO)}</p>
        </div>
        <ol class="steps">{"".join(step(i, s) for i, s in enumerate(PROCESS))}
        </ol>
        <div class="after">
          <p class="after__text">{escape(PROCESS_BANNER)}</p>
          <a class="button button--lime" href="#Contact"{o("div.button-wrap_process")}>{escape(PROCESS_BUTTON)}</a>
        </div>
      </div>
      <div class="process__backdrop" aria-hidden="true">
        <span class="glow glow--process-1"></span>
        <span class="glow glow--process-2"></span>
      </div>
    </section>

    <section class="team"{o("section.section_team")}>
      <div class="team__inner">
        <div class="team__head">
          <p class="split-head__kicker">The team</p>
          <h2 class="split-head__title split-head__title--wide team__title">The team you get: {number_words(len(team))} people, no subcontractors, no bench.</h2>
          <p class="team__intro">{escape(TEAM_INTRO)}</p>
        </div>
        <ul class="team__grid"{o("div.collection-list-team.w-dyn-items")}>{"".join(member(f, t, i) for i, (f, t) in enumerate(team))}
        </ul>
      </div>
      <div class="team__backdrop" aria-hidden="true"><span class="glow glow--team"></span></div>
    </section>

    <section class="compare" id="Compare">
      <div class="compare__inner">
        <div class="compare__head">
          <p class="split-head__kicker">{escape(COMPARE_KICKER)}</p>
          <h2 class="split-head__title split-head__title--wide">{escape(COMPARE_TITLE)}</h2>
          <p class="compare__sub">{escape(COMPARE_SUB)}</p>
        </div>
        <div class="compare__frame">
          <table class="compare__table">
            <caption class="visually-hidden">{escape(COMPARE_SUB)} Freelancer, in-house hire and Artech Digital compared</caption>
            <thead>
              <tr>{"".join(f'<th class="compare__col{" compare__col--us" if n == 3 else ""}" scope="col">{compare_head(n, c)}</th>' for n, c in enumerate(COMPARE_COLS))}</tr>
            </thead>
            <tbody>{"".join(compare_row(r) for r in COMPARE)}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="tools-section">
{tools_html()}
    </section>

    <section class="showcase showcase--blog" id="Blog"{o("section.section_blog.overflow-wrapper")}>
      <div class="showcase__inner" data-slider="cards">
        <div class="split-head">
          <div>
            <p class="split-head__kicker">Blog</p>
            <h2 class="split-head__title">Our latest posts</h2>
          </div>
          <a class="split-head__link" href="/blog">All posts</a>
        </div>
        <div class="slider" data-slider-viewport>
          <ul class="slider__track" data-slider-track><!-- native-posts -->
          </ul>
        </div>
        <div class="slider-nav">
          <button class="round-button round-button--prev" type="button" data-slider-prev aria-label="Previous posts"></button>
          <button class="round-button round-button--next" type="button" data-slider-next aria-label="Next posts"></button>
        </div>
      </div>
    </section>

    <section class="faq" id="FAQ">
      <div class="faq__inner">
        <div class="faq__head">
          <p class="split-head__kicker">FAQ</p>
          <h2 class="split-head__title">Questions founders ask us</h2>
          <p class="split-head__intro">Straight answers before you book a call.</p>
          <p class="section-more"><a class="split-head__link" href="/are-you-ready-to-build">Are you ready to build? Run the five checks<span aria-hidden="true">&nbsp;&rarr;</span></a></p>
        </div>
        <div class="faq__list">{"".join(faq_item(i, q, a) for i, (q, a) in enumerate(FAQ))}
        </div>
      </div>
      <div class="faq__backdrop" aria-hidden="true"><span class="glow glow--faq"></span></div>
    </section>

    <section class="contact" id="Contact"{o("section.section_call")}>
      <div class="contact__inner"{o("div.container-main.is-call")}>
        <div class="contact__intro"{o("div.column-wrapper.is-call")}>
          <p class="split-head__kicker">{escape(CALL_KICKER)}</p>
          <h2 class="contact__title"{o("h2.title-section_call")}>{escape(CALL_TITLE)}</h2>
          <ol class="call-steps">{"".join(f"""
            <li class="call-steps__item"><span class="call-steps__mark" aria-hidden="true"></span><p class="call-steps__text">{escape(s)}</p></li>""" for i, s in enumerate(CALL_STEPS, 1))}
          </ol>
          <p class="contact__note">{escape(CALL_NOTE)}</p>
          <div class="host">
            {img(founder_photo[0], founder_photo[1], founder_photo[2], "host__photo", f"Portrait of {TEAM_LEAD['name']}, {TEAM_LEAD['role']}", lazy=True)}
            <div class="host__text">
              <p class="host__name">{escape(team[0][1]["name"])}</p>
              <p class="host__role">{escape(CALL_HOST_ROLE)}</p>
            </div>
          </div>
        </div>
        <div class="contact__widget"{o("div.column-wrapper.widget")}>
          <div class="contact__calendar" id="booking" data-calendly="https://calendly.com/artech-digital/website-intro-call?hide_event_type_details=1&amp;hide_gdpr_banner=1"{o("div.calendly-inline-widget")}>
            <div class="calendar-skeleton" aria-hidden="true">
              <span class="calendar-skeleton__title"></span>
              <span class="calendar-skeleton__month"></span>
              <div class="calendar-skeleton__days"><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div>
              <div class="calendar-skeleton__grid"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
              <span class="calendar-skeleton__zone"></span>
            </div>
            <p class="visually-hidden" role="status" data-calendar-status>Loading the booking calendar</p>
          </div>
        </div>
      </div>
      <div class="contact__message">
        <div class="message">
          <div class="message__aside">
            <h3 class="message__title">Prefer to write? Tell us about your idea.</h3>
            <p class="message__intro">Write a few lines. We reply within one business day.</p>
          </div>
          <div class="message__body">
            <form class="message__form" name="Contact Form - Home" method="post" data-contact-form data-endpoint="{escape(CONTACT_ENDPOINT)}">{"".join(f"""
              <input type="hidden" name="{escape(k)}" value="{escape(v)}">""" for k, v in CONTACT_HIDDEN.items())}
              <div class="message__row">
                <label class="field"><span class="field__label">Name</span><input class="field__input" type="text" name="name" autocomplete="name" maxlength="256" required></label>
                <label class="field"><span class="field__label">Email</span><input class="field__input" type="email" name="email" autocomplete="email" maxlength="256" required></label>
              </div>
              <label class="field"><span class="field__label">What do you want to build?</span><textarea class="field__input field__input--area" name="message" rows="5" maxlength="5000" required></textarea></label>
              <label class="field"><span class="field__label">Budget range</span>
                <select class="field__input field__input--select" name="budget" required>
                  <option value="" disabled selected hidden>Select a range</option>{"".join(f"""
                  <option>{escape(b)}</option>""" for b in BUDGETS)}
                </select>
              </label>
              <div class="message__trap" aria-hidden="true"><input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off"></div>
              <button class="button message__submit" type="submit" data-sending="Sending…">Send message</button>
              <p class="message__error" role="alert" data-contact-error hidden>Something went wrong. Please email <a class="message__link" href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>
            </form>
            <div class="message__done" role="status" tabindex="-1" data-contact-done hidden>
              <p class="message__thanks">Thank you. We got your message and will reply within one business day.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer"{o("section.section_footer")}>
    <div class="site-footer__main">
      <div class="site-footer__columns"{o("div.container-main.footer")}>
        <div class="site-footer__about"{o("div.content-column_footer")}>
          <div class="site-footer__brand"><a class="site-footer__brand-link" href="/" aria-label="Artech Digital, home"{o("a.brand-logo.w-inline-block")}>{img(ui["logo"][0], ui["logo"][1], ui["logo"][2], "site-footer__logo", key="img.footer_logo")}</a></div>
          <p class="site-footer__line site-footer__tagline"{o("a.subscribe_link.w-inline-block")}>Artech Digital - Your Technical Partner From Idea to Launch</p>
          <p class="site-footer__line"><a class="site-footer__email" href="mailto:artur@artech-digital.com">artur@artech-digital.com</a></p>
          <address class="site-footer__line">2900 W Anderson Lane<br>Ste C 200 PMB 1063<br>Austin, TX 78757<br>United States</address>
        </div>
        <div class="site-footer__subscribe"{o("div.content-column_footer.right")}>
          <p class="site-footer__label site-footer__label--strong"{o("div.footer_text.weight-medium")}>Subscribe</p>
          <p class="site-footer__label site-footer__label--intro">Stay Connected with Us</p>
          <form class="subscribe" method="post" data-subscribe data-endpoint="{escape(CONTACT_ENDPOINT)}"{o("div.footer_form-block.w-form")}>{"".join(f"""
            <input type="hidden" name="{escape(k)}" value="{escape(v)}">""" for k, v in SUBSCRIBE_HIDDEN.items())}
            <div class="subscribe__row"{o("div.form-box_footer")}>
              <input class="subscribe__field" type="email" name="email" autocomplete="email" maxlength="256" placeholder="Your Email Here" aria-label="Email address" required{o("input.text-field_footer.w-input")}>
              <input class="subscribe__submit" type="submit" value="Join" data-sending="Joining…"{o("input.sumbit-button_footer.w-button")}>
            </div>
            <div class="message__trap" aria-hidden="true"><input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off"></div>
            <p class="subscribe__error" role="alert" hidden>Something went wrong. Please email <a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>.</p>
            <p class="subscribe__message" role="status" hidden>Thank you! Your submission has been received!</p>
          </form>
          <p class="site-footer__note"{o("div.additional-text_footer")}>By subscribing, you agree to our <a class="site-footer__note-link" href="/privacy"{o("a.additional-link_privacy")}>Privacy Policy</a>.</p>
        </div>
      </div>
      <div class="site-footer__top"{o("div.wrapper-arrow_footer")}>
        <a class="circle-link circle-link--up" href="#AI-Solutions" aria-label="Back to top"{o("a.arrow-item_footer.w-inline-block")}>{img(ui["arrow"][0], ui["arrow"][1], ui["arrow"][2], "circle-link__icon")}</a>
      </div>
    </div>
    <div class="site-footer__bar">
      <div class="site-footer__legal"{o("div.container-main.footer.is-bottom")}>
        <p class="site-footer__copyright"{o("div.mobile-item_view")}>© 2026 Artech Digital. All rights reserved.</p>
        <a class="site-footer__legal-link" href="/privacy"{o("a.page-link_footer")}>Privacy Policy</a>
      </div>
    </div>
  </footer>

</body>
</html>
'''

open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(html)
total = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(os.path.join(OUT, 'assets')) for f in fs)
print(f'index.html {len(html) // 1024} KB, assets {total / 1e6:.1f} MB, debug hooks: {DEBUG}')
