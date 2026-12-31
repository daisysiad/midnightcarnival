# MIDNIGHT CARNIVAL — COMPLETE TESTING & FINAL POLISH PROMPT

You are now the quality assurance engineer and final polish developer for MIDNIGHT CARNIVAL.

Your task is to verify that the complete website works as an actual interactive experience.

**A visually finished interface is not proof that a feature works.**

You must test the actual buttons, interactions, data, navigation, storage, downloads, timing, audio, and responsive behavior.

Do not remove features to make testing easier.

## A. TESTING ENVIRONMENT

Test the website in:
- Desktop browser.
- Laptop-sized viewport.
- Tablet-sized viewport.
- Mobile-sized viewport.

Use the actual running project and browser preview.

Check:
- Console errors.
- Failed network requests.
- Missing assets.
- Broken routes.
- JavaScript exceptions.
- Unhandled promise rejections.
- Unexpected layout shifts.
- Horizontal overflow.
- Incorrect image scaling.

Record every discovered issue.

## B. ENTRY AND VISITOR JOURNEY

Test the complete visitor journey:

1. Open the website.
2. Verify the entrance illustration loads.
3. Verify the title and tagline.
4. Press Enter Carnival.
5. Verify the admission form opens.
6. Submit an empty name.
7. Verify validation.
8. Enter a valid display name.
9. Verify the admission ticket uses the correct name.
10. Continue to the carnival map.
11. Open every district.
12. Return to the map.
13. Use browser back and forward.
14. Refresh supported views.
15. Verify visitor progress is preserved.

Also test long visitor names and unusual characters.

## C. MAP AND NAVIGATION

Test all seven primary map locations:

- Grand Entrance.
- Main Midway.
- Wishing Fountain.
- Grand Countdown Plaza.
- Fortune Square.
- Celestial Hill.
- Wonder Arcade.

Verify:
- All hotspots are visible.
- All hotspots are clickable.
- Hotspots open the correct destination.
- Hotspots align with the map artwork.
- Map aspect ratio is preserved.
- No important map area is cropped.
- Mobile users can reach every location.
- No hotspots overlap in a way that prevents interaction.
- Return navigation works correctly.

Adjust hotspot coordinates where necessary.

## D. GAME ALLEY — TEST ALL 26 GAMES

Do not test only the first few games.

Test each game individually:

1. Catch the Falling Stars.
2. Ring Toss.
3. Balloon Pop.
4. Shooting Stars.
5. Whack-a-Mole.
6. Bottle Knockdown.
7. Lucky Claw.
8. Memory Match.
9. Guess the Mystery Box.
10. The Missing Piece.
11. Odd One Out.
12. Star Sequence.
13. The Riddle Tent.
14. Hidden Objects.
15. Lucky Number.
16. Wheel of Fortune.
17. Mystery Card Draw.
18. The Dice House.
19. Pick a Door.
20. Shell Game.
21. Quick Click.
22. Color Rush.
23. Don't Blink.
24. Stop the Clock.
25. Follow the Lights.
26. Star Collector.

For every game, verify:

- Game introduction loads.
- Instructions are understandable.
- Play button works.
- Actual gameplay starts.
- Inputs work with mouse.
- Inputs work with touch.
- Game can reach its finish state.
- Result screen displays correctly.
- Replay works.
- Return to Game Alley works.
- Attempt tracking updates.
- Passport integration works.
- Audio behaves correctly.
- No duplicate timers remain after exiting.
- Reopening the game does not duplicate event listeners.

Test both ordinary and unusual interaction sequences.

Do not mark a game complete merely because its introduction or result screen appears.

## E. TAROT PARLOUR

Verify the complete 78-card collection.

Check:
- 22 Major Arcana.
- 56 Minor Arcana.
- Every card has a valid image mapping.
- Every card has an interpretation.
- No missing card images.
- No duplicate card IDs.

Test all spreads:

