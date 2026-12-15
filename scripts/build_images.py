"""Convert the source paintings in menu-images/ into web-ready WebP files in public/img/.

- Trims transparent margins and re-centres each painting on a square canvas,
  so every card lines up regardless of how the source was cropped.
- Normalises the inconsistent source names (dongo/dango, seasame/sesame, ...)
  into the keys used by src/data/*.ts.

Run with:  npm run images   (needs Pillow: pip3 install pillow)
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "menu-images"
WC = SRC / "watercolour-images"
OUT = ROOT / "public" / "img"

PAINTING_SIZE = 900      # px, square
TOPPING_SIZE = 400


def trim_square(im: Image.Image, size: int, pad_ratio: float = 0.06) -> Image.Image:
    im = im.convert("RGBA")
    alpha = im.getchannel("A").point(lambda a: 255 if a > 12 else 0)
    bbox = alpha.getbbox()
    if bbox:
        im = im.crop(bbox)
    side = int(max(im.size) * (1 + pad_ratio * 2))
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    return canvas.resize((size, size), Image.LANCZOS)


def save(im: Image.Image, name: str, quality: int = 82) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(OUT / f"{name}.webp", "WEBP", quality=quality, method=6)


# --- menu items: output key -> source file -------------------------------------
MENU = {
    "matcha-latte": "wc-matcha-latte.png",
    "matcha-latte-hot": "wc-matcha-latte-hot.png",
    "hojicha-latte": "wc-hojicha-latte.png",
    "hojicha-latte-hot": "wc-hojicha-latte-hot.png",
    "matcha-cloud": "wc-matcha-ckoud.png",
    "hojicha-cloud": "wc-hojicha-ckoud.png",
    "matcha-frappe": "wc-matcha-frappe-cream.png",
    "matcha-frappe-nocream": "matcha-frappe-nocream.png",
    "hojicha-frappe": "wc-hojicha-frappe-cream.png",
    "hojicha-frappe-nocream": "hojicha-frappe-nocream.png",
    "sencha": "wc-sencha.png",
    "hojicha-tea": "wc-hijicha.png",
    "genmaicha": "wc-genmaicha.png",
    "kabusecha": "wc-kabusecha.png",
    "gyokuro": "wc-gyokuro.png",
    "tencha": "wc-tencha.png",
    "matcha-tart": "wc-matcha-tart.png",
    "hojicha-tart": "wc-hojicha-tart.png",
    "matcha-roll-cake": "wc-matcha-roll-cake.png",
    "hojicha-roll-cake": "hojicha-roll-cake.png",
    "matcha-nama": "wc-matcha-nama.png",
    "hojicha-nama": "wc-hojicha-nama.png",
    "monaka": "wc-monaka-strawberry-redbean.png",
    "matcha-kakigori": "matcha-kakigori.png",
    "hojicha-kakigori": "wc-hojicha-kakigori.png",
    "eel-bento": "wc-eel-bento.png",
    "wagyu-bento": "wc-wagyu-bento.png",
    "mapo-tofu": "wc-mapo-tofu.png",
    "soba": "wc-soba.png",
}

TOPPINGS = {
    "t-dango": "wc-dongo.png",
    "t-ube": "wc-ube-foam.png",
    "t-sesame": "wc-seasame-foam.png",
    "t-redbean": "wc-red-bean.png",
    "t-strawberry": "wc-strawberry-jam.png",
    "t-peach": "wc-peach-puree.png",
    "t-mango": "wc-mango-puree.png",
}

# Painted UI from the HTML prototypes (already web-sized), copied as-is to public/img/ui-*.
PROTO_UI = SRC / "prototype-ui"

# --- latte builder combos: parse inconsistent names --------------------------------
TOP_ALIASES = {"dango": "dango", "dongo": "dango", "ube": "ube", "sesame": "sesame", "seasame": "sesame"}
BOTTOM_ALIASES = {"redbean": "redbean", "redbeans": "redbean", "red-bean": "redbean",
                  "strawberry": "strawberry", "peach": "peach", "mango": "mango"}


# Source files whose name doesn't match their content.
MISLABELLED = {
    # Brown hojicha in the painting, despite the "matcha" file name.
    "wc-matcha-latte-hot-dongo-red-bean.png": "hojicha-latte-hot-dango-redbean",
}


def parse_latte(name: str):
    if name in MISLABELLED:
        return MISLABELLED[name]
    stem = name.removesuffix(".png")
    for base in ("matcha-latte", "hojicha-latte"):
        prefix = f"wc-{base}"
        if not stem.startswith(prefix):
            continue
        rest = stem[len(prefix):].lstrip("-")
        temp = "iced"
        if rest.startswith("hot"):
            temp, rest = "hot", rest[3:].lstrip("-")
        top = bottom = "none"
        rest = rest.replace("none-", "")
        for alias, key in TOP_ALIASES.items():
            if rest == alias or rest.startswith(alias + "-"):
                top, rest = key, rest[len(alias):].lstrip("-")
                break
        if rest:
            if rest not in BOTTOM_ALIASES:
                return None
            bottom = BOTTOM_ALIASES[rest]
        return f"{base}-{temp}-{top}-{bottom}"
    return None


def main() -> None:
    for key, f in MENU.items():
        save(trim_square(Image.open(WC / f), PAINTING_SIZE), key)
    for key, f in TOPPINGS.items():
        save(trim_square(Image.open(WC / f), TOPPING_SIZE, 0.02), key)
    combos = {}
    for f in sorted(p.name for p in WC.glob("wc-*-latte*.png")):
        key = parse_latte(f)
        if key and key not in combos:  # first match wins for duplicates
            combos[key] = f
    for key, f in combos.items():
        save(trim_square(Image.open(WC / f), PAINTING_SIZE), f"b-{key}")
    print(f"builder combos: {len(combos)}")
    for k in sorted(combos):
        print("  ", k, "<-", combos[k])

    build_ui()


def build_ui() -> None:
    import shutil
    for f in PROTO_UI.iterdir():
        if f.suffix in (".webp", ".png"):
            shutil.copyfile(f, OUT / f"ui-{f.name}")
    # Black ink slider track (replaces the prototype's brown one).
    track = Image.open(SRC / "ui-components" / "slider_black.png").convert("RGBA")
    track = track.crop(track.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox())
    track.thumbnail((640, 640), Image.LANCZOS)
    save(track, "ui-slider-track-black")
    # Radios: the ensō sits bottom-left of a 1.5x canvas so the selected state's
    # large painted check can overshoot the circle up and to the right.
    # The unselected state uses the same canvas so both line up exactly.
    enso = Image.open(PROTO_UI / "enso-off.webp").convert("RGBA")
    check = Image.open(SRC / "ui-components" / "check-mark.png").convert("RGBA")
    check = check.crop(check.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox())
    side = enso.width
    canvas = int(side * 1.5)
    off = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    off.alpha_composite(enso, (0, canvas - side))
    save(off, "ui-enso-off-pad")
    check.thumbnail((int(side * 1.17), int(side * 1.17)), Image.LANCZOS)  # 150% of the old 0.78
    on = off.copy()
    # Anchor by the tick's bottom point (measured: ~30% across, ~82% down the
    # cropped stroke) so it lands inside the lower half of the circle and only
    # the long stroke breaks out top-right, like a hand-ticked box.
    vx, vy = int(check.width * 0.30), int(check.height * 0.82)
    tx, ty = int(side * 0.47), canvas - side + int(side * 0.72)
    on.alpha_composite(check, (tx - vx, ty - vy))
    save(on, "ui-enso-check")
    # Open Graph image: logo on washi
    og = Image.open(SRC / "background" / "washi-paper.jpeg").convert("RGBA").resize((1200, 1200)).crop((0, 285, 1200, 915))
    big = Image.open(PROTO_UI / "logo.png").convert("RGBA")
    big.thumbnail((380, 540))
    og.alpha_composite(big, ((1200 - big.width) // 2, (630 - big.height) // 2))
    og.convert("RGB").save(OUT / "og.jpg", quality=85)


if __name__ == "__main__":
    main()
