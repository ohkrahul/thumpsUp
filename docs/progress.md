# Thums Up Thunder Land: progress and rulings

Plan: C:\Users\Admin\.claude\plans\unified-greeting-muffin.md (approved 2026-12-01). Deck: D:\ecco\Thums Up Launch Event.pptx (44 slides).

## Round 1 (2026-12-01): first full build, three looks
- Ruling: project lives at D:\ecco\thums-up (user: "create a new folder inside that"), added to D:\ecco\.gitignore so the public ECCO repo never picks it up; its own local git repo, nothing committed yet — cost if wrong: none.
- Ruling: Storm Night's base is the deck's own night navy (#050A24, sampled from the deck background) instead of the plan's #0A0A0C black — the deck is navy, not black — cost if wrong: one token in src/variants/storm.css.
- Ruling: brand red #D9141E, sampled from the Thums Up logos in the deck images (plan had #E3001B as an estimate).
- Ruling: sound is synthesised with Web Audio (thunder, glass, zap, ding) instead of CC0 files — nothing to license or download, works offline — cost if wrong: less realistic than recorded audio.
- Ruling: 21 slides, not 18 — the PR kit, pre-buzz and activations needed two slides each to stay readable at 1440×900.
- Ruling: videos are muted (audio dropped at compression) and play only while their slide is on; total media 42 MB (38 MB video: the two graffiti reels are 57 s and 70 s, kept whole).
- Ruling: copy we wrote where the deck had none (flag for the team): "One night in Thunder Land.", "Walk in. Get charged.", "Iconic ads, painted on the city.", "Five ways to chase the thunder.", "Take the thunder home.", "Who brings the thunder.", the film line ("The film drops on an interactive LED cube: one touch and the launch goes live."), the Dodge The Thunder line, and the entry-tunnel line.
- Ruling: both graffiti reels are credited to Mooz (deck slide 11 lists the tempo and building reels under Mooz).
- Ruling: the header shows a text wordmark, not the Thums Up logo (no clean logo file in the deck).
- Checks: `npm run smoke` against the dev server → SMOKE PASS (3 looks × 1440 + 1920: 24 clicks through 21 slides, no errors, frame p95 ≤ 16.9 ms; phone 390: scroll mode, no sideways scroll). Interaction pass: glass breaks on click, coil arcs follow the cursor, hidden bolt +250, a Floor Is Thunder round scores and lands on the wristband, arrows still drive the deck after the game, T lands on the same slide in the next look with points kept.
- Ruling: published on the user's word (2026-12-01): GitHub ohkrahul/thumpsUp (PUBLIC, as the user created it) and Vercel project thums-up-thunder-land, Git-connected (push to main = production deploy). Live: https://thums-up-thunder-land.vercel.app/storm · /red · /steel. vercel.json rewrites the three paths to index.html.
- Checks: SMOKE PASS on the production build (vite preview) and again against the live site (3 looks × 1440 + 1920, phone 390; frame p95 ≤ 16.9 ms).
