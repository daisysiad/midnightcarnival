# MIDNIGHT CARNIVAL — STAGED IMPLEMENTATION PROMPTS

Follow these stages in order.

Each stage is a separate implementation task. Do not skip stages or mark unfinished work as complete.

Before beginning each stage:
1. Inspect the current codebase.
2. Read the Master Project Prompt.
3. Read the Asset Integration Prompt.
4. Read the Architecture Prompt.
5. Check which previous stages are complete.
6. Create or update the task checklist.
7. Identify dependencies and risks.

After each stage, run the website and inspect the actual browser output.

---

# STAGE 00 — PROJECT AUDIT AND IMPLEMENTATION PLAN

**Goal:** Establish a reliable project foundation before coding.

Tasks:

1. Inspect the existing project.
2. Inventory all source images and available audio files.
3. Identify the 38 expected artwork files.
4. Identify the 78 tarot images.
5. Check the current folder structure.
6. Identify existing code that should be preserved.
7. Prepare the asset processing plan.
8. Prepare the website architecture.
9. Create a feature-by-feature task checklist.
10. Create an implementation sequence.

Create:
- `README.md`
- `data/asset-manifest.json`
- `tests/test-checklist.md`
- Implementation plan.

Do not begin the full website implementation until the plan is reviewed and approved.

---

# STAGE 01 — ASSET PROCESSING AND DESIGN FOUNDATION

**Goal:** Prepare the visual system and reusable asset library.

Tasks:

1. Process all multi-object asset sheets.
2. Generate individual PNG illustrations.
3. Generate contact sheet previews.
4. Flag uncertain crops.
5. Preserve complete scene illustrations.
6. Map tarot images to card records.
7. Create a centralized asset manifest.
8. Define the palette and design tokens.
9. Define typography and spacing.
10. Build reusable decorative components.

Build the visual foundation:
- Background system.
- Decorative borders.
- Ticket-style panels.
- Vintage signboards.
- Carnival lights.
- Star and celestial decorations.
- Buttons and interaction states.
- Modal styling.
- Card frames.
- District headings.

Create a visual test page showing representative components and assets.

Do not start the full attraction implementation yet.

**Acceptance:** the design system should look recognizably like MIDNIGHT CARNIVAL, not a generic website template.

---

# STAGE 02 — CORE APPLICATION AND VISITOR JOURNEY

**Goal:** Build the complete navigation and entry experience.

Implement:

1. Application initialization.
2. Centralized visitor state.
3. Local storage.
4. Audio manager.
5. Navigation system.
6. Shared components.
7. Loading and error states.
8. Entrance page.
9. Admission Office.
10. Name validation and editing.
11. Personalized Admission Ticket.
12. Grand Carnival Map.
13. District navigation.
14. Return navigation.

Map implementation:

Use the original supplied map illustration as the main visual.

Create interactive hotspot architecture for:
- Grand Entrance.
- Main Midway.
- Wishing Fountain.
- Grand Countdown Plaza.
- Fortune Square.
- Celestial Hill.
- Wonder Arcade.

Use centralized normalized coordinates. The first pass may use approximate positions, but ensure they can be calibrated without rewriting the map component.

Do not use `object-fit: cover` if it cuts off the map.

Add a temporary map calibration mode for development if necessary. It should allow hotspots to be adjusted and their coordinates recorded.

**Acceptance:** a new visitor can enter, provide a name, receive a ticket, view the map, and open each district.

---

# STAGE 03 — MAIN MIDWAY: COMPLETE GAME ALLEY

**Goal:** Build all 26 playable games.

Implement the shared game lifecycle first:
- Introduction.
- Instructions.
- Start.
- Active gameplay.
- Finish.
- Result.
- Play Again.
- Return to Game Alley.
- Stamp and progress updates.
- Timer and event cleanup.

Then implement each game independently.

### Game group A — Tossing and physical arcade mechanics

1. Catch the Falling Stars.
2. Ring Toss.
3. Balloon Pop.
4. Shooting Stars.
5. Whack-a-Mole.
6. Bottle Knockdown.
7. Lucky Claw.

Use the supplied game assets where suitable.

### Game group B — Memory and visual puzzles

8. Memory Match.
9. Guess the Mystery Box.
10. The Missing Piece.
11. Odd One Out.
12. Star Sequence.
13. The Riddle Tent.
14. Hidden Objects.

Each game must have a distinct challenge and feedback system.

### Game group C — Chance and decision games

