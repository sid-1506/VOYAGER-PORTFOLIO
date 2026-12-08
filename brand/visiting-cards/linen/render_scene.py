"""The showcase: both cards on a fluted wood block, deep blue desk, ribbed glass,
a grid block and a pen, lit from the top left. 2160 x 2160.

Everything is laid out in a "world" turned 30 degrees from the picture, so the
block's flutes and the grid run straight along the axes; the world is built as a
height field plus colour, lit and shadowed, then turned and cropped.
Run render_faces.py first.
"""
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = 2160
S = 1.25                       # supersample
FIN = int(OUT * S)             # 2700
N = 3840                       # world canvas, covers the turned square
C = N / 2
TURN = 30.0                    # world x axis points down-right in the picture
rng = np.random.default_rng(5)

# Light from the top left of the picture, 40 degrees up. In world axes:
LD = np.array([-0.774, -0.633])
ELEV = np.radians(40)
L = np.array([LD[0] * np.cos(ELEV), LD[1] * np.cos(ELEV), np.sin(ELEV)], np.float32)

yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
U = (xx - C) / S               # world units = final picture px
V = (yy - C) / S
del xx, yy


def hexrgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def noise(sy, sx, shape=(N, N), seed=None):
    """Smooth noise, unit spread, built small and scaled up."""
    r = np.random.default_rng(seed)
    h = max(4, int(shape[0] / max(sy, 1) * 3)); w = max(4, int(shape[1] / max(sx, 1) * 3))
    small = gaussian_filter(r.standard_normal((h, w)).astype(np.float32), 1.0)
    big = np.asarray(Image.fromarray(small, "F").resize((shape[1], shape[0]), Image.BICUBIC))
    return big / (big.std() + 1e-6)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


Hgt = np.zeros((N, N), np.float32)
alb = np.zeros((N, N, 3), np.float32)
spec_k = np.zeros((N, N), np.float32)
shin = np.full((N, N), 30, np.float32)

# --- Desk: deep space blue, a soft felt grain -----------------------------------
desk = hexrgb("#0d1d3c")
felt = 1 + 0.04 * noise(2, 2, seed=1) + 0.05 * noise(200, 200, seed=2)
alb[:] = desk * felt[..., None]

# --- Blue paper, top right, with the Voyager trajectory in fine lines -------------
paper_zone = V < -900
pap = hexrgb("#1b3463")
alb[paper_zone] = pap * (1 + 0.03 * noise(2, 2, seed=3))[paper_zone][..., None]
Hgt[paper_zone] = 1.5 * S
lines = Image.new("L", (N, N), 0)
d = ImageDraw.Draw(lines)
# A faceted net: a few nodes, each tied to its near neighbours by long straight lines.
nodes = [(-520, -1010), (-180, -1240), (60, -980), (330, -1180), (240, -1460), (620, -1000),
         (760, -1300), (520, -1560), (-60, -1600), (-420, -1420), (980, -1080), (900, -1560)]
