"""Card images for the blog posts that came from LinkedIn.
   A blog card shows a 16:9 picture, and the LinkedIn graphics are tall (4:5). So each card gets the top of
   its graphic: the logo bar and the headline. Where that cut would pass through a box or a screenshot, the
   last rows fade into the graphic's own background, so the edge looks finished.
   Writes <slug>-card.webp next to the post's other images; the post names it with `cardImage:`.
   Run from the replica folder:  python _tools/blog_card_images.py"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOG = os.path.join(ROOT, 'public', 'assets', 'img', 'blog')
PNG = os.path.join(ROOT, '_tools', 'blog-images-png')

# slug, the LinkedIn graphic (a PNG original where there is one), rows at the bottom that fade out
CARDS = [
    ('i-talked-to-20-founders-in-6-months', os.path.join(PNG, 'five-signs-you-are-not-ready-to-build.png'), 0),
    ('ai-made-demos-cheap-not-production', os.path.join(PNG, 'four-things-a-demo-does-not-show.png'), 0),
    ('before-you-spend-a-dollar-on-development', os.path.join(PNG, 'five-questions-before-you-build.png'), 0),
    ('cheap-agencies-arent-cheap', os.path.join(BLOG, 'cheap-agencies-arent-cheap', 'skip-discovery-and-pay-twice.webp'), 150),
    ('the-cheapest-way-to-validate-a-saas', os.path.join(BLOG, 'the-cheapest-way-to-validate-a-saas', 'from-n8n-agent-to-saas-product.webp'), 110),
]

for slug, source, fade in CARDS:
    graphic = Image.open(source).convert('RGB')
    width = graphic.width
    height = round(width * 9 / 16)
    card = graphic.crop((0, 0, width, height))
    if fade:
        # each row fades towards the background colour found at its own left edge
        background = card.crop((8, 0, 9, height)).resize((width, height))
        mask = Image.new('L', (1, height), 0)
        for y in range(height - fade, height):
            t = (y - (height - fade)) / (fade - 1)
            mask.putpixel((0, y), round(255 * t * t * (3 - 2 * t)))       # eased, so the fade has no hard start
        card = Image.composite(background, card, mask.resize((width, height)))
    out = os.path.join(BLOG, slug, f'{slug}-card.webp')
    card.save(out, 'WEBP', quality=88, method=6)
    print(f'{card.width} x {card.height}  {os.path.getsize(out) // 1024} KB  {os.path.relpath(out, ROOT)}')