15. Lucky Number.
16. Wheel of Fortune.
17. Mystery Card Draw.
18. The Dice House.
19. Pick a Door.
20. Shell Game.

These are fictional carnival games using random selection and playful outcomes. Do not introduce real-money gambling or betting mechanics.

### Game group D — Reflex and timing games

21. Quick Click.
22. Color Rush.
23. Don't Blink.
24. Stop the Clock.
25. Follow the Lights.
26. Star Collector.

Requirements for every game:

- A unique game ID.
- An individual introduction.
- Understandable instructions.
- Actual working gameplay.
- Responsive interaction.
- Clear success, finish, or outcome state.
- Result display.
- Replay action.
- Return action.
- Appropriate sound and visual feedback.
- Attempt tracking.
- Passport integration.

Do not use the same interaction for every game.

Use reusable game infrastructure, but preserve unique mechanics.

Test each game independently before marking it complete.

---

# STAGE 04 — FORTUNE SQUARE: THREE COMPLETE EXPERIENCES

**Goal:** Build the complete Fortune Booth.

## A. TAROT PARLOUR

Implement the 78-card tarot deck.

Tasks:

1. Load and map all 78 supplied tarot images.
2. Validate that all 78 cards are represented.
3. Organize Major Arcana and Minor Arcana.
4. Build card selection and randomization.
5. Implement upright and reversed orientation.
6. Implement all four spreads.
7. Prevent duplicate cards within one reading.
8. Create card flip animations.
9. Reveal cards one at a time.
10. Display card meanings and positions.
11. Generate the reading summary.
12. Store the current reading.
13. Allow another reading.
14. Generate the tarot keepsake.

The four spreads:

- Single Card.
- Three-Card Spread.
- Five-Card Cross.
- Seven-Card Horseshoe.

Use Reeveina Yemimavé as the in-world tarot reader. Integrate the supplied character illustrations consistently.

The reader's visual face reference is Karina, but her visitor-facing character name is Reeveina Yemimavé.

## B. ORACLE CORNER

Implement:

1. Oracle card back.
2. Oracle card front template.
3. Oracle message dataset.
4. Multiple message categories.
5. Draw interaction.
6. Card reveal animation.
7. Interpretation display.
8. Personalized visitor copy.
9. New draw action.
10. Oracle keepsake.

Create enough original messages to make repeated visits worthwhile.

Do not merely repeat the same small collection of generic messages.

## C. FORTUNE MACHINES

Build all 14 requested machines:

1. Your 2027 Energy.
2. Unexpected Good News.
3. Lucky Word.
4. January Forecast.
5. Love Forecast.
6. Career & Ambition.
7. Lucky Color.
8. Secret Message.
9. Letter from 2027.
10. Cosmic Animal.
11. Wish Oracle.
12. Unexpected Plot Twist.
13. New Year Archetype.
14. Door You Should Open.

Each machine needs:
- Its own presentation.
- Its own interaction.
- Its own result logic.
- Its own animation.
- Its own content dataset.
- A repeat or redraw action.

Do not turn the machines into one generic randomizer.

**Acceptance:** all three Fortune Booth experiences can be visited, used, repeated, and exited without losing unrelated visitor progress.

---

# STAGE 05 — CELESTIAL HILL: THE 365TH STAR

**Goal:** Build the complete star-discovery and celestial exploration experience.

Tasks:

1. Create 365 original fictional star records.
2. Assign IDs 001–365.
3. Validate unique names and IDs.
4. Assign classifications and symbolic colors.
5. Assign constellation groups.
6. Write original star messages.
7. Add optional fun facts and discovery prompts.
8. Map the supplied star and constellation illustrations.
9. Build Star Finder.
10. Build Random Discovery.
11. Build Personal Discovery.
12. Build Choose Your Number.
13. Build Hidden Constellation.
14. Build Constellation Room.
15. Build Star Archive.
16. Build Cosmic Message.
17. Build Planetarium.
18. Build Shooting Star Wish.

Personal Discovery should use the visitor's name or available local visitor data in a meaningful way. It must not claim to calculate real astronomical destiny.

The Planetarium must distinguish real astronomy explanations from fictional carnival lore.

Make discovery feel rewarding through animation, sound, visual presentation, and collectible records.

**Acceptance:** all 365 records can be accessed, discovered, and stored without duplicates in the visitor's collection.

---

# STAGE 06 — WONDER ARCADE: PRIZE CORNER AND COLLECTIBLES

**Goal:** Build a complete digital souvenir shop.

Implement:

1. Carnival Collectibles.
2. Digital Souvenirs.
3. Mystery Collection.
4. Collectible previews.
5. Unlock states.
6. Owned item states.
7. Download actions.
8. Passport integration.
9. Mystery Ticket integration.
10. Personalized souvenir generation.

Support the supplied:
- Ticket illustrations.
- Passport illustrations.
- Stamp illustrations.
- Special tickets.
- Souvenir frames.
- Badges.
- Medals.
- Ribbons.
- Stickers.
- Tokens.
- Fortune and star decorations.

Create a functional collection interface.

If a souvenir is not yet unlocked, show an appropriate locked state. Do not display a fake working download button.

Do not add real-money purchases.

---

# STAGE 07 — SPECIAL ATTRACTIONS

**Goal:** Complete the independent attractions that connect the whole carnival.

## A. Carnival Passport

Implement all seven stamps:

- First Arrival.
- Game Explorer.
- Fortune Seeker.
- Star Gazer.
- Wish Maker.
- Mystery Hunter.
- Midnight Guest.

Update the passport through actual visitor actions.

## B. Mystery Ticket

Implement five types:

- Golden.
- Silver.
- Star.
- Midnight.
- Unmarked.

Each ticket must reveal a distinct configured surprise.

## C. Wishing Fountain

Implement:
- Wish input.
- Four wish categories.
- Validation.
- Floating-star animation.
- Confirmation.
- Local wish storage.
- Downloadable wish card.

## D. Hidden Secrets

Implement all six:

1. The Forgotten Ticket.
2. The Clockmaker's Room.
3. The Starless Observatory.
4. The Empty Carousel.
5. The Hidden Stash.
6. The Last Midnight Letter.

Each must use a different discovery interaction.

Use the supplied props and decorative assets.

Do not introduce a mascot.

## E. Grand Countdown

Implement:
- Live WIB countdown.
- Real target timestamp.
- Time calculations.
- Animated countdown display.
- Carnival light effects.
- Music and sound effects.
- Celebration transition.
- Fireworks.
- Confetti.
- Happy New Year message.
- Personalized keepsake.
- Post-midnight replay mode.

The celebration must work if a visitor enters before or after midnight.

Do not rely on a hardcoded timer that only works during development.

---

# STAGE 08 — KEEPSAKES, INTEGRATION, AND COMPLETE VISITOR FLOW

**Goal:** Connect every experience into one coherent visitor journey.

Implement the 1080 × 1920 MY CARNIVAL MEMORY CARD using actual visitor state.

Integrate:
- Visitor name.
- Visitor title.
- Tarot result, if available.
- Discovered star, if available.
- Number of attempted games.
- Passport stamps.
- Closing message.

Create the other keepsakes where appropriate:
- Visitor Keepsake.
- My Tarot of the Year.
- My 365th Star.
- Admission Ticket.
- Carnival Passport.
- A Little Letter from Midnight.

Test all cross-feature integrations:

- Game attempts update the passport.
- Fortune readings can be saved.
- Star discoveries update the collection.
- Wishes create local records.
- Mystery discoveries update progress.
- Collectibles reflect actual unlock states.
- The Memory Card uses current data.
- Visitor name changes update relevant displays.

Create sensible empty states if the visitor has not yet used an attraction.

---

# STAGE 09 — FINAL DESIGN POLISH

**Goal:** Make the whole website feel like one cohesive illustrated carnival.

Polish:
- Page transitions.
- Map hotspots.
- Hover and press feedback.
- Card reveals.
- Machine interactions.
- Game animations.
- Ticket presentation.
- Passport stamping.
- Collectible unlocks.
- Floating stars.
- Wishing Fountain.
- Hidden attraction reveals.
- Countdown celebration.
- Sound transitions.
- Loading states.
- Mobile layouts.

Do not add decorative effects that obstruct interaction or make the site slow.

Preserve readable text and clear controls.

Do not change the visual identity into a generic modern dashboard.

---

## IMPLEMENTATION REPORT AFTER EACH STAGE

At the end of every stage, report:

1. Features completed.
2. Features partially completed.
3. Features not yet started.
4. Files created or modified.
5. Known bugs.
6. Console errors.
7. Browser testing results.
8. Mobile testing results.
9. Next recommended stage.

Do not claim a stage is complete if any required feature in that stage is still a placeholder.

Wait for the user's approval before moving to the next major stage when the stage changes project structure or introduces a large new subsystem.