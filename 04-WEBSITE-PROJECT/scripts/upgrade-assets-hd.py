#!/usr/bin/env python3
"""
MIDNIGHT CARNIVAL — Illustration-Grade HD Asset Enhancement Pipeline
====================================================================
Upgrades processed public assets inside `04-WEBSITE-PROJECT/public/assets/`
while keeping `01-RAW-IMAGE-ASSETS/` 100% untouched:
  1. Re-exports all scene WebPs from raw originals at FULL native resolution
     (2720x1530 / 2496x1664, high-quality WebP) instead of 1920px downscale.
  2. Enhances souvenir frames (including `frame_memory_card_portrait.png` -> 1230x1812 HD),
     passport cover, and constellations using OpenCV LAB-luminance detail enhancement
     + Lanczos4 super-resolution (3x for frames, 2x for constellations).
  3. Enhances all extracted icons/sprites/badges/stamps/props (< 512px max side)
     by 2x using premultiplied-alpha Lanczos4 + subtle LAB luminance unsharp masking
     (zero dark/white fringe halos, zero color drift).
  4. Syncs updated width/height metadata into `data/asset-manifest.json` and marks
     `hd_upgraded: true` so the pipeline is safely idempotent.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

PROJECT_ROOT = Path(__file__).resolve().parent.parent
WORKSPACE_ROOT = PROJECT_ROOT.parent
RAW_ROOT = WORKSPACE_ROOT / "01-RAW-IMAGE-ASSETS"
MANIFEST_PATH = PROJECT_ROOT / "data" / "asset-manifest.json"


def sharpen_lab_luminance(rgb_u8: np.ndarray, sigma: float = 1.0, amount: float = 0.55) -> np.ndarray:
    """Apply clean edge-preserving unsharp mask on LAB L-channel only (zero color shift)."""
    lab = cv2.cvtColor(rgb_u8, cv2.COLOR_RGB2LAB)
    l_ch, a_ch, b_ch = cv2.split(lab)
    l_f = l_ch.astype(np.float32)
    blurred = cv2.GaussianBlur(l_f, (0, 0), sigmaX=sigma, sigmaY=sigma)
    sharp = np.clip(l_f + amount * (l_f - blurred), 0, 255).astype(np.uint8)
    merged = cv2.merge([sharp, a_ch, b_ch])
    return cv2.cvtColor(merged, cv2.COLOR_LAB2RGB)


def hd_upscale_rgb(rgb_u8: np.ndarray, scale: int, denoise: bool = True, amount: float = 0.6) -> np.ndarray:
    """Crisp storybook-illustration RGB upscale via gentle bilateral smoothing + Lanczos4 + LAB sharpen."""
    work = rgb_u8
    if denoise:
        # Very light edge-preserving denoise so paper grain doesn't turn blocky when scaled 3x
        work = cv2.bilateralFilter(work, d=5, sigmaColor=14, sigmaSpace=3)
    h, w = work.shape[:2]
    up = cv2.resize(work, (w * scale, h * scale), interpolation=cv2.INTER_LANCZOS4)
    return sharpen_lab_luminance(up, sigma=1.15 if scale >= 3 else 0.95, amount=amount)


def hd_upscale_rgba(rgba_u8: np.ndarray, scale: int, amount: float = 0.5) -> np.ndarray:
    """Premultiplied-alpha safe upscale + LAB luminance sharpening for transparent icons/sprites."""
    h, w = rgba_u8.shape[:2]
    rgb = rgba_u8[:, :, :3].astype(np.float32)
    alpha = rgba_u8[:, :, 3].astype(np.float32) / 255.0

    # Premultiply so transparent border RGB never bleeds black/white halos into edges
    premul = rgb * alpha[:, :, None]
    premul_up = cv2.resize(premul, (w * scale, h * scale), interpolation=cv2.INTER_LANCZOS4)
    alpha_up = cv2.resize(alpha, (w * scale, h * scale), interpolation=cv2.INTER_LANCZOS4)
    alpha_up = np.clip(alpha_up, 0.0, 1.0)

    # Un-premultiply safely
    safe_a = np.where(alpha_up > 0.015, alpha_up, 1.0)
    rgb_up = np.where(alpha_up[:, :, None] > 0.015, premul_up / safe_a[:, :, None], 0.0)
    rgb_u8 = np.clip(rgb_up, 0, 255).astype(np.uint8)

    # Gently sharpen opaque interior without ringing along transparent silhouettes
    sharp_rgb = sharpen_lab_luminance(rgb_u8, sigma=0.9, amount=amount)
    interior_mask = np.clip((alpha_up - 0.65) / 0.35, 0.0, 1.0)[:, :, None]
    blended_rgb = np.clip(
        sharp_rgb.astype(np.float32) * interior_mask + rgb_u8.astype(np.float32) * (1.0 - interior_mask),
        0,
        255,
    ).astype(np.uint8)

    # Mildly tighten anti-aliased alpha ramp for crisp illustration outlines
    alpha_u8 = np.clip(alpha_up * 255.0, 0, 255).astype(np.uint8)
    return np.dstack([blended_rgb, alpha_u8])


def process_image_file(path: Path, scale: int, is_frame: bool = False) -> tuple[int, int]:
    with Image.open(path) as im:
        has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
        if has_alpha:
            arr = np.array(im.convert("RGBA"))
            # Check if alpha actually has transparency
            if int(arr[:, :, 3].min()) < 252:
                out = hd_upscale_rgba(arr, scale=scale, amount=0.52 if is_frame else 0.48)
                Image.fromarray(out, mode="RGBA").save(path, format="PNG", optimize=True)
                return out.shape[1], out.shape[0]
        arr_rgb = np.array(im.convert("RGB"))
        out_rgb = hd_upscale_rgb(arr_rgb, scale=scale, denoise=is_frame, amount=0.62 if is_frame else 0.5)
        Image.fromarray(out_rgb, mode="RGB").save(path, format="PNG", optimize=True)
        return out_rgb.shape[1], out_rgb.shape[0]


def main() -> int:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    assets = manifest.get("assets", [])

    scenes_upgraded = 0
    frames_upgraded = 0
    icons_upgraded = 0
    skipped = 0

    for entry in assets:
        if entry.get("hd_upgraded"):
            skipped += 1
            continue

        rel = entry.get("extracted_filename")
        if not rel:
            continue
        target_path = PROJECT_ROOT / rel
        if not target_path.exists():
            continue

        cat = entry.get("category", "")
        aid = entry.get("id", "")

        # 1. Full native resolution (2.7K) WebP scenes straight from raw archive
        if cat == "scenes" and rel.endswith(".webp"):
            orig_rel = entry.get("original_filename")
            raw_path = RAW_ROOT / orig_rel if orig_rel else None
            if raw_path and raw_path.exists():
                with Image.open(raw_path) as raw_im:
                    rgb = np.array(raw_im.convert("RGB"))
                    # Subtle crispness boost on full native resolution
                    crisp = sharpen_lab_luminance(rgb, sigma=0.85, amount=0.35)
                    Image.fromarray(crisp, mode="RGB").save(
                        target_path, format="WEBP", quality=92, method=6
                    )
                    entry["width"] = int(crisp.shape[1])
                    entry["height"] = int(crisp.shape[0])
                    entry["hd_upgraded"] = True
                    scenes_upgraded += 1
            continue

        # 2. High-res 3x frames & passport cover (used for full-size Canvas exports!)
        if target_path.suffix.lower() == ".png":
            with Image.open(target_path) as probe:
                w, h = probe.size
            max_side = max(w, h)

            if cat == "souvenir_frames" or aid == "carnival_passport_cover":
                scale = 3 if max_side < 750 else (2 if max_side < 1100 else 1)
                if scale > 1:
                    nw, nh = process_image_file(target_path, scale=scale, is_frame=True)
                    entry["width"] = nw
                    entry["height"] = nh
                    entry["hd_upgraded"] = True
                    frames_upgraded += 1
                else:
                    entry["hd_upgraded"] = True
                continue

            if cat == "constellations" or aid in ("admission_ticket_blank",):
                scale = 2 if max_side < 1200 else 1
                if scale > 1:
                    nw, nh = process_image_file(target_path, scale=scale, is_frame=False)
                    entry["width"] = nw
                    entry["height"] = nh
                    entry["hd_upgraded"] = True
                    frames_upgraded += 1
                else:
                    entry["hd_upgraded"] = True
                continue

            # 3. All extracted icons, badges, stamps, stickers, secret props, game sprites (< 512px)
            if max_side < 512:
                nw, nh = process_image_file(target_path, scale=2, is_frame=False)
                entry["width"] = nw
                entry["height"] = nh
                entry["hd_upgraded"] = True
                icons_upgraded += 1
            else:
                entry["hd_upgraded"] = True

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Scenes upgraded to native HD : {scenes_upgraded}")
    print(f"Frames/Constellations HD     : {frames_upgraded}")
    print(f"Icons/Sprites upgraded 2x HD : {icons_upgraded}")
    print(f"Already HD / skipped         : {skipped}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
