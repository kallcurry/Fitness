"""Render PULSE icon master (1024px): dark bg + orange heartbeat pulse line."""
from PIL import Image, ImageDraw

S = 1024
img = Image.new('RGBA', (S, S), (10, 14, 26, 255))  # #0A0E1A
d = ImageDraw.Draw(img)

ORANGE = (255, 106, 61, 255)  # #FF6A3D
W = 64
# ECG-style: flat baseline, sharp upward peak, dip below, back to baseline
pts = [
    (148, 512),   # left endpoint
    (340, 512),   # flat baseline
    (415, 268),   # sharp up-peak (R wave)
    (490, 656),   # dip below (S wave)
    (570, 512),   # back to baseline
    (615, 418),   # small hump (T wave)
    (660, 512),
    (876, 512),   # right endpoint
]

for i in range(len(pts) - 1):
    d.line([pts[i], pts[i + 1]], fill=ORANGE, width=W)
for (x, y) in pts:
    r = W // 2
    d.ellipse([x - r, y - r, x + r, y + r], fill=ORANGE)

img.save('assets/icon-1024.png')
print('saved assets/icon-1024.png')
