# Thums Up presents Thunder Land: pitch site

One pitch, three looks. Built from `D:\ecco\Thums Up Launch Event.pptx`.
Live: https://thums-up-thunder-land.vercel.app/storm · /red · /steel (a push to `main` redeploys).

```
npm run dev              # http://localhost:5173/storm (this session runs it on :5180)  ·  /red  ·  /steel
npm run build && npm run preview   # pitch-day build: http://localhost:4174/storm
npm run smoke            # all three looks, desktop + phone (set URL= to test the dev server)
```

## Presenting
- Clicker, → / Space / Enter: next click; ←: back. Home / End: first / last slide.
- **T** (or the look's name in the presenter bar): same slide, next look (Storm Night → Red Thunder → Steel Warehouse). Thunder Points carry over.
- **P**: show / hide the presenter bar (on by default on localhost or with `?present`).
- Sound button in the header mutes the synthesised thunder, glass and zaps.
- Slide 1: click to break the glass. Hero slide: move the cursor near the coils, click to strike. Floor Is Thunder: press Play, click the safe tiles for 15 s.
- Hidden thunderbolts (+250) sit on Pre-buzz, Venue, Performances, Goodies and Creators.

## Where things live
- `index.html`: every slide's markup, once, shared by all looks.
- `src/data/content.js`: venues, hosts, performers, creators (with stats). Edit here when the deck changes.
- `src/variants/<look>.css` + `.js`: a look's palette, type and layout tweaks, plus its motion preset and lightning style.
- `src/styles/base.css`: shared layout; colours only through the look's tokens.
- `src/sections/`: break the glass (`open.js`), tesla coil (`coil.js`), Floor Is Thunder (`floor.js`), per-slide builds (`slides.js`).
- `src/deck.js`, `src/zoom.js`: slide engine and hover-to-enlarge, from the ECCO site.
- `scripts/extract-deck.py`: re-pulls the deck's images and videos (`python scripts/extract-deck.py "<deck.pptx>" "<ffmpeg>"`; ffmpeg comes from `node -p "require('ffmpeg-static')"`).

Contains real celebrity and creator names and photos from the deck: keep it private.
