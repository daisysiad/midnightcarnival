#!/usr/bin/env python3
"""Validate all 26 Game Alley modules: JS syntax, registration completeness, sprite IDs, and SFX keys."""

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    manifest = json.loads((ROOT / "data/asset-manifest.json").read_text(encoding="utf-8"))
    valid_ids = {a["id"] for a in manifest["assets"]}

    audio_m = json.loads((ROOT / "data/audio-manifest.json").read_text(encoding="utf-8"))
    valid_sfx = set(audio_m["sfx"].keys())

    js_files = sorted(ROOT.glob("js/**/*.js")) + sorted(ROOT.glob("data/**/*.js"))
    syntax_errors = []
    for f in js_files:
        r = subprocess.run(["node", "--check", str(f)], capture_output=True, text=True)
        if r.returncode != 0:
            syntax_errors.append((str(f.relative_to(ROOT)), r.stderr.strip()))

    reg_txt = (ROOT / "data/games/game-registry.js").read_text(encoding="utf-8")
    registry_ids = re.findall(r"^\s*id:\s*'([^']+)'", reg_txt, re.M)
    # Exclude the 4 GAME_GROUPS ids
    group_ids = {"toss-physical", "memory-puzzle", "chance-decision", "reflex-timing"}
    registry_game_ids = [gid for gid in registry_ids if gid not in group_ids]

    game_files = [
        ROOT / "data/games/game-registry.js",
        ROOT / "data/games/game-data.js",
        ROOT / "js/pages/game-alley.js",
        *sorted((ROOT / "js/games").glob("*.js")),
    ]

    missing_sprites = set()
    missing_sfx = set()
    registered_ids = []

    for gf in game_files:
        txt = gf.read_text(encoding="utf-8")
        registered_ids.extend(re.findall(r"registerGame\('([^']+)'", txt))
        for sid in re.findall(r"'((?:03|22|23|24|25|26|27|scene)_[^']+)'", txt):
            if sid not in valid_ids:
                missing_sprites.add((gf.name, sid))
        for sfx in re.findall(r"playSfx\('([^']+)'", txt):
            if sfx not in valid_sfx:
                missing_sfx.add((gf.name, sfx))

    unregistered = sorted(set(registry_game_ids) - set(registered_ids))
    extra_reg = sorted(set(registered_ids) - set(registry_game_ids))

    print(f"JS files syntax checked : {len(js_files)} | errors: {len(syntax_errors)}")
    print(f"Registry game count     : {len(registry_game_ids)}")
    print(f"Registered game modules : {len(registered_ids)} (unique: {len(set(registered_ids))})")
    print(f"Unregistered games      : {unregistered}")
    print(f"Missing sprite IDs      : {sorted(missing_sprites)}")
    print(f"Missing SFX keys        : {sorted(missing_sfx)}")

    if syntax_errors or len(registry_game_ids) != 26 or unregistered or extra_reg or missing_sprites or missing_sfx:
        if syntax_errors:
            print("SYNTAX ERRORS:", syntax_errors)
        return 1
    print("STAGE 03 STATIC AUDIT PASSED: All 26 games valid, zero broken sprites or SFX!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
