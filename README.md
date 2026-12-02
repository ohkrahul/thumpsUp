# Thums Up presents Thunder Land: pitch site

One pitch, three looks. Built from `D:\ecco\Thums Up Launch Event (3).pptx` (the team's SharePoint deck, third download of 2 Dec).
Live: https://thums-up-thunder-land.vercel.app/storm · /red · /steel (a push to `main` redeploys).

```
npm run dev              # http://localhost:5173/storm (this session runs it on :5180)  ·  /red  ·  /steel
npm run build && npm run preview   # pitch-day build: http://localhost:4174/storm
npm run smoke            # all three looks, desktop + phone (set URL= to test the dev server)
```

## Presenting
- Clicker, → / Space / Enter: next click; ←: back. Home / End: first / last slide.
- **T** (or the look's name in the presenter bar): same slide, next look (Storm Night → Red Thunder → Steel Warehouse).
- **P**: show / hide the presenter bar (on by default on localhost or with `?present`).
- Sound button in the header mutes the synthesised thunder, glass and zaps.
- Slide 1: click to break the glass. Hero slide: move the cursor near the coils, click to strike. Floor Is Thunder: press Play, click the safe tiles for 15 s.
- Thunder Push: the pre-event notifications land on one click, the event-day ones on the next. Rewards: one tile per click.

## Where things live
- `index.html`: every slide's markup, once, shared by all looks.
- `src/data/content.js`: venues, hosts, creators (with stats), amplification pages, Thunder Push notifications, run of show. Edit here when the deck changes.
- `src/variants/<look>.css` + `.js`: a look's palette, type and layout tweaks, plus its motion preset and lightning style.
- `src/styles/base.css`: shared layout; colours only through the look's tokens.
- `src/sections/`: break the glass (`open.js`), tesla coil (`coil.js`), Floor Is Thunder (`floor.js`), per-slide builds (`slides.js`).
- `src/deck.js`, `src/zoom.js`: slide engine and hover-to-enlarge, from the ECCO site.
- `scripts/extract-deck.py`: re-pulls the deck's images and videos (`python scripts/extract-deck.py "<deck.pptx>" "<ffmpeg>" [asset names]`; ffmpeg comes from `node -p "require('ffmpeg-static')"`, as an absolute path). Its maps follow the deck's media numbering, so check them after a new download.

## When the team edits the deck
Download the SharePoint deck, then list what changed since the version the site was built from:
`python scripts/deck-diff.py "<last applied deck>.pptx" "<new download>.pptx"` (text and media, slide by slide; media matched by content, so renumbering doesn't show as a change). Update `index.html` / `content.js`, pull new media with `extract-deck.py ... <names>`, and log the round in `docs/progress.md`.

Contains real celebrity and creator names and photos from the deck: keep it private.