for i, a in enumerate(nodes):
    for b in sorted(nodes, key=lambda p: (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2)[1:4]:
        d.line([(C + a[0] * S, C + a[1] * S), (C + b[0] * S, C + b[1] * S)], fill=255, width=max(2, int(2.0 * S)))
for a, b in [((-700, -940), (1200, -1700)), ((-300, -900), (300, -1800)), ((450, -900), (-100, -1800))]:
    d.line([(C + a[0] * S, C + a[1] * S), (C + b[0] * S, C + b[1] * S)], fill=255, width=max(2, int(2.0 * S)))
ln = np.asarray(lines, np.float32) / 255 * paper_zone
alb += (hexrgb("#4d73bf") - alb) * (0.75 * ln)[..., None]
del lines, ln

# --- Fluted wood block --------------------------------------------------------------
V0, V1 = -900.0, 250.0
TOP = 62.0
P = 112.0                                 # flute pitch
block = (V > V0) & (V < V1)
t = ((V - V0) % P) / P
t = t ** 0.72                             # crest nearer the light, long slope toward the camera
x = 2 * t - 1
prof = np.sqrt(np.clip(1 - x * x, 0, 1)) ** 0.6
groove = smooth(0.80, 0.99, np.abs(x))
wood_h = (TOP + 40 * prof) * S
Hgt = np.where(block, wood_h, Hgt)

# Beech: fine grain running along the flutes, slow colour drift, the odd darker streak.
g = V + 6 * noise(30, 900, seed=11) + 2.5 * noise(8, 120, seed=12)
grain = 0.5 + 0.5 * np.sin(2 * np.pi * g / 7.5) * (0.6 + 0.4 * noise(20, 400, seed=13))
grain = np.clip(grain + 0.35 * noise(1.5, 60, seed=14), 0, 1)
drift = noise(400, 1500, seed=15)
light_w = hexrgb("#a47a58"); dark_w = hexrgb("#4a3021")
mixw = np.clip(0.42 + 0.32 * grain + 0.14 * drift, 0, 1)[..., None]
wood = dark_w + (light_w - dark_w) * mixw
wood *= (1 - 0.5 * groove)[..., None]
wood *= (0.55 + 0.45 * smooth(-900, -250, V))[..., None]
alb = np.where(block[..., None], wood, alb)
spec_k = np.where(block, 0.08, spec_k)
shin = np.where(block, 14, shin)

# The block's end, toward the bottom right: end grain, in shade.
U_END = 1250.0
past = block & (U > U_END)
endf = past & (U < U_END + 0.55 * (wood_h / S))
alb = np.where(endf[..., None], wood * 0.5, alb)
Hgt = np.where(endf, wood_h * (1 - (U - U_END) / (0.55 * (wood_h / S) + 1e-3)) ** 0.5, Hgt)
gone = past & ~endf
Hgt = np.where(gone, 0, Hgt)
alb = np.where(gone[..., None], alb * 0 + desk * felt[..., None], alb)
block = block & ~past

# The block's near side, facing the camera: plain wood in shade.
side = (V >= V1) & (V < V1 + 34) & (U < U_END)
alb = np.where(side[..., None], wood * 0.42, alb)
Hgt = np.where(side, (TOP * (1 - (V - V1) / 34)) * S, Hgt)
del t, x, prof, groove, g, grain, drift, mixw, wood

# --- Grid block, bottom left --------------------------------------------------------
GU, GV = -450.0, 330.0
gb = (U < GU) & (V > GV)
Q = 96.0
a = ((U - GU) % Q) / Q
b = ((V - GV) % Q) / Q
bev = 0.06
cell = np.minimum.reduce([smooth(0, bev, a), smooth(0, bev, 1 - a), smooth(0, bev, b), smooth(0, bev, 1 - b)])
grid_h = (44 + 14 * cell) * S
Hgt = np.where(gb, grid_h, Hgt)
gg = V + 5 * noise(20, 700, seed=21)
gr = np.clip(0.5 + 0.5 * np.sin(2 * np.pi * gg / 8) + 0.3 * noise(1.5, 50, seed=22), 0, 1)
tile_tone = noise(Q * S * 0.9, Q * S * 0.9, seed=23)  # each square cut from its own bit of wood
gw = hexrgb("#a27a56") + (hexrgb("#dcb48c") - hexrgb("#a27a56")) * np.clip(0.5 + 0.2 * gr + 0.15 * tile_tone, 0, 1)[..., None]
gw *= (0.5 + 0.5 * cell)[..., None]
alb = np.where(gb[..., None], gw, alb)
gside = (U >= GU) & (U < GU + 26) & (V > GV)
alb = np.where(gside[..., None], gw * 0.5, alb)
Hgt = np.where(gside, (48 * (1 - (U - GU) / 26)) * S, Hgt)
del a, b, cell, grid_h, gg, gr, tile_tone, gw

# --- Pen, lying along the flutes on the desk ----------------------------------------
PV = 1055.0
PU0 = -268.0
du = U - PU0
rad = np.where(du < 0, 0,
      np.where(du < 26, 3 + 12 * du / 26,
      np.where(du < 64, 15 + 3 * (du - 26) / 38,
      np.where(du < 150, 18 + 22 * (du - 64) / 86, 42.0))))
dv = V - PV
pen = (du >= 0) & (np.abs(dv) < rad)
pen_h = np.sqrt(np.clip(rad ** 2 - dv ** 2, 0, None)) + 4
Hgt = np.where(pen, np.maximum(Hgt, pen_h * S), Hgt)
chrome = (du < 64)
alb = np.where((pen & chrome)[..., None], hexrgb("#9aa0a8"), alb)
alb = np.where((pen & ~chrome & (du < 150))[..., None], hexrgb("#11131a"), alb)
alb = np.where((pen & (du >= 150))[..., None], hexrgb("#1f3a6e"), alb)
ring = pen & (du > 147) & (du < 156)
alb = np.where(ring[..., None], hexrgb("#c9ced6"), alb)
spec_k = np.where(pen, np.where(chrome | ring, 1.4, 0.35), spec_k)
shin = np.where(pen, np.where(chrome | ring, 80, 22), shin)
del du, rad, dv, pen_h

# --- Cards ----------------------------------------------------------------------------
CARD_W, CARD_H = 1120, 640
CARD_LIFT = 110.0
cards = [("face-front.png", (-405, -70), hexrgb("#a2a3a6")),
         ("face-back.png", (478, -10), hexrgb("#152a50"))]
card_layers = []
for fname, (cu, cv), edge in cards:
    face = Image.open(os.path.join(HERE, fname)).convert("RGB")
    w, h = int(CARD_W * S), int(CARD_H * S)
    face = face.resize((w, h), Image.LANCZOS)
    rgba = face.copy(); rgba.putalpha(255)
    # Rounded print corners, barely.
    m = Image.new("L", (w * 4, h * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 4 - 1, h * 4 - 1), radius=int(7 * S * 4), fill=255)
    rgba.putalpha(m.resize((w, h), Image.LANCZOS))
    rot = rgba.rotate(80, resample=Image.BICUBIC, expand=True)
    arr = np.asarray(rot, np.float32) / 255
    ox = int(C + cu * S - rot.width / 2); oy = int(C + cv * S - rot.height / 2)
    card_layers.append((arr, ox, oy, edge))
    al = arr[..., 3]
    sl = (slice(oy, oy + rot.height), slice(ox, ox + rot.width))
    Hgt[sl] = np.where(al > 0.5, CARD_LIFT * S, Hgt[sl])

# --- Light ------------------------------------------------------------------------------
gy, gx = np.gradient(Hgt)
nz = np.ones_like(Hgt)
norm = np.sqrt(gx * gx + gy * gy + 1)
ndl = np.clip((-gx * L[0] - gy * L[1] + L[2]) / norm, 0, 1)

# Shadows: march toward the light over the height field.
shadow = np.zeros((N, N), np.float32)
tanE = np.tan(ELEV)
step = 2.0
for k in range(1, 95):
    dx = int(round(LD[0] * step * k)); dy = int(round(LD[1] * step * k))
    # shifted[p] = Hgt[p + (dx, dy)], the height one step toward the light
    shifted = np.zeros_like(Hgt)
    src = Hgt[max(0, dy):N + min(0, dy), max(0, dx):N + min(0, dx)]
    shifted[max(0, -dy):N - max(0, dy), max(0, -dx):N - max(0, dx)] = src
    occ = np.clip((shifted - Hgt - step * k * tanE) / (3 * S), 0, 1)
    np.maximum(shadow, occ, out=shadow)
del shifted, src, occ
shadow = 0.55 * gaussian_filter(shadow, 7 * S) + 0.45 * gaussian_filter(shadow, 2 * S)

# Ambient occlusion: low spots next to high ones.
ao = np.clip((gaussian_filter(Hgt, 14 * S) - Hgt) / (22 * S), 0, 1)

# Specular (Blinn), viewer straight above.
hv = L + np.array([0, 0, 1], np.float32); hv /= np.linalg.norm(hv)
ndh = np.clip((-gx * hv[0] - gy * hv[1] + hv[2]) / norm, 0, 1)
spec = spec_k * ndh ** shin
del gx, gy, norm, ndh

key = hexrgb("#ffe9d2") * 1.5
amb = hexrgb("#7f93c8") * 0.16
lightf = (amb + key * (ndl * (1 - 0.93 * shadow))[..., None]) * (1 - 0.55 * ao)[..., None]
img = alb * lightf + spec[..., None] * hexrgb("#fff6ea")
del lightf, ndl, spec, ao

# Cards on top: their own lit face, a sliver of board edge toward the camera.
for arr, ox, oy, edge in card_layers:
    hh, ww = arr.shape[:2]
    sl = (slice(oy, oy + hh), slice(ox, ox + ww))
    al = arr[..., 3]
    sh_c = shadow[sl]
    # edge: the card silhouette nudged toward the camera (picture down = world (+.5, +.87))
    e = np.zeros_like(al)
    o = int(round(3.2 * S))
    e[int(o * 0.87):, int(o * 0.5):] = al[:hh - int(o * 0.87), :ww - int(o * 0.5)]
    region = img[sl]
    region[:] = region * (1 - e[..., None]) + (edge * 1.1) * e[..., None]
    uu_c = U[sl]; vv_c = V[sl]
    cu0 = (ox + ww / 2 - C) / S; cv0 = (oy + hh / 2 - C) / S
    toward = (-(uu_c - cu0) * LD[0] - (vv_c - cv0) * LD[1]) / 560
    lit = arr[..., :3] * ((0.97 + 0.09 * toward) * (1 - 0.6 * sh_c))[..., None]
    region[:] = region * (1 - al[..., None]) + lit * al[..., None]

# --- Ribbed glass, top left: flutes across the wood, a little refraction --------------
GU0, GV0 = -880.0, 160.0
y0 = 0; y1 = int(C + GV0 * S); x0 = 0; x1 = int(C + GU0 * S)
sub = img[y0:y1, x0:x1]
uu = U[y0:y1, x0:x1]; vv = V[y0:y1, x0:x1]
PG = 44.0
f = ((uu - GU0) % PG) / PG
fx = 2 * f - 1
off = (-fx * PG * 0.85) * S
soft = np.stack([gaussian_filter(img[..., c], (11 * S, 2.5 * S)) for c in range(3)], -1)  # the slats go soft behind the flutes
ys_, xs_ = np.mgrid[y0:y1, x0:x1].astype(np.float32)
coords = [np.clip(ys_ + 10 * S, 0, N - 1), np.clip(xs_ + off, 0, N - 1)]
ref = np.stack([map_coordinates(soft[..., c], coords, order=1, mode="nearest") for c in range(3)], -1)
del ys_, xs_, coords, soft
gl = ref * hexrgb("#ffe7cc") * 1.3 + hexrgb("#1a1a22") * 0.12
band = np.cos(np.pi * fx / 2) ** 0.7
hi = np.exp(-((fx + 0.42) / 0.07) ** 2) * 0.6 + np.exp(-((fx - 0.55) / 0.05) ** 2) * 0.14
gl = gl * (0.62 + 0.42 * band)[..., None] + hi[..., None] * hexrgb("#fff4e6")
gl *= (1 - 0.55 * smooth(0.82, 1.0, np.abs(fx)))[..., None]
# Bevelled glass edges, catching the light.
eu = smooth(0, 1, (GU0 - uu) / 14) ; ev = smooth(0, 1, (GV0 - vv) / 14)
rim = (1 - eu) + (1 - ev)
gl += np.clip(rim, 0, 1)[..., None] * 0.35
sub[:] = gl
# The glass edge's thin shadow on what lies beyond it.
edge_sh = np.zeros((N, N), np.float32)
edge_sh[(U > GU0) & (U < GU0 + 26) & (V < GV0)] = 1
edge_sh[(V > GV0) & (V < GV0 + 26) & (U < GU0 + 10)] = 1
edge_sh = gaussian_filter(edge_sh, 6 * S) * ((U > GU0) | (V > GV0))
img *= (1 - 0.5 * edge_sh)[..., None]
del sub, uu, vv, ref, gl, edge_sh, f, fx, off

# --- Turn, crop, finish -------------------------------------------------------------------
img8 = Image.fromarray((np.clip(img, 0, 1) ** (1 / 1.0) * 255).round().astype(np.uint8))
del img
turned = img8.rotate(-TURN, resample=Image.BICUBIC)
o = (N - FIN) // 2
pic = np.asarray(turned.crop((o, o, o + FIN, o + FIN)), np.float32) / 255
yy, xx = np.mgrid[0:FIN, 0:FIN].astype(np.float32) / FIN
pool = np.exp(-(((xx - 0.36) / 0.52) ** 2 + ((yy - 0.42) / 0.5) ** 2))
vign = 0.34 + 0.74 * pool
pic *= np.clip(vign, 0, 1.08)[..., None]
pic += 0.018 * np.random.default_rng(3).standard_normal((FIN, FIN, 1)).astype(np.float32)
pic = np.clip(pic, 0, 1)
pimg = Image.fromarray((pic * 255).round().astype(np.uint8))
# Camera tilted toward the top: the far edge narrower. Map output corners into a
# slightly larger source so the frame stays filled.
def persp(src_quad, size):
    import numpy.linalg as la
    (w, h) = size
    dst = [(0, 0), (w, 0), (w, h), (0, h)]
    A = []; B = []
    for (x, y), (u, v) in zip(dst, src_quad):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return la.solve(np.array(A, float), np.array(B, float)).tolist()
k = 0.11 * FIN
quad = [(0, 0), (FIN, 0), (FIN - k, FIN), (k, FIN)]  # near (bottom) edge comes closer, so it grows
pimg = pimg.transform((FIN, FIN), Image.PERSPECTIVE, persp(quad, (FIN, FIN)), Image.BICUBIC)
out = pimg.resize((OUT, OUT), Image.LANCZOS)
out.save(os.path.join(HERE, "scene.png"))
print("ok")
