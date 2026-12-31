#!/usr/bin/env python3
"""Audit all extracted PNGs for neighbor fragments, stray text captions, and edge contamination."""

import json
from collections import defaultdict
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = json.loads((ROOT / "data/asset-manifest.json").read_text(encoding="utf-8"))


def main() -> int:
    contaminated = defaultdict(list)
    total_checked = 0

    for a in MANIFEST["assets"]:
        if a["processing_status"] != "extracted":
            continue
        total_checked += 1
        p = ROOT / a["extracted_filename"]
        img = cv2.imdecode(np.fromfile(str(p), np.uint8), cv2.IMREAD_UNCHANGED)
        if img is None or img.shape[2] < 4:
            continue
        alpha = (img[:, :, 3] > 24).astype(np.uint8)
        h, w = alpha.shape
        num, labels, stats, _ = cv2.connectedComponentsWithStats(alpha, connectivity=8)
        if num <= 2:
            continue
        areas = [(i, int(stats[i, cv2.CC_STAT_AREA])) for i in range(1, num)]
        areas.sort(key=lambda t: t[1], reverse=True)
        main_area = areas[0][1]

        edge_leaks = []
        for cid, area in areas[1:]:
            if area < 40:
                continue
            x, y, bw, bh = int(stats[cid, 0]), int(stats[cid, 1]), int(stats[cid, 2]), int(stats[cid, 3])
            touches_edge = (x <= 5 or y <= 5 or (x + bw) >= w - 5 or (y + bh) >= h - 5)
            # Flag disconnected chunks near outer edges (typical neighbor bleed in rectangular crop)
            if touches_edge and area >= 55:
                edge_leaks.append((area, (x, y, bw, bh)))

        if edge_leaks:
            sheet_key = f"{a['source_num']}_{a['category']}"
            contaminated[sheet_key].append((a["id"], len(edge_leaks), sum(e[0] for e in edge_leaks), main_area))

    total_flagged = sum(len(v) for v in contaminated.values())
    print(f"Checked {total_checked} extracted PNGs | Potentially contaminated (edge-touching secondary islands): {total_flagged}")
    for sheet, items in sorted(contaminated.items()):
        print(f"  {sheet:30s}: {len(items):3d} -> {[x[0] for x in items[:8]]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
