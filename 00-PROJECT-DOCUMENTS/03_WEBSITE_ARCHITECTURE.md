# MIDNIGHT CARNIVAL — WEBSITE ARCHITECTURE PROMPT

Act as the frontend software architect for MIDNIGHT CARNIVAL.

Design a maintainable vanilla HTML, CSS, and JavaScript architecture that supports the complete feature scope in the Master Project Prompt.

Do not begin by putting all functionality into one HTML file.

The website is large and contains many independent interactive experiences. Organize the code so individual attractions can be developed, tested, and maintained without breaking unrelated parts of the project.

## A. RECOMMENDED PROJECT STRUCTURE

Use this structure as the target architecture. Adapt it to the existing project if necessary, but preserve the separation of responsibilities.

```text
midnight-carnival/
│
├── index.html
├── 404.html
├── README.md
├── package.json
│
├── public/
│   └── assets/
│       ├── source/
│       ├── scenes/
│       ├── extracted/
│       ├── characters/
│       ├── tarot/
│       ├── audio/
│       └── previews/
│
├── scripts/
│   ├── slice-assets.py
│   └── build-asset-previews.py
│
├── data/
│   ├── asset-manifest.json
│   ├── map-locations.js
│   ├── districts.js
│   ├── games/
│   │   ├── game-registry.js
│   │   └── game-data.js
│   ├── tarot/
│   │   ├── tarot-deck.js
│   │   ├── tarot-meanings.js
│   │   └── tarot-spreads.js
│   ├── oracle/
│   │   ├── oracle-messages.js
│   │   └── oracle-categories.js
│   ├── fortunes/
│   │   └── fortune-machines.js
│   ├── stars/
│   │   ├── stars-365.js
│   │   └── constellations.js
│   ├── collectibles/
│   │   ├── passport-stamps.js
│   │   ├── mystery-tickets.js
│   │   └── prize-catalog.js
│   └── secrets/
│       └── secret-attractions.js
│
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── typography.css
│   ├── layout.css
│   ├── components.css
│   ├── animations.css
│   ├── responsive.css
│   ├── pages/
│   │   ├── entrance.css
│   │   ├── admission.css
│   │   ├── map.css
│   │   ├── game-alley.css
│   │   ├── fortune.css
│   │   ├── prize-corner.css
│   │   ├── celestial.css
│   │   ├── secrets.css
│   │   └── countdown.css
│   └── games/
│       ├── game-common.css
│       └── game-specific.css
│
├── js/
│   ├── app.js
│   ├── config.js
│   │
│   ├── core/
│   │   ├── router.js
│   │   ├── state.js
│   │   ├── storage.js
│   │   ├── event-bus.js
│   │   ├── asset-loader.js
│   │   ├── audio-manager.js
│   │   ├── modal-manager.js
│   │   ├── notification-manager.js
│   │   └── utils.js
│   │
│   ├── components/
│   │   ├── header.js
│   │   ├── navigation.js
│   │   ├── district-card.js
│   │   ├── attraction-card.js
│   │   ├── ticket.js
│   │   ├── stamp.js
│   │   ├── card-flip.js
│   │   ├── game-result.js
│   │   └── keepsake-preview.js
│   │
│   ├── pages/
│   │   ├── entrance.js
│   │   ├── admission.js
│   │   ├── carnival-map.js
│   │   ├── district.js
│   │   ├── passport.js
│   │   ├── mystery-ticket.js
│   │   ├── wishing-fountain.js
│   │   ├── hidden-secrets.js
│   │   └── countdown.js
│   │
│   ├── games/
│   │   ├── game-engine.js
│   │   ├── game-session.js
│   │   ├── game-utils.js
│   │   ├── catch-stars.js
│   │   ├── ring-toss.js
│   │   ├── balloon-pop.js
│   │   ├── shooting-stars.js
│   │   ├── whack-a-mole.js
│   │   ├── bottle-knockdown.js
│   │   ├── lucky-claw.js
│   │   ├── memory-match.js
│   │   ├── mystery-box.js
│   │   ├── missing-piece.js
│   │   ├── odd-one-out.js
│   │   ├── star-sequence.js
│   │   ├── riddle-tent.js
│   │   ├── hidden-objects.js
│   │   ├── lucky-number.js
│   │   ├── wheel-fortune.js
│   │   ├── mystery-card.js
│   │   ├── dice-house.js
│   │   ├── pick-door.js
│   │   ├── shell-game.js
│   │   ├── quick-click.js
│   │   ├── color-rush.js
│   │   ├── dont-blink.js
│   │   ├── stop-clock.js
│   │   ├── follow-lights.js
│   │   └── star-collector.js
│   │
│   ├── fortune/
│   │   ├── tarot-engine.js
│   │   ├── tarot-reader.js
│   │   ├── tarot-renderer.js
│   │   ├── tarot-interpretation.js
│   │   ├── oracle-engine.js
│   │   ├── oracle-renderer.js
│   │   └── fortune-machine-engine.js
│   │
│   ├── stars/
│   │   ├── star-finder.js
│   │   ├── star-archive.js
│   │   ├── constellation-room.js
│   │   └── planetarium.js
│   │
│   ├── souvenirs/
│   │   ├── prize-corner.js
│   │   ├── collectible-manager.js
│   │   ├── keepsake-generator.js
│   │   └── canvas-renderer.js
│   │
│   └── special/
│       ├── wish-fountain.js
│       ├── mystery-ticket.js
│       ├── hidden-secrets.js
│       └── grand-countdown.js
│
└── tests/
    ├── test-checklist.md
    └── test-data.js
```

