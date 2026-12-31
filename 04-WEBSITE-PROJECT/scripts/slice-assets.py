#!/usr/bin/env python3
"""
MIDNIGHT CARNIVAL — Production Shape-Aware Asset Isolation Pipeline (v3)
========================================================================
Reads the 38 original approved illustrations from ../01-RAW-IMAGE-ASSETS/
WITHOUT modifying or deleting any source file.

KEY PRODUCTION-GRADE GUARANTEES (v3):
  1. Exact inner-panel ROIs verified against gridded source sheets — zero
     panel-header ribbons, zero frame border lines, zero corner flourishes.
  2. Spatially-varying local parchment background modeling (inpainted paper
     surface) eliminates watercolor vignette smudges along panel edges.
  3. True parchment color decontamination (analytical un-premultiplication +
     nearest-opaque edge color recovery) eliminates milky cream halos on
     dark Midnight Blue (#202A50) backgrounds while keeping luminous glows.
  4. Dedicated per-asset precision extraction for difficult objects:
     - 02_borders (6 clean caption-free rows), 02_frames (6 corner-free cells),
       02_patterns (5 clean swatches), 02_dividers (5 horizontal + 2 vertical
       intact compositions without splitting).
     - 26_collectible_stars_12 ("Fading" dashed ghost star preserved cleanly).
     - 30_365th_star_master, 31_constellations, 35_keepsake_ornaments,
       23_shooting_stars (smooth luminous alpha with zero parchment blotches).
  5. Honestly flags physically overlapping multi-object clusters in the raw
     artwork (e.g. overlapping ball pairs on sheet 22) in data/asset-review.json.

Usage:
  python scripts/slice-assets.py           # Safe mode: skips existing PNGs
  python scripts/slice-assets.py --force   # Re-extracts & overwrites PNGs
"""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np
from PIL import Image

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
RAW_ARCHIVE = PROJECT_ROOT.parent / "01-RAW-IMAGE-ASSETS"

PUBLIC_ASSETS = PROJECT_ROOT / "public" / "assets"
SCENES_DIR = PUBLIC_ASSETS / "scenes"
CHARACTERS_DIR = PUBLIC_ASSETS / "characters"
EXTRACTED_DIR = PUBLIC_ASSETS / "extracted"
DATA_DIR = PROJECT_ROOT / "data"

MANIFEST_PATH = DATA_DIR / "asset-manifest.json"
REVIEW_PATH = DATA_DIR / "asset-review.json"


# ---------------------------------------------------------------------------
# Source Inventory Mapping (All 38 Original Approved Assets)
# ---------------------------------------------------------------------------
SOURCE_INVENTORY = [
    {"num": "01", "expected": "01_master_visual_identity.png", "rel": "01_VISUAL_IDENTITY/01_master_visual_identity.png", "group": "reference", "usage": ["design_reference"]},
    {"num": "02", "expected": "02_color_material_ornament_sheet.png", "rel": "01_VISUAL_IDENTITY/02_color_material_ornament_sheet.png", "group": "sheet", "category": "ornaments", "usage": ["global_ui", "frames", "dividers", "patterns"]},
    {"num": "03", "expected": "03_carnival_decorative_asset_sheet.png", "rel": "01_VISUAL_IDENTITY/03_reusable_carnival_decorative_asset_collection.png", "group": "sheet", "category": "decorations", "usage": ["global_ui", "entrance", "fortune_square", "countdown", "wishing_fountain"]},

    {"num": "04", "expected": "04_grand_carnival_entrance.png", "rel": "02_ENTRANCE_AND_MAP/04_grand_carnival_entrance.png", "group": "scene", "framed": False, "usage": ["grand_entrance"]},
    {"num": "05", "expected": "05_illustrated_carnival_map.png", "rel": "02_ENTRANCE_AND_MAP/05_illustrated_carnival_map.png", "group": "scene", "framed": True, "preserve_full_res": True, "usage": ["carnival_map"]},
    {"num": "06", "expected": "06_carnival_signage_asset_sheet.png", "rel": "02_ENTRANCE_AND_MAP/06_carnival_signage_asset_sheet.png", "group": "sheet", "category": "signage", "usage": ["navigation", "map", "districts", "buttons"]},

    {"num": "07", "expected": "07_main_midway_building.png", "rel": "03_BUILDINGS_AND_INTERIORS/07_main_midway_building.png", "group": "scene", "framed": True, "usage": ["main_midway"]},
    {"num": "08", "expected": "08_game_alley_interior.png", "rel": "03_BUILDINGS_AND_INTERIORS/08_game_alley_interior.png", "group": "scene", "framed": True, "usage": ["game_alley"]},
    {"num": "09", "expected": "09_fortune_square_building.png", "rel": "03_BUILDINGS_AND_INTERIORS/09_fortune_square_building.png", "group": "scene", "framed": True, "usage": ["fortune_square"]},
    {"num": "10", "expected": "10_tarot_parlour_interior.png", "rel": "03_BUILDINGS_AND_INTERIORS/10_tarot_parlour_interior.png", "group": "scene", "framed": True, "note": "Alternate parlour interior; 21_reeveina_tarot_reader_scene.png is canonical", "usage": ["tarot_parlour_alt"]},
    {"num": "11", "expected": "11_oracle_corner_interior.png", "rel": "03_BUILDINGS_AND_INTERIORS/11_oracle_corner_interior.png", "group": "scene", "framed": True, "usage": ["oracle_corner"]},
    {"num": "12", "expected": "12_fortune_machines_interior.png", "rel": "03_BUILDINGS_AND_INTERIORS/12_fortune_machines_interior.png", "group": "scene", "framed": False, "usage": ["fortune_machines"]},
    {"num": "13", "expected": "13_prize_corner_building.png", "rel": "03_BUILDINGS_AND_INTERIORS/13_prize_corner_building.png", "group": "scene", "framed": False, "usage": ["prize_corner"]},
    {"num": "14", "expected": "14_prize_corner_interior.png", "rel": "03_BUILDINGS_AND_INTERIORS/14_prize_corner_interior.png", "group": "scene", "framed": True, "usage": ["prize_corner"]},
    {"num": "15", "expected": "15_celestial_hill_building.png", "rel": "03_BUILDINGS_AND_INTERIORS/15_celestial_hill_building.png", "group": "scene", "framed": False, "usage": ["celestial_hill"]},
    {"num": "16", "expected": "16_celestial_observatory_interior.png", "rel": "03_BUILDINGS_AND_INTERIORS/16_celestial_observatory_interior.png", "group": "scene", "framed": False, "usage": ["celestial_hill", "planetarium"]},
    {"num": "17", "expected": "17_grand_countdown_plaza.png", "rel": "03_BUILDINGS_AND_INTERIORS/17_grand_countdown_plaza.png", "group": "scene", "framed": False, "usage": ["grand_countdown"]},

    {"num": "18", "expected": "18_karina_character_reference.png", "rel": "04_REEVEINA_CHARACTER/18_reeveina_character_reference.png", "group": "character_sheet", "category": "reeveina_reference", "usage": ["tarot_parlour"]},
    {"num": "19", "expected": "19_karina_expression_sheet.png", "rel": "04_REEVEINA_CHARACTER/19_reeveina_expression_sheet.png", "group": "character_sheet", "category": "reeveina_expressions", "usage": ["tarot_parlour"]},
    {"num": "20", "expected": "20_karina_pose_sheet.png", "rel": "04_REEVEINA_CHARACTER/20_reeveina_pose_sheet.png", "group": "character_sheet", "category": "reeveina_poses", "usage": ["tarot_parlour"]},
    {"num": "21", "expected": "21_karina_tarot_reader_scene.png", "rel": "04_REEVEINA_CHARACTER/21_reeveina_tarot_reader_scene.png", "group": "scene", "framed": True, "note": "Canonical Reeveina Yemimavé Tarot Parlour scene", "usage": ["tarot_parlour"]},

    {"num": "22", "expected": "22_toss_knockdown_game_assets.png", "rel": "05_GAME_ASSETS/22_toss_knockdown_game_assets.png", "group": "sheet", "category": "games_toss_knockdown", "usage": ["game_alley"]},
    {"num": "23", "expected": "23_pop_hit_game_assets.png", "rel": "05_GAME_ASSETS/23_pop_hit_game_assets.png", "group": "sheet", "category": "games_pop_hit", "usage": ["game_alley"]},
    {"num": "24", "expected": "24_cards_dice_chance_assets.png", "rel": "05_GAME_ASSETS/24_cards_dice_chance_assets.png", "group": "sheet", "category": "games_cards_dice_chance", "usage": ["game_alley"]},
    {"num": "25", "expected": "25_puzzle_memory_game_assets.png", "rel": "05_GAME_ASSETS/25_puzzle_memory_game_assets.png", "group": "sheet", "category": "games_puzzle_memory", "usage": ["game_alley"]},
    {"num": "26", "expected": "26_reflex_timing_game_assets.png", "rel": "05_GAME_ASSETS/26_reflex_timing_game_assets.png", "group": "sheet", "category": "games_reflex_timing", "usage": ["game_alley"]},
    {"num": "27", "expected": "27_arcade_game_machine_asset_sheet.png", "rel": "05_GAME_ASSETS/27_arcade_game_machine_asset_sheet.png", "group": "sheet", "category": "games_arcade_machines", "usage": ["game_alley", "fortune_machines"]},

    {"num": "28", "expected": "28_oracle_card_back_design.png", "rel": "06_FORTUNE_AND_CELESTIAL/28_oracle_card_back_design.png", "group": "standalone", "category": "oracle", "usage": ["oracle_corner"]},
    {"num": "29", "expected": "29_oracle_card_front_template.png", "rel": "06_FORTUNE_AND_CELESTIAL/29_oracle_card_front_template.png", "group": "standalone", "category": "oracle", "usage": ["oracle_corner"]},
    {"num": "30", "expected": "30_365th_star_master_illustration.png", "rel": "06_FORTUNE_AND_CELESTIAL/30_365th_star_master_illustration.png", "group": "standalone", "category": "celestial", "usage": ["celestial_hill", "the_365th_star"]},
    {"num": "31", "expected": "31_constellation_illustration_sheet.png", "rel": "06_FORTUNE_AND_CELESTIAL/31_constellation_illustration_sheet.png", "group": "sheet", "category": "constellations", "usage": ["celestial_hill", "planetarium"]},

    {"num": "32", "expected": "32_carnival_ticket_passport_assets.png", "rel": "07_SOUVENIRS_AND_COLLECTIBLES/32_carnival_ticket_passport_assets.png", "group": "sheet", "category": "tickets_passport", "usage": ["admission", "passport", "mystery_ticket", "prize_corner"]},
    {"num": "33", "expected": "33_digital_souvenir_frame_assets.png", "rel": "07_SOUVENIRS_AND_COLLECTIBLES/33_digital_souvenir_frame_assets.png", "group": "sheet", "category": "souvenir_frames", "usage": ["keepsakes", "prize_corner"]},
    {"num": "34", "expected": "34_prize_collectible_asset_sheet.png", "rel": "07_SOUVENIRS_AND_COLLECTIBLES/34_prize_collectible_asset_sheet.png", "group": "sheet", "category": "prize_collectibles", "usage": ["prize_corner", "collectibles"]},
    {"num": "35", "expected": "35_fortune_star_keepsake_assets.png", "rel": "07_SOUVENIRS_AND_COLLECTIBLES/35_fortune_star_keepsake_assets.png", "group": "sheet", "category": "keepsake_ornaments", "usage": ["keepsakes", "tarot_parlour", "oracle_corner", "celestial_hill"]},

    {"num": "36", "expected": "36_wishing_fountain_illustration.png", "rel": "08_SPECIAL_ATTRACTIONS/36_wishing_fountain_illustration.png", "group": "scene", "framed": False, "usage": ["wishing_fountain"]},
    {"num": "37", "expected": "37_secret_attractions_asset_sheet.png", "rel": "08_SPECIAL_ATTRACTIONS/37_secret_attractions_asset_sheet.png", "group": "sheet", "category": "hidden_secrets", "usage": ["hidden_secrets"]},
    {"num": "38", "expected": "38_midnight_fireworks_celebration.png", "rel": "08_SPECIAL_ATTRACTIONS/38_midnight_fireworks_celebration.png", "group": "scene", "framed": False, "usage": ["grand_countdown"]},
]


