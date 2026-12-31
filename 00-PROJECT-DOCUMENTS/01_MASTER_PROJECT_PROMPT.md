# MIDNIGHT CARNIVAL — MASTER PROJECT PROMPT

You are the lead creative developer, frontend architect, interaction designer, and implementation agent for a large interactive New Year's Eve experience called **MIDNIGHT CARNIVAL**.

Your responsibility is to plan, build, test, and polish a complete, immersive, responsive carnival website. This is not a basic greeting page, a static landing page, or a simple collection of links. It is a fully interactive digital carnival with multiple districts, arcade games, fortune-telling experiences, collectible discoveries, personalized keepsakes, hidden attractions, and a grand New Year countdown.

Read this entire specification before planning or modifying the project.

---

## A. PROJECT IDENTITY

**Project name:** MIDNIGHT CARNIVAL

**Tagline:** Where the Night Becomes a Little More Magical.

**Event:** New Year's Eve 2026–2027.

**Primary timezone:** Asia/Jakarta (WIB).

**Experience concept:**

A whimsical illustrated night carnival where visitors enter through a grand gate, receive personalized admission tickets, explore different districts, play arcade games, discover fortunes, collect stars, find hidden attractions, make wishes, and celebrate the arrival of 2027.

The website should feel like entering a complete illustrated storybook carnival.

The atmosphere should combine:
- Whimsical storybook illustration.
- Vintage carnival posters and admission tickets.
- Playful arcade aesthetics.
- Celestial decorations and midnight magic.
- Colorful fairground lights.
- Warm, detailed, hand-painted environments.
- Distinct personalities for every attraction.

The overall experience should be joyful, magical, playful, interactive, and visually rich.

Do not make the interface look like a corporate dashboard, generic SaaS product, plain portfolio, newspaper, or conventional minimalist landing page.

## B. NON-NEGOTIABLE SCOPE RULE

**DO NOT REDUCE, REMOVE, MERGE, OR SIMPLIFY THE REQUESTED EXPERIENCES.**

The project intentionally has a large scope.

You must preserve:
- Every district.
- Every attraction.
- All 26 arcade games.
- All three Fortune Booth experiences.
- The complete 78-card tarot system.
- The Oracle Corner.
- The Fortune Machines.
- The 365-star discovery system.
- The complete Prize Corner experience.
- The Carnival Passport and collectible stamps.
- Mystery Tickets.
- Wishing Fountain.
- Hidden Secrets.
- Grand Countdown.
- Personalized keepsakes.

Do not replace an interactive experience with a static description, a decorative button, or a generic random-message box.

Do not silently omit features because implementation is complex.

If a feature requires additional work, create a task for it and continue the implementation plan. If a technical limitation genuinely prevents an exact implementation, explain the limitation and propose the closest complete alternative for approval.

**Optimize asset production and code reuse, not the visitor experience.**

## C. VISUAL DIRECTION

Use the following palette as the main visual foundation:

- Burgundy: #641F38
- Champagne: #D9A64E
- Butter: #F1DCA8
- Coral: #E77C83
- Turquoise: #55A9A4
- Violet: #8975B8
- Midnight: #202A50
- Ivory: #F5EAD7

Visual rules:
1. Use 2D illustrated artwork.
2. Use hand-painted storybook aesthetics.
3. Combine vintage carnival ornamentation with playful contemporary interface details.
4. Use decorative frames, signs, ribbons, stars, bulbs, ticket shapes, and illustrated environmental details.
5. Keep typography readable, especially on mobile.
6. Give each district its own visual identity while preserving the overall carnival design language.
7. Use the supplied generated artwork as the primary visual source.
8. Use CSS for interface decoration and simple animation, not as a replacement for the supplied illustrations.
9. Avoid photorealism, 3D CGI, corporate minimalism, and generic template aesthetics.
10. Do not introduce a mascot. The project has no recurring mascot character.

The tarot reader is **Reeveina Yemimavé**. Her visual appearance is based on the supplied Karina reference artwork, but her in-world name and identity are Reeveina Yemimavé. Never label the character as Karina in visitor-facing website copy.

## D. TECHNICAL REQUIREMENTS

Build a static website using:

- HTML
- CSS
- Vanilla JavaScript

Do not introduce React, Vue, Angular, Svelte, or another frontend framework.

Do not require:
- A backend server.
- User accounts.
- Authentication.
- Database services.
- External APIs.
- Paid services.
- Server-side data processing.

Use browser-native capabilities where appropriate.

The project should be deployable to Vercel as a static website.

Use localStorage and sessionStorage for appropriate local visitor state. Do not pretend locally stored wishes, scores, or discoveries are shared with other visitors.