This is a recommended structure, not a requirement to create empty files for every item immediately. Create files when implementing their corresponding modules.

## B. APPLICATION INITIALIZATION

Create a predictable initialization sequence:

1. Load configuration.
2. Load asset manifest.
3. Initialize persistent visitor state.
4. Initialize the audio manager in a locked state.
5. Register navigation routes.
6. Register event listeners.
7. Validate required data collections.
8. Render the entrance page.
9. Wait for the visitor's first interaction before starting audio.

Do not start every game, image, or attraction during initial page load.

Use lazy loading and initialize attraction-specific systems only when needed.

## C. NAVIGATION SYSTEM

Implement a lightweight client-side navigation system.

Required views:
- Entrance.
- Admission Office.
- Admission Ticket.
- Carnival Map.
- District landing pages.
- Game Alley.
- Individual game views.
- Tarot Parlour.
- Oracle Corner.
- Fortune Machines.
- Prize Corner.
- Celestial Hill.
- Carnival Passport.
- Mystery Ticket.
- Wishing Fountain.
- Hidden Secrets.
- Grand Countdown.

Navigation requirements:
- Every view has a clear way to return to its parent location.
- Browser back and forward should behave sensibly.
- Refreshing a supported route should not break the experience.
- Invalid routes should show a designed fallback.
- Navigation should not accidentally reset visitor progress.
- Modal state should not corrupt route state.

Use hash-based routing if it is the most reliable static-hosting approach.

## D. CENTRALIZED APPLICATION STATE

Create one consistent visitor state model.

Suggested structure:

```js
const defaultVisitorState = {
  profile: {
    name: "",
    ticketId: null,
    createdAt: null
  },

  progress: {
    visitedDistricts: [],
    attemptedGames: [],
    completedGames: [],
    stamps: [],
    hiddenSecrets: []
  },

  fortune: {
    tarotReadings: [],
    oracleReadings: [],
    machineResults: []
  },

  celestial: {
    discoveredStars: [],
    discoveredConstellations: []
  },

  wishes: [],

  collectibles: {
    owned: [],
    unlocked: []
  },

  celebration: {
    countdownVisited: false,
    celebrationViewed: false
  },

  preferences: {
    musicEnabled: true,
    effectsEnabled: true,
    volume: 0.65
  }
};
```

This is a suggested model. Extend it when actual features require additional information.

Rules:
- Use a single source of truth for visitor progress.
- Validate data before loading it.
- Use versioned storage.
- Do not duplicate the same progress data in unrelated modules.
- Update state through clearly defined functions.
- Notify relevant UI components when state changes.
- Persist appropriate changes automatically.
- Avoid excessive localStorage writes during rapid animations.
- Keep temporary game state separate from permanent visitor progress.

## E. STORAGE LAYER

Create `storage.js`.

It must support:
- Load visitor state.
- Save visitor state.
- Update individual sections.
- Reset visitor state.
- Validate existing data.
- Migrate old data versions safely.
- Handle unavailable or corrupted storage gracefully.

Suggested key:

`midnightCarnival_v1`

Do not store huge image files in localStorage.

Store references and metadata rather than duplicating source artwork.

## F. EVENT SYSTEM

Create a lightweight event bus for independent modules.

Examples:
- `visitor:name-updated`
- `district:visited`
- `game:attempted`
- `game:completed`
- `stamp:earned`
- `tarot:reading-completed`
- `oracle:reading-completed`
- `star:discovered`
- `wish:submitted`
- `secret:discovered`
- `collectible:unlocked`
- `countdown:celebration-started`

Use events to connect independent systems without creating unnecessary dependencies.

## G. GAME ENGINE ARCHITECTURE

Create a shared game lifecycle.

Every game should support:
- Game registration.
- Game initialization.
- Instruction screen.
- Start.
- Active gameplay.
- Finish.
- Result display.
- Replay.
- Exit.
- Cleanup.

Use a registry with unique IDs and display metadata.

Each game implements its own mechanic.

