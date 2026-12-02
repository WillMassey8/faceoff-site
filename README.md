# Sports Crack site

Public marketing, privacy, support and photo-credits pages for Sports Crack: Sport Quiz Games.

Intended to be served by GitHub Pages from the `main` branch root at `https://willmassey8.github.io/faceoff-site/`.

## Support email

The support address is support@noshotapp.io (confirmed by Will, November 21, 2026). Keep that exact string in:

- `js/config.js` (`SUPPORT_EMAIL`)
- `privacy/index.html`, `support/index.html`, and `credits/index.html` (no-JS fallback)

## Share cards (Daily Duel result links)

iMessage's link preview reads Open Graph tags from the served HTML (no JavaScript) and static hosting cannot render a picture per score,
so every Daily result is a real pre-rendered file:

- App link: `/d/<correct>-<streak>/` (e.g. `/d/5-3/` = 5 of 5, 3 day streak). `correct` is 0..5. `streak` is one of 0-9, 10, 15, 20, 30, 50
  (the app rounds a longer streak DOWN to the nearest bucket; the image says "10+" etc. for buckets of 10 and up).
- Each page has its own `og:title` ("5/5 on the Daily Duel! I bet you can't beat me!"; "See if you can beat me!" below 5/5; the streak is on the image only) and `og:image` = `/og/d/<correct>-<streak>.jpg` (1200x630).
- `/d/` (no score) still works for old links and shows the generic card (`og/daily.png`).
- Regenerate everything: `node og-src/build_daily.mjs` (playwright + google-chrome; template `og-src/daily_result.html`,
  `ONLY=5-3,4-0 node og-src/build_daily.mjs` renders a subset). Keep `STREAKS` in sync with `STREAK_BUCKETS` in the app's `src/lib/share-links.ts`.
