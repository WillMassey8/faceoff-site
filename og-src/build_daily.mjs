// Pre-renders the per-result Daily Duel share cards (og/d/<score>-<streak>.jpg) and the static pages (d/<score>-<streak>/index.html).
// iMessage's crawler runs no JS and static hosting cannot render per-score images, so every (score 0..5) x (streak bucket) pair is a real file.
// Run:  node og-src/build_daily.mjs   (needs playwright + google-chrome; see README "Share cards")
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const require = createRequire(process.env.PW_FROM || "/workspace/faceoff/b4w/package.json");
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
// Keep in sync with STREAK_BUCKETS in the app's src/lib/share-links.ts
const STREAKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 30, 50];
const ORIGIN = "https://willmassey8.github.io/faceoff-site";
const only = process.env.ONLY; // e.g. "5-3,4-0" to render a subset

const titleFor = (s, k) => {
  const base = s === 5 ? "5/5 on the Daily Duel" : `${s}/5 on the Daily Duel`;
  return k > 0 ? `${base} 🔥${k}${k >= 10 && STREAKS.includes(k) && k !== 10 ? "+" : k === 10 ? "+" : ""}. ${s <= 2 ? "Bet you can beat me" : "Can you beat me?"}` : `${base}. ${s <= 2 ? "Bet you can beat me" : "Can you beat me?"}`;
};
const headline = (s) => (s === 5 ? "Perfect score!" : s === 4 ? "So close to perfect!" : s === 3 ? "Nice run!" : "I'm warming up.");
const label = (k) => (k >= 10 ? `${k}+` : String(k));

const page = (s, k) => {
  const t = titleFor(s, k);
  const dare = s <= 2 ? "Bet you can beat me." : "Can you beat me?";
  const url = `${ORIGIN}/d/${s}-${k}/`;
  const img = `${ORIGIN}/og/d/${s}-${k}.jpg`;
  const tiger = s >= 4 ? "tiger_victory" : "tiger_flex";
  const tiles = Array.from({ length: 5 }, (_, i) => `<span class="tile ${i < s ? "w" : "x"}"></span>`).join("");
  const desc = `Same 5 questions for everyone. New set every day at noon CT.`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${t}</title>
  <meta name="description" content="${desc}">
  <meta name="robots" content="noindex">
  <meta name="apple-itunes-app" content="app-id=6833343252">
  <meta name="theme-color" content="#0a1a4e">
  <meta property="og:site_name" content="Sports Crack">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${t}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${img}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${s} out of 5 on the Sports Crack Daily Duel${k > 0 ? `, ${k} day streak` : ""}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${img}">
  <link rel="apple-touch-icon" href="../../assets/apple-touch-icon.png">
  <link rel="stylesheet" href="../../css/styles.css">
  <link rel="stylesheet" href="../../css/landing.css">
</head>
<body class="land night" data-page="daily">
  <main>
    <div class="wordmark">SPORTS CRACK</div>
    <p class="kick">DAILY DUEL</p>
    <h1>${headline(s)}</h1>
    <img class="mascot-big" src="../../assets/${tiger}.webp" width="240" height="240" alt="">
    <p class="score"><span>${s}/5</span>${k > 0 ? `<small>🔥 ${label(k)} day streak</small>` : ""}</p>
    <div class="tiles" aria-label="${s} of 5 correct">${tiles}</div>
    <p class="line">${dare} Same 5 questions for everyone.</p>
    <a class="cta" id="store" href="https://apps.apple.com/us/app/sports-crack/id6833343252?ct=daily&amp;mt=8">Play today's Daily Duel · free</a>
    <p class="fine">Free on iPhone. Sports Crack is not affiliated with, endorsed by, or sponsored by any league, team or player.</p>
  </main>
  <footer>
    <div>© 2026 NOSHOT, LLC</div>
    <nav><a href="../../">Home</a><a href="../../privacy/">Privacy</a><a href="../../support/">Support</a></nav>
  </footer>
  <script src="../../js/landing.js"></script>
</body>
</html>
`;
};

fs.mkdirSync(path.join(root, "og/d"), { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--allow-file-access-from-files"] });
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const want = only ? new Set(only.split(",")) : null;
let n = 0;
for (let s = 0; s <= 5; s++) for (const k of STREAKS) {
  const id = `${s}-${k}`;
  if (want && !want.has(id)) continue;
  await p.goto(`file://${here}/daily_result.html?s=${s}&k=${k}${k >= 10 ? `&kl=${k}%2B` : ""}`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.getElementById("tiger").complete);
  await p.screenshot({ path: path.join(root, `og/d/${id}.jpg`), type: "jpeg", quality: 80 });
  const dir = path.join(root, "d", id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(s, k));
  n++;
}
await b.close();
console.log("rendered", n);