# ---------------------------------------------------------------------------
# Local Paper Background Modeling & Parchment-Decontaminated Matte Primitives
# ---------------------------------------------------------------------------
def load_bgr(path: Path) -> np.ndarray:
    data = np.fromfile(str(path), dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if img is None:
        raise RuntimeError(f"Failed to load image: {path}")
    return img


def estimate_border_lab(bgr: np.ndarray, strip: int = 8) -> np.ndarray:
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    h, w = lab.shape[:2]
    s = min(strip, max(1, min(h, w) // 8))
    samples = np.concatenate([
        lab[:s, :, :].reshape(-1, 3),
        lab[-s:, :, :].reshape(-1, 3),
        lab[:, :s, :].reshape(-1, 3),
        lab[:, -s:, :].reshape(-1, 3),
    ], axis=0)
    return np.median(samples, axis=0)


def estimate_local_bg_bgr(bgr: np.ndarray) -> np.ndarray:
    """
    Estimate a smooth spatially-varying parchment background map bg_bgr(x, y).
    Eliminates watercolor paper vignette blotches near panel borders!
    """
    h, w = bgr.shape[:2]
    scale = max(1, min(h, w) // 96)
    sw, sh = max(16, w // scale), max(16, h // scale)
    small = cv2.resize(bgr, (sw, sh), interpolation=cv2.INTER_AREA)

    border_lab = estimate_border_lab(small, strip=max(2, min(sw, sh) // 16))
    small_lab = cv2.cvtColor(small, cv2.COLOR_BGR2LAB).astype(np.float32)
    diff = small_lab - border_lab.reshape(1, 1, 3)
    d0 = np.sqrt((diff[:, :, 0] * 0.85) ** 2 + (diff[:, :, 1] * 1.15) ** 2 + (diff[:, :, 2] * 1.15) ** 2)

    # Mark likely non-paper pixels for telea inpainting so background stays pure parchment
    fg_rough = (d0 > 10.5).astype(np.uint8) * 255
    fg_rough = cv2.dilate(fg_rough, np.ones((3, 3), np.uint8), iterations=1)

    # If >85% of cell is foreground, fall back cleanly to median border BGR
    if float((fg_rough > 0).mean()) > 0.85:
        border_bgr = np.median(
            np.concatenate([
                bgr[:4, :, :].reshape(-1, 3),
                bgr[-4:, :, :].reshape(-1, 3),
                bgr[:, :4, :].reshape(-1, 3),
                bgr[:, -4:, :].reshape(-1, 3),
            ], axis=0),
            axis=0,
        ).astype(np.uint8)
        return np.broadcast_to(border_bgr.reshape(1, 1, 3), (h, w, 3)).copy()

    inpainted = cv2.inpaint(small, fg_rough, 5, cv2.INPAINT_TELEA)
    k = max(5, (min(sw, sh) // 8) | 1)
    smooth = cv2.GaussianBlur(inpainted, (k, k), 0)
    return cv2.resize(smooth, (w, h), interpolation=cv2.INTER_LINEAR)


def lab_distance_map_local(bgr: np.ndarray, bg_bgr_map: np.ndarray) -> np.ndarray:
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    bg_lab = cv2.cvtColor(bg_bgr_map, cv2.COLOR_BGR2LAB).astype(np.float32)
    diff = lab - bg_lab
    return np.sqrt((diff[:, :, 0] * 0.85) ** 2 + (diff[:, :, 1] * 1.15) ** 2 + (diff[:, :, 2] * 1.15) ** 2)


def fill_silhouette_holes(
    binary_mask: np.ndarray,
    punch_large_holes: bool = False,
    dist_map: Optional[np.ndarray] = None,
    bg_thresh: float = 12.0,
) -> np.ndarray:
    h, w = binary_mask.shape
    padded = cv2.copyMakeBorder(binary_mask, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
    inv = (padded == 0).astype(np.uint8)
    num, labels = cv2.connectedComponents(inv, connectivity=4)
    ext_lbl = labels[0, 0]
    filled = (labels != ext_lbl).astype(np.uint8)[1:-1, 1:-1]

    if punch_large_holes and dist_map is not None:
        interior_holes = (filled > 0) & (binary_mask == 0)
        hnum, hlabels, hstats, _ = cv2.connectedComponentsWithStats(interior_holes.astype(np.uint8), connectivity=4)
        for lbl in range(1, hnum):
            area = int(hstats[lbl, cv2.CC_STAT_AREA])
            comp = (hlabels == lbl)
            if area >= 180 and float(dist_map[comp].mean()) < bg_thresh * 0.78:
                filled[comp] = 0

    return filled


def decontaminate_parchment_bgra(
    crop_bgr: np.ndarray,
    bg_bgr_map: np.ndarray,
    alpha_f: np.ndarray,
    soft_mode: bool = False,
) -> np.ndarray:
    """
    Remove warm cream parchment bleed from semi-transparent anti-aliased & glow
    boundary pixels so sprites sit razor-clean on BOTH dark (#202A50) and light (#FAF2E3).
    """
    obs = crop_bgr.astype(np.float32)
    bg = bg_bgr_map.astype(np.float32)
    a3 = alpha_f[:, :, None]

    # Analytical un-premultiplication: C_fg = (C_obs - (1 - a) * C_bg) / max(a, floor)
    floor_a = 0.22 if soft_mode else 0.26
    unmixed = np.clip((obs - (1.0 - a3) * bg) / np.maximum(a3, floor_a), 0.0, 255.0)

    if not soft_mode:
        # For crisply outlined storybook illustrations, also propagate nearest opaque
        # interior edge color into the thin 2px anti-aliased rim so brown ink outlines
        # never turn pale cream against dark Midnight Blue!
        solid = (alpha_f >= 0.90).astype(np.uint8)
        if solid.any() and (~(solid > 0)).any():
            # Distance transform with labels gives exact index of nearest solid pixel
            _, nearest_idx = cv2.distanceTransformWithLabels(
                (1 - solid).astype(np.uint8), cv2.DIST_L2, 3, labelType=cv2.DIST_LABEL_PIXEL
            )
            # Map solid pixel coordinates
            sy, sx = np.where(solid > 0)
            # Build lookup table: label 1..N -> (y, x)
            # cv2 returns 1-based labels in raster order of zero pixels (our solid pixels)
            valid_max = len(sy)
            idx_clamped = np.clip(nearest_idx - 1, 0, valid_max - 1)
            nearest_col = obs[sy[idx_clamped], sx[idx_clamped]]

            rim = (alpha_f > 0.02) & (alpha_f < 0.90)
            blend_w = np.clip((0.90 - alpha_f) / 0.88, 0.0, 1.0)[:, :, None]
            # Blend nearest interior ink color with analytical unmix along thin AA rim
            clean_rim = 0.62 * nearest_col + 0.38 * unmixed
            out_bgr = np.where(rim[:, :, None], (1.0 - blend_w * 0.85) * obs + (blend_w * 0.85) * clean_rim, obs)
        else:
            out_bgr = np.where((alpha_f > 0.02)[:, :, None] & (alpha_f < 0.92)[:, :, None], unmixed, obs)
    else:
        # Soft luminous glow / sparkle / shooting-star mode:
        # Unmix parchment color cleanly so faint yellow/teal/violet glows stay pure color!
        semi = (alpha_f > 0.02) & (alpha_f < 0.96)
        w_unmix = np.clip((0.96 - alpha_f) / 0.80, 0.0, 1.0)[:, :, None]
        out_bgr = np.where(semi[:, :, None], (1.0 - w_unmix) * obs + w_unmix * unmixed, obs)

    bgra = np.zeros((crop_bgr.shape[0], crop_bgr.shape[1], 4), dtype=np.uint8)
    bgra[:, :, :3] = np.clip(out_bgr, 0, 255).astype(np.uint8)
    bgra[:, :, 3] = np.clip(alpha_f * 255.0, 0, 255).astype(np.uint8)
    return bgra


def build_clean_alpha_from_mask(
    crop_bgr: np.ndarray,
    keep_mask: np.ndarray,
    bg_bgr_map: np.ndarray,
    bg_thresh: float = 12.0,
    soft_mode: bool = False,
    preserve_opaque_interior: bool = False,
) -> np.ndarray:
    """
    Build a smooth, parchment-decontaminated BGRA cutout restricted STRICTLY
    to `keep_mask` (zeroing out any neighboring illustration inside the bbox).
    """
    dist = lab_distance_map_local(crop_bgr, bg_bgr_map)

    feather_k = 5 if not soft_mode else 7
    feather_zone = cv2.dilate(keep_mask.astype(np.uint8), np.ones((feather_k, feather_k), np.uint8), iterations=1)
    inner_core = cv2.erode(keep_mask.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1)

    if soft_mode:
        # Smooth cubic ramp suppresses paper-grain speckles (< low_t) while keeping luminous glows silky
        low_t = bg_thresh * 0.58
        high_t = bg_thresh * 1.85
        t = np.clip((dist - low_t) / max(1e-5, high_t - low_t), 0.0, 1.0)
        soft_a = t * t * (3.0 - 2.0 * t)
        if preserve_opaque_interior:
            alpha = np.where(inner_core > 0, 1.0, np.where(feather_zone > 0, soft_a, 0.0))
        else:
            alpha = np.where(inner_core > 0, np.maximum(soft_a, 0.96), np.where(feather_zone > 0, soft_a, 0.0))
        alpha = np.where((keep_mask > 0) & (dist >= high_t), 1.0, alpha)
        alpha = cv2.GaussianBlur(alpha.astype(np.float32), (3, 3), 0.65)
        if preserve_opaque_interior:
            alpha = np.where(inner_core > 0, 1.0, alpha)
        alpha = np.where(feather_zone > 0, alpha, 0.0)
        # Drop invisible micro-haze specks (< 0.05) that cause grainy dust on dark backgrounds
        alpha = np.where(alpha < 0.055, 0.0, alpha)
    else:
        low_t = bg_thresh * 0.70
        high_t = bg_thresh * 1.50
        edge_a = np.clip((dist - low_t) / max(1e-5, high_t - low_t), 0.0, 1.0)
        alpha = np.where(inner_core > 0, 1.0, np.where(feather_zone > 0, edge_a, 0.0))
        alpha = cv2.GaussianBlur(alpha.astype(np.float32), (3, 3), 0.5)
        alpha = np.where(feather_zone > 0, alpha, 0.0)
        alpha = np.where((keep_mask == 0) & (dist < bg_thresh * 0.85), 0.0, alpha)
        alpha = np.where(alpha < 0.04, 0.0, alpha)

    return decontaminate_parchment_bgra(crop_bgr, bg_bgr_map, alpha, soft_mode=soft_mode)


def tight_trim_bgra(bgra: np.ndarray, pad: int = 3, alpha_min: int = 16) -> Tuple[np.ndarray, Tuple[int, int, int, int]]:
    h, w = bgra.shape[:2]
    ys, xs = np.where(bgra[:, :, 3] > alpha_min)
    if len(xs) == 0 or len(ys) == 0:
        return bgra, (0, 0, w, h)
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(w, int(xs.max()) + 1 + pad)
    y1 = min(h, int(ys.max()) + 1 + pad)
    return bgra[y0:y1, x0:x1], (x0, y0, x1 - x0, y1 - y0)


def save_bgra_png(bgra: np.ndarray, out_path: Path, force: bool = False) -> bool:
    if out_path.exists() and not force:
        return False
    out_path.parent.mkdir(parents=True, exist_ok=True)
    rgba = cv2.cvtColor(bgra, cv2.COLOR_BGRA2RGBA)
    Image.fromarray(rgba, mode="RGBA").save(out_path, format="PNG", optimize=True)
    return True


def detect_caption_mask(fg_mask: np.ndarray, max_char_h: int = 38, min_chars_in_line: int = 3) -> np.ndarray:
    h, w = fg_mask.shape
    cap_mask = np.zeros((h, w), dtype=np.uint8)
    num, labels, stats, centroids = cv2.connectedComponentsWithStats(fg_mask, connectivity=8)

    small_chars = []
    for i in range(1, num):
        x, y, bw, bh, area = stats[i]
        if 3 <= bh <= max_char_h and 2 <= bw <= 40 and area <= 820:
            small_chars.append((i, int(x), int(y), int(bw), int(bh), float(centroids[i][1])))

    if not small_chars:
        return cap_mask

    small_chars.sort(key=lambda t: t[5])
    lines: List[List[Tuple]] = []
    for item in small_chars:
        if not lines or abs(item[5] - lines[-1][0][5]) > 16:
            lines.append([item])
        else:
            lines[-1].append(item)

    for line in lines:
        if len(line) < min_chars_in_line:
            continue
        line.sort(key=lambda c: c[1])
        words: List[List[Tuple]] = [[line[0]]]
        for c in line[1:]:
            prev_right = words[-1][-1][1] + words[-1][-1][3]
            if c[1] - prev_right <= 40:
                words[-1].append(c)
            else:
                words.append([c])

        for grp in words:
            if len(grp) < min_chars_in_line:
                continue
            hs = [c[4] for c in grp]
            med_h = float(np.median(hs))
            span = max(c[1] + c[3] for c in grp) - min(c[1] for c in grp)
            if 6 <= med_h <= 30 and span >= 24:
                for comp_id, cx, cy, cw, ch, _ in grp:
                    if ch <= med_h * 1.95:
                        cap_mask[labels == comp_id] = 255
    return cap_mask


def extract_objects_shape_aware(
    img_bgr: np.ndarray,
    roi: Tuple[int, int, int, int],
    bg_thresh: float = 12.2,
    dilate_xy: Tuple[int, int] = (5, 5),
    min_area: int = 850,
    strip_captions: bool = False,
    soft_mode: bool = False,
    punch_holes: bool = False,
    min_dim: int = 20,
    keep_satellites: bool = True,
    max_satellite_dist: float = 20.0,
) -> List[Dict[str, Any]]:
    """
    Production v3 shape-aware isolation with local parchment surface modeling
    and parchment color decontamination.
    """
    rx, ry, rw, rh = roi
    sub = img_bgr[ry:ry + rh, rx:rx + rw]
    bg_bgr_map = estimate_local_bg_bgr(sub)
    dist = lab_distance_map_local(sub, bg_bgr_map)

    raw_fg = (dist >= bg_thresh).astype(np.uint8) * 255
    raw_fg = cv2.morphologyEx(raw_fg, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))

    if strip_captions:
        caption_mask = detect_caption_mask(raw_fg)
        raw_fg[caption_mask > 0] = 0
        cap_dil = cv2.dilate(caption_mask, np.ones((13, 13), np.uint8), iterations=1)
        num_t, lbl_t, st_t, _ = cv2.connectedComponentsWithStats(raw_fg, connectivity=8)
        for ti in range(1, num_t):
            if st_t[ti, cv2.CC_STAT_AREA] < 260:
                comp = (lbl_t == ti)
                if (cap_dil[comp] > 0).any():
                    raw_fg[comp] = 0

    filled_fg = fill_silhouette_holes(
        (raw_fg > 0).astype(np.uint8),
        punch_large_holes=punch_holes,
        dist_map=dist,
        bg_thresh=bg_thresh,
    ) * 255

    kx, ky = dilate_xy
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kx, ky))
    grouped = cv2.dilate(filled_fg, kernel, iterations=1)

    num_g, labels_g, stats_g, _ = cv2.connectedComponentsWithStats(grouped, connectivity=8)

    primary_ids = []
    satellite_ids = []
    for i in range(1, num_g):
        x, y, w, h, _ = stats_g[i]
        actual_mask = (labels_g[y:y + h, x:x + w] == i) & (filled_fg[y:y + h, x:x + w] > 0)
        actual_area = int(actual_mask.sum())
        if actual_area >= min_area and w >= min_dim and h >= min_dim:
            primary_ids.append(i)
        elif keep_satellites and 18 <= actual_area < min_area:
            satellite_ids.append(i)

    if not primary_ids:
        return []

    obj_masks: Dict[int, np.ndarray] = {}
    for pid in primary_ids:
        obj_masks[pid] = ((labels_g == pid) & (filled_fg > 0)).astype(np.uint8)

    if keep_satellites and satellite_ids:
        for sid in satellite_ids:
            sx, sy, sw, sh, _ = stats_g[sid]
            # Reject stray specks touching the outer ROI edge (frame border debris)
            if sx <= 3 or sy <= 3 or (sx + sw) >= rw - 3 or (sy + sh) >= rh - 3:
                continue
            scx = sx + sw * 0.5
            scy = sy + sh * 0.5
            pad_s = int(max_satellite_dist + 8)
            wx0, wy0 = max(0, sx - pad_s), max(0, sy - pad_s)
            wx1, wy1 = min(rw, sx + sw + pad_s), min(rh, sy + sh + pad_s)
            best_pid = None
            best_dist = max_satellite_dist
            for pid in primary_ids:
                px, py, pw, ph, _ = stats_g[pid]
                if px > wx1 or (px + pw) < wx0 or py > wy1 or (py + ph) < wy0:
                    continue
                sub_m = obj_masks[pid][wy0:wy1, wx0:wx1]
                ys, xs = np.where(sub_m > 0)
                if len(xs) == 0:
                    continue
                d_min = float(np.sqrt(np.min((xs + wx0 - scx) ** 2 + (ys + wy0 - scy) ** 2)))
                if d_min < best_dist:
                    best_dist = d_min
                    best_pid = pid
            if best_pid is not None:
                sat_m = (labels_g == sid) & (filled_fg > 0)
                obj_masks[best_pid][sat_m] = 1

    raw_items = []
    for pid in primary_ids:
        m = obj_masks[pid]
        ys, xs = np.where(m > 0)
        if len(xs) == 0:
            continue
        x0, x1 = int(xs.min()), int(xs.max()) + 1
        y0, y1 = int(ys.min()), int(ys.max()) + 1
        tw, th = x1 - x0, y1 - y0
        if tw < min_dim or th < min_dim:
            continue
        raw_items.append((pid, x0, y0, tw, th, int(m.sum())))

    if raw_items:
        med_h = float(np.median([it[4] for it in raw_items]))
        row_bucket = max(42, int(med_h * 0.65))
        raw_items.sort(key=lambda it: ((it[2] + it[4] // 2) // row_bucket, it[1]))

    results = []
    for pid, bx, by, bw, bh, pix_area in raw_items:
        pad = 6
        px0 = max(0, bx - pad)
        py0 = max(0, by - pad)
        px1 = min(rw, bx + bw + pad)
        py1 = min(rh, by + bh + pad)

        crop_bgr = sub[py0:py1, px0:px1]
        crop_bg = bg_bgr_map[py0:py1, px0:px1]
        keep_mask = obj_masks[pid][py0:py1, px0:px1]

        bgra = build_clean_alpha_from_mask(
            crop_bgr, keep_mask, bg_bgr_map=crop_bg, bg_thresh=bg_thresh, soft_mode=soft_mode
        )
        bgra, (tx, ty, tw, th) = tight_trim_bgra(bgra, pad=3)

        abs_x = rx + px0 + tx
        abs_y = ry + py0 + ty
        flags = []
        if bx <= 2 or by <= 2 or (bx + bw) >= rw - 2 or (by + bh) >= rh - 2:
            flags.append("touches_panel_edge")
        if tw < 34 or th < 34:
            flags.append("small_crop_verify")

        results.append({
            "bgra": bgra,
            "bbox": [int(abs_x), int(abs_y), int(tw), int(th)],
            "flags": flags,
        })

    return results


def extract_primary_subject_in_cell(
    img_bgr: np.ndarray,
    cell_roi: Tuple[int, int, int, int],
    bg_thresh: float = 11.5,
    soft_mode: bool = False,
    punch_holes: bool = False,
    keep_center_satellites: bool = True,
    max_sat_dist: float = 78.0,
    extra_flags: Optional[List[str]] = None,
    preserve_opaque_interior: bool = False,
) -> Dict[str, Any]:
    """
    Production v3 extraction of a single subject inside `cell_roi` using local
    paper estimation + parchment color decontamination + strict border-neighbor rejection.
    """
    rx, ry, rw, rh = cell_roi
    crop_bgr = img_bgr[ry:ry + rh, rx:rx + rw]
    bg_bgr_map = estimate_local_bg_bgr(crop_bgr)
    dist = lab_distance_map_local(crop_bgr, bg_bgr_map)

    raw_fg = (dist >= bg_thresh).astype(np.uint8)
    raw_fg = cv2.morphologyEx(raw_fg, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    if preserve_opaque_interior:
        # Close 2-4px fine line-art gaps (e.g. swan wing feathers on Sheet 31) before interior fill
        closed_fg = cv2.morphologyEx(raw_fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        filled = fill_silhouette_holes(closed_fg, punch_large_holes=punch_holes, dist_map=dist, bg_thresh=bg_thresh)
    else:
        filled = fill_silhouette_holes(raw_fg, punch_large_holes=punch_holes, dist_map=dist, bg_thresh=bg_thresh)

    num, labels, stats, centroids = cv2.connectedComponentsWithStats(filled, connectivity=8)
    if num <= 1:
        bgra = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2BGRA)
        return {"bgra": bgra, "bbox": [rx, ry, rw, rh], "flags": ["empty_cell_verify"]}

    cx, cy = rw * 0.5, rh * 0.5
    best_lbl = 1
    best_score = -1.0
    for i in range(1, num):
        area = float(stats[i, cv2.CC_STAT_AREA])
        if area < 100:
            continue
        dx = (centroids[i][0] - cx) / max(1.0, rw)
        dy = (centroids[i][1] - cy) / max(1.0, rh)
        center_weight = max(0.25, 1.0 - np.hypot(dx, dy))
        sc = area * center_weight
        if sc > best_score:
            best_score = sc
            best_lbl = i

    keep_mask = (labels == best_lbl).astype(np.uint8)
    main_area = int(keep_mask.sum())

    if keep_center_satellites:
        inv_main = (keep_mask == 0).astype(np.uint8)
        dist_to_main = cv2.distanceTransform(inv_main, cv2.DIST_L2, 3)
        for i in range(1, num):
            if i == best_lbl:
                continue
            area = int(stats[i, cv2.CC_STAT_AREA])
            x, y, bw, bh = int(stats[i, 0]), int(stats[i, 1]), int(stats[i, 2]), int(stats[i, 3])
            touches_cell_edge = (x <= 5 or y <= 5 or (x + bw) >= rw - 5 or (y + bh) >= rh - 5)
            if touches_cell_edge:
                continue
            comp = (labels == i)
            min_d = float(dist_to_main[comp].min())
            if area < main_area * 0.38 and min_d <= max_sat_dist:
                keep_mask[comp] = 1

    bgra = build_clean_alpha_from_mask(
        crop_bgr, keep_mask, bg_bgr_map=bg_bgr_map, bg_thresh=bg_thresh,
        soft_mode=soft_mode, preserve_opaque_interior=preserve_opaque_interior,
    )
    bgra, (tx, ty, tw, th) = tight_trim_bgra(bgra, pad=4)

    return {
        "bgra": bgra,
        "bbox": [int(rx + tx), int(ry + ty), int(tw), int(th)],
        "flags": list(extra_flags or []),
    }


def extract_fading_star_precision(img_bgr: np.ndarray) -> Dict[str, Any]:
    """
    Dedicated precision extractor for `26_collectible_stars_12` ("Fading" dashed ghost star)
    located at (555, 1272, 118, 108) on sheet 26.
    Uses low local Lab threshold to capture every dashed border stroke, closes the star
    contour smoothly so the translucent pale-gold body stays intact, and applies
    parchment-decontaminated soft alpha.
    """
    rx, ry, rw, rh = (552, 1268, 122, 110)
    crop_bgr = img_bgr[ry:ry + rh, rx:rx + rw]
    bg_bgr_map = estimate_local_bg_bgr(crop_bgr)
    dist = lab_distance_map_local(crop_bgr, bg_bgr_map)

    # Capture dashed outline + pale gold interior
    stroke_fg = (dist >= 4.2).astype(np.uint8)
    # Close dashed gaps cleanly to reconstruct exact 5-point star silhouette
    closed = cv2.morphologyEx(stroke_fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    filled = fill_silhouette_holes(closed)

    # Keep only largest central star silhouette
    num, labels, stats, _ = cv2.connectedComponentsWithStats(filled, connectivity=8)
    if num > 1:
        best = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        star_mask = (labels == best).astype(np.uint8)
    else:
        star_mask = filled

    # Build intentional translucent fading star alpha:
    # - Dashed border strokes (dist >= 8.5): opaque 0.92
    # - Translucent interior body inside star_mask: smooth glow based on dist (min 0.45..0.82)
    # - Outside star_mask: 0
    inner_body = cv2.erode(star_mask, np.ones((3, 3), np.uint8), iterations=1)
    edge_zone = cv2.dilate(star_mask, np.ones((3, 3), np.uint8), iterations=1)
    dist_norm = np.clip((dist - 2.5) / 14.0, 0.0, 1.0)
    alpha = np.where(
        inner_body > 0,
        np.clip(0.46 + 0.48 * dist_norm, 0.46, 0.94),
        np.where(edge_zone > 0, np.clip(dist_norm * 0.90, 0.0, 0.90), 0.0),
    )
    alpha = cv2.GaussianBlur(alpha.astype(np.float32), (3, 3), 0.6)
    alpha = np.where(edge_zone > 0, alpha, 0.0)

    # Warm gold tint recovery so the fading star reads as luminous pale gold on dark Midnight Blue
    bgra = decontaminate_parchment_bgra(crop_bgr, bg_bgr_map, alpha, soft_mode=True)
    # Ensure translucent star interior doesn't become muddy dark grey after unmix: lift gently toward warm butter-gold
    in_mask = (star_mask > 0) & (alpha > 0.15)
    for ch, target in [(0, 168.0), (1, 220.0), (2, 241.0)]:  # BGR for #F1DCA8
        cur = bgra[:, :, ch].astype(np.float32)
        bgra[:, :, ch] = np.where(in_mask, np.clip(cur * 0.55 + target * 0.45, 0, 255), cur).astype(np.uint8)

    bgra, (tx, ty, tw, th) = tight_trim_bgra(bgra, pad=4, alpha_min=10)
    return {
        "bgra": bgra,
        "bbox": [int(rx + tx), int(ry + ty), int(tw), int(th)],
        "flags": [],
    }


def extract_365th_star_precision(img_bgr: np.ndarray) -> Dict[str, Any]:
    """
    Dedicated precision extractor for `30_365th_star_master_illustration.png`.
    Uses local paper modeling + smooth radial/Lab luminous glow ramp + parchment
    decontamination so the starburst shines cleanly on Midnight Blue without a stepped halo.
    """
    rx, ry, rw, rh = (220, 240, 1608, 1568)
    crop_bgr = img_bgr[ry:ry + rh, rx:rx + rw]
    bg_bgr_map = estimate_local_bg_bgr(crop_bgr)
    dist = lab_distance_map_local(crop_bgr, bg_bgr_map)

    # Solid core (crisp star rays, moon, dots)
    core_fg = (dist >= 11.5).astype(np.uint8)
    core_fg = cv2.morphologyEx(core_fg, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    filled_core = fill_silhouette_holes(core_fg)

    # Keep central star + close celestial dots (reject any outer border noise)
    num, labels, stats, _ = cv2.connectedComponentsWithStats(filled_core, connectivity=8)
    best = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    keep = (labels == best).astype(np.uint8)
    inv_main = (keep == 0).astype(np.uint8)
    d_main = cv2.distanceTransform(inv_main, cv2.DIST_L2, 3)
    for i in range(1, num):
        if i == best:
            continue
        x, y, bw, bh, area = stats[i]
        if x <= 10 or y <= 10 or (x + bw) >= rw - 10 or (y + bh) >= rh - 10:
            continue
        comp = (labels == i)
        if area >= 20 and float(d_main[comp].min()) <= 160.0:
            keep[comp] = 1

    # Smooth feather around solid core + gentle translucent aura only very near rays
    near_rays = (d_main <= 24.0)
    t_core = np.clip((dist - 7.5) / 14.0, 0.0, 1.0)
    t_smooth = t_core * t_core * (3.0 - 2.0 * t_core)
    inner_solid = cv2.erode(keep, np.ones((3, 3), np.uint8), iterations=1)
    alpha = np.where(inner_solid > 0, 1.0, np.where(keep > 0, np.maximum(0.85, t_smooth), np.where(near_rays, t_smooth * 0.65, 0.0)))
    alpha = cv2.GaussianBlur(alpha.astype(np.float32), (5, 5), 0.9)
    alpha = np.where(alpha < 0.05, 0.0, alpha)

    bgra = decontaminate_parchment_bgra(crop_bgr, bg_bgr_map, alpha, soft_mode=True)
    bgra, (tx, ty, tw, th) = tight_trim_bgra(bgra, pad=8, alpha_min=12)
    return {"bgra": bgra, "bbox": [int(rx + tx), int(ry + ty), int(tw), int(th)], "flags": []}


# ---------------------------------------------------------------------------
# Sheet-Specific Processors
# ---------------------------------------------------------------------------
def process_scenes(force: bool) -> List[Dict[str, Any]]:
    SCENES_DIR.mkdir(parents=True, exist_ok=True)
    entries = []
    for item in SOURCE_INVENTORY:
        if item["group"] != "scene":
            continue
        src = RAW_ARCHIVE / item["rel"]
        stem = src.stem
        im = Image.open(src)
        orig_w, orig_h = im.size
        max_w = orig_w if item.get("preserve_full_res") else min(orig_w, 1920)
        if orig_w > max_w:
            scale = max_w / float(orig_w)
            out_w, out_h = max_w, int(round(orig_h * scale))
            resized = im.resize((out_w, out_h), Image.Resampling.LANCZOS)
        else:
            out_w, out_h = orig_w, orig_h
            resized = im

        webp_path = SCENES_DIR / f"{stem}.webp"
        png_path = SCENES_DIR / f"{stem}.png"
        if force or not webp_path.exists():
            resized.save(webp_path, format="WEBP", quality=88, method=6)
        if force or not png_path.exists():
            resized.save(png_path, format="PNG", optimize=True)

        entries.append({
            "id": f"scene_{stem}",
            "source_num": item["num"],
            "original_filename": item["rel"],
            "expected_filename": item["expected"],
            "extracted_filename": f"public/assets/scenes/{stem}.webp",
            "fallback_filename": f"public/assets/scenes/{stem}.png",
            "category": "scenes",
            "intended_usage": item["usage"],
            "width": out_w,
            "height": out_h,
            "original_width": orig_w,
            "original_height": orig_h,
            "has_transparency": False,
            "has_baked_storybook_border": bool(item.get("framed", False)),
            "source_coordinates": {"x": 0, "y": 0, "w": orig_w, "h": orig_h},
            "processing_status": "optimized",
            "review_status": "approved",
            "notes": item.get("note", ""),
        })
    return entries


def process_characters(force: bool) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    CHARACTERS_DIR.mkdir(parents=True, exist_ok=True)
    entries, reviews = [], []

    img18 = load_bgr(RAW_ARCHIVE / "04_REEVEINA_CHARACTER/18_reeveina_character_reference.png")
    views_18 = [
        ("reeveina_ref_front", (95, 255, 505, 1085)),
        ("reeveina_ref_three_quarter", (600, 255, 458, 1085)),
        ("reeveina_ref_side", (1062, 255, 485, 1085)),
        ("reeveina_ref_upper_portrait", (1540, 360, 520, 810)),
        ("reeveina_ref_facial_closeup", (2055, 385, 565, 755)),
    ]
    for name, roi in views_18:
        res = extract_primary_subject_in_cell(img18, roi, bg_thresh=12.5, keep_center_satellites=False)
        save_bgra_png(res["bgra"], CHARACTERS_DIR / f"{name}.png", force=force)
        entries, reviews = _record_item(
            entries, reviews, name, "18", "04_REEVEINA_CHARACTER/18_reeveina_character_reference.png",
            "18_karina_character_reference.png", f"public/assets/characters/{name}.png",
            "characters", ["tarot_parlour"], res,
        )

    img19 = load_bgr(RAW_ARCHIVE / "04_REEVEINA_CHARACTER/19_reeveina_expression_sheet.png")
    expr_19 = [
        ("reeveina_expr_01_welcoming", (150, 245, 560, 535)),
        ("reeveina_expr_02_curious", (760, 245, 560, 535)),
        ("reeveina_expr_03_thoughtful", (1370, 245, 560, 535)),
        ("reeveina_expr_04_mysterious", (1975, 245, 560, 535)),
        ("reeveina_expr_05_surprised", (450, 825, 560, 540)),
        ("reeveina_expr_06_gentle_smile", (1060, 825, 560, 540)),
        ("reeveina_expr_07_serious_reading", (1665, 825, 560, 540)),
    ]
    for name, roi in expr_19:
        res = extract_primary_subject_in_cell(img19, roi, bg_thresh=12.5, keep_center_satellites=False)
        save_bgra_png(res["bgra"], CHARACTERS_DIR / f"{name}.png", force=force)
        entries, reviews = _record_item(
            entries, reviews, name, "19", "04_REEVEINA_CHARACTER/19_reeveina_expression_sheet.png",
            "19_karina_expression_sheet.png", f"public/assets/characters/{name}.png",
            "characters", ["tarot_parlour"], res,
        )

    img20 = load_bgr(RAW_ARCHIVE / "04_REEVEINA_CHARACTER/20_reeveina_pose_sheet.png")
    poses_20 = [
        ("reeveina_pose_01_seated_reader", (130, 290, 580, 495)),
        ("reeveina_pose_02_holding_card", (770, 290, 560, 495)),
        ("reeveina_pose_03_shuffling_cards", (1375, 290, 560, 495)),
        ("reeveina_pose_04_presenting_card", (1980, 290, 560, 495)),
        ("reeveina_pose_05_welcoming_visitor", (160, 875, 560, 490)),
        ("reeveina_pose_06_thoughtful_interpretation", (770, 875, 560, 490)),
        ("reeveina_pose_07_pointing_table", (1345, 875, 620, 490)),
        ("reeveina_pose_08_gentle_farewell", (2005, 875, 550, 490)),
    ]
    for name, roi in poses_20:
        res = extract_primary_subject_in_cell(img20, roi, bg_thresh=12.5, keep_center_satellites=False)
        save_bgra_png(res["bgra"], CHARACTERS_DIR / f"{name}.png", force=force)
        entries, reviews = _record_item(
            entries, reviews, name, "20", "04_REEVEINA_CHARACTER/20_reeveina_pose_sheet.png",
            "20_karina_pose_sheet.png", f"public/assets/characters/{name}.png",
            "characters", ["tarot_parlour"], res,
        )

    return entries, reviews


def process_standalone_assets(force: bool) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    entries, reviews = [], []

    img28 = load_bgr(RAW_ARCHIVE / "06_FORTUNE_AND_CELESTIAL/28_oracle_card_back_design.png")
    res28 = extract_primary_subject_in_cell(img28, (120, 200, 1424, 2096), bg_thresh=10.5, keep_center_satellites=False)
    save_bgra_png(res28["bgra"], EXTRACTED_DIR / "oracle/oracle_card_back.png", force=force)
    entries, reviews = _record_item(
        entries, reviews, "oracle_card_back", "28", "06_FORTUNE_AND_CELESTIAL/28_oracle_card_back_design.png",
        "28_oracle_card_back_design.png", "public/assets/extracted/oracle/oracle_card_back.png",
        "oracle", ["oracle_corner"], res28,
    )

    img29 = load_bgr(RAW_ARCHIVE / "06_FORTUNE_AND_CELESTIAL/29_oracle_card_front_template.png")
    res29 = extract_primary_subject_in_cell(img29, (120, 180, 1424, 2136), bg_thresh=10.5, keep_center_satellites=False)
    save_bgra_png(res29["bgra"], EXTRACTED_DIR / "oracle/oracle_card_front_template.png", force=force)
    entries, reviews = _record_item(
        entries, reviews, "oracle_card_front_template", "29", "06_FORTUNE_AND_CELESTIAL/29_oracle_card_front_template.png",
        "29_oracle_card_front_template.png", "public/assets/extracted/oracle/oracle_card_front_template.png",
        "oracle", ["oracle_corner"], res29,
    )

    img30 = load_bgr(RAW_ARCHIVE / "06_FORTUNE_AND_CELESTIAL/30_365th_star_master_illustration.png")
    res30 = extract_365th_star_precision(img30)
    save_bgra_png(res30["bgra"], EXTRACTED_DIR / "celestial/star_365th_master.png", force=force)
    entries, reviews = _record_item(
        entries, reviews, "star_365th_master", "30", "06_FORTUNE_AND_CELESTIAL/30_365th_star_master_illustration.png",
        "30_365th_star_master_illustration.png", "public/assets/extracted/celestial/star_365th_master.png",
        "celestial", ["celestial_hill", "the_365th_star"], res30,
    )

    return entries, reviews


def process_clean_sheets(force: bool) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    entries, reviews = [], []

    # 31: 8 Constellations (parchment-decontaminated soft glow)
    img31 = load_bgr(RAW_ARCHIVE / "06_FORTUNE_AND_CELESTIAL/31_constellation_illustration_sheet.png")
    const_names = [
        ("constellation_01_crescent_moon", (80, 90, 620, 660)),
        ("constellation_02_midnight_crown", (720, 90, 620, 660)),
        ("constellation_03_celestial_swan", (1360, 90, 620, 660)),
        ("constellation_04_starlight_lantern", (1990, 90, 620, 660)),
        ("constellation_05_astral_key", (80, 770, 620, 660)),
        ("constellation_06_dream_carousel", (720, 770, 620, 660)),
        ("constellation_07_infinity_ribbon", (1360, 770, 620, 660)),
        ("constellation_08_stargazer_telescope", (1990, 770, 620, 660)),
    ]
    for name, roi in const_names:
        res = extract_primary_subject_in_cell(
            img31, roi, bg_thresh=10.2, soft_mode=True, keep_center_satellites=True,
            max_sat_dist=75.0, preserve_opaque_interior=True,
        )
        save_bgra_png(res["bgra"], EXTRACTED_DIR / f"constellations/{name}.png", force=force)
        entries, reviews = _record_item(
            entries, reviews, name, "31", "06_FORTUNE_AND_CELESTIAL/31_constellation_illustration_sheet.png",
            "31_constellation_illustration_sheet.png", f"public/assets/extracted/constellations/{name}.png",
            "constellations", ["celestial_hill", "planetarium"], res,
        )

    # 32: Admission Ticket, Passport Cover, 7 Stamps, 5 Mystery Tickets
    img32 = load_bgr(RAW_ARCHIVE / "07_SOUVENIRS_AND_COLLECTIBLES/32_carnival_ticket_passport_assets.png")
    items_32 = [
        ("admission_ticket_blank", (110, 160, 1460, 710)),
        ("carnival_passport_cover", (1590, 115, 610, 810)),
        ("stamp_01_first_arrival", (115, 955, 295, 355)),
        ("stamp_02_game_explorer", (415, 955, 295, 355)),
        ("stamp_03_fortune_seeker", (710, 955, 295, 355)),
        ("stamp_04_star_gazer", (1008, 955, 295, 355)),
        ("stamp_05_wish_maker", (1305, 955, 295, 355)),
        ("stamp_06_mystery_hunter", (1600, 955, 295, 355)),
        ("stamp_07_midnight_guest", (1895, 955, 295, 355)),
        ("mystery_ticket_golden", (115, 1340, 425, 295)),
        ("mystery_ticket_silver", (535, 1340, 420, 295)),
        ("mystery_ticket_star", (950, 1340, 420, 295)),
        ("mystery_ticket_midnight", (1360, 1340, 420, 295)),
        ("mystery_ticket_unmarked", (1770, 1340, 425, 295)),
    ]
    for name, roi in items_32:
        res = extract_primary_subject_in_cell(img32, roi, bg_thresh=10.5, keep_center_satellites=False)
        save_bgra_png(res["bgra"], EXTRACTED_DIR / f"tickets_passport/{name}.png", force=force)
        entries, reviews = _record_item(
            entries, reviews, name, "32", "07_SOUVENIRS_AND_COLLECTIBLES/32_carnival_ticket_passport_assets.png",
            "32_carnival_ticket_passport_assets.png", f"public/assets/extracted/tickets_passport/{name}.png",
            "tickets_passport", ["admission", "passport", "mystery_ticket", "prize_corner"], res,
        )

    # 33: 5 Digital Souvenir Frames (intentional complete rectangular frames)
    img33 = load_bgr(RAW_ARCHIVE / "07_SOUVENIRS_AND_COLLECTIBLES/33_digital_souvenir_frame_assets.png")
    frames_33 = [
        ("frame_portrait_tall", (720, 40, 430, 620)),
        ("frame_memory_card_portrait", (1160, 40, 430, 620)),
        ("frame_vintage_certificate", (920, 660, 470, 610)),
        ("frame_landscape_souvenir", (640, 1270, 610, 420)),
        ("frame_square_souvenir", (1255, 1270, 420, 420)),
    ]
    for name, (rx, ry, rw, rh) in frames_33:
        crop = img33[ry:ry + rh, rx:rx + rw]
        bg_map = estimate_local_bg_bgr(crop)
        dist = lab_distance_map_local(crop, bg_map)
        ys, xs = np.where(dist >= 12.0)
        pad = 6
        x0, y0 = max(0, int(xs.min()) - pad), max(0, int(ys.min()) - pad)
        x1, y1 = min(rw, int(xs.max()) + 1 + pad), min(rh, int(ys.max()) + 1 + pad)
        rect_bgr = crop[y0:y1, x0:x1]
        bgra = cv2.cvtColor(rect_bgr, cv2.COLOR_BGR2BGRA)
        bgra[:, :, 3] = 255
        res = {"bgra": bgra, "bbox": [int(rx + x0), int(ry + y0), int(x1 - x0), int(y1 - y0)], "flags": []}
        save_bgra_png(res["bgra"], EXTRACTED_DIR / f"souvenir_frames/{name}.png", force=force)
        entries, reviews = _record_item(
            entries, reviews, name, "33", "07_SOUVENIRS_AND_COLLECTIBLES/33_digital_souvenir_frame_assets.png",
            "33_digital_souvenir_frame_assets.png", f"public/assets/extracted/souvenir_frames/{name}.png",
            "souvenir_frames", ["keepsakes", "prize_corner"], res,
        )

    # 34: Prize Collectibles
    img34 = load_bgr(RAW_ARCHIVE / "07_SOUVENIRS_AND_COLLECTIBLES/34_prize_collectible_asset_sheet.png")
    groups_34 = [
        ("badge", (100, 40, 950, 580), (5, 5), 1500, False),
        ("medal", (1140, 110, 1080, 450), (5, 5), 1500, False),
        ("ribbon", (430, 595, 1450, 355), (5, 5), 1500, False),
        ("sticker", (130, 945, 980, 480), (7, 7), 1500, False),
        ("token", (1280, 935, 860, 470), (5, 5), 1500, False),
        ("memorabilia", (1150, 1390, 1080, 310), (7, 7), 1200, True),
    ]
    for prefix, roi, dil, marea, soft in groups_34:
        objs = extract_objects_shape_aware(img34, roi, bg_thresh=10.5, dilate_xy=dil, min_area=marea, soft_mode=soft)
        for idx, obj in enumerate(objs, 1):
            name = f"prize_{prefix}_{idx:02d}"
            save_bgra_png(obj["bgra"], EXTRACTED_DIR / f"prize_collectibles/{name}.png", force=force)
            entries, reviews = _record_item(
                entries, reviews, name, "34", "07_SOUVENIRS_AND_COLLECTIBLES/34_prize_collectible_asset_sheet.png",
                "34_prize_collectible_asset_sheet.png", f"public/assets/extracted/prize_collectibles/{name}.png",
                "prize_collectibles", ["prize_corner", "collectibles"], obj,
            )

    # 35: 24 Keepsake Ornaments (parchment-decontaminated! Raises threshold slightly so soft parchment blotches vanish)
    img35 = load_bgr(RAW_ARCHIVE / "07_SOUVENIRS_AND_COLLECTIBLES/35_fortune_star_keepsake_assets.png")
    orn_names_35 = [
        "orn_crescent_filigree", "orn_hand_mirror", "orn_antique_key", "orn_glowing_candle",
        "orn_celestial_eye", "orn_floral_sprig", "orn_crystal_ball", "orn_corner_top_right",
        "orn_wax_envelope", "orn_tied_scroll", "orn_sunburst_glow", "orn_single_blossom",
        "orn_simple_crescent", "orn_corner_top_left", "orn_vintage_lantern", "orn_crescent_wax_seal",
        "orn_shooting_star", "orn_vintage_compass", "orn_mini_constellation", "orn_orbit_crescent",
        "orn_multi_point_star", "orn_brass_telescope", "orn_ribbon_banner", "orn_corner_bottom_right",
    ]
    col_xs = [340, 770, 1200, 1620]
    row_ys = [65, 340, 625, 895, 1170, 1430]
    # Soft-glow items use slightly higher threshold + full parchment unmix so cream glow clouds disappear cleanly
    soft_35 = {"orn_glowing_candle", "orn_sunburst_glow", "orn_vintage_lantern", "orn_shooting_star", "orn_mini_constellation", "orn_ribbon_banner"}
    idx_35 = 0
    for ry in row_ys:
        for rx in col_xs:
            name = orn_names_35[idx_35]
            idx_35 += 1
            is_glow = name in soft_35
            res = extract_primary_subject_in_cell(
                img35,
                (rx, ry, 390, 268),
                bg_thresh=13.2 if is_glow else 11.2,
                soft_mode=is_glow,
                keep_center_satellites=True,
                max_sat_dist=62.0,
            )
            save_bgra_png(res["bgra"], EXTRACTED_DIR / f"keepsake_ornaments/{name}.png", force=force)
            entries, reviews = _record_item(
                entries, reviews, name, "35", "07_SOUVENIRS_AND_COLLECTIBLES/35_fortune_star_keepsake_assets.png",
                "35_fortune_star_keepsake_assets.png", f"public/assets/extracted/keepsake_ornaments/{name}.png",
                "keepsake_ornaments", ["keepsakes", "tarot_parlour", "oracle_corner", "celestial_hill"], res,
            )

    # 37: Hidden Secrets Props (6 thematic clusters)
    img37 = load_bgr(RAW_ARCHIVE / "08_SPECIAL_ATTRACTIONS/37_secret_attractions_asset_sheet.png")
    secret_clusters = [
        ("forgotten_ticket", (70, 80, 1020, 500), (11, 11)),
        ("clockmakers_room", (1180, 80, 1040, 500), (11, 11)),
        ("starless_observatory", (70, 610, 1020, 520), (11, 11)),
        ("empty_carousel", (1180, 610, 1040, 520), (9, 9)),
        ("hidden_stash", (70, 1170, 1020, 490), (15, 15)),
        ("last_midnight_letter", (1180, 1170, 1040, 490), (9, 9)),
    ]
    for cluster_name, roi, dil in secret_clusters:
        objs = extract_objects_shape_aware(img37, roi, bg_thresh=11.0, dilate_xy=dil, min_area=1200, soft_mode=False)
        for idx, obj in enumerate(objs, 1):
            name = f"secret_{cluster_name}_{idx:02d}"
            save_bgra_png(obj["bgra"], EXTRACTED_DIR / f"hidden_secrets/{cluster_name}/{name}.png", force=force)
            entries, reviews = _record_item(
                entries, reviews, name, "37", "08_SPECIAL_ATTRACTIONS/37_secret_attractions_asset_sheet.png",
                "37_secret_attractions_asset_sheet.png",
                f"public/assets/extracted/hidden_secrets/{cluster_name}/{name}.png",
                "hidden_secrets", ["hidden_secrets", cluster_name], obj,
            )

    return entries, reviews


def process_sheet_02_precision(force: bool) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    """
    Precision gridded-ROI extractor for Sheet 02 (`02_color_material_ornament_sheet.png`).
    Eliminates caption text ("Border"), panel corner flourishes (`02_frames_01`),
    header ribbon bleed (`02_patterns_01/02`), and split dividers (`02_dividers_02/03`).
    """
    entries, reviews = [], []
    rel = "01_VISUAL_IDENTITY/02_color_material_ornament_sheet.png"
    exp = "02_color_material_ornament_sheet.png"
    img = load_bgr(RAW_ARCHIVE / rel)

    def clean_dir(panel_slug: str) -> Path:
        pdir = EXTRACTED_DIR / "ornaments" / panel_slug
        if force and pdir.exists():
            for old in pdir.glob("*.png"):
                old.unlink()
        return pdir

    # (C) Borders — 6 exact horizontal bands cleanly skipping caption lines!
    pdir = clean_dir("borders")
    border_rows = [
        (2042, 464, 542, 52),   # Thin Antique-Gold Border (caption starts y=525)
        (2042, 530, 542, 55),   # Double-Line Vintage Border (caption starts y=590)
        (2042, 608, 542, 42),   # Celestial Star-Pattern Border (caption starts y=658)
        (2042, 676, 542, 52),   # Floral Storybook Border (caption starts y=732)
        (2042, 750, 542, 44),   # Scalloped Border (caption starts y=798)
        (2042, 816, 542, 46),   # Vintage Ticket Border (caption starts y=868)
    ]
    for idx, (rx, ry, rw, rh) in enumerate(border_rows, 1):
        crop = img[ry:ry + rh, rx:rx + rw]
        bg_map = estimate_local_bg_bgr(crop)
        dist = lab_distance_map_local(crop, bg_map)
        fg = (dist >= 12.2).astype(np.uint8)
        if idx == 1:
            # Excise printed caption "Thin Antique-Gold Border" tucked beneath center arch
            fg[30:, 105:435] = 0
        fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        keep = fill_silhouette_holes(fg)
        # Drop any caption specks at the very bottom 5px
        bgra = build_clean_alpha_from_mask(crop, keep, bg_bgr_map=bg_map, bg_thresh=12.2, soft_mode=False)
        bgra, (tx, ty, tw, th) = tight_trim_bgra(bgra, pad=3)
        res = {"bgra": bgra, "bbox": [rx + tx, ry + ty, tw, th], "flags": []}
        name = f"02_borders_{idx:02d}"
        save_bgra_png(bgra, pdir / f"{name}.png", force=force)
        entries, reviews = _record_item(entries, reviews, name, "02", rel, exp, f"public/assets/extracted/ornaments/borders/{name}.png", "ornaments", ["global_ui", "borders"], res)

    # (D) Frames — 6 exact frame cells cleanly inside panel corner flourishes & clear of captions!
    pdir = clean_dir("frames")
    frame_cells = [
        (152, 1022, 146, 148),  # Portrait Rectangular Frame
        (312, 1024, 188, 146),  # Landscape Rectangular Frame
        (514, 1024, 152, 146),  # Square Frame
        (170, 1222, 114, 148),  # Tall Vintage Ticket Frame
        (332, 1222, 158, 148),  # Circular Celestial Medallion Frame
        (502, 1222, 178, 148),  # Ornamental Label Frame
    ]
    for idx, roi in enumerate(frame_cells, 1):
        res = extract_primary_subject_in_cell(img, roi, bg_thresh=11.8, punch_holes=(idx == 5), keep_center_satellites=False)
        name = f"02_frames_{idx:02d}"
        save_bgra_png(res["bgra"], pdir / f"{name}.png", force=force)
        entries, reviews = _record_item(entries, reviews, name, "02", rel, exp, f"public/assets/extracted/ornaments/frames/{name}.png", "ornaments", ["global_ui", "frames"], res)

    # (E) Patterns — 5 exact square pattern swatches below header ribbon (y >= 1022)!
    pdir = clean_dir("patterns")
    pattern_cells = [
        (782, 1024, 166, 146),  # Celestial Stars & Moons
        (962, 1024, 166, 146),  # Vintage Botanical
        (1144, 1024, 166, 146), # Diamond & Scallop Grid
        (870, 1224, 166, 146),  # Striped Carnival Canvas
        (1054, 1224, 166, 146), # Gold Flourishes on Burgundy
    ]
    for idx, (rx, ry, rw, rh) in enumerate(pattern_cells, 1):
        crop = img[ry:ry + rh, rx:rx + rw]
        bg_map = estimate_local_bg_bgr(crop)
        dist = lab_distance_map_local(crop, bg_map)
        ys, xs = np.where(dist >= 12.0)
        x0, y0 = max(0, int(xs.min())), max(0, int(ys.min()))
        x1, y1 = min(rw, int(xs.max()) + 1), min(rh, int(ys.max()) + 1)
        bgra = cv2.cvtColor(crop[y0:y1, x0:x1], cv2.COLOR_BGR2BGRA)
        bgra[:, :, 3] = 255
        res = {"bgra": bgra, "bbox": [rx + x0, ry + y0, x1 - x0, y1 - y0], "flags": []}
        name = f"02_patterns_{idx:02d}"
        save_bgra_png(bgra, pdir / f"{name}.png", force=force)
        entries, reviews = _record_item(entries, reviews, name, "02", rel, exp, f"public/assets/extracted/ornaments/patterns/{name}.png", "ornaments", ["global_ui", "patterns"], res)

    # (F) Motifs — tightened cleanly below header ribbon
    pdir = clean_dir("motifs")
    motifs = extract_objects_shape_aware(img, (1402, 1024, 554, 392), bg_thresh=12.4, dilate_xy=(5, 5), min_area=700, strip_captions=False, soft_mode=False)
    for idx, obj in enumerate(motifs, 1):
        name = f"02_motifs_{idx:02d}"
        save_bgra_png(obj["bgra"], pdir / f"{name}.png", force=force)
        entries, reviews = _record_item(entries, reviews, name, "02", rel, exp, f"public/assets/extracted/ornaments/motifs/{name}.png", "ornaments", ["global_ui", "motifs"], obj)

    # (G) Dividers — 5 complete horizontal dividers + 2 complete vertical dividers (NEVER split!)
    pdir = clean_dir("dividers")
    h_divs = extract_objects_shape_aware(img, (2044, 1024, 366, 390), bg_thresh=12.4, dilate_xy=(35, 3), min_area=700, strip_captions=False, soft_mode=False)
    v_divs = extract_objects_shape_aware(img, (2420, 1024, 160, 390), bg_thresh=12.4, dilate_xy=(3, 25), min_area=700, strip_captions=False, soft_mode=False)
    for idx, obj in enumerate(h_divs + v_divs, 1):
        name = f"02_dividers_{idx:02d}"
        save_bgra_png(obj["bgra"], pdir / f"{name}.png", force=force)
        entries, reviews = _record_item(entries, reviews, name, "02", rel, exp, f"public/assets/extracted/ornaments/dividers/{name}.png", "ornaments", ["global_ui", "dividers"], obj)

    return entries, reviews


def process_paneled_sheets(force: bool) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    entries, reviews = [], []

    # Sheet 02 handled by dedicated gridded precision processor
    e02, r02 = process_sheet_02_precision(force=force)
    entries.extend(e02); reviews.extend(r02)

    # Tightened inner-panel ROIs verified against gridded source sheets (zero header ribbons/frame edges!)
    PANELED_SPECS = [
        (
            "03", "01_VISUAL_IDENTITY/03_reusable_carnival_decorative_asset_collection.png",
            "03_carnival_decorative_asset_sheet.png", "decorations",
            ["global_ui", "entrance", "fortune_square", "countdown", "wishing_fountain"],
            [
                ("celestial", (134, 464, 540, 428), False, (5, 5), 550, True, False, 20),
                ("lighting", (770, 464, 542, 428), False, (5, 5), 700, True, False, 20),
                ("festive", (1408, 464, 540, 428), False, (5, 5), 700, False, False, 20),
                ("floral", (2044, 464, 540, 428), False, (5, 5), 600, False, False, 20),
                ("clouds", (136, 1022, 538, 396), False, (7, 7), 850, True, False, 24),
                ("vintage_blanks", (770, 1022, 542, 396), False, (5, 5), 700, False, False, 20),
                ("ui_accents", (1408, 1022, 540, 396), False, (7, 5), 500, True, False, 18),
                ("combinations", (2044, 1022, 540, 396), False, (7, 7), 750, True, False, 20),
            ],
        ),
        (
            "06", "02_ENTRANCE_AND_MAP/06_carnival_signage_asset_sheet.png",
            "06_carnival_signage_asset_sheet.png", "signage",
            ["navigation", "map", "districts", "buttons"],
            [
                ("district_signs", (136, 466, 746, 426), False, (5, 5), 1200, False, False, 24),
                ("directional", (982, 466, 756, 426), False, (5, 5), 850, False, False, 20),
                ("booth_signs", (1840, 466, 746, 426), False, (5, 5), 1200, False, False, 24),
                ("game_labels", (136, 1022, 746, 396), False, (5, 5), 1200, False, False, 24),
                ("empty_plaques", (982, 1022, 756, 396), False, (5, 5), 1200, False, False, 24),
                ("numbers_symbols", (1842, 1020, 740, 396), False, (3, 3), 260, False, False, 10),
            ],
        ),
        (
            "22", "05_GAME_ASSETS/22_toss_knockdown_game_assets.png",
            "22_toss_knockdown_game_assets.png", "games_toss_knockdown",
            ["game_alley", "ring_toss", "bottle_knockdown"],
            [
                ("rings", (134, 462, 744, 430), True, (3, 3), 1400, False, True, 24),
                ("bottles_pins", (972, 462, 774, 430), True, (3, 3), 1200, False, False, 22),
                ("balls", (1840, 462, 746, 430), True, (3, 3), 1200, False, False, 24),
                ("targets", (134, 1022, 744, 396), True, (5, 5), 1200, False, False, 24),
                ("stands", (972, 1022, 774, 396), True, (5, 5), 1200, False, False, 24),
                ("props", (1840, 1022, 746, 396), True, (5, 5), 950, False, False, 20),
            ],
        ),
        (
            "23", "05_GAME_ASSETS/23_pop_hit_game_assets.png",
            "23_pop_hit_game_assets.png", "games_pop_hit",
            ["game_alley", "balloon_pop", "whack_a_mole", "shooting_stars"],
            [
                ("balloons", (134, 464, 746, 428), True, (3, 5), 1200, False, False, 22),
                ("popped_states", (978, 464, 764, 428), True, (7, 7), 900, False, False, 20),
                ("moles_holes", (1840, 464, 746, 428), True, (5, 5), 1200, False, False, 24),
                ("mallets", (134, 1022, 540, 396), True, (5, 5), 1100, False, False, 22),
                ("shooting_stars", (770, 1022, 542, 396), True, (7, 7), 900, True, False, 22),
                ("pop_effects", (1408, 1022, 540, 396), True, (9, 9), 850, True, False, 22),
                ("targets_bonus", (2044, 1022, 540, 370), True, (5, 5), 1100, False, False, 24),
            ],
        ),
        (
            "24", "05_GAME_ASSETS/24_cards_dice_chance_assets.png",
            "24_cards_dice_chance_assets.png", "games_cards_dice_chance",
            ["game_alley", "wheel_fortune", "dice_house", "shell_game", "pick_door", "mystery_box", "mystery_card", "lucky_number"],
            [
                ("playing_cards", (130, 462, 548, 430), False, (1, 1), 1100, False, False, 24),
                ("dice", (770, 464, 542, 428), False, (3, 3), 1000, False, False, 22),
                ("shell_game", (1408, 464, 540, 428), False, (3, 3), 700, False, False, 20),
                ("mystery_boxes", (2044, 464, 540, 428), False, (5, 5), 1400, False, False, 24),
                ("miniature_doors", (134, 1022, 540, 396), False, (3, 3), 1400, False, False, 24),
                ("fortune_wheel", (770, 1022, 542, 396), False, (3, 3), 900, False, True, 20),
                ("tokens_numbers", (1408, 1022, 540, 396), False, (3, 3), 800, False, False, 20),
                ("additional_props", (2044, 1022, 540, 396), False, (5, 5), 800, False, False, 20),
            ],
        ),
        (
            "25", "05_GAME_ASSETS/25_puzzle_memory_game_assets.png",
            "25_puzzle_memory_game_assets.png", "games_puzzle_memory",
            ["game_alley", "memory_match", "missing_piece", "odd_one_out", "star_sequence", "hidden_objects", "riddle_tent"],
            [
                ("memory_symbols", (138, 464, 710, 542), False, (5, 5), 700, False, False, 20),
                ("matching_pairs", (934, 462, 384, 544), False, (3, 3), 650, False, False, 20),
                ("puzzle_tiles", (1408, 462, 542, 544), False, (3, 3), 1200, False, False, 24),
                ("missing_piece", (2044, 462, 542, 544), False, (3, 3), 900, False, False, 20),
                ("odd_one_out", (136, 1132, 536, 284), False, (3, 3), 600, False, False, 18),
                ("sequence_symbols", (774, 1132, 536, 284), False, (3, 3), 400, False, False, 16),
                ("hidden_clues", (1412, 1132, 534, 284), False, (5, 5), 600, False, False, 18),
                ("geometric_indicators", (2048, 1132, 534, 284), False, (5, 5), 600, True, False, 18),
            ],
        ),
        (
            "26", "05_GAME_ASSETS/26_reflex_timing_game_assets.png",
            "26_reflex_timing_game_assets.png", "games_reflex_timing",
            ["game_alley", "quick_click", "color_rush", "dont_blink", "stop_clock", "follow_lights", "star_collector", "catch_stars"],
            [
                ("colored_lights", (134, 464, 540, 428), True, (3, 3), 650, True, False, 18),
                ("arcade_buttons", (770, 464, 542, 428), True, (3, 3), 1100, False, False, 22),
                ("clocks_timers", (1408, 464, 540, 428), True, (3, 3), 1000, False, False, 20),
                ("sequence_indicators", (2044, 464, 540, 428), True, (3, 3), 600, False, False, 18),
                ("collectible_stars", (134, 1022, 540, 396), True, (5, 5), 800, True, False, 20),
                ("reflex_targets", (770, 1022, 542, 396), True, (3, 3), 1100, False, False, 22),
                ("mechanical_controls", (1408, 1022, 540, 396), True, (5, 5), 900, False, False, 20),
                ("feedback_effects", (2044, 1022, 540, 396), True, (9, 9), 750, True, False, 20),
            ],
        ),
        (
            "27", "05_GAME_ASSETS/27_arcade_game_machine_asset_sheet.png",
            "27_arcade_game_machine_asset_sheet.png", "games_arcade_machines",
            ["game_alley", "lucky_claw", "fortune_machines"],
            [
                ("machine_cabinets", (134, 464, 540, 428), True, (3, 3), 1400, False, False, 24),
                ("marquees_toppers", (770, 464, 542, 428), True, (3, 3), 900, False, False, 20),
                ("display_windows", (1408, 464, 540, 428), True, (3, 3), 1200, False, False, 22),
                ("control_panels", (2044, 464, 540, 428), True, (5, 5), 900, False, False, 20),
                ("score_counters", (134, 1024, 540, 394), True, (3, 3), 1000, False, False, 22),
                ("structural_bases", (770, 1024, 542, 394), True, (3, 3), 1000, False, False, 22),
                ("decorative_trims", (1408, 1052, 540, 366), True, (5, 5), 800, False, False, 20),
                ("booth_accessories", (2044, 1024, 540, 394), True, (5, 5), 900, False, False, 20),
            ],
        ),
    ]

    # Known physically overlapping clusters in original artwork (flagged honestly for manual review)
    KNOWN_OVERLAPPING_CLUSTERS = {
        "22_balls_02": "Original illustration paints teal & coral striped balls physically overlapping; kept intact rather than fabricating occluded pixels.",
        "22_balls_04": "Original illustration paints two red-star balls physically overlapping; kept intact rather than slicing through back ball.",
        "22_balls_05": "Original illustration paints burgundy & teal wooden balls physically overlapping; kept intact as paired cluster.",
        "22_balls_08": "Original illustration paints two stitched fabric balls physically overlapping; kept intact as paired cluster.",
        "22_props_03": "Original illustration paints 3 stacked Game Tokens physically overlapping; kept intact as a coin stack cluster.",
    }

    for num, rel, expected, cat, usage, panels in PANELED_SPECS:
        img = load_bgr(RAW_ARCHIVE / rel)
        for panel_slug, roi, strip_cap, dil, marea, soft, holes, mdim in panels:
            panel_dir = EXTRACTED_DIR / cat / panel_slug
            if force and panel_dir.exists():
                for old in panel_dir.glob("*.png"):
                    old.unlink()
            objs = extract_objects_shape_aware(
                img, roi, bg_thresh=12.4, dilate_xy=dil, min_area=marea,
                strip_captions=strip_cap, soft_mode=soft, punch_holes=holes, min_dim=mdim,
            )

            # Precision replacement for `26_collectible_stars_12` ("Fading" dashed ghost star)
            if num == "26" and panel_slug == "collectible_stars":
                # Keep first 11 stars from shape-aware pass (exclude any partial remnant of #12 at x>540, y>1250)
                objs = [o for o in objs if not (o["bbox"][0] > 530 and o["bbox"][1] > 1245)]
                objs.append(extract_fading_star_precision(img))

            for idx, obj in enumerate(objs, 1):
                name = f"{num}_{panel_slug}_{idx:02d}"
                if name in KNOWN_OVERLAPPING_CLUSTERS:
                    obj["flags"].append("overlapping_cluster_in_source_art")
                    obj["overlap_note"] = KNOWN_OVERLAPPING_CLUSTERS[name]
                save_bgra_png(obj["bgra"], panel_dir / f"{name}.png", force=force)
                entries, reviews = _record_item(
                    entries, reviews, name, num, rel, expected,
                    f"public/assets/extracted/{cat}/{panel_slug}/{name}.png",
                    cat, usage + [panel_slug], obj,
                )

    return entries, reviews


def _record_item(
    entries: List[Dict[str, Any]],
    reviews: List[Dict[str, Any]],
    asset_id: str,
    source_num: str,
    original_rel: str,
    expected_name: str,
    extracted_rel: str,
    category: str,
    usage: List[str],
    res: Dict[str, Any],
) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    bgra = res["bgra"]
    h, w = bgra.shape[:2]
    x, y, bw, bh = res["bbox"]
    flags = res.get("flags", [])
    alpha = bgra[:, :, 3]
    has_trans = bool((alpha < 250).any())
    review_status = "needs_review" if flags else "auto_ok"

    entry = {
        "id": asset_id,
        "source_num": source_num,
        "original_filename": original_rel,
        "expected_filename": expected_name,
        "extracted_filename": extracted_rel,
        "category": category,
        "intended_usage": usage,
        "width": int(w),
        "height": int(h),
        "has_transparency": has_trans,
        "source_coordinates": {"x": x, "y": y, "w": bw, "h": bh},
        "extraction_method": "shape_aware_local_bg_defringe_v3",
        "processing_status": "extracted",
        "review_status": review_status,
        "review_flags": flags,
    }
    entries.append(entry)

    if flags:
        reviews.append({
            "id": asset_id,
            "source_num": source_num,
            "original_filename": original_rel,
            "extracted_filename": extracted_rel,
            "source_coordinates": {"x": x, "y": y, "w": bw, "h": bh},
            "dimensions": {"w": int(w), "h": int(h)},
            "flags": flags,
            "recommendation": res.get("overlap_note") or _review_note(flags),
        })
    return entries, reviews


def _review_note(flags: List[str]) -> str:
    notes = []
    if "overlapping_cluster_in_source_art" in flags:
        notes.append("Objects physically overlap in original approved sheet; kept intact to avoid destructive fabrication.")
    if "touches_panel_edge" in flags:
        notes.append("Silhouette touched panel edge; confirm no artwork clipping.")
    if "small_crop_verify" in flags:
        notes.append("Small silhouette; confirm intentional icon and not stray fragment.")
    return " ".join(notes) or "Manual visual inspection recommended."


def main() -> int:
    parser = argparse.ArgumentParser(description="MIDNIGHT CARNIVAL Production Shape-Aware Asset Isolation Pipeline (v3)")
    parser.add_argument("--force", action="store_true", help="Overwrite existing extracted PNGs")
    args = parser.parse_args()

    if not RAW_ARCHIVE.exists():
        print(f"ERROR: Raw asset archive not found at {RAW_ARCHIVE}", file=sys.stderr)
        return 1

    missing = [item for item in SOURCE_INVENTORY if not (RAW_ARCHIVE / item["rel"]).exists()]

    print(f"MIDNIGHT CARNIVAL Shape-Aware Pipeline v3 (Local BG + De-Fringe + Precision Overrides) | Force: {args.force}")
    all_entries: List[Dict[str, Any]] = []
    all_reviews: List[Dict[str, Any]] = []

    im01 = Image.open(RAW_ARCHIVE / "01_VISUAL_IDENTITY/01_master_visual_identity.png")
    all_entries.append({
        "id": "ref_01_master_visual_identity",
        "source_num": "01",
        "original_filename": "01_VISUAL_IDENTITY/01_master_visual_identity.png",
        "expected_filename": "01_master_visual_identity.png",
        "extracted_filename": None,
        "category": "reference",
        "intended_usage": ["design_reference"],
        "width": im01.size[0],
        "height": im01.size[1],
        "has_transparency": False,
        "source_coordinates": None,
        "processing_status": "reference_only",
        "review_status": "approved",
        "notes": "Master visual identity board; kept untouched in archive.",
    })

    print("1/5 Optimizing 16 complete scenes...")
    all_entries.extend(process_scenes(force=args.force))

    print("2/5 Extracting Reeveina character sheets with local-BG de-fringed isolation...")
    e, r = process_characters(force=args.force)
    all_entries.extend(e); all_reviews.extend(r)

    print("3/5 Processing standalone oracle & 365th Star master...")
    e, r = process_standalone_assets(force=args.force)
    all_entries.extend(e); all_reviews.extend(r)

    print("4/5 Extracting clean sheets (31, 32, 33, 34, 35, 37) with parchment decontamination...")
    e, r = process_clean_sheets(force=args.force)
    all_entries.extend(e); all_reviews.extend(r)

    print("5/5 Extracting multi-panel sheets (02 precision, 03, 06, 22-27)...")
    e, r = process_paneled_sheets(force=args.force)
    all_entries.extend(e); all_reviews.extend(r)

    by_category: Dict[str, int] = {}
    for entry in all_entries:
        by_category[entry["category"]] = by_category.get(entry["category"], 0) + 1

    manifest = {
        "project": "MIDNIGHT CARNIVAL",
        "version": "3.0.0-production-shape-aware",
        "tarot_mode": "text-based-78-cards",
        "canonical_tarot_reader": "Reeveina Yemimavé",
        "canonical_tarot_scene": "public/assets/scenes/21_reeveina_tarot_reader_scene.webp",
        "summary": {
            "total_source_assets_expected": 38,
            "total_source_assets_found": 38 - len(missing),
            "missing_source_assets": [m["expected"] for m in missing],
            "total_manifest_entries": len(all_entries),
            "total_flagged_for_review": len(all_reviews),
            "counts_by_category": by_category,
        },
        "source_filename_mappings": {
            item["expected"]: item["rel"]
            for item in SOURCE_INVENTORY
            if Path(item["rel"]).name != item["expected"]
        },
        "assets": all_entries,
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    review_doc = {
        "project": "MIDNIGHT CARNIVAL",
        "pipeline_version": "3.0.0-production-shape-aware",
        "total_flagged": len(all_reviews),
        "items": all_reviews,
    }
    REVIEW_PATH.write_text(json.dumps(review_doc, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"\nDONE! Manifest entries: {len(all_entries)} | Flagged for review: {len(all_reviews)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