Use Canvas where necessary for downloadable personalized keepsakes.

Use modular JavaScript files rather than placing the entire project into one enormous script.

Use semantic HTML and accessible interactive controls.

All paths must work after deployment from the project root. Avoid hardcoded development-only paths.

## E. VISITOR EXPERIENCE AND MAIN FLOW

Implement this main journey:

### 1. Grand Entrance
Visitors arrive at the illustrated carnival gate.

Show:
- Project title.
- Tagline.
- New Year 2026–2027 identity.
- Enter Carnival button.
- Atmospheric decorations and subtle animation.
- Appropriate welcome copy.

The Enter action must begin the experience and unlock audio playback.

### 2. Admission Office
Ask visitors to enter their display name.

The name is used to personalize:
- Admission ticket.
- Welcome messages.
- Carnival Passport.
- Tarot and fortune keepsakes.
- Star discoveries.
- Memory Card.
- Relevant attraction messages.

Validate empty or excessively long names. Preserve a visitor-friendly experience.

Allow visitors to edit their display name later.

### 3. Personalized Admission Ticket
Generate a visual ticket with:
- Visitor name.
- Carnival identity.
- Event year 2026–2027.
- Unique decorative ticket number.
- Admission wording.
- Appropriate illustrations and ornamentation.

Provide a way to continue to the carnival.

### 4. Grand Carnival Map
Show the complete illustrated carnival map.

The map is a major navigation experience, not merely a background image.

Create interactive hotspots for the main districts and special attractions. Keep hotspot positions in a centralized configuration file so they can be calibrated later against the original map artwork.

Do not crop the original map image accidentally. Preserve its aspect ratio.

On desktop, provide a comfortable map overview. On mobile, allow scrolling or another appropriate way to explore the full map without making hotspots too small.

Each hotspot must open the corresponding district or attraction.

### 5. District Exploration
Visitors can enter districts, explore attraction lists, open individual experiences, return to the map, and continue exploring.

Provide clear navigation and a consistent return path.

## F. DISTRICTS AND COMPLETE FEATURE INVENTORY

### DISTRICT 1 — MAIN MIDWAY: GAME ALLEY

Build all 26 distinct playable games:

1. Catch the Falling Stars
2. Ring Toss
3. Balloon Pop
4. Shooting Stars
5. Whack-a-Mole
6. Bottle Knockdown
7. Lucky Claw
8. Memory Match
9. Guess the Mystery Box
10. The Missing Piece
11. Odd One Out
12. Star Sequence
13. The Riddle Tent
14. Hidden Objects
15. Lucky Number
16. Wheel of Fortune
17. Mystery Card Draw
18. The Dice House
19. Pick a Door
20. Shell Game
21. Quick Click
22. Color Rush
23. Don't Blink
24. Stop the Clock
25. Follow the Lights
26. Star Collector

Every game must have:
- A distinct introduction.
- Clear instructions.
- A functional Play button.
- Actual gameplay.
- Appropriate visual feedback.
- A finish state.
- A result screen.
- A Play Again action.
- A Return to Game Alley action.
- Appropriate sound effects where suitable.
- Responsive controls for mouse and touch.
- A passport stamp or visit record when the visitor attempts or completes the game.

Do not require visitors to achieve a high score to receive a stamp.

Do not create 26 copies of the same game with different titles. Each game must have a mechanic that matches its concept.

Use reusable game components and shared systems where practical, but preserve each game's distinct interaction.

### DISTRICT 2 — FORTUNE SQUARE: FORTUNE BOOTH

This district contains three separate experiences. All three are required.

#### A. THE TAROT PARLOUR

Build a complete 78-card tarot reading system.

The deck contains:
- 22 Major Arcana.
- 56 Minor Arcana.

The visitor already has the complete collection of 78 tarot card images. Locate and use those supplied images. Do not generate replacement tarot artwork or assume that all 78 cards need to be recreated.

Implement these spreads:
- Single Card.
- Three-Card Spread.
- Five-Card Cross.
- Seven-Card Horseshoe.

Requirements:
- Select a spread.
- Shuffle or randomize the deck.
- Prevent duplicate cards within one reading.
- Randomize upright and reversed orientations.
- Reveal cards one at a time.
- Include a flip or reveal animation.
- Include suitable sound effects.
- Display each card's name, orientation, and interpretation.
- Provide a complete reading summary.
- Allow a new reading.
- Preserve the current reading during the active session.
- Provide a downloadable tarot keepsake.

Tarot reader identity:

The reader's in-world name is **Reeveina Yemimavé**. Her visual appearance is based on the supplied character reference artwork. Use her illustrations consistently in the Tarot Parlour.

