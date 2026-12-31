#!/usr/bin/env python3
"""
MIDNIGHT CARNIVAL — Build Visual Before/After Comparison Sheet
Shows Original Source Sheet Region alongside Corrected v3 Transparent Extraction
on BOTH Dark (#202A50) and Light (#FAF2E3) backgrounds.
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT.parent / "01-RAW-IMAGE-ASSETS"
MANIFEST = {a["id"]: a for a in json.loads((ROOT / "data/asset-manifest.json").read_text(encoding="utf-8"))["assets"]}

# Representative difficult & previously defective assets across all affected sheets
SHOWCASE_IDS = [
    ("star_365th_master", "30: Smooth luminous glow de-fringe"),
    ("constellation_03_celestial_swan", "31: Constellation lines + sparkles"),
    ("orn_vintage_lantern", "35: Eliminated cream glow blotch"),
    ("orn_shooting_star", "35: Clean shooting-star tail"),
    ("orn_glowing_candle", "35: Candle flame glow de-fringe"),
    ("orn_vintage_compass", "35: Clean N/E/S/W & sparkles"),
    ("02_borders_01", "02: Removed 'Border' text & ribbon"),
    ("02_frames_01", "02: Removed corner flourish bleed"),
    ("02_patterns_01", "02: Removed top header ribbon"),
    ("02_patterns_02", "02: Clean botanical swatch"),
    ("02_dividers_02", "02: Complete intact moon divider"),
    ("03_lighting_01", "03: Bulb glow de-fringed on dark"),
    ("06_game_labels_07", "06: Removed stray left speck"),
    ("06_game_labels_11", "06: Eliminated left paper smudge"),
    ("06_numbers_symbols_01", "06: Real '0' (no header ribbon)"),
    ("23_shooting_stars_01", "23: Silky golden trail on dark"),
    ("23_shooting_stars_03", "23: Silky turquoise trail on dark"),
    ("25_odd_one_out_07", "25: Eliminated lower-left smudge"),
    ("26_collectible_stars_09", "26: Eliminated left paper bleed"),
    ("26_collectible_stars_12", "26: Precision 'Fading' ghost star"),
    ("27_score_counters_05", "27: Eliminated left paper blotch"),
    ("27_decorative_trims_08", "27: Clean Reward Chute (no ribbon)"),
]

def fit_img(im, max_w, max_h):
    sc = min(max_w / max(1, im.width), max_h / max(1, im.height))
    return im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.Resampling.LANCZOS)

def main():
    valid = [(aid, note) for aid, note in SHOWCASE_IDS if aid in MANIFEST]
    cols = 2
    rows = (len(valid) + cols - 1) // cols
    row_h = 190
    col_w = 680
    hdr_h = 64
    W, H = cols * col_w, hdr_h + rows * row_h

    canvas = Image.new("RGB", (W, H), (20, 24, 44))
    draw = ImageDraw.Draw(canvas)
    try:
        f_title = ImageFont.truetype("arialbd.ttf", 24)
        f_id = ImageFont.truetype("arialbd.ttf", 14)
        f_sm = ImageFont.truetype("arial.ttf", 12)
    except Exception:
        f_title = f_id = f_sm = ImageFont.load_default()

    draw.rectangle([0, 0, W, hdr_h], fill=(68, 18, 36))
    draw.text((20, 18), "MIDNIGHT CARNIVAL — Original Sheet vs Corrected v3 Extraction (Dark & Light Preview)", fill=(241, 220, 168), font=f_title)

    src_cache = {}
    for idx, (aid, note) in enumerate(valid):
        entry = MANIFEST[aid]
        r, c = divmod(idx, cols)
        x0, y0 = c * col_w, hdr_h + r * row_h
        img_h = row_h - 42
        box_w = (col_w - 24) // 3

        draw.rectangle([x0 + 4, y0 + 4, x0 + col_w - 4, y0 + row_h - 4], outline=(217, 166, 78), width=1)

        # Panel 1: Original sheet neighborhood (+26px context around bbox)
        rel = entry["original_filename"]
        if rel not in src_cache:
            src_cache[rel] = Image.open(RAW / rel).convert("RGB")
        src = src_cache[rel]
        bb = entry["source_coordinates"]
        pad = 26
        sx0 = max(0, bb["x"] - pad)
        sy0 = max(0, bb["y"] - pad)
        sx1 = min(src.width, bb["x"] + bb["w"] + pad)
        sy1 = min(src.height, bb["y"] + bb["h"] + pad)
        orig_crop = fit_img(src.crop((sx0, sy0, sx1, sy1)), box_w - 14, img_h - 24)

        p1x = x0 + 8
        draw.rectangle([p1x, y0 + 8, p1x + box_w, y0 + img_h], fill=(242, 232, 212))
        canvas.paste(orig_crop, (p1x + (box_w - orig_crop.width) // 2, y0 + 18 + (img_h - 24 - orig_crop.height) // 2))
        draw.text((p1x + 6, y0 + 9), "ORIGINAL SHEET", fill=(100, 31, 56), font=f_sm)

        # Load extracted PNG
        ext = Image.open(ROOT / entry["extracted_filename"]).convert("RGBA")
        ext_fit = fit_img(ext, box_w - 14, img_h - 24)

        # Panel 2: Corrected on Dark (#202A50)
        p2x = p1x + box_w + 4
        draw.rectangle([p2x, y0 + 8, p2x + box_w, y0 + img_h], fill=(32, 42, 80))
        canvas.paste(ext_fit, (p2x + (box_w - ext_fit.width) // 2, y0 + 18 + (img_h - 24 - ext_fit.height) // 2), ext_fit)
        draw.text((p2x + 6, y0 + 9), "FIXED (DARK)", fill=(241, 220, 168), font=f_sm)

        # Panel 3: Corrected on Light (#FAF2E3)
        p3x = p2x + box_w + 4
        draw.rectangle([p3x, y0 + 8, p3x + box_w, y0 + img_h], fill=(250, 242, 227))
        canvas.paste(ext_fit, (p3x + (box_w - ext_fit.width) // 2, y0 + 18 + (img_h - 24 - ext_fit.height) // 2), ext_fit)
        draw.text((p3x + 6, y0 + 9), "FIXED (LIGHT)", fill=(100, 31, 56), font=f_sm)

        # Caption bar
        draw.rectangle([x0 + 6, y0 + img_h, x0 + col_w - 6, y0 + row_h - 6], fill=(16, 20, 38))
        draw.text((x0 + 12, y0 + img_h + 4), f"{aid}  ({entry['width']}x{entry['height']})", fill=(245, 234, 215), font=f_id)
        draw.text((x0 + 12, y0 + img_h + 21), note, fill=(130, 215, 200), font=f_sm)

    out_path = ROOT / "public/assets/previews/comparison_extraction_fixes.png"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, format="PNG")
    print(f"Saved visual comparison plate ({len(valid)} assets) -> {out_path}")

if __name__ == "__main__":
    main()
