"""Turns the Blender renders into the web pictures. Usage: python art/pictures.py RENDER_DIR FONT.ttf"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

src, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'site/img'
out.mkdir(exist_ok=True)

wide = Image.open(src / 'wide/f000.png').convert('RGB')
wide.save(out / 'field.webp', quality=84, method=6)
wide.resize((1280, 720), Image.LANCZOS).save(out / 'field-1280.webp', quality=82, method=6)
Image.open(src / 'tall/f000.png').convert('RGB').save(out / 'field-tall.webp', quality=80, method=6)

shelf = Image.open(src / 'still/shelf.png').convert('RGB')
w = shelf.width // 4
for i, name in enumerate(['sheaf', 'soapnut', 'peel', 'pot']):
    shelf.crop((i * w, 0, i * w + w, 734)).resize((550, 734), Image.LANCZOS).save(out / f'{name}.webp', quality=86, method=6)

# Sharing card: the hero with the name on the sky.
card = wide.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652))
shade = Image.linear_gradient('L').rotate(180).resize(card.size).point(lambda v: int(v * .7))
card.paste((13, 28, 77), mask=shade)
font = ImageFont.truetype(str(Path(sys.argv[2])), 132)
font.set_variation_by_axes([750, 88])
small = ImageFont.truetype(str(Path(sys.argv[2])), 44)
small.set_variation_by_axes([550, 100])
draw = ImageDraw.Draw(card)
draw.text((70, 22), 'Aritha', font=font, fill='white')
draw.text((76, 158), 'Free tools for Indian farms and homes', font=small, fill='white')
card.save(out / 'og.jpg', quality=86, optimize=True, progressive=True)

# App icons, drawn from the same shapes as icon.svg.
for size in (192, 512):
    k = 4 * size / 64
    im = Image.new('RGB', (4 * size, 4 * size), '#1b3fa0')
    d = ImageDraw.Draw(im)
    dot = lambda x, y, r, c: d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=c)
    dot(32, 36, 19, '#f6a81c')
    curve = lambda a, b, c, e: [tuple(((1 - t) ** 3 * a[j] + 3 * (1 - t) ** 2 * t * b[j] + 3 * (1 - t) * t * t * c[j] + t ** 3 * e[j]) for j in (0, 1)) for t in [n / 40 for n in range(41)]]
    for pts in (curve((32, 15), (30, 22), (30, 28), (32, 36)), curve((32, 15), (37, 16), (41, 19), (42, 24))):
        for x, y in pts:
            dot(x, y, 2, 'white')
    dot(24.5, 31, 4, 'white')
    im.resize((size, size), Image.LANCZOS).save(out / f'icon-{size}.png', optimize=True)
