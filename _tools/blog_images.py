"""Converts the PNGs made by _tools/blog_images.mjs to WebP and puts them in each post's image folder.
Run from the replica folder after the .mjs script:  python _tools/blog_images.py
A picture that is already in the post's folder is kept; add --all to make every one again."""
import os
import sys
from PIL import Image

SRC = '_tools/blog-images-png'
DEST = 'public/assets/img/blog'
TARGETS = {
    '50k-mistake-building-the-full-product-cover.png': '50k-mistake-building-the-full-product',
    'cheap-agencies-arent-cheap-cover.png': 'cheap-agencies-arent-cheap',
    'the-cheapest-way-to-validate-a-saas-cover.png': 'the-cheapest-way-to-validate-a-saas',
    'we-left-aws-infrastructure-bill-dropped-95-cover.png': 'we-left-aws-infrastructure-bill-dropped-95',
    'five-steps-from-idea-to-mvp.png': '50k-mistake-building-the-full-product',
    'before-you-spend-a-dollar-on-development-cover.png': 'before-you-spend-a-dollar-on-development',
    'ai-made-demos-cheap-not-production-cover.png': 'ai-made-demos-cheap-not-production',
    'i-talked-to-20-founders-in-6-months-cover.png': 'i-talked-to-20-founders-in-6-months',
    'your-app-idea-is-worth-0-until-2-people-pay-cover.png': 'your-app-idea-is-worth-0-until-2-people-pay',
    'launch-is-not-the-finish-line-cover.png': 'launch-is-not-the-finish-line',
    'i-wasted-5-months-on-a-startup-cover.png': 'i-wasted-5-months-on-a-startup',
    # the images of the LinkedIn posts themselves (1080 x 1350), saved by hand into blog-images-png
    'five-questions-before-you-build.png': 'before-you-spend-a-dollar-on-development',
    'four-things-a-demo-does-not-show.png': 'ai-made-demos-cheap-not-production',
    'five-signs-you-are-not-ready-to-build.png': 'i-talked-to-20-founders-in-6-months',
    'nice-idea-is-not-validation.png': 'your-app-idea-is-worth-0-until-2-people-pay',
    'launch-day-is-day-one.png': 'launch-is-not-the-finish-line',
    'five-months-zero-sales.png': 'i-wasted-5-months-on-a-startup',   # the last frame of the animated graphic
}
for name, slug in TARGETS.items():
    os.makedirs(f'{DEST}/{slug}', exist_ok=True)
    out = f'{DEST}/{slug}/{name[:-4]}.webp'
    if os.path.exists(out) and '--all' not in sys.argv:
        continue
    im = Image.open(f'{SRC}/{name}').convert('RGB')
    if im.width > 1200:
        im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
    im.save(out, 'WEBP', quality=86, method=6)
    if name.endswith('-cover.png'):   # JPEG copy for social networks (the build gives it to og:image)
        im.save(out[:-5] + '.jpg', 'JPEG', quality=88, optimize=True, progressive=True)
    kb = os.path.getsize(out) / 1024
    print(f'{out}  {im.width}x{im.height}  {kb:.0f} KB' + ('  TOO BIG' if kb >= 200 else ''))
