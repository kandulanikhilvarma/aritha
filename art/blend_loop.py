"""Lays the moving cloth over the sharp still. Usage: python art/blend_loop.py RENDER_DIR OUT_DIR
The loop is rendered small to save hours. Outside the washing line the large still is used instead."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
SIZE = (1600, 900)
paths = [src / f'loop/f{i:03d}.png' for i in range(60)]
small = [Image.open(p).convert('RGBA') for p in paths]
# Everything between the washing line and just below the hems.
area = [(700, 384), (1600, 280), (1600, 768), (1350, 764), (1180, 730), (930, 712), (840, 670), (690, 660)]
moving = Image.new('L', SIZE)
ImageDraw.Draw(moving).polygon(area, fill=255)
moving = moving.filter(ImageFilter.GaussianBlur(5))
still = Image.open(src / 'wide/f000.png').convert('RGB').resize(SIZE, Image.LANCZOS)
for i in range(60):
    # Frame 0 was rendered with more samples; its neighbours stand in for it so the loop does not blink.
    frame = small[i] if i else Image.blend(small[59], small[1], .5)
    Image.composite(frame.convert('RGB').resize(SIZE, Image.LANCZOS), still, moving).save(out / f'f{i:03d}.png', compress_level=1)