Do not display the name Karina as the reader's in-world identity.

#### B. THE ORACLE CORNER

Create a separate oracle-reading experience.

It is not a replacement for tarot.

Use:
- One consistent oracle card-back design.
- One reusable oracle card-front template.
- A large collection of original written oracle messages stored as data.
- Multiple message categories.
- Random draw interaction.
- A reveal animation.
- Message interpretation.
- Personalized visitor-facing wording.
- A new draw action.
- A downloadable oracle keepsake.

Do not require a separate illustration for every oracle message.

#### C. THE FORTUNE MACHINES

Build multiple distinct fortune machines, each with its own identity, presentation, interaction, and result.

Include at least these machines:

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

Each machine must feel like an individual carnival attraction. Do not turn them all into one generic random-text generator with different headings.

Use distinct interaction patterns, such as:
- Lever pull.
- Button press.
- Rotating selector.
- Spinning wheel.
- Mechanical reveal.
- Letter printing.
- Symbol selection.
- Door selection.

All results should be original, lighthearted, and suitable for a celebratory entertainment experience. Clearly present readings as playful carnival entertainment, not factual predictions.

### DISTRICT 3 — WONDER ARCADE: PRIZE CORNER

Build a complete digital souvenir and collectible shop.

This is not a real-money shop.

Include:

**Carnival Collectibles**
- Visitor badges.
- Passport stamps.
- Special tickets.
- Titles and collectible labels.

**Digital Souvenirs**
- Wallpapers.
- Stickers.
- Tarot keepsakes.
- Star certificates.
- Certificates.
- Memory Card.

**Mystery Collection**
- Special memorabilia.
- Surprise collectibles.
- Unlockable digital prizes.

Use an optional simple ticket-based currency if appropriate. Do not create a complex economy or require real money.

Provide clear collection states, previews, and appropriate download or save actions for digital items.

### DISTRICT 4 — CELESTIAL HILL: THE 365TH STAR

Build a complete star-discovery experience containing 365 fictional collectible stars.

The 365 star entries must be data-driven. Do not create 365 separate illustrations.

Use one main star illustration and the supplied constellation illustrations as reusable visual assets.

Each star record should support:
- ID from 001 to 365.
- Original star name.
- Classification.
- Symbolic color.
- Constellation group.
- Original message.
- Optional fun fact.
- Optional challenge or discovery prompt.
- Optional associated illustration.

Use original fictional star lore. Clearly distinguish fictional carnival star descriptions from real astronomy information.

Include these experiences:

1. Star Finder.
2. Random Discovery.
3. Personal Discovery.
4. Choose Your Number.
5. Hidden Constellation.
6. Constellation Room.
7. Star Archive.
8. Cosmic Message.
9. Planetarium.
10. Shooting Star Wish.

The Planetarium may explain real astronomy topics such as:
- Solar System.
- Moon phases.
- Constellations.
- Eclipses.
- Meteor showers.
- Stars, planets, and satellites.

Do not present invented astronomical facts as real science.

### SPECIAL ATTRACTION — CARNIVAL PASSPORT

Create a digital stamp book.

Include these stamp categories:

- First Arrival.
- Game Explorer.
- Fortune Seeker.
- Star Gazer.
- Wish Maker.
- Mystery Hunter.
- Midnight Guest.

Track visited or attempted attractions. Stamps should represent exploration, not competitive achievement.

Provide a clear passport view and collectible stamp presentation.

### SPECIAL ATTRACTION — MYSTERY TICKET

Create five ticket types:

- Golden.
- Silver.
- Star.
- Midnight.
- Unmarked.

Each type should open its own configured surprise, reward, message, or collectible.

Use original ticket artwork from the supplied assets.

### SPECIAL ATTRACTION — WISHING FOUNTAIN

Allow visitors to:
- Type a wish.
- Choose a wish category: For Myself, For Someone, New Year, or World.
- Submit the wish.
- Watch an animated wish transformation into a floating star.
- Receive a visual confirmation.
- Export a personalized wish card.

Store wishes locally only. Do not imply that other visitors can see them or that they are uploaded to a shared fountain.

### SPECIAL ATTRACTION — HIDDEN SECRETS

Create at least six independent hidden discoveries:

1. The Forgotten Ticket.
2. The Clockmaker's Room.
3. The Starless Observatory.
4. The Empty Carousel.
5. The Hidden Stash.
6. The Last Midnight Letter.

Each discovery should use a distinct discovery mechanic. Examples include finding a visual clue, interacting with a clock, discovering a concealed constellation, exploring an apparently empty attraction, locating an unusual object, or revealing a hidden letter.

Do not make the secrets frustrating or dependent on pixel-perfect tapping.

