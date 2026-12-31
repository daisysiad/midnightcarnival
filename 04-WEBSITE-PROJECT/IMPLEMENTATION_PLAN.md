# MIDNIGHT CARNIVAL — Complete Implementation Plan

This document establishes the staged execution roadmap, system dependencies, non-negotiable scope coverage, and risk mitigations for **MIDNIGHT CARNIVAL**.

---

## 1. Non-Negotiable Feature Scope

Every single attraction below is preserved in full without simplification:

1. **Entry & Core Flow:** First-visit sound permission overlay (`ENTER WITH SOUND` / `ENTER SILENTLY`), Grand Entrance, Admission Office (name entry, validation, later editing), Personalized Admission Ticket, Grand Carnival Map (3:2 preserved aspect ratio, 7 interactive hotspots + dev calibration mode).
2. **District 1 — Main Midway (Game Alley):** Shared game lifecycle engine + **all 26 distinct playable arcade games** (mouse + touch responsive, unique mechanics, passport stamp on attempt).
3. **District 2 — Fortune Square (Fortune Booth):**
   - **Tarot Parlour:** Complete **78-card text-based deck** (22 Major + 56 Minor Arcana), 4 spreads (1, 3, 5-Cross, 7-Horseshoe), upright/reversed orientations, one-by-one reveal animation, **Reeveina Yemimavé** (`21_reeveina_tarot_reader_scene.png` + expressions/poses), session persistence, downloadable keepsake.
   - **Oracle Corner:** Independent oracle experience using supplied card back (`28`) & front template (`29`), multi-category Indonesian dataset, reveal animation, downloadable keepsake.
   - **Fortune Machines:** **All 14 distinct machines** with individual mechanical interactions, animations, and datasets.
4. **District 3 — Wonder Arcade (Prize Corner):** Complete non-monetary digital souvenir & collectible shop (Carnival Collectibles, Digital Souvenirs, Mystery Collection) with real locked/unlocked/owned states, previews, and real downloads.
5. **District 4 — Celestial Hill (The 365th Star):** Complete **365 fictional collectible stars** (`001`–`365`) with unique names, classifications, symbolic colors, constellation links, and messages, plus **all 10 experiences** including a real-science Planetarium clearly separated from fictional lore.
6. **Special Attractions:**
   - **Carnival Passport:** Digital stamp book with all **7 exploration stamps**.
   - **Mystery Ticket:** **5 distinct ticket types** (Golden, Silver, Star, Midnight, Unmarked).
   - **Wishing Fountain:** 4 categories, floating-star animation, local-only storage, downloadable wish card.
   - **Hidden Secrets:** **6 distinct discoveries** with unique non-frustrating mechanics (zero mascot / zero Pip).
   - **Grand Countdown:** Live `Asia/Jakarta` (WIB) countdown to `2027-01-01T00:00:00+07:00`, celebration transition with fireworks & confetti, audio switch, personalized keepsake, and post-midnight replay mode.
7. **Personalized Keepsakes:** HTML Canvas PNG exports including the **1080 × 1920 `MY CARNIVAL MEMORY CARD`** plus Admission Ticket, Passport, Tarot of the Year, Oracle Keepsake, Star Certificate, Wish Card, Visitor Keepsake, and A Little Letter from Midnight.
8. **Centralized Audio System:** Sourced & licensed BGM + SFX across all districts, 26 games, fortune attractions, celestial hill, prize corner, and countdown, clearly audible at default volume.

---

## 2. Staged Execution Roadmap

### Stage 00 — Project Audit & Planning *(Current)*
- Complete documentation audit, 38-asset inventory, conflict resolution, and workspace verification.
- Deliver `README.md`, `package.json`, `IMPLEMENTATION_PLAN.md`, `tests/test-checklist.md`.

### Stage 01 — Asset Processing & Design Foundation *(Current)*
- Implement `scripts/slice-assets.py` and `scripts/build-asset-previews.py`.
- Optimize all 16 scene illustrations into `public/assets/scenes/` (preserving original aspect ratios and full compositions).
- Slice character sheets (`18`–`20`), standalone assets (`28`–`30`), and multi-object sprite sheets (`02`, `03`, `06`, `22`–`27`, `31`–`35`, `37`) with exterior parchment alpha extraction, caption stripping, and soft-halo handling for delicate glows.
- Generate `data/asset-manifest.json`, `data/asset-review.json`, and contact sheet previews in `public/assets/previews/`.
- Build modular CSS design system (`reset.css`, `variables.css`, `typography.css`, `layout.css`, `components.css`, `animations.css`, `responsive.css`) and `visual-test.html`.
- **Gate:** User review of contact sheets, flagged crops, and design foundation before Stage 02.

### Stage 01B — Audio Research, Sourcing & Licensing *(Before or parallel with Stage 02)*
- Research, license-verify, and download royalty-free BGM (Main Carnival Ambience + Countdown Celebration) and full SFX categories into `../03-AUDIO-ASSETS/` and `public/assets/audio/`.
- Document every source URL, creator, license, and attribution in `../03-AUDIO-ASSETS/AUDIO_SOURCES_AND_LICENSES.md` and `data/audio-manifest.json`.
- Measure perceived loudness and calibrate per-track gains + dynamics for `audio-manager.js`.

