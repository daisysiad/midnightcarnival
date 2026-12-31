# MIDNIGHT CARNIVAL — VISUAL & ASSET INTEGRATION PROMPT

You are responsible for organizing, processing, documenting, and integrating the 38 generated visual assets for MIDNIGHT CARNIVAL.

The original images have already been generated. Your task is to use those images intelligently and consistently throughout the website.

**Do not regenerate existing artwork. Do not discard original sheets. Do not invent missing illustrations and pretend they were supplied.**

## A. INITIAL IMAGE INVENTORY

Search the project recursively for image files.

Recognize these 38 expected source filenames:

### BATCH 01 — VISUAL IDENTITY

1. `01_master_visual_identity.png`
2. `02_color_material_ornament_sheet.png`
3. `03_carnival_decorative_asset_sheet.png`

### BATCH 02 — ENTRANCE AND MAP

4. `04_grand_carnival_entrance.png`
5. `05_illustrated_carnival_map.png`
6. `06_carnival_signage_asset_sheet.png`

### BATCH 03 — BUILDINGS AND INTERIORS

7. `07_main_midway_building.png`
8. `08_game_alley_interior.png`
9. `09_fortune_square_building.png`
10. `10_tarot_parlour_interior.png`
11. `11_oracle_corner_interior.png`
12. `12_fortune_machines_interior.png`
13. `13_prize_corner_building.png`
14. `14_prize_corner_interior.png`
15. `15_celestial_hill_building.png`
16. `16_celestial_observatory_interior.png`
17. `17_grand_countdown_plaza.png`

### BATCH 04 — REEVEINA YEMIMAVÉ, THE TAROT READER

18. `18_karina_character_reference.png`
19. `19_karina_expression_sheet.png`
20. `20_karina_pose_sheet.png`
21. `21_karina_tarot_reader_scene.png`

These artworks depict the appearance of the character, but the character's in-world name is Reeveina Yemimavé. Do not display the name Karina as her identity.

### BATCH 05 — GAME ASSETS

22. `22_toss_knockdown_game_assets.png`
23. `23_pop_hit_game_assets.png`
24. `24_cards_dice_chance_assets.png`
25. `25_puzzle_memory_game_assets.png`
26. `26_reflex_timing_game_assets.png`
27. `27_arcade_game_machine_asset_sheet.png`

### BATCH 06 — FORTUNE AND CELESTIAL ASSETS

28. `28_oracle_card_back_design.png`
29. `29_oracle_card_front_template.png`
30. `30_365th_star_master_illustration.png`
31. `31_constellation_illustration_sheet.png`

The user already has a complete collection of 78 tarot card images. Locate and use that collection separately. Do not replace it with the oracle card templates.

### BATCH 07 — SOUVENIRS AND COLLECTIBLES

32. `32_carnival_ticket_passport_assets.png`
33. `33_digital_souvenir_frame_assets.png`
34. `34_prize_collectible_asset_sheet.png`
35. `35_fortune_star_keepsake_assets.png`

### BATCH 08 — SPECIAL ATTRACTIONS AND FINALE

36. `36_wishing_fountain_illustration.png`
37. `37_secret_attractions_asset_sheet.png`
38. `38_midnight_fireworks_celebration.png`

If filenames differ slightly, identify likely matches by visual inspection and document the mapping. Never silently substitute unrelated images.

## B. CLASSIFY SOURCE ARTWORK

Classify each image into one of these groups:

**1. Complete environmental illustrations**

Preserve the entire source image. Examples:
- Grand entrance.
- Carnival map.
- Building exteriors.
- Booth interiors.
- Countdown plaza.
- Wishing Fountain.
- Fireworks celebration.
- Tarot reader scene.

**2. Multi-object asset sheets**

These contain multiple individually reusable objects. Examples:
- Decorative ornaments.
- Signage.
- Game props.
- Arcade machines.
- Oracle templates.
- Constellations.
- Ticket and passport pieces.
- Souvenir frames.
- Collectibles.
- Secret attraction props.

**3. Character reference sheets**

These contain character expressions or poses. Extract individual usable character illustrations only where appropriate.

**4. Tarot card collection**

Preserve all 78 tarot card images. Identify filenames and card identities. Build a mapping between card data and the corresponding image files. Do not assume filenames are already standardized.

## C. IMAGE PROCESSING PIPELINE

Create a safe, repeatable asset slicing pipeline.

Use Python and Pillow, with additional image-processing libraries only if they are available and necessary.

Requirements:

1. Keep original source files unchanged.
2. Create individual PNG outputs for reusable objects.
3. Preserve transparent backgrounds where possible.
4. If the original background is textured, avoid destructive automatic removal.
5. Preserve fine outlines, shadows, and small decorative details.
6. Avoid clipping any object.
7. Keep attached visual elements together when they form one illustration.
8. Do not separate parts that belong to the same designed object.
9. Detect uncertain crops and flag them for manual review.
10. Generate a contact sheet preview for every processed asset sheet.
11. Store source coordinates for each crop.
12. Maintain consistent naming conventions.
13. Never overwrite an existing extracted file without explicit approval.

Create:

- `scripts/slice-assets.py`
- `scripts/build-asset-previews.py`
- `data/asset-manifest.json`
- `data/asset-review.json`

Use the following folders:

`/public/assets/source/`

Original generated artwork.

`/public/assets/scenes/`

Complete scene and environment illustrations.

`/public/assets/extracted/`

Individual extracted illustrations.

`/public/assets/characters/`

Reeveina character artwork.

`/public/assets/tarot/`

The 78 tarot card images.

`/public/assets/audio/`

Background music and sound effects, if supplied.

`/public/assets/previews/`

Contact sheets and processing previews.

## D. EXPECTED EXTRACTION CONTENT

Use these expected object groupings as a visual inventory. The exact number of crops must follow the actual source artwork, not a forced count.

### 01–03: Visual Identity
- Palette and material references.
- Background textures.
- Borders and decorative frames.
- Stars, moons, ribbons, bulbs, bunting, clouds, and ornaments.

### 06: Signage
- Direction signs.
- District labels.
- Attraction plaques.
- Decorative signs.
- Supporting wayfinding elements.

### 22–27: Game Assets
- Tossing and knockdown objects.
- Balloons and targets.
- Cards and dice.
- Puzzle and memory pieces.
- Reflex and timing elements.
- Arcade machine illustrations.

### 28–31: Fortune and Celestial
- Oracle card back.
- Oracle card front template.
- Main 365th Star illustration.
- Individual constellation illustrations.

Do not use oracle templates as tarot cards.

### 32–35: Souvenirs and Collectibles
- Admission ticket.
- Passport cover.
- Seven passport stamps.
- Five special ticket designs.
- Souvenir and keepsake frames.
- Badges, medals, ribbons, stickers, collectible tokens, and special prizes.
- Tarot, oracle, and star certificate decorations.

### 37: Hidden Attraction Props
Organize objects by:
- The Forgotten Ticket.
- The Clockmaker's Room.
- The Starless Observatory.
- The Empty Carousel.
- The Hidden Stash.
- The Last Midnight Letter.

Do not introduce a mascot or a character named Pip.

## E. VISUAL INTEGRATION MAP

Integrate assets as follows:

| Website location | Primary visual sources |
|---|---|
| Grand Entrance | 01, 02, 03, 04, 06 |
| Admission Office | 02, 03, 32 |
| Admission Ticket | 32, 33 |
| Grand Carnival Map | 05, 06 |
| Main Midway | 07, 08, 22, 23, 24, 25, 26, 27 |
| Game Alley | 08, 22–27 |
| Fortune Square | 09, 03, 06 |
| Tarot Parlour | 10, 18–21, 35, tarot collection |
| Oracle Corner | 11, 28, 29, 35 |
| Fortune Machines | 12, 03, 06, 35 |
| Prize Corner | 13, 14, 32–35 |
| Celestial Hill | 15, 16, 30, 31 |
| Planetarium | 16, 30, 31 |
| Wishing Fountain | 36, 03, 35 |
| Hidden Secrets | 37, 03 |
| Countdown Plaza | 17, 38, 03 |
| Passport and collectibles | 32, 33, 34 |
| Personalized keepsakes | 33, 34, 35 |

Use the actual image assets as the source of truth. This mapping is a guide, not permission to use an image in a visually inappropriate way.

## F. DISPLAY AND CROPPING RULES

- Preserve the aspect ratio of scene illustrations.
- Use `object-fit: contain` for isolated decorative objects and character illustrations.
- Use `object-fit: cover` only when the composition allows safe cropping.
- Never crop important building features, signs, characters, or map districts.
- Preserve the full original map composition.
- Avoid stretching images.
- Use CSS backgrounds only when the artwork is intended to function as a background.
- Use image elements for important content and illustrations.
- Provide meaningful alternative text for informative images.
- Avoid loading all large assets at once if they are not needed.
- Use lazy loading for below-the-fold imagery.
- Keep image paths centralized in the asset manifest.

## G. ASSET MANIFEST

Create a machine-readable manifest with:
- Asset ID.
- Original filename.
- Extracted filename.
- Asset category.
- Intended website usage.
- Width and height.
- Transparency status.
- Source coordinates where applicable.
- Processing status.
- Review status.

Do not hardcode asset paths throughout dozens of unrelated JavaScript files.

## H. ACCEPTANCE CHECKLIST

Before considering this stage complete:

- All 38 expected source assets have been searched for.
- Missing files are reported.
- Original images remain unchanged.
- Scene images remain intact.
- Asset sheets have previews.
- Individual crops are organized.
- Uncertain crops are flagged.
- Tarot collection is mapped separately.
- Asset manifest is valid.
- No mascot has been introduced.
- No existing artwork has been replaced by an AI-generated substitute.

Report the asset inventory and show the preview contact sheets before proceeding to full website integration.