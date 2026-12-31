# MIDNIGHT CARNIVAL

> **Where the Night Becomes a Little More Magical.**  
> Interactive New Year's Eve 2026–2027 Digital Carnival Experience (`Asia/Jakarta`, WIB)

---

## 1. Project Overview

**MIDNIGHT CARNIVAL** is a hand-painted, storybook-illustrated interactive digital carnival built entirely with **vanilla HTML, CSS, and modular ES JavaScript** for static hosting on **Vercel**.

### Core Confirmed Decisions
- **Deployment Root:** `04-WEBSITE-PROJECT/` is the static web root for Vercel deployment. Original raw artwork in `../01-RAW-IMAGE-ASSETS/` is preserved untouched as the source archive.
- **Language:** Primary visitor-facing copy is natural, engaging **Indonesian**, paired with **English** carnival titles, district names, attraction names, and decorative headings. The first-visit sound permission overlay uses `"THE CARNIVAL IS ABOUT TO BEGIN"` with `ENTER WITH SOUND` and `ENTER SILENTLY` buttons plus Indonesian helper copy.
- **Tarot Parlour:** Complete **78-card text-based tarot deck** (22 Major + 56 Minor Arcana) with ornate vintage card typography/styling — **no individual tarot card illustrations**. Hosted by **Reeveina Yemimavé** (using `21_reeveina_tarot_reader_scene.png` as her canonical Tarot Parlour scene alongside her expression & pose sheets `18`–`20`). Supports all four spreads: Single Card, Three-Card Spread, Five-Card Cross, and Seven-Card Horseshoe.
- **Audio System:** Complete royalty-free licensed BGM and SFX library sourced locally into `../03-AUDIO-ASSETS/` and copied to `public/assets/audio/`, with calibrated per-track gain and dynamics in `js/core/audio-manager.js`.
- **No Frameworks / No Backend:** Zero React/Vue/Next.js, zero server dependencies, zero external runtime APIs. Persistent visitor progress is stored locally in `localStorage` (`midnightCarnival_v1`) and temporary session state in `sessionStorage`.

---

## 2. Visual Identity & Palette

| Token | Name | Hex | Role |
|---|---|---|---|
| `--color-burgundy` | Deep Burgundy | `#641F38` | Primary carnival velvet, frames, marquee banners |
| `--color-champagne` | Champagne Gold | `#D9A64E` | Brass trim, borders, key highlights, star accents |
| `--color-butter` | Butter Cream | `#F1DCA8` | Warm glow, parchment panels, vintage ticket surfaces |
| `--color-coral` | Coral Pink | `#E77C83` | Festive bunting, warm celebratory accents |
| `--color-turquoise` | Turquoise | `#55A9A4` | Prize Corner & Midway carnival trims |
| `--color-violet` | Soft Violet | `#8975B8` | Fortune Square & celestial twilight accents |
| `--color-midnight` | Midnight Blue | `#202A50` | Night sky backdrop, celestial surfaces, deep contrast |
| `--color-ivory` | Warm Ivory | `#F5EAD7` | Storybook paper, readable light text surfaces |

---

## 3. Project Structure

```text
04-WEBSITE-PROJECT/
├── index.html                  # Main application entry (Stage 02+)
├── 404.html                    # Designed carnival fallback page (Stage 02+)
├── visual-test.html            # Stage 01 Design System & Asset Preview Showcase
├── package.json                # Static scripts & asset pipeline commands
├── README.md                   # Project documentation
├── IMPLEMENTATION_PLAN.md      # Complete staged roadmap & dependencies
├── css/                        # Modular design tokens, layout, components, page styles
├── data/                       # Asset manifest, review log, map coords, game/tarot/oracle/star data
├── js/                         # Modular ES vanilla JavaScript (core, components, pages, games, etc.)
├── public/
│   └── assets/
│       ├── scenes/             # Web-optimized complete scene & interior illustrations
│       ├── characters/         # Extracted Reeveina Yemimavé portraits, expressions & poses
│       ├── extracted/          # Sliced transparent PNG sprites organized by sheet category
│       ├── previews/           # Contact sheets & bounding-box verification overlays
│       ├── audio/              # Finalized local BGM & SFX library
│       ├── source/             # Source index (originals remain untouched in ../01-RAW-IMAGE-ASSETS)
│       └── tarot/              # Reserved (text-based tarot system uses styled typography/frames)
├── scripts/
│   ├── slice-assets.py         # Non-destructive Python + OpenCV + Pillow asset slicer
│   └── build-asset-previews.py # Contact sheet & bounding-box preview generator
└── tests/
    └── test-checklist.md       # Full QA verification checklist across all features
```

---

## 4. Asset Pipeline Commands

Run from inside `04-WEBSITE-PROJECT/`:

```powershell
# Process scenes, characters, and sprite sheets (skips existing extracted files)
python scripts/slice-assets.py

# Re-process and overwrite extracted files after coordinate/parameter tuning
python scripts/slice-assets.py --force

# Generate visual contact sheets and source bounding-box overlays
python scripts/build-asset-previews.py
```

Outputs:
- `data/asset-manifest.json` — Complete machine-readable asset catalog with dimensions, alpha flags, source bounding boxes, and review status.
- `data/asset-review.json` — Explicit log of every flagged/ambiguous/delicate crop for manual inspection.
- `public/assets/previews/` — Contact sheets for visual verification before integration.

---

## 5. Local Development & Vercel Deployment

### Run Locally
```powershell
npx serve . -l 3000
# or with Python:
python -m http.server 3000
```
Open `http://localhost:3000/visual-test.html` (Stage 01) or `http://localhost:3000/` (Stage 02+).

### Vercel Deployment
Set **Root Directory** to `04-WEBSITE-PROJECT`, Framework Preset to **Other** (Static), Build Command empty, Output Directory `.`.