### Stage 02 — Core Application & Visitor Journey
- Implement `index.html`, `404.html`, `js/app.js`, `js/config.js`, and core modules (`router.js`, `state.js`, `storage.js`, `event-bus.js`, `asset-loader.js`, `audio-manager.js`, `modal-manager.js`, `notification-manager.js`, `utils.js`).
- Implement first-visit sound permission overlay, Grand Entrance, Admission Office, Personalized Admission Ticket, and Interactive Grand Carnival Map (with centralized `data/map-locations.js` + dev calibration mode).
- Implement district hubs and consistent return navigation.

### Stage 03 — Main Midway: Complete Game Alley (26 Games)
- Build reusable `js/games/game-engine.js`, `game-session.js`, `game-utils.js`, and `data/games/game-registry.js`.
- Implement and individually verify all 26 games in 4 themed groups:
  - **Group A (1–7):** Catch the Falling Stars, Ring Toss, Balloon Pop, Shooting Stars, Whack-a-Mole, Bottle Knockdown, Lucky Claw.
  - **Group B (8–14):** Memory Match, Guess the Mystery Box, The Missing Piece, Odd One Out, Star Sequence, The Riddle Tent, Hidden Objects.
  - **Group C (15–20):** Lucky Number, Wheel of Fortune, Mystery Card Draw, The Dice House, Pick a Door, Shell Game.
  - **Group D (21–26):** Quick Click, Color Rush, Don't Blink, Stop the Clock, Follow the Lights, Star Collector.

### Stage 04 — Fortune Square: Three Complete Experiences
- **Tarot Parlour:** Author complete 78-card Indonesian tarot dataset (`data/tarot/`), Reeveina Yemimavé dialogue & expression controller, 4 spreads, flip animations, reading summary, session persistence.
- **Oracle Corner:** Author rich multi-category Indonesian oracle dataset (`data/oracle/`), render over supplied card back (`28`) & front template (`29`), reveal animations.
- **Fortune Machines:** Implement all 14 distinct machines with bespoke physical interactions, animations, and datasets (`data/fortunes/`).

### Stage 05 — Celestial Hill: The 365th Star
- Author and validate all **365 unique star records (`001`–`365`)** + 8 constellation definitions (`data/stars/`).
- Build all 10 experiences: Star Finder, Random Discovery, Personal Discovery, Choose Your Number, Hidden Constellation, Constellation Room, Star Archive, Cosmic Message, Planetarium (real astronomy), Shooting Star Wish.

### Stage 06 — Wonder Arcade: Prize Corner & Collectibles
- Build `data/collectibles/prize-catalog.js`, `js/souvenirs/prize-corner.js`, `collectible-manager.js`.
- Implement Carnival Collectibles, Digital Souvenirs, Mystery Collection, accurate locked/unlocked/owned states, previews, and real downloads.

### Stage 07 — Special Attractions
- **Carnival Passport** (7 stamps tied to real visitor actions).
- **Mystery Ticket** (5 ticket types with unique configured surprises).
- **Wishing Fountain** (4 categories, floating star animation, local persistence, wish card).
- **Hidden Secrets** (all 6 independent discoveries with distinct mechanics).
- **Grand Countdown** (live WIB timer, audio transition, fireworks & confetti, post-midnight replay mode).

### Stage 08 — Keepsakes & Complete Cross-Feature Integration
- Implement shared Canvas renderer (`canvas-renderer.js`, `keepsake-generator.js`).
- Build the `1080 × 1920` **MY CARNIVAL MEMORY CARD** plus all secondary downloadable keepsakes.
- Verify all event-bus & state integrations across every district and attraction.

### Stage 09 — Comprehensive QA & Final Polish
- Execute full `tests/test-checklist.md` across Desktop (`1920×1080`), Laptop (`1366×768`), Tablet (`768×1024`), and Mobile (`390×844`, `360×800`).
- Verify audio mix & playback, zero console/network errors, storage recovery, accessibility, and Vercel deployment readiness.

---

## 3. Key Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Cream interior pixels lost during parchment removal | Use exterior-only flood-fill & contour-guided masking; verify via contact sheets |
| Delicate glows/sparkles clipped on `30`, `31`, `35` | Use padded cell cropping + soft color-distance alpha matting; flag in `asset-review.json` |
| Captions accidentally included in crops on `18`–`20`, `22`–`23`, `26`–`27` | Explicit caption-band exclusion + morphological text filtering + visual preview verification |
| Large payload (~109 MB raw PNGs) slowing mobile loads | Serve optimized WebP/compressed PNG assets inside `04-WEBSITE-PROJECT/public/assets/` + lazy loading |
| Audio loudness inconsistency without `ffmpeg` | Source clean MP3/OGG files, use Python `scipy` for WAVs, calibrate per-track gain + dynamics in `audio-manager.js`, test live playback |
| Timer or listener leaks across 26 games | Strict `destroy()` cleanup contract in `game-engine.js` verified on repeat play/exit |
