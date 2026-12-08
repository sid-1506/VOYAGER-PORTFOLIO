"""Paint the brochure background as one tall canvas and cut it into five pages.

All five pages share one continuous space: the glows sit across page edges, so
the bottom of one page runs straight into the top of the next. Gradients are
computed in float and dithered with fine noise, so there is no banding.

Run:  python render_backgrounds.py      (writes bg-1.jpg … bg-6.jpg next to this file)
      python render_backgrounds.py 6    (only page 6)
"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
S = 2                       # pixels per CSS px
PW, PH, N = 794, 1123, 6    # page size in CSS px, page count

INK = np.array([10, 11, 15], np.float32) / 255
SPACE = np.array([4, 5, 11], np.float32) / 255
SIGNAL = np.array([29, 62, 230], np.float32) / 255
SOFT = np.array([74, 108, 255], np.float32) / 255
GLOW = np.array([205, 214, 255], np.float32) / 255

# Soft lights: (cx, cy, rx, ry, colour, strength), positions in CSS px on the tall canvas.
B = [PH * i for i in range(N + 1)]   # page boundaries
LIGHTS = [
    # page 1: faint light top right
    (780, -60, 460, 320, SIGNAL, .42),
    # page 2 -> 3: a glow on the right edge, shared by both pages
    (860, B[2], 430, 300, SIGNAL, .62),
    (800, B[2], 200, 130, SOFT, .45),
    # page 3 -> 4: a glow on the left edge
    (-60, B[3], 460, 300, SIGNAL, .55),
    (-20, B[3], 200, 130, SOFT, .35),
    # page 4 -> 5: a wide, low light across the seam
    (420, B[4] + 40, 640, 240, SIGNAL, .40),
    # page 5: the sunrise at the bottom
    (400, B[5] + 120, 760, 560, SIGNAL, .95),
    (400, B[5] + 30, 420, 280, SOFT, .80),
    (420, B[5] + 10, 220, 130, GLOW, .45),
]
# page 6 (founders) is painted on its own: the page-5 sunrise does not spill into it.
LIGHTS6 = [
    (780, B[5] - 40, 420, 300, SIGNAL, .38),   # faint light top right, like the cover
    (222, B[5] + 640, 330, 400, SIGNAL, .70),  # a glow behind each portrait
    (222, B[5] + 600, 150, 190, SOFT, .40),
    (572, B[5] + 640, 330, 400, SIGNAL, .70),
    (572, B[5] + 600, 150, 190, SOFT, .40),
    (400, B[6] + 80, 700, 300, SIGNAL, .55),   # low light along the bottom edge
]

# Page 1 horizon: a planet whose top edge sits at y = 842 in the middle of the page.
HR = 1300.0
HCX, HCY = PW / 2, 842 + HR


def screen(base, colour, a):
    return 1 - (1 - base) * (1 - a[..., None] * colour)


def paint(page):
    h, w = PH * S, PW * S
    ys = (np.arange(h, dtype=np.float32) / S + page * PH)[:, None]
    xs = (np.arange(w, dtype=np.float32) / S)[None, :]
    img = np.broadcast_to(INK, (h, w, 3)).copy()

    # planet and its glowing rim
    d = np.sqrt((xs - HCX) ** 2 + (ys - HCY) ** 2) - HR        # >0 outside, <0 inside
    d = np.where(ys < HCY, d, -1e4)                             # only the top of the planet is ever seen
    inside = np.clip(-d / 420, 0, 1)
    depth = np.where(d < 0, 1 - inside, 0)[..., None]
    planet = SPACE * (1 - inside[..., None]) + INK * inside[..., None]
    img = np.where((d < 0)[..., None], planet, img)
    above = np.clip(d, 0, None)
    img = screen(img, SIGNAL, np.where(d >= 0, .75 * np.exp(-above / 120), 0))
    img = screen(img, SOFT, np.where(d >= 0, .70 * np.exp(-above / 30), 0))
    img = screen(img, SIGNAL, np.where(d < 0, .35 * np.exp(d / 40), 0))
    img = screen(img, GLOW, .95 * np.exp(-(d / 1.3) ** 2))      # the thin bright rim
    del depth

    for cx, cy, rx, ry, col, a in (LIGHTS6 if page == 5 else LIGHTS):
        g = np.exp(-2.2 * (((xs - cx) / rx) ** 2 + ((ys - cy) / ry) ** 2))
        img = screen(img, col, (a * g).astype(np.float32))

    rng = np.random.default_rng(page)
    grain = rng.normal(0, 1, (h, w, 1)).astype(np.float32)
    img = img + grain * (2.2 / 255) * (0.6 + img.mean(axis=2, keepdims=True))
    img = np.clip(img * 255 + rng.uniform(-.5, .5, img.shape), 0, 255).astype(np.uint8)
    return Image.fromarray(img, "RGB")


for p in [int(a) - 1 for a in __import__('sys').argv[1:]] or range(N):
    paint(p).save(os.path.join(HERE, f"bg-{p + 1}.jpg"), quality=93, subsampling=0)
    print("bg", p + 1)