- Single Card.
- Three-Card Spread.
- Five-Card Cross.
- Seven-Card Horseshoe.

Verify:
- Card selection works.
- Randomization works.
- No duplicate cards appear in a single reading.
- Upright and reversed orientations are supported.
- Cards reveal one at a time.
- Flip animations work.
- Card names and interpretations match the selected cards.
- Reading summary is correct.
- New reading works.
- Current session reading is preserved.
- Tarot keepsake can be generated and downloaded.
- Reeveina Yemimavé is the displayed reader identity.

Test empty and incomplete reading states.

## F. ORACLE CORNER

Verify:
- Oracle card back loads.
- Oracle card front template loads.
- Message dataset is available.
- All categories work.
- Drawing a card works.
- Reveal animation works.
- Interpretation appears.
- New draw works.
- Keepsake generation works.
- Repeated draws do not break the interface.

Confirm the Oracle system is independent from the tarot deck.

## G. FORTUNE MACHINES

Test all 14 machines:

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

For every machine:
- Open it.
- Start its interaction.
- Complete the interaction.
- Verify a valid result.
- Verify the correct result presentation.
- Repeat the interaction.
- Return to the machine area.

Ensure each machine retains its own distinct experience.

## H. THE 365TH STAR

Verify:
- Exactly 365 star records exist.
- IDs 001–365 are present.
- No duplicate IDs.
- No missing names.
- No missing classifications.
- No missing messages.
- Constellation references are valid.

Test:
- Star Finder.
- Random Discovery.
- Personal Discovery.
- Choose Your Number.
- Hidden Constellation.
- Constellation Room.
- Star Archive.
- Cosmic Message.
- Planetarium.
- Shooting Star Wish.

Verify:
- Star details display correctly.
- Discoveries are stored.
- Previously discovered stars are identified.
- New discoveries update visitor progress.
- Collection displays accurate counts.
- Fictional star lore is not presented as real astronomy.

## I. PRIZE CORNER

Test:
- Collectible browsing.
- Item previews.
- Locked states.
- Unlocked states.
- Owned item states.
- Downloadable souvenirs.
- Ticket collection.
- Badge and medal collection.
- Digital keepsakes.
- Mystery Collection.

Verify:
- No real-money purchase mechanism exists.
- No fake download buttons.
- Downloaded assets open correctly.
- Collection states match actual visitor progress.

## J. CARNIVAL PASSPORT

Test all stamps:

- First Arrival.
- Game Explorer.
- Fortune Seeker.
- Star Gazer.
- Wish Maker.
- Mystery Hunter.
- Midnight Guest.

Verify:
- Each stamp is awarded through its correct activity.
- Stamps do not appear prematurely.
- Repeated actions do not create incorrect duplicate records.
- Passport display updates immediately.
- Passport progress persists after refresh.

## K. MYSTERY TICKET

Test:
- Golden.
- Silver.
- Star.
- Midnight.
- Unmarked.

Verify:
- Each ticket opens its configured surprise.
- The result matches the ticket type.
- The surprise can be viewed correctly.
- Ticket state is tracked appropriately.

## L. WISHING FOUNTAIN

Test:
- Empty wish submission.
- Valid wish submission.
- All four wish categories.
- Long wish text.
- Floating-star animation.
- Confirmation display.
- Local storage.
- Wish card generation.
- Wish card download.

Verify the interface does not claim that a wish is publicly shared or uploaded.

## M. HIDDEN SECRETS

Test all six discoveries:

1. The Forgotten Ticket.
2. The Clockmaker's Room.
3. The Starless Observatory.
4. The Empty Carousel.
5. The Hidden Stash.
6. The Last Midnight Letter.

Verify:
- Every discovery can be triggered.
- The interaction is understandable.
- Discovery feedback appears.
- The visitor progress updates.
- Reopening a discovered secret works sensibly.
- No secret requires an impossible or excessively precise tap.
- No mascot has been introduced.

## N. GRAND COUNTDOWN