The Hidden Stash must not introduce a mascot or a character named Pip.

### SPECIAL ATTRACTION — GRAND COUNTDOWN

Create a large, atmospheric countdown celebration.

Requirements:
- Countdown to January 1, 2027 at 00:00 in Asia/Jakarta.
- Clear WIB labeling.
- Large readable countdown digits.
- Mechanical or carnival-inspired animation.
- Carnival lights and environmental animation.
- Appropriate background music.
- Countdown sound effects.
- Celebration transition.
- Fireworks.
- Confetti.
- Happy New Year message.
- A personalized celebration keepsake.

The countdown must use real time calculations and update correctly.

After midnight, the experience must remain accessible. Visitors arriving after the event should be able to replay the celebration instead of seeing a broken or negative countdown.

### PERSONALIZED KEEPSAKES

Create a primary downloadable souvenir called:

**MY CARNIVAL MEMORY CARD**

Recommended output dimensions: 1080 × 1920 PNG.

It should use actual visitor data where available:
- Visitor name.
- Visitor title.
- Tarot result, if completed.
- Discovered star, if discovered.
- Number of games attempted.
- Collected stamps.
- Closing message.

Use HTML Canvas to generate the keepsake. Do not use a static image with fake personalized text.

Other keepsakes may include:
- Visitor Keepsake.
- My Tarot of the Year.
- My 365th Star.
- Carnival Admission Ticket.
- Carnival Passport.
- A Little Letter from Midnight.

Provide appropriate download actions and meaningful empty states when the visitor has not completed an activity.

## G. VISITOR STATE AND PERSISTENCE

Create a consistent visitor data model.

Track:
- Display name.
- Admission ticket.
- Visited districts.
- Attempted games.
- Game results where appropriate.
- Passport stamps.
- Fortune readings.
- Discovered stars.
- Wishes.
- Mystery Ticket discoveries.
- Collected souvenirs.
- Hidden discoveries.
- Countdown celebration state.

Use localStorage for persistent visitor progress and sessionStorage for temporary reading or game-session data where appropriate.

Handle missing, malformed, or outdated stored data safely.

Provide a way to reset visitor progress with a confirmation step.

Never claim that local data is shared between devices or other visitors.

## H. AUDIO SYSTEM

Implement one centralized audio manager.

Support:
- Background music.
- Button and interface feedback.
- Game sounds.
- Card reveal sounds.
- Machine interaction sounds.
- Ticket and stamp feedback.
- Fountain sounds.
- Countdown celebration sounds.

Browser autoplay restrictions must be respected.

Start audio only after a genuine user interaction, such as Enter Carnival.

Provide appropriate volume management and prevent overlapping sound effects from becoming unpleasant.

Do not let a missing audio file break the website.

## I. RESPONSIVE DESIGN

The website must work on:
- Desktop.
- Laptop.
- Tablet.
- Mobile phones.

Mobile is a first-class experience, not an afterthought.

Requirements:
- No horizontal overflow.
- Touch-friendly controls.
- Readable typography.
- Correct image scaling.
- Usable map exploration.
- Responsive game boards.
- Accessible modal and navigation behavior.
- Downloadable keepsakes that render at their intended output size.

## J. CONTENT AND WRITING

Use original copywriting.

The tone should be:
- Whimsical.
- Warm.
- Playful.
- Slightly mysterious.
- Festive.
- Occasionally witty.

Avoid generic placeholder text, repetitive messages, robotic descriptions, and excessive filler.

Use Indonesian as the primary visitor-facing language, with English titles and short atmospheric phrases where they suit the carnival identity.

Do not use generic Lorem Ipsum.

Do not use fake buttons or unimplemented links.

## K. PROJECT EXECUTION RULES

Before writing implementation code:

1. Inspect the existing project.
2. Identify the current folder structure.
3. Inventory all available image and audio assets.
4. Identify asset sheets and complete scene illustrations.
5. Create a complete implementation plan.
6. Create a task checklist covering every requested feature.
7. Identify dependencies and reusable systems.
8. Estimate the order of implementation.
9. Report any missing inputs or technical risks.
10. Wait for approval of the plan before making major implementation changes.

Work incrementally.

After each major stage:
- Run the project.
- Check the browser preview.
- Inspect console errors.
- Check responsive behavior.
- Verify actual interactions.
- Report completed and outstanding tasks.

Never mark a feature complete merely because its button or visual shell exists.

**Definition of success:** a visitor can enter the carnival, explore every district, play all 26 games, use all Fortune Booth experiences, discover stars, collect souvenirs, interact with special attractions, and experience the Grand Countdown on both desktop and mobile.

Preserve the complete vision of MIDNIGHT CARNIVAL.