# MIDNIGHT CARNIVAL — Master QA & Feature Verification Checklist

Statuses: `[ ] NOT TESTED` | `[x] PASS` | `[!] NEEDS FIX`

---

## Stage 00 & Stage 01 — Foundation & Asset Pipeline
- [ ] All 38 source images accounted for in `data/asset-manifest.json`
- [ ] Original archive in `../01-RAW-IMAGE-ASSETS/` untouched
- [ ] All 16 complete scenes preserved intact (aspect ratio, no clipping)
- [ ] All character sheets (`18`–`20`) extracted cleanly without text captions
- [ ] All multi-object asset sheets (`02`, `03`, `06`, `22`–`27`, `31`–`35`, `37`) sliced into `public/assets/extracted/`
- [ ] Standalone assets (`28`, `29`, `30`) trimmed cleanly with appropriate alpha handling
- [ ] Contact sheets & bounding-box previews generated in `public/assets/previews/`
- [ ] Uncertain / delicate crops documented in `data/asset-review.json`
- [ ] CSS design tokens, typography, decorative frames, carnival lights, modals, and buttons verified in `visual-test.html`
- [ ] Zero mascot characters / zero "Karina" visitor-facing labels anywhere

## Stage 02 — Entry, Visitor Flow & Carnival Map
- [ ] First-visit sound permission overlay (`THE CARNIVAL IS ABOUT TO BEGIN` → `ENTER WITH SOUND` / `ENTER SILENTLY`)
- [ ] Sound preference persists in `localStorage`; sound toggle accessible later
- [ ] Grand Entrance loads illustration (`04`), title, tagline, 2026–2027 branding
- [ ] Admission Office validates empty, whitespace, long, and special-character names
- [ ] Visitor name editable later and updates personalized views
- [ ] Personalized Admission Ticket displays visitor name + unique ticket ID
- [ ] Grand Carnival Map preserves 3:2 aspect ratio without cropping
- [ ] All 7 hotspots clickable and accurately aligned (Grand Entrance, Main Midway, Wishing Fountain, Grand Countdown Plaza, Fortune Square, Celestial Hill, Wonder Arcade)
- [ ] Mobile map exploration usable without tiny tap targets
- [ ] Hash routing, Back/Forward, refresh preservation, and 404 fallback work

## Stage 03 — Main Midway: Game Alley (All 26 Games)
*(Verify Intro, Instructions, Play, Mouse + Touch, Finish, Result, Replay, Return, Attempt Tracking, Passport Integration, Audio, and Clean Teardown for each)*
- [ ] 01. Catch the Falling Stars
- [ ] 02. Ring Toss
- [ ] 03. Balloon Pop
- [ ] 04. Shooting Stars
- [ ] 05. Whack-a-Mole
- [ ] 06. Bottle Knockdown
- [ ] 07. Lucky Claw
- [ ] 08. Memory Match
- [ ] 09. Guess the Mystery Box
- [ ] 10. The Missing Piece
- [ ] 11. Odd One Out
- [ ] 12. Star Sequence
- [ ] 13. The Riddle Tent
- [ ] 14. Hidden Objects
- [ ] 15. Lucky Number
- [ ] 16. Wheel of Fortune
- [ ] 17. Mystery Card Draw
- [ ] 18. The Dice House
- [ ] 19. Pick a Door
- [ ] 20. Shell Game
- [ ] 21. Quick Click
- [ ] 22. Color Rush
- [ ] 23. Don't Blink
- [ ] 24. Stop the Clock
- [ ] 25. Follow the Lights
- [ ] 26. Star Collector

## Stage 04 — Fortune Square: Fortune Booth
### A. Tarot Parlour (Text-Based 78-Card System)
- [ ] Exactly 78 unique cards (22 Major + 56 Minor Arcana) with Indonesian upright & reversed meanings
- [ ] Text-based vintage card presentation (no 78 tarot card images)
- [ ] Reeveina Yemimavé displayed consistently (`21` canonical scene + expressions/poses; never "Karina")
- [ ] All 4 spreads functional: Single Card, Three-Card Spread, Five-Card Cross, Seven-Card Horseshoe
- [ ] No duplicate cards within a single reading
- [ ] Upright & reversed orientations supported
- [ ] One-by-one reveal with flip animation & sound
- [ ] Complete reading summary + session persistence + new reading
- [ ] Downloadable Tarot Keepsake works

### B. Oracle Corner
- [ ] Independent from tarot; uses supplied card back (`28`) & front template (`29`)
- [ ] Large original multi-category Indonesian message dataset
- [ ] Draw, reveal animation, personalized interpretation, redraw, and keepsake download work

### C. Fortune Machines (All 14 Distinct Machines)
- [ ] 01. Your 2027 Energy
- [ ] 02. Unexpected Good News
- [ ] 03. Lucky Word
- [ ] 04. January Forecast
- [ ] 05. Love Forecast
- [ ] 06. Career & Ambition
- [ ] 07. Lucky Color
- [ ] 08. Secret Message
- [ ] 09. Letter from 2027
- [ ] 10. Cosmic Animal
- [ ] 11. Wish Oracle
- [ ] 12. Unexpected Plot Twist
- [ ] 13. New Year Archetype
- [ ] 14. Door You Should Open

## Stage 05 — Celestial Hill: The 365th Star
- [ ] Exactly 365 unique star records (`001`–`365`), unique names, classifications, symbolic colors, valid constellation refs, original Indonesian messages
- [ ] 01. Star Finder
- [ ] 02. Random Discovery
- [ ] 03. Personal Discovery
- [ ] 04. Choose Your Number
- [ ] 05. Hidden Constellation
- [ ] 06. Constellation Room (mapped to 8 constellations in `31`)
- [ ] 07. Star Archive
- [ ] 08. Cosmic Message
- [ ] 09. Planetarium (real astronomy clearly distinguished from fictional star lore)
- [ ] 10. Shooting Star Wish

## Stage 06 — Wonder Arcade: Prize Corner
- [ ] Carnival Collectibles (badges, stamps, special tickets, titles)
- [ ] Digital Souvenirs (wallpapers, stickers, tarot keepsakes, star certificates, certificates, Memory Card)
- [ ] Mystery Collection (memorabilia, surprise collectibles, unlockable prizes)
- [ ] Accurate locked / unlocked / owned states; zero fake downloads; zero real-money mechanics

## Stage 07 — Special Attractions
### Carnival Passport (7 Stamps)
- [ ] First Arrival | Game Explorer | Fortune Seeker | Star Gazer | Wish Maker | Mystery Hunter | Midnight Guest
### Mystery Ticket (5 Types)
- [ ] Golden | Silver | Star | Midnight | Unmarked
### Wishing Fountain
- [ ] Validation, 4 categories (For Myself, For Someone, New Year, World), floating-star animation, local-only disclosure, downloadable Wish Card
### Hidden Secrets (6 Distinct Discoveries, Zero Mascot/Pip)
- [ ] 01. The Forgotten Ticket
- [ ] 02. The Clockmaker's Room
- [ ] 03. The Starless Observatory
- [ ] 04. The Empty Carousel
- [ ] 05. The Hidden Stash
- [ ] 06. The Last Midnight Letter
### Grand Countdown
- [ ] Live countdown to `2027-01-01 00:00 Asia/Jakarta (WIB)` with explicit WIB label
- [ ] Controlled dev test timestamp verifies celebration transition, fireworks, confetti, countdown BGM, keepsake
- [ ] Post-midnight replay mode works (no negative timer)

## Stage 08 — Keepsakes & State Recovery
- [ ] `MY CARNIVAL MEMORY CARD` renders at exact `1080 × 1920` PNG via Canvas with real visitor data & empty-state handling
- [ ] Secondary keepsakes download cleanly (Admission Ticket, Passport, Tarot, Oracle, Star Certificate, Wish Card, Visitor Keepsake, Letter from Midnight)
- [ ] Corrupted/missing `localStorage` recovers safely; Reset Progress requires confirmation

## Stage 09 — Audio, Responsive & Performance QA
- [ ] All audio files licensed & logged in `../03-AUDIO-ASSETS/AUDIO_SOURCES_AND_LICENSES.md`
- [ ] BGM clearly audible at default volume, continuous across navigation, never duplicates
- [ ] SFX working across UI, all 26 games, Fortune Square, Celestial Hill, Prize Corner, Special Attractions, Countdown
- [ ] Responsive verified with zero horizontal overflow on `1920×1080`, `1366×768`, `768×1024`, `390×844`, `360×800`
- [ ] Zero console errors, zero failed network requests, zero broken assets
