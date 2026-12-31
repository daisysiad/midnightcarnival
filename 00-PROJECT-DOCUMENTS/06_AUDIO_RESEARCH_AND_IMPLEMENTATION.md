

# AUDIO RESEARCH, SOURCING & IMPLEMENTATION

You are responsible for finding, selecting, downloading, organizing, optimizing, and implementing EVERY audio asset required by the MIDNIGHT CARNIVAL website.

The user will NOT provide audio files. Do not ask the user to collect music or sound effects manually.

Your responsibility includes background music, ambient soundscapes, interface sounds, arcade game effects, tarot sounds, oracle sounds, fortune machine sounds, collectible sounds, and the complete New Year countdown celebration.

## 1. AUDIO SOURCING — YOUR RESPONSIBILITY

Search for suitable audio files from legitimate sources, such as:

- Pixabay Music and Sound Effects
- Mixkit
- Freesound (only when the specific license permits the intended use)
- OpenGameArt
- Other reputable royalty-free audio libraries.

Requirements:

- Verify the license of every selected audio file.
- Prefer CC0, public-domain, or royalty-free assets that explicitly permit website use.
- Check commercial-use restrictions, attribution requirements, and redistribution conditions.
- Never download copyrighted commercial songs, ripped YouTube audio, or unauthorized recordings.
- Do not assume that an entire library has one universal license.
- Save the source URL, creator, license type, and attribution requirements for every asset.
- Do not hotlink external audio URLs in the finished website.
- Download approved files and store them locally in the project.
- If a source requires attribution, prepare the appropriate attribution document.

If an asset cannot be downloaded or its licensing cannot be verified, find an alternative.

Do not stop at making a list of suggested audio links. Actually obtain and integrate the audio files whenever the environment allows it.

## 2. BACKGROUND MUSIC

The website needs continuous background music that establishes the atmosphere of an enchanting vintage carnival at night.

Find suitable music for:

1. Main carnival ambience — the primary background track throughout the website.
2. Countdown celebration — a separate celebratory musical track for the midnight finale.

The main BGM should combine an inviting, whimsical carnival atmosphere with magical, nostalgic, festive, and slightly celestial elements.

Avoid:
- Horror carnival music.
- Dark circus music.
- Overly childish music.
- Extremely slow or sleepy music.
- Music that sounds like a generic corporate presentation.
- Music with distracting vocals.

### BGM playback requirements

- BGM must begin immediately after the visitor selects ENTER WITH SOUND.
- Keep BGM playing continuously when navigating between attractions.
- Do not restart the track whenever a page or attraction changes.
- Preserve playback position during navigation.
- Implement smooth fade-in and fade-out transitions.
- Use a reasonable default application volume that is clearly audible.
- The BGM must remain comfortably audible at ordinary device volume settings.
- Never make the music so quiet that visitors need to turn their device volume to 100% just to hear it.
- Avoid sudden volume jumps.
- Prevent clipping and distortion.
- When countdown music begins, transition smoothly from the regular carnival BGM.
- Return to the regular BGM after the celebration when appropriate.

Set a sensible default BGM gain, approximately 0.55–0.70 on the application's normalized audio scale, then adjust after actual listening tests.

Do not confuse application gain with the visitor's physical device volume. Never claim that the website can override the operating system's volume.

## 3. FIRST-VISIT SOUND PERMISSION OVERLAY

Create a dedicated, attractive sound-permission overlay shown when a visitor first enters the website.

This must feel like part of the carnival admission experience, not a generic browser permission dialog.

Suggested presentation:

**THE CARNIVAL IS ABOUT TO BEGIN**

*Would you like to hear the music and sounds of Midnight Carnival?*

Provide two clear choices:

- ENTER WITH SOUND
- ENTER SILENTLY

When ENTER WITH SOUND is selected:

- Save the visitor's sound preference.
- Start the main BGM immediately following the interaction.
- Enable sound effects.
- Continue the visitor entrance sequence.

When ENTER SILENTLY is selected:

- Start the website without audio.
- Keep all visual animations and interactions functional.
- Save the preference.
- Allow the visitor to enable sound later using a discreet sound control.

Do not repeatedly display the permission overlay on every navigation.

Persist the visitor's preference using localStorage.

If browser restrictions prevent playback, handle the failure gracefully and provide a clear way to enable sound again.

IMPORTANT: Never attempt to bypass browser autoplay restrictions.

## 4. SOUND EFFECT LIBRARY

Find and integrate suitable sound effects for every major website interaction.

### A. Interface and navigation

Find sounds for:

- Button click.
- Menu opening.
- Menu closing.
- Attraction entrance.
- Page transition.
- Ticket printing.
- Ticket tearing or stamping.
- Notification.
- Unlocking a secret.
- Receiving an achievement.
- Collectible acquisition.
- Modal opening and closing.
- Successful interaction.
- Unsuccessful interaction.

### B. Game Alley — all 26 games

Find suitable sound effects for every game:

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

Each game must have appropriate sound feedback for its mechanics.

Examples:
- Ring Toss: ring movement, landing, successful ring.
- Balloon Pop: pop and success.
- Memory Match: card flip, match, mismatch.
- Dice House: dice rolling and result.
- Wheel of Fortune: spinning ticks and final result.
- Pick a Door: door opening and reveal.
- Stop the Clock: ticking and result.
- Star Collector: star collection and sparkle.

Do not use one generic click sound for every game.

Reuse compatible audio assets when appropriate, but create distinct audio experiences where the mechanics differ.

### C. Fortune Square

**Tarot Parlour**
- Card selection.
- Card reveal.
- Card flip.
- Reading completion.
- New reading.
- Keepsake generation.

Remember: Tarot Parlour uses text-based card presentation. Do not search for or create 78 tarot card images.

**Oracle Corner**
- Oracle card selection.
- Card reveal.
- Message appearance.
- Reading completion.

**Fortune Machines**
Find suitable sounds for individual machine interactions, including:
- Machine activation.
- Mechanical spinning.
- Random result generation.
- Light or energy activation.
- Result reveal.
- Special fortune discovery.

### D. Celestial Hill — The 365th Star

Find sounds for:
- Star discovery.
- Constellation reveal.
- Star archive opening.
- Planetarium interaction.
- Cosmic message reveal.
- Shooting star.
- Wish activation.
- Secret constellation discovery.

The sound should feel magical and celestial without becoming repetitive.

### E. Prize Corner

Find sounds for:
- Prize selection.
- Prize unlocking.
- Collectible acquisition.
- Stamp collection.
- Passport stamping.
- Souvenir generation.
- Mystery ticket reveal.

### F. Special Attractions

Find dedicated sounds for:
- Wishing Fountain.
- Hidden Secrets.
- Mystery Ticket.
- Carnival Passport.
- Grand Countdown.
- Fireworks.
- Midnight celebration.

The countdown celebration should feel especially rewarding and memorable.

## 5. AUDIO MANAGEMENT ARCHITECTURE

Create one centralized audio manager.

Do not scatter independent audio playback logic throughout different components.

The audio manager must support:

- Global BGM playback.
- Global BGM volume.
- Sound effect playback.
- Sound effect volume.
- Sound preference persistence.
- Fade-in and fade-out.
- Audio ducking when necessary.
- Prevention of overlapping excessive sounds.
- Proper cleanup of temporary audio instances.
- Audio loading and error handling.
- Browser autoplay restrictions.
- Smooth transitions between background tracks.

Use a suitable vanilla JavaScript implementation, such as HTMLAudioElement and/or Web Audio API.

Use audio sprites or reusable audio instances where appropriate for performance.

Never allow multiple copies of the main BGM to play simultaneously.

## 6. MIXING, NORMALIZATION & AUDIBILITY

This is extremely important.

The user explicitly requires clearly audible BGM and sound effects.

Do not simply download files and insert them at arbitrary low volume.

Perform actual audio checks:

- Check the perceived loudness of each track.
- Normalize excessively quiet files where legally and technically appropriate.
- Avoid clipping.
- Ensure sound effects are not overwhelmingly louder than the BGM.
- Ensure the BGM does not disappear beneath interface interactions.
- Use appropriate fade transitions.
- Use audio ducking only when necessary.
- Avoid unnecessarily aggressive compression.

Test the default mix at normal application volume.

The main BGM should be noticeable and pleasant without drowning out sound effects.

## 7. AUDIO DIRECTORY

Populate this structure with the selected assets:

```text
03-AUDIO-ASSETS/
├── background-music/
│   ├── carnival-ambience.mp3
│   └── countdown-celebration.mp3
├── sound-effects/
│   ├── interface/
│   ├── arcade-games/
│   ├── tarot-oracle/
│   ├── fortune-machines/
│   ├── celestial/
│   ├── collectibles/
│   ├── buttons/
│   ├── countdown/
│   └── special-attractions/
└── AUDIO_SOURCES_AND_LICENSES.md
```

Copy the finalized assets into the website's local public asset directory.

Use descriptive filenames and maintain a complete audio manifest.

If an audio file has a different original filename, map it appropriately instead of losing its source information.

## 8. PERFORMANCE

- Prefer compressed formats such as MP3 or OGG where supported.
- Avoid unnecessarily large audio files.
- Preload the main BGM appropriately.
- Load secondary sound effects on demand when practical.
- Avoid loading every sound effect before the visitor enters.
- Ensure audio does not block website rendering.
- Ensure all audio works on desktop and mobile browsers.

## 9. TESTING REQUIREMENTS

Before declaring the audio system complete, verify:

1. First-visit sound overlay appears correctly.
2. ENTER WITH SOUND starts audible BGM.
3. ENTER SILENTLY keeps the website silent.
4. Sound preference persists after refresh.
5. BGM does not restart during navigation.
6. BGM does not overlap with itself.
7. BGM is clearly audible at the default application volume.
8. Sound effects work across all attractions.
9. All 26 games have suitable sound feedback.
10. Tarot, Oracle, and Fortune Machines have their own appropriate audio.
11. Countdown music transitions correctly.
12. Audio works on mobile browsers.
13. Missing audio files do not break the website.
14. No copyrighted or unlicensed audio is used.
15. No external hotlinked audio is required for normal operation.

Do not mark an audio feature complete simply because its code exists. Test actual playback.

## FINAL INSTRUCTION

Take responsibility for the entire audio production workflow.

Search, evaluate, download, organize, optimize, integrate, and test the audio assets yourself.

Do not reduce the number of sound effects or attractions to save time.

The goal is a fully immersive carnival atmosphere where visitors can actually hear the carnival come alive.

**FULL EXPERIENCE, SMART ASSET PRODUCTION.**

