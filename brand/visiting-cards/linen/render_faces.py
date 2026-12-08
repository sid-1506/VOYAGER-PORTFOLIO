"""Card faces on linen board, 2100 x 1200 (3.5 x 2 in at 600 dpi).

Reads the ink masks face-layers.html renders (white on black, one per ink) and
lays each ink on a linen board: woven threads, loose fibres, lit from the card's
top. Writes face-front.png and face-back.png.

Steps, from this folder:
  1. Masks, one per layer (ink, white, deboss, mark):
       "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
         --hide-scrollbars --window-size=700,400 --force-device-scale-factor=3 \
         --allow-file-access-from-files --screenshot="$PWD/mask-ink.png" \
         "file://$PWD/face-layers.html?layer=ink"
  2. python3 render_faces.py
  3. python3 render_scene.py   (writes scene.png, the 2160 x 2160 mockup)
"""
import os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

HERE = os.path.dirname(os.path.abspath(__file__))
H, W = 1200, 2100


def mask(name, blur=0.0):
    m = np.asarray(Image.open(os.path.join(HERE, f"mask-{name}.png")).convert("L"), np.float32) / 255
    return gaussian_filter(m, blur) if blur else m


def elongated(rng, h, w, sy, sx):
    n = gaussian_filter(rng.standard_normal((h, w)).astype(np.float32), (sy, sx))
    return n / (n.std() + 1e-6)


def linen(h, w, seed, pitch=7.0):
    """Height field of a linen-embossed board, zero mean, unit spread."""
    rng = np.random.default_rng(seed)
    y = np.arange(h, dtype=np.float32)[:, None]
    x = np.arange(w, dtype=np.float32)[None, :]
    # Threads wander a little and swell and thin along their length (slubs).
    wob_h = elongated(rng, h, w, 4, 60) * 0.9
    wob_v = elongated(rng, h, w, 60, 4) * 0.9
    slub_h = 1 + 0.2 * elongated(rng, h, w, 2.5, 40)
    slub_v = 1 + 0.2 * elongated(rng, h, w, 40, 2.5)
    weft = (0.5 + 0.5 * np.cos(2 * np.pi * (y + wob_h) / pitch)) ** 1.6 * slub_h
    warp = (0.5 + 0.5 * np.cos(2 * np.pi * (x + wob_v) / pitch)) ** 1.6 * slub_v
    # Over-under: each crossing shows one thread on top.
    over = ((np.floor((x + wob_v) / pitch) + np.floor((y + wob_h) / pitch)) % 2).astype(np.float32)
    over = gaussian_filter(over, 1.0)
    weave = over * (weft + 0.55 * warp) + (1 - over) * (warp + 0.55 * weft)
    fibres = 0.45 * elongated(rng, h, w, 0.7, 14) + 0.35 * elongated(rng, h, w, 14, 0.7)
    mottle = 0.5 * elongated(rng, h, w, 80, 80)
    hgt = weave + 0.22 * fibres + 0.18 * mottle
    hgt = gaussian_filter(hgt, 0.6)
    return (hgt - hgt.mean()) / hgt.std()


def relief(m, depth):
    """Light from the card's top: d(height)/dy, positive where a slope faces the light."""
    hgt = gaussian_filter(m, 2.2) * depth
    return -np.gradient(hgt, axis=0)


def finish(rgb, hgt, albedo_k, shade_k):
    shade = -np.gradient(hgt, axis=0)  # threads facing the top catch the light
    lum = 1 + albedo_k * hgt + shade_k * shade
    return rgb * lum[..., None]


def save(rgb, name):
    Image.fromarray(np.clip(rgb * 255, 0, 255).round().astype(np.uint8)).save(os.path.join(HERE, name))


def srgb(hexs):
    return np.array([int(hexs[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def light_card():
    t = linen(H, W, 11)
    paper = srgb("#b6b7ba")
    ink = srgb("#1f3f7c")
    white = srgb("#f3f4f5")
    rgb = np.broadcast_to(paper, (H, W, 3)).copy()
    mw = mask("white")
    mi = mask("ink")
    # White ink: thick, sits on the threads, a slight raise.
    rgb = rgb * (1 - mw[..., None]) + white * mw[..., None]
    rgb *= (1 + 2.2 * relief(mw, 1.0))[..., None]
    # Blue ink soaks into the board, so the weave shows through it.
    rgb = rgb * (1 - mi[..., None]) + ink * mi[..., None]
    rgb = finish(rgb, t, 0.03, 0.09)
    return rgb


def blue_card():
    t = linen(H, W, 23)
    board = srgb("#1f3c70")
    foil = srgb("#dfe2e6")
    rgb = np.broadcast_to(board, (H, W, 3)).copy()
    md = mask("deboss")
    # Pressed letters: the floor a touch darker, the top wall in shadow, the bottom wall lit.
    rgb *= (1 - 0.10 * gaussian_filter(md, 1.2))[..., None]
    rgb *= (1 - 4.2 * relief(md, 1.0))[..., None]
    mm = mask("mark")
    rgb = rgb * (1 - mm[..., None]) + foil * mm[..., None]
    rgb *= (1 + 1.2 * relief(mm, 1.0))[..., None]
    rgb = finish(rgb, t, 0.06, 0.16)
    return rgb


if __name__ == "__main__":
    save(light_card(), "face-front.png")
    save(blue_card(), "face-back.png")
