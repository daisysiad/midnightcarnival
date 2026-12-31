#!/usr/bin/env python3
"""
MIDNIGHT CARNIVAL — Contact Sheet & Bounding-Box Preview Generator
==================================================================
Reads data/asset-manifest.json and generates visual inspection contact sheets
in public/assets/previews/ for EVERY processed asset sheet:
  1. `contact_<source_num>_<category>.png` — Grid of extracted transparent sprites
     rendered on a split Midnight Blue (#202A50) + subtle checkerboard swatch so
     both light glows and dark outlines are immediately inspectable, annotated
     with Asset ID, dimensions, and [REVIEW] status badge.
  2. `overlay_<source_num>_<category>.jpg` — Original sheet with color-coded
     bounding boxes drawn around every extracted crop (green = auto_ok,
     amber = needs_review) to verify zero clipping and zero missed objects.
  3. `contact_scenes_overview.jpg` — Overview grid of all 16 scene illustrations.

Usage:
  python scripts/build-asset-previews.py
"""

import json
import math
import sys
from collections import defaultdict
from pathlib import Path
from typing import Dict, List

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
RAW_ARCHIVE = PROJECT_ROOT.parent / "01-RAW-IMAGE-ASSETS"
MANIFEST_PATH = PROJECT_ROOT / "data" / "asset-manifest.json"
PREVIEWS_DIR = PROJECT_ROOT / "public" / "assets" / "previews"


def make_checkerboard(w: int, h: int, cell: int = 12, dark_mode: bool = True) -> Image.Image:
    """Create a split Dark Midnight / Light Ivory QC tile so every sprite is checked against BOTH backgrounds."""
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    yy, xx = np.indices((h, w))
    # Top-left triangle = Midnight Blue checkerboard, Bottom-right triangle = Warm Ivory checkerboard
    is_dark = (xx + yy) < ((w + h) // 2)
    even = ((yy // cell) + (xx // cell)) % 2 == 0

    arr[is_dark & even] = np.array([28, 37, 72], dtype=np.uint8)
    arr[is_dark & (~even)] = np.array([40, 52, 96], dtype=np.uint8)
    arr[(~is_dark) & even] = np.array([245, 236, 218], dtype=np.uint8)
    arr[(~is_dark) & (~even)] = np.array([232, 222, 200], dtype=np.uint8)
    return Image.fromarray(arr, mode="RGB")


def load_font(size: int = 13):
    candidates = [
        "C:/Windows/Fonts/consola.ttf",
        "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arial.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def build_contact_sheet(source_num: str, category: str, items: List[Dict]) -> Path:
    cols = 6 if len(items) >= 12 else max(3, min(5, len(items)))
    rows = math.ceil(len(items) / cols)

    tile_w, tile_h = 240, 240
    label_h = 52
    pad = 14
    header_h = 64

    sheet_w = pad + cols * (tile_w + pad)
    sheet_h = header_h + pad + rows * (tile_h + label_h + pad)

    canvas = Image.new("RGB", (sheet_w, sheet_h), (24, 28, 50))
    draw = ImageDraw.Draw(canvas)
    font_title = load_font(22)
    font_sm = load_font(12)
    font_xs = load_font(11)

    flagged_count = sum(1 for it in items if it.get("review_status") == "needs_review")
    title = f"SHEET {source_num} — {category.upper()} ({len(items)} crops | {flagged_count} flagged for review)"
    draw.rectangle([0, 0, sheet_w, header_h], fill=(100, 31, 56))
    draw.line([0, header_h - 2, sheet_w, header_h - 2], fill=(217, 166, 78), width=2)
    draw.text((18, 19), title, fill=(245, 234, 215), font=font_title)

    checker_base = make_checkerboard(tile_w, tile_h, cell=12, dark_mode=True)

    for idx, it in enumerate(items):
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (tile_w + pad)
        y0 = header_h + pad + r * (tile_h + label_h + pad)

        # Tile background
        canvas.paste(checker_base, (x0, y0))

        # Load extracted PNG
        img_path = PROJECT_ROOT / it["extracted_filename"]
        if img_path.exists():
            sprite = Image.open(img_path).convert("RGBA")
            sw, sh = sprite.size
            scale = min((tile_w - 16) / max(1, sw), (tile_h - 16) / max(1, sh))
            nw = max(1, int(round(sw * scale)))
            nh = max(1, int(round(sh * scale)))
            resized = sprite.resize((nw, nh), Image.Resampling.LANCZOS)
            ox = x0 + (tile_w - nw) // 2
            oy = y0 + (tile_h - nh) // 2
            canvas.paste(resized, (ox, oy), resized)

        # Border color based on review status
        is_flagged = it.get("review_status") == "needs_review"
        border_col = (235, 168, 52) if is_flagged else (85, 169, 164)
        draw.rectangle([x0, y0, x0 + tile_w, y0 + tile_h + label_h], outline=border_col, width=2)

        # Label bar
        draw.rectangle([x0 + 1, y0 + tile_h, x0 + tile_w - 1, y0 + tile_h + label_h - 1], fill=(18, 22, 40))
        short_id = it["id"] if len(it["id"]) <= 28 else it["id"][:25] + "..."
        draw.text((x0 + 6, y0 + tile_h + 4), short_id, fill=(245, 234, 215), font=font_sm)
        meta = f"{it['width']}x{it['height']}px"
        draw.text((x0 + 6, y0 + tile_h + 21), meta, fill=(217, 166, 78), font=font_xs)

        if is_flagged:
            flag_txt = ", ".join(it.get("review_flags", []))[:30]
            draw.text((x0 + 6, y0 + tile_h + 35), f"[REVIEW] {flag_txt}", fill=(231, 124, 131), font=font_xs)
        else:
            draw.text((x0 + 6, y0 + tile_h + 35), "[OK]", fill=(85, 169, 164), font=font_xs)

    out_path = PREVIEWS_DIR / f"contact_{source_num}_{category}.png"
    canvas.save(out_path, format="PNG", optimize=True)
    return out_path


def build_bbox_overlay(source_num: str, category: str, original_rel: str, items: List[Dict]) -> Path:
    src = RAW_ARCHIVE / original_rel
    data = np.fromfile(str(src), dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    h, w = img.shape[:2]

    for idx, it in enumerate(items, 1):
        sc = it.get("source_coordinates")
        if not sc:
            continue
        x, y, bw, bh = sc["x"], sc["y"], sc["w"], sc["h"]
        is_flagged = it.get("review_status") == "needs_review"
        col = (40, 175, 245) if is_flagged else (140, 210, 60)  # BGR amber vs teal-green
        cv2.rectangle(img, (x, y), (x + bw, y + bh), col, 3)
        cv2.putText(
            img, str(idx), (x + 4, max(22, y + 22)),
            cv2.FONT_HERSHEY_SIMPLEX, 0.65, (20, 20, 40), 4, cv2.LINE_AA
        )
        cv2.putText(
            img, str(idx), (x + 4, max(22, y + 22)),
            cv2.FONT_HERSHEY_SIMPLEX, 0.65, col, 2, cv2.LINE_AA
        )

    # Scale overlay to max width 1600px for crisp fast inspection
    if w > 1600:
        scale = 1600.0 / w
        img = cv2.resize(img, (1600, int(round(h * scale))), interpolation=cv2.INTER_AREA)

    out_path = PREVIEWS_DIR / f"overlay_{source_num}_{category}.jpg"
    ok, buf = cv2.imencode(".jpg", img, [int(cv2.IMWRITE_JPEG_QUALITY), 86])
    if ok:
        buf.tofile(str(out_path))
    return out_path


def build_scenes_overview(scenes: List[Dict]) -> Path:
    cols = 4
    rows = math.ceil(len(scenes) / cols)
    tw, th = 400, 235
    lh = 42
    pad = 14
    header_h = 60

    cw = pad + cols * (tw + pad)
    ch = header_h + pad + rows * (th + lh + pad)
    canvas = Image.new("RGB", (cw, ch), (24, 28, 50))
    draw = ImageDraw.Draw(canvas)
    font_title = load_font(22)
    font_sm = load_font(12)

    draw.rectangle([0, 0, cw, header_h], fill=(100, 31, 56))
    draw.text((18, 18), f"COMPLETE SCENES & INTERIORS OVERVIEW ({len(scenes)} illustrations)", fill=(245, 234, 215), font=font_title)

    for idx, sc in enumerate(scenes):
        r, c = idx // cols, idx % cols
        x0 = pad + c * (tw + pad)
        y0 = header_h + pad + r * (th + lh + pad)
        p = PROJECT_ROOT / sc["extracted_filename"]
        if p.exists():
            im = Image.open(p).convert("RGB")
            im.thumbnail((tw, th), Image.Resampling.LANCZOS)
            ox = x0 + (tw - im.width) // 2
            oy = y0 + (th - im.height) // 2
            canvas.paste(im, (ox, oy))
        border_col = (217, 166, 78) if sc.get("has_baked_storybook_border") else (85, 169, 164)
        draw.rectangle([x0, y0, x0 + tw, y0 + th + lh], outline=border_col, width=2)
        draw.rectangle([x0 + 1, y0 + th, x0 + tw - 1, y0 + th + lh - 1], fill=(18, 22, 40))
        tag = "FRAMED" if sc.get("has_baked_storybook_border") else "FULL-BLEED"
        draw.text((x0 + 6, y0 + th + 4), f"{sc['source_num']}: {sc['id'].replace('scene_', '')[:38]}", fill=(245, 234, 215), font=font_sm)
        draw.text((x0 + 6, y0 + th + 22), f"{sc['width']}x{sc['height']} | {tag}", fill=(217, 166, 78), font=font_sm)

    out_path = PREVIEWS_DIR / "contact_scenes_overview.jpg"
    canvas.save(out_path, format="JPEG", quality=88)
    return out_path


def main() -> int:
    if not MANIFEST_PATH.exists():
        print("ERROR: data/asset-manifest.json not found. Run scripts/slice-assets.py first.", file=sys.stderr)
        return 1

    PREVIEWS_DIR.mkdir(parents=True, exist_ok=True)
    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    scenes = [a for a in manifest["assets"] if a["category"] == "scenes"]
    extracted = [a for a in manifest["assets"] if a["processing_status"] == "extracted"]

    generated = []
    if scenes:
        p = build_scenes_overview(scenes)
        generated.append(p.name)
        print(f"Generated {p.name}")

    grouped: Dict[str, List[Dict]] = defaultdict(list)
    for it in extracted:
        grouped[it["source_num"]].append(it)

    for snum in sorted(grouped.keys()):
        items = grouped[snum]
        cat = items[0]["category"]
        orig_rel = items[0]["original_filename"]
        cp = build_contact_sheet(snum, cat, items)
        op = build_bbox_overlay(snum, cat, orig_rel, items)
        generated.extend([cp.name, op.name])
        print(f"Generated {cp.name} + {op.name} ({len(items)} items)")

    print(f"\nDone! Generated {len(generated)} preview files in {PREVIEWS_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
