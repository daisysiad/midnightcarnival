#!/usr/bin/env python3
"""Validate data/asset-manifest.json, data/asset-review.json, previews, and visual-test.html references."""

import json
import re
import sys
from collections import Counter
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_ARCHIVE = PROJECT_ROOT.parent / "01-RAW-IMAGE-ASSETS"


def main() -> int:
    manifest = json.loads((PROJECT_ROOT / "data/asset-manifest.json").read_text(encoding="utf-8"))
    review = json.loads((PROJECT_ROOT / "data/asset-review.json").read_text(encoding="utf-8"))

    missing_files = []
    zero_byte = []
    for a in manifest["assets"]:
        for key in ("extracted_filename", "fallback_filename"):
            rel = a.get(key)
            if rel:
                p = PROJECT_ROOT / rel
                if not p.exists():
                    missing_files.append(rel)
                elif p.stat().st_size == 0:
                    zero_byte.append(rel)

    html = (PROJECT_ROOT / "visual-test.html").read_text(encoding="utf-8")
    refs = re.findall(r'(?:src|href)="\./([^"]+)"', html)
    missing_html_refs = [r for r in refs if not (PROJECT_ROOT / r).exists()]

    flag_counts = Counter()
    for it in review["items"]:
        for fl in it["flags"]:
            flag_counts[fl] += 1

    raw_count = sum(1 for p in RAW_ARCHIVE.rglob("*") if p.is_file())
    preview_files = sorted(p.name for p in (PROJECT_ROOT / "public/assets/previews").glob("*"))

    print(f"Raw archive files (untouched) : {raw_count} / 38")
    print(f"Manifest entries              : {len(manifest['assets'])}")
    print(f"Missing manifest files        : {len(missing_files)}")
    print(f"Zero-byte manifest files      : {len(zero_byte)}")
    print(f"visual-test.html local refs   : {len(refs)} checked | {len(missing_html_refs)} missing")
    print(f"Preview files generated       : {len(preview_files)}")
    print(f"Review flagged entries        : {review['total_flagged']}")
    print(f"Review flag breakdown         : {dict(flag_counts)}")

    if missing_files or zero_byte or missing_html_refs or raw_count != 38:
        if missing_files:
            print("MISSING MANIFEST FILES:", missing_files[:10])
        if zero_byte:
            print("ZERO-BYTE FILES:", zero_byte[:10])
        if missing_html_refs:
            print("MISSING HTML REFS:", missing_html_refs)
        return 1
    print("VALIDATION PASSED: 100% of manifest paths and visual-test references exist on disk.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
