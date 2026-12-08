"""Paint the LinkedIn cover background (4200 x 700) in the brochure 2 cover language.

Same palette and method as brand/brochures/v2/render_backgrounds.py: ink base, a planet
horizon with a thin bright rim along the bottom, a faint signal light in the
top right, float gradients dithered with fine grain so nothing bands.

Run:  python3 render_backgrounds.py      (writes bg.png next to this file)
"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 4200, 700

INK = np.array([10, 11, 15], np.float32) / 255
SPACE = np.array([4, 5, 11], np.float32) / 255
SIGNAL = np.array([29, 62, 230], np.float32) / 255
SOFT = np.array([74, 108, 255], np.float32) / 255
GLOW = np.array([205, 214, 255], np.float32) / 255

# Planet: a very wide curve whose top sits at y = 636, centred under the type.
HR = 6400.0
HCX, HCY = 2560.0, 636 + HR

# Soft lights: (cx, cy, rx, ry, colour, strength)
LIGHTS = [
    (4050, -120, 1100, 460, SIGNAL, .42),   # faint light top right, like the cover
    (3700, -40, 420, 200, SOFT, .10),
]


def screen(base, colour, a):
    return 1 - (1 - base) * (1 - a[..., None] * colour)


def paint():
    ys = np.arange(H, dtype=np.float32)[:, None]
    xs = np.arange(W, dtype=np.float32)[None, :]
    img = np.broadcast_to(INK, (H, W, 3)).copy()

    d = np.sqrt((xs - HCX) ** 2 + (ys - HCY) ** 2) - HR       # >0 above the planet
    inside = np.clip(-d / 420, 0, 1)
    planet = SPACE * (1 - inside[..., None]) + INK * inside[..., None]
    img = np.where((d < 0)[..., None], planet, img)
    above = np.clip(d, 0, None)
    img = screen(img, SIGNAL, np.where(d >= 0, .75 * np.exp(-above / 120), 0))
    img = screen(img, SOFT, np.where(d >= 0, .70 * np.exp(-above / 30), 0))
    img = screen(img, SIGNAL, np.where(d < 0, .35 * np.exp(d / 40), 0))
    img = screen(img, GLOW, .95 * np.exp(-(d / 1.6) ** 2))     # the thin bright rim

    for cx, cy, rx, ry, col, a in LIGHTS:
        g = np.exp(-2.2 * (((xs - cx) / rx) ** 2 + ((ys - cy) / ry) ** 2))
        img = screen(img, col, (a * g).astype(np.float32))

    rng = np.random.default_rng(7)
    grain = rng.normal(0, 1, (H, W, 1)).astype(np.float32)
    img = img + grain * (1.8 / 255) * (0.6 + img.mean(axis=2, keepdims=True))
    img = np.clip(img * 255 + rng.uniform(-.5, .5, img.shape), 0, 255).astype(np.uint8)
    return Image.fromarray(img, "RGB")


if __name__ == "__main__":
    paint().save(os.path.join(HERE, "bg.png"), optimize=True)
    print("bg.png", W, H)