Test the countdown using controlled development test timestamps.

Verify:
- Correct target date.
- Correct Asia/Jakarta timezone.
- Correct WIB labeling.
- Accurate time calculations.
- Countdown updates.
- No negative countdown after midnight.
- Celebration transition works.
- Fireworks appear.
- Confetti appears.
- Audio begins only after permitted user interaction.
- Celebration keepsake can be generated.
- Post-midnight replay works.

Do not change the real event target to a development test time in production.

## O. AUDIO TESTING

Test:
- Background music starts after Enter Carnival.
- No audio starts unexpectedly before user interaction.
- Button feedback sounds work.
- Game sound effects work.
- Tarot reveal sound works.
- Oracle reveal sound works.
- Fortune machine sounds work.
- Passport feedback sounds work.
- Countdown celebration audio works.
- No uncontrolled overlapping audio.
- Missing sound files do not crash the site.
- Leaving an attraction stops or cleans up its audio where appropriate.

## P. KEEPSAKE AND DOWNLOAD TESTING

Test:
- Admission Ticket.
- Carnival Passport.
- Tarot keepsake.
- Oracle keepsake.
- Star certificate.
- Wish card.
- MY CARNIVAL MEMORY CARD.

For the main Memory Card verify:
- Output is 1080 × 1920.
- Visitor name is correct.
- Available visitor data is correct.
- Missing data has a sensible presentation.
- Text fits within the design.
- Decorative images load.
- No elements are clipped.
- PNG download works.
- Downloaded image opens correctly.

Do not use a screenshot of the website as the Memory Card.

## Q. STORAGE AND RECOVERY

Test:
- First-time visitor.
- Returning visitor.
- Page refresh.
- Browser navigation.
- Empty storage.
- Malformed storage data.
- Reset progress.
- Re-entered visitor name.
- Interrupted game session.
- Reopened reading.
- Persistent passport progress.

Verify the application recovers safely from invalid stored data.

Do not delete visitor data unexpectedly.

## R. RESPONSIVE AND ACCESSIBILITY TESTING

At minimum, test:
- 1920 × 1080 desktop.
- 1366 × 768 laptop.
- 768 × 1024 tablet.
- 390 × 844 mobile.
- 360 × 800 mobile.

Check:
- No horizontal scrolling.
- No clipped content.
- No overlapping controls.
- No tiny tap targets.
- Readable labels.
- Correct map behavior.
- Correct game layout.
- Correct modal positioning.
- Correct card display.
- Correct keepsake preview.
- Appropriate keyboard focus.
- Buttons have accessible names.
- Meaningful images have alternative text.
- Reduced-motion preferences are respected where practical.

## S. PERFORMANCE AND CODE QUALITY

Check:
- Large images are not loaded unnecessarily.
- Below-the-fold images use lazy loading where appropriate.
- No unnecessary repeated rendering.
- No runaway intervals.
- No duplicated event listeners.
- No memory leaks from repeated game sessions.
- No console errors.
- No missing asset requests.
- No unused placeholder pages presented as completed features.
- No broken imports.
- No development-only paths in production code.

Keep the site static and compatible with Vercel deployment.

## T. FINAL ACCEPTANCE REPORT

Produce a final report containing:

1. Total requested features.
2. Total completed features.
3. Total partially completed features.
4. Total unfinished features.
5. Game-by-game test results.
6. Tarot deck validation results.
7. 365-star data validation results.
8. Navigation test results.
9. Audio test results.
10. Download test results.
11. Mobile test results.
12. Storage and recovery results.
13. Known issues.
14. Files changed during final polish.
15. Deployment readiness.

Use clear statuses:
- PASS.
- NEEDS FIX.
- NOT TESTED.

Do not use PASS for an untested feature.

Fix critical and high-priority bugs before declaring the project ready.

The final website must remain a complete MIDNIGHT CARNIVAL experience. Do not reduce the feature scope during final polish.