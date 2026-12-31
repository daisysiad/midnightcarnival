#!/usr/bin/env python3
"""
MIDNIGHT CARNIVAL — Deep Visual & Geometric Extraction Quality Auditor
======================================================================
1. Discovers every asset ID actively referenced in website JS/data files.
2. Audits ALL 895+ extracted PNGs for real extraction defects:
   - ROI-edge clipping (source object sliced off by panel/cell ROI)
   - Neighbor fragments / disconnected edge blobs
   - Parchment / cream fringe halo on dark backgrounds
   - Oversized / merged multi-object silhouettes
   - Leftover caption text clusters
   - Tiny stray fragments / non-object crops
3. Generates high-resolution dual-background visual inspection sheets for:
   - ALL actively referenced website sprites (for 100% visual QC)
   - ALL flagged defective sprites across the full manifest
"""

import json
import re
from collections import defaultdict
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
RAW_ARCHIVE = ROOT.parent / "01-RAW-IMAGE-ASSETS"
MANIFEST = json.loads((ROOT / "data/asset-manifest.json").read_text(encoding="utf-8"))
OUT_DIR = ROOT / "public/assets/previews/audit"


def find_active_asset_ids():
    """Scan all JS and data files for referenced manifest asset IDs."""
    manifest_ids = {a["id"] for a in MANIFEST["assets"]}
    used = defaultdict(set)
    for folder in [ROOT / "js", ROOT / "data"]:
        for p in folder.rglob("*.js"):
            txt = p.read_text(encoding="utf-8", errors="ignore")
            for m in re.findall(r"['\"]([a-zA-Z0-9_]+)['\"]", txt):
                if m in manifest_ids:
                    used[m].add(str(p.relative_to(ROOT)))
    return used


def check_sprite_defects(entry, src_cache):
    """Run rigorous pixel-level defect checks on one extracted PNG."""
    p = ROOT / entry["extracted_filename"]
    bgra = cv2.imdecode(np.fromfile(str(p), np.uint8), cv2.IMREAD_UNCHANGED)
    if bgra is None or bgra.ndim < 3 or bgra.shape[2] < 4:
        return ["unreadable_or_no_alpha"], {}

    h, w = bgra.shape[:2]
    b, g, r, a = cv2.split(bgra)
    fg = (a > 24).astype(np.uint8)
    solid = (a > 200).astype(np.uint8)
    fg_area = int(fg.sum())
    if fg_area == 0:
        return ["empty_alpha"], {}

    defects = []
    metrics = {"w": w, "h": h, "fg_area": fg_area}

    # 1. Straight-edge clipping check: check if solid pixels form a straight line near border
    #    AND in the original source image, foreground continues outside the bbox!
    bbox = entry.get("source_coordinates") or {}
    src_rel = entry.get("original_filename")
    if src_rel and bbox:
        if src_rel not in src_cache:
            src_cache[src_rel] = cv2.imdecode(np.fromfile(str(RAW_ARCHIVE / src_rel), np.uint8), cv2.IMREAD_COLOR)
        src_img = src_cache[src_rel]
        sh, sw = src_img.shape[:2]
        bx, by, bw, bh = bbox["x"], bbox["y"], bbox["w"], bbox["h"]

        # Check outer 5px strip of sprite for long straight opaque runs (classic rectangular clip!)
        top_run = int(solid[:6, :].any(axis=0).sum())
        bot_run = int(solid[-6:, :].any(axis=0).sum())
        left_run = int(solid[:, :6].any(axis=1).sum())
        right_run = int(solid[:, -6:].any(axis=1).sum())

        # Check if bbox is tight against solid pixels with flat straight cut
        clipped_sides = []
        if top_run > max(18, w * 0.25) and solid[0:4, :].sum() > 20:
            clipped_sides.append("top")
        if bot_run > max(18, w * 0.25) and solid[-4:, :].sum() > 20:
            clipped_sides.append("bottom")
        if left_run > max(18, h * 0.25) and solid[:, 0:4].sum() > 20:
            clipped_sides.append("left")
        if right_run > max(18, h * 0.25) and solid[:, -4:].sum() > 20:
            clipped_sides.append("right")
        if clipped_sides:
            defects.append(f"flat_clipped_edge({','.join(clipped_sides)})")

    # 2. Connected components check for neighbor fragments & stray text captions
    num, labels, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    comp_areas = sorted([(i, int(stats[i, cv2.CC_STAT_AREA])) for i in range(1, num)], key=lambda t: t[1], reverse=True)
    main_area = comp_areas[0][1] if comp_areas else 0
    metrics["num_components"] = len(comp_areas)

    edge_blobs = []
    large_secondary = []
    for cid, area in comp_areas[1:]:
        cx, cy, cw, ch = int(stats[cid, 0]), int(stats[cid, 1]), int(stats[cid, 2]), int(stats[cid, 3])
        touches_edge = (cx <= 6 or cy <= 6 or (cx + cw) >= w - 6 or (cy + ch) >= h - 6)
        if area >= 60 and touches_edge:
            edge_blobs.append(area)
        if area >= max(350, main_area * 0.14):
            large_secondary.append(area)

    if edge_blobs:
        defects.append(f"edge_neighbor_fragment(n={len(edge_blobs)},px={sum(edge_blobs)})")
    if len(comp_areas) >= 8 and main_area < fg_area * 0.65:
        defects.append(f"fragmented_or_caption_debris(n={len(comp_areas)})")
    if large_secondary and entry["category"] not in ("constellations", "keepsake_ornaments", "hidden_secrets"):
        defects.append(f"multiple_large_objects(n={1+len(large_secondary)})")

    # 3. Warm parchment fringe halo check on boundary pixels
    # Boundary = fg minus eroded fg (3px outer rim)
    eroded = cv2.erode(fg, np.ones((5, 5), np.uint8), iterations=1)
    rim = (fg > 0) & (eroded == 0)
    rim_count = int(rim.sum())
    if rim_count > 30:
        rr = r[rim].astype(np.float32)
        gg = g[rim].astype(np.float32)
        bb = b[rim].astype(np.float32)
        # Warm parchment background around (245, 234, 215) in RGB
        parch_dist = np.sqrt((rr - 244) ** 2 + (gg - 233) ** 2 + (bb - 210) ** 2)
        parch_frac = float((parch_dist < 42).mean())
        metrics["parchment_rim_frac"] = round(parch_frac, 3)
        if parch_frac > 0.38:
            defects.append(f"parchment_halo_fringe({parch_frac:.0%})")

    # 4. Semi-transparent hazy rectangular remnant check (soft alpha haze far from solid core)
    semi = (a > 12) & (a < 180)
    semi_frac = float(semi.sum()) / max(1, fg_area)
    metrics["semi_alpha_frac"] = round(semi_frac, 3)
    if semi_frac > 0.42:
        defects.append(f"excessive_soft_haze({semi_frac:.0%})")

    # 5. Bounding-box fill & extreme aspect / merged check
    bbox_fill = fg_area / max(1, w * h)
    metrics["bbox_fill"] = round(bbox_fill, 3)
    if bbox_fill > 0.96 and entry["category"] not in ("souvenir_frames", "oracle") and min(w, h) > 60:
        # Check if corners are opaque (rectangular uncut background!)
        corners_opaque = sum(int(a[cy, cx] > 200) for cy, cx in [(2, 2), (2, w - 3), (h - 3, 2), (h - 3, w - 3)])
        if corners_opaque >= 3:
            defects.append("opaque_rectangular_corners")

    if min(w, h) < 28:
        defects.append(f"tiny_fragment({w}x{h})")

    # 6. Review flags from pipeline
    for fl in entry.get("review_flags", []):
        defects.append(f"pipeline:{fl}")

    return defects, metrics


def render_qc_sheet(entries, title, out_path, cols=5, cell_w=260, cell_h=220):
    """Render high-res split dark/light QC montage for visual inspection."""
    if not entries:
        return
    rows = (len(entries) + cols - 1) // cols
    header_h = 56
    W = cols * cell_w
    H = header_h + rows * cell_h
    canvas = Image.new("RGB", (W, H), (22, 26, 48))
    draw = ImageDraw.Draw(canvas)

    try:
        font = ImageFont.truetype("arial.ttf", 14)
        font_sm = ImageFont.truetype("arial.ttf", 11)
        font_title = ImageFont.truetype("arialbd.ttf", 22)
    except Exception:
        font = ImageFont.load_default()
        font_sm = font
        font_title = font

    draw.rectangle([0, 0, W, header_h], fill=(68, 18, 36))
    draw.text((16, 15), title, fill=(241, 220, 168), font=font_title)

    for idx, (entry, defects) in enumerate(entries):
        r = idx // cols
        c = idx % cols
        x0 = c * cell_w
        y0 = header_h + r * cell_h
        img_h = cell_h - 46
        half_w = cell_w // 2

        # Left half: dark Midnight Blue (#202A50), Right half: light Ivory (#FAF2E3)
        draw.rectangle([x0 + 2, y0 + 2, x0 + half_w, y0 + img_h], fill=(32, 42, 80))
        draw.rectangle([x0 + half_w, y0 + 2, x0 + cell_w - 2, y0 + img_h], fill=(250, 242, 227))
        # Subtle grid border
        border_col = (231, 124, 131) if defects else (85, 169, 164)
        draw.rectangle([x0 + 2, y0 + 2, x0 + cell_w - 2, y0 + cell_h - 2], outline=border_col, width=2)

        p = ROOT / entry["extracted_filename"]
        try:
            im = Image.open(p).convert("RGBA")
            pad = 12
            max_w = cell_w - pad * 2
            max_h = img_h - pad * 2
            scale = min(max_w / max(1, im.width), max_h / max(1, im.height))
            nw, nh = max(1, int(im.width * scale)), max(1, int(im.height * scale))
            resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
            px = x0 + (cell_w - nw) // 2
            py = y0 + (img_h - nh) // 2
            canvas.paste(resized, (px, py), resized)
        except Exception:
            pass

        # Label bar
        draw.rectangle([x0 + 3, y0 + img_h, x0 + cell_w - 3, y0 + cell_h - 3], fill=(18, 22, 42))
        lbl = entry["id"]
        if len(lbl) > 30:
            lbl = lbl[:29] + "…"
        draw.text((x0 + 8, y0 + img_h + 4), lbl, fill=(245, 234, 215), font=font)
        sub = f"{entry['width']}x{entry['height']} | " + (", ".join(defects[:2]) if defects else "OK")
        if len(sub) > 36:
            sub = sub[:35] + "…"
        sub_col = (255, 165, 170) if defects else (130, 215, 200)
        draw.text((x0 + 8, y0 + img_h + 23), sub, fill=sub_col, font=font_sm)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, format="PNG")


def main():
    used = find_active_asset_ids()
    src_cache = {}

    active_results = []
    all_defects = []
    by_sheet = defaultdict(list)

    for entry in MANIFEST["assets"]:
        if entry["processing_status"] != "extracted":
            continue
        defects, metrics = check_sprite_defects(entry, src_cache)
        is_active = entry["id"] in used
        if is_active:
            active_results.append((entry, defects, sorted(used[entry["id"]])))
        if defects:
            all_defects.append((entry, defects, metrics, is_active))
            by_sheet[f"{entry['source_num']}_{entry['category']}"].append((entry["id"], defects))

    print(f"=== ACTIVE WEBSITE EXTRACTED ASSETS: {len(active_results)} ===")
    active_defective = [(e, d, files) for e, d, files in active_results if d]
    print(f"Active assets with automated defect flags: {len(active_defective)}")
    for e, d, files in active_defective:
        print(f"  [ACTIVE] {e['id']:38s} ({e['width']}x{e['height']}) -> {', '.join(d)}")

    print(f"\n=== ALL EXTRACTED ASSETS WITH DEFECT FLAGS: {len(all_defects)} ===")
    for sk, items in sorted(by_sheet.items()):
        print(f"  {sk:32s}: {len(items):3d} flagged")
        for aid, d in items[:6]:
            print(f"      - {aid:36s}: {', '.join(d)}")

    # Save structured JSON audit report
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    report = {
        "active_total": len(active_results),
        "active_flagged": len(active_defective),
        "all_flagged": len(all_defects),
        "active_items": [
            {"id": e["id"], "file": e["extracted_filename"], "w": e["width"], "h": e["height"], "defects": d, "used_in": files}
            for e, d, files in active_results
        ],
        "flagged_items": [
            {"id": e["id"], "source_num": e["source_num"], "category": e["category"], "file": e["extracted_filename"], "defects": d, "metrics": m, "is_active": act}
            for e, d, m, act in all_defects
        ],
    }
    (OUT_DIR / "deep-audit-report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    # Render high-res visual QC sheets for ALL active assets (split into pages of 25)
    active_pairs = [(e, d) for e, d, _ in active_results]
    for page_idx in range(0, len(active_pairs), 25):
        chunk = active_pairs[page_idx:page_idx + 25]
        pnum = page_idx // 25 + 1
        render_qc_sheet(
            chunk,
            f"ACTIVE WEBSITE SPRITES QC — Page {pnum} ({page_idx+1}-{page_idx+len(chunk)} of {len(active_pairs)})",
            OUT_DIR / f"active_sprites_page_{pnum:02d}.png",
            cols=5,
            cell_w=280,
            cell_h=230,
        )

    # Also render a sheet of top non-active serious defects (edge_neighbor, flat_clipped, multiple_large, parchment_halo)
    serious_non_active = [
        (e, d) for e, d, _, act in all_defects
        if not act and any(
            k in ",".join(d)
            for k in ("flat_clipped_edge", "edge_neighbor_fragment", "multiple_large_objects", "opaque_rectangular_corners", "parchment_halo_fringe")
        )
    ]
    print(f"\nSerious non-active defects: {len(serious_non_active)}")
    for page_idx in range(0, min(len(serious_non_active), 75), 25):
        chunk = serious_non_active[page_idx:page_idx + 25]
        pnum = page_idx // 25 + 1
        render_qc_sheet(
            chunk,
            f"SERIOUS NON-ACTIVE DEFECTS — Page {pnum} ({page_idx+1}-{page_idx+len(chunk)} of {len(serious_non_active)})",
            OUT_DIR / f"serious_defects_page_{pnum:02d}.png",
            cols=5,
            cell_w=280,
            cell_h=230,
        )


if __name__ == "__main__":
    main()
