"""Render the LinkedIn cover and its check previews.

Run:  python3 render.py            (previews only, into ./previews)
      python3 render.py --final    (also writes the final cover files)
"""
import os
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
W, H = 4200, 700
MAX_BYTES = 3 * 1024 * 1024
FONT = os.path.join(HERE, "Inter.ttf")

NOGO = (0, 200, 1250, 700)          # page logo area: background only
SAFE = (1350, 120, 3900, 580)       # all text and key visuals


def shoot(out):
    subprocess.run([
        CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
        f"--window-size={W},{H}", "--force-device-scale-factor=1",
        "--virtual-time-budget=4000", "--allow-file-access-from-files",
        f"--screenshot={out}", "file://" + os.path.join(HERE, "index.html"),
    ], check=True, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
    im = Image.open(out).convert("RGB")
    assert im.size == (W, H), im.size
    return im


def font(size, weight=500):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


def logo_overlay(im):
    """A 400 x 400 rounded square where the LinkedIn page logo sits."""
    o = im.copy().convert("RGBA")
    layer = Image.new("RGBA", o.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    box = (110, 300, 510, 700)
    d.rounded_rectangle(box, radius=36, fill=(255, 255, 255, 255), outline=(255, 255, 255, 255), width=8)
    d.rounded_rectangle((box[0] - 8, box[1] - 8, box[2] + 8, box[3] + 8), radius=44, outline=(10, 11, 15, 255), width=8)
    d.text(((box[0] + box[2]) / 2, (box[1] + box[3]) / 2), "Page logo", fill=(10, 11, 15, 255),
           font=font(44), anchor="mm")
    return Image.alpha_composite(o, layer).convert("RGB")


def safe_zones(im):
    o = im.copy().convert("RGBA")
    layer = Image.new("RGBA", o.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rectangle(NOGO, fill=(255, 60, 60, 80), outline=(255, 90, 90, 230), width=6)
    d.rectangle(SAFE, fill=(60, 220, 120, 45), outline=(80, 230, 130, 230), width=6)
    # mobile trim (10% each side) and the edge margins
    for x in (420, W - 420):
        d.line((x, 0, x, H), fill=(255, 200, 60, 230), width=4)
    d.line((W - 300, 0, W - 300, H), fill=(255, 255, 255, 120), width=3)
    f = font(40)
    d.text((40, 220), "No go zone", fill=(255, 210, 210, 255), font=f)
    d.text((SAFE[0] + 20, SAFE[3] + 14), "Main safe zone", fill=(190, 255, 210, 255), font=f)
    d.text((440, 20), "Mobile trim", fill=(255, 220, 120, 255), font=f)
    d.text((W - 410, 20), "Mobile trim", fill=(255, 220, 120, 255), font=f, anchor="ra")
    return Image.alpha_composite(o, layer).convert("RGB")


def mobile_crop(im):
    return im.crop((420, 0, W - 420, H))


def save_small(im, path):
    if path.endswith(".png"):
        im.save(path, optimize=True)
    else:
        im.save(path, quality=92, subsampling=0, optimize=True)
    return os.path.getsize(path)


def save_final(im, stem):
    """PNG if it fits under 3 MB, otherwise a high quality JPG."""
    png = os.path.join(HERE, stem + ".png")
    im.save(png, optimize=True)
    if os.path.getsize(png) <= MAX_BYTES:
        return png
    os.remove(png)
    for q in (95, 93, 90):
        jpg = os.path.join(HERE, stem + ".jpg")
        im.save(jpg, quality=q, subsampling=0, optimize=True)
        if os.path.getsize(jpg) <= MAX_BYTES:
            return jpg
    raise SystemExit(f"{stem} still over 3 MB")


if __name__ == "__main__":
    final = "--final" in sys.argv
    prev = os.path.join(HERE, "previews") if not final else HERE
    os.makedirs(prev, exist_ok=True)
    raw = os.path.join(HERE, "_render.png")
    im = shoot(raw)
    os.remove(raw)

    save_small(logo_overlay(im), os.path.join(prev, "preview-with-logo-overlay.png"))
    save_small(safe_zones(im), os.path.join(prev, "preview-safe-zones.png"))
    save_small(mobile_crop(im), os.path.join(prev, "preview-mobile-crop.png"))

    if final:
        for out in (save_final(im, "voyager-linkedin-cover-4200x700"),
                    save_final(im.resize((1536, 256), Image.LANCZOS).crop((12, 0, 1524, 256)), "voyager-linkedin-cover-1512x256")):
            print(os.path.basename(out), Image.open(out).size, f"{os.path.getsize(out) / 1024 / 1024:.2f} MB")
    print("done")
