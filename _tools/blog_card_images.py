"""Card images for the blog posts that came from LinkedIn.
   A blog card shows a 16:9 picture, and the LinkedIn graphics are tall (4:5). So each card gets the top of
   its graphic: the logo bar and the headline. Where that cut would pass through a box or a screenshot, the
   last rows fade into the graphic's own background, so the edge looks finished.
   Writes <slug>-card.webp next to the post's other images; the post names it with `cardImage:`.
   A card that already exists is kept; add --all to make every one again.
   Run from the replica folder:  python _tools/blog_card_images.py"""
import os
import sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOG = os.path.join(ROOT, 'public', 'assets', 'img', 'blog')
PNG = os.path.join(ROOT, '_tools', 'blog-images-png')

# slug, the LinkedIn graphic (a PNG original where there is one), rows at the bottom that fade out. Then two
# things only a few graphics need: the row the card starts at, where the top of the graphic is not the part to
# show (a portrait fills it); and a band of empty background rows (from, to) to leave out, where the headline
# runs a few rows past the 16:9 cut. Look at each new card before using it.
CARDS = [
    ('i-wasted-5-months-on-a-startup', os.path.join(PNG, 'five-months-zero-sales.png'), 0, 724),
    ('launch-is-not-the-finish-line', os.path.join(PNG, 'launch-day-is-day-one.png'), 0, 0, (150, 180)),
    ('your-app-idea-is-worth-0-until-2-people-pay', os.path.join(PNG, 'nice-idea-is-not-validation.png'), 0),
    ('i-talked-to-20-founders-in-6-months', os.path.join(PNG, 'five-signs-you-are-not-ready-to-build.png'), 0),
    ('ai-made-demos-cheap-not-production', os.path.join(PNG, 'four-things-a-demo-does-not-show.png'), 0),
    ('before-you-spend-a-dollar-on-development', os.path.join(PNG, 'five-questions-before-you-build.png'), 0),
    ('cheap-agencies-arent-cheap', os.path.join(BLOG, 'cheap-agencies-arent-cheap', 'skip-discovery-and-pay-twice.webp'), 150),
    ('the-cheapest-way-to-validate-a-saas', os.path.join(BLOG, 'the-cheapest-way-to-validate-a-saas', 'from-n8n-agent-to-saas-product.webp'), 110),
]

for slug, source, fade, *rest in CARDS:
    out = os.path.join(BLOG, slug, f'{slug}-card.webp')
    if os.path.exists(out) and '--all' not in sys.argv:
        continue
    top = rest[0] if rest else 0
    cut = rest[1] if len(rest) > 1 else None
    graphic = Image.open(source).convert('RGB')
    width = graphic.width
    height = round(width * 9 / 16)
    card = graphic.crop((0, top, width, top + height))
    if cut:
        lower = graphic.crop((0, cut[1], width, cut[1] + height - (cut[0] - top)))
        card.paste(lower, (0, cut[0] - top))
    if fade:
        # each row fades towards the background colour found at its own left edge
        background = card.crop((8, 0, 9, height)).resize((width, height))
        mask = Image.new('L', (1, height), 0)
        for y in range(height - fade, height):
            t = (y - (height - fade)) / (fade - 1)
            mask.putpixel((0, y), round(255 * t * t * (3 - 2 * t)))       # eased, so the fade has no hard start
        card = Image.composite(background, card, mask.resize((width, height)))
    card.save(out, 'WEBP', quality=88, method=6)
    print(f'{card.width} x {card.height}  {os.path.getsize(out) // 1024} KB  {os.path.relpath(out, ROOT)}')
