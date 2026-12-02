"""Converts the PNGs made by _tools/blog_images.mjs to WebP and puts them in each post's image folder.
Run from the replica folder after the .mjs script:  python _tools/blog_images.py"""
import os
from PIL import Image

SRC = '_tools/blog-images-png'
DEST = 'public/assets/img/blog'
TARGETS = {
    '50k-mistake-building-the-full-product-cover.png': '50k-mistake-building-the-full-product',
    'cheap-agencies-arent-cheap-cover.png': 'cheap-agencies-arent-cheap',
    'the-cheapest-way-to-validate-a-saas-cover.png': 'the-cheapest-way-to-validate-a-saas',
    'we-left-aws-infrastructure-bill-dropped-95-cover.png': 'we-left-aws-infrastructure-bill-dropped-95',
    'five-steps-from-idea-to-mvp.png': '50k-mistake-building-the-full-product',
}
for name, slug in TARGETS.items():
    os.makedirs(f'{DEST}/{slug}', exist_ok=True)
    out = f'{DEST}/{slug}/{name[:-4]}.webp'
    im = Image.open(f'{SRC}/{name}').convert('RGB')
    if im.width > 1200:
        im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
    im.save(out, 'WEBP', quality=86, method=6)
    if name.endswith('-cover.png'):   # JPEG copy for social networks (the build gives it to og:image)
        im.save(out[:-5] + '.jpg', 'JPEG', quality=88, optimize=True, progressive=True)
    kb = os.path.getsize(out) / 1024
    print(f'{out}  {im.width}x{im.height}  {kb:.0f} KB' + ('  TOO BIG' if kb >= 200 else ''))