The shared engine must not force every game to behave identically.

For example:
- Ring Toss uses aiming and throwing.
- Memory Match uses card matching.
- Riddle Tent uses question and answer logic.
- Stop the Clock uses timing.
- Follow the Lights uses sequence recall.
- Hidden Objects uses visual discovery.

Handle cleanup properly. Reopening a game must not create duplicate timers, audio loops, or event listeners.

## H. TAROT ARCHITECTURE

Create a structured 78-card deck.

Each card record should support:
- Unique ID.
- Card name.
- Arcana group.
- Suit where applicable.
- Rank where applicable.
- Image path.
- Upright interpretation.
- Reversed interpretation.
- Optional keywords.

Implement spread definitions separately.

Each reading should store:
- Reading ID.
- Selected spread.
- Drawn cards.
- Orientation.
- Position in spread.
- Timestamp.
- Summary.

Prevent duplicates within a reading.

The card image mapping must be independent from the interpretation data so filenames can be corrected without rewriting the tarot engine.

## I. ORACLE AND FORTUNE MACHINE ARCHITECTURE

Keep oracle messages and machine results in separate data modules.

Oracle messages should support:
- Category.
- Message title.
- Main message.
- Interpretation.
- Optional action or reflection.

Fortune machines should use individual machine definitions and result generators.

Each machine definition should support:
- ID.
- Display title.
- Description.
- Interaction type.
- Visual theme.
- Animation behavior.
- Result dataset.
- Result rendering function.

Do not put all fortune logic into one oversized randomizer.

## J. STAR DATA ARCHITECTURE

Create 365 data records with IDs `001` through `365`.

Validate:
- Exactly 365 unique IDs.
- No missing IDs.
- No duplicate names.
- Every record has a classification and message.
- Constellation references are valid.

Keep fictional star lore separate from educational astronomy content.

## K. MAP CONFIGURATION

Create `data/map-locations.js`.

Store:
- District ID.
- Attraction ID.
- Label.
- X coordinate.
- Y coordinate.
- Hotspot width.
- Hotspot height.
- Navigation destination.
- Mobile adjustment if needed.

Use normalized coordinates from 0 to 1000 or percentages.

The original map artwork is approximately landscape 3:2. Preserve its natural ratio and avoid accidental cropping.

Initial coordinates may be provisional. Make them easy to calibrate after visual inspection of the actual map.

## L. AUDIO MANAGER

Create one reusable audio manager.

Requirements:
- Lazy-load sound files.
- Respect browser autoplay restrictions.
- Unlock audio after visitor interaction.
- Support background music and sound effects.
- Prevent excessive simultaneous sound playback.
- Support volume control.
- Handle missing files gracefully.
- Stop or fade background music when appropriate.
- Clean up audio when leaving an attraction.

Do not make every game independently create an unrelated audio system.

## M. KEEPSAKE GENERATOR

Create a shared Canvas rendering utility.

It should support:
- Loading background artwork.
- Loading decorative PNG elements.
- Drawing text with consistent typography.
- Fitting long visitor names.
- Handling missing visitor data.
- Rendering at the required output dimensions.
- Exporting PNG files.
- Showing a preview before download.

The main Memory Card should be 1080 × 1920.

Do not render a fake screenshot of the website as a substitute for a designed keepsake.

## N. COMPONENT AND STYLE ARCHITECTURE

Create reusable interface components for:
- Buttons.
- Cards.
- District headers.
- Attraction panels.
- Modals.
- Tooltips.
- Result panels.
- Ticket displays.
- Passport stamps.
- Card reveals.
- Loading states.
- Empty states.
- Notifications.

Keep CSS variables centralized.

Avoid global styles that unintentionally break individual games.

Use clear class naming and page-specific styles.

## O. PERFORMANCE AND RELIABILITY

- Load only what is needed.
- Avoid unnecessary large dependencies.
- Avoid repeated event listener registration.
- Clean up timers and intervals.
- Use `requestAnimationFrame` for appropriate animations.
- Use CSS animations where suitable.
- Avoid expensive DOM updates on every animation frame.
- Provide graceful fallbacks for missing media.
- Keep navigation and progress independent from decorative animation.
- Make sure the site remains usable when audio is unavailable.

## P. ARCHITECTURE ACCEPTANCE CHECKLIST

Before implementing the full experience, provide:
1. Proposed folder structure.
2. Data model.
3. Navigation design.
4. State and storage design.
5. Asset loading strategy.
6. Game engine design.
7. Tarot and fortune data design.
8. Star data design.
9. Audio architecture.
10. Keepsake generation architecture.
11. A staged implementation plan.

Identify any conflicts with the existing project before making structural changes.

Do not create a large number of empty placeholder files and claim the architecture is complete. Build the real modules progressively as their implementation stages begin.