"""Paint the LinkedIn cover background (4200 x 700) in the X header's language.

Colours are sampled from brand/exports/voyager-x-header-3000x1000.png:
ink on the left, a wide soft electric blue band, a lavender edge and warm
paper on the right, a blue haze along the top, and visible film grain.

Run:  python3 render_backgrounds.py      (writes bg.png next to this file)
"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 4200, 700

C = lambda *v: np.array(v, np.float32) / 255
INK = C(16, 17, 24)
PAPER = C(235, 233, 228)

# Colour along u = distance from the paper edge (negative = towards the ink side).
STOPS = [
    (-1350, INK),
    (-1020, C(18, 22, 44)),
    (-760, C(24, 36, 104)),
    (-500, C(38, 66, 196)),
    (-240, C(50, 84, 222)),
    (-60, C(84, 114, 232)),
    (60, C(150, 164, 229)),
    (170, C(205, 208, 230)),
    (300, PAPER),
]
HAZE = C(70, 104, 226)


def ramp(u):
    us = np.array([s[0] for s in STOPS], np.float32)
    out = np.empty(u.shape + (3,), np.float32)
    for ch in range(3):
        out[..., ch] = np.interp(u, us, [s[1][ch] for s in STOPS])
    return out


def paint():
    ys = np.arange(H, dtype=np.float32)[:, None]
    xs = np.arange(W, dtype=np.float32)[None, :]
    t = ys / H

    # The paper edge leans slightly, and the blue band swells low down, like the X header.
    edge = 2980 + 70 * (1 - t) + 50 * np.sin(np.pi * t)
    swell = 1 + 0.35 * np.exp(-((t - 0.78) / 0.28) ** 2)
    u = (xs - edge) / np.where(xs < edge, swell, 1)
    img = ramp(u)

    # Blue haze along the top edge, strongest at the top left, never over the paper.
    haze = 0.78 * np.exp(-(ys / 150) ** 2) * (0.75 + 0.25 * np.exp(-((xs - 600) / 1800) ** 2))
    haze = haze * np.clip((edge - xs) / 400, 0, 1)
    img = img * (1 - haze[..., None]) + HAZE * haze[..., None]

    rng = np.random.default_rng(11)
    grain = rng.normal(0, 1, (H, W, 1)).astype(np.float32)
    img = img + grain * (4.5 / 255) * (0.5 + img.mean(axis=2, keepdims=True))
    img = np.clip(img * 255 + rng.uniform(-.5, .5, img.shape), 0, 255).astype(np.uint8)
    return Image.fromarray(img)


if __name__ == "__main__":
    paint().save(os.path.join(HERE, "bg.png"), optimize=True)
    print("bg.png", W, H)
