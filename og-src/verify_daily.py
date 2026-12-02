"""Checks every d/<score>-<streak>/ page: 200-able file, og:title/url/image tags, image exists at 1200x630."""
import re, sys, os
from PIL import Image
root = os.path.join(os.path.dirname(__file__), "..")
ORIGIN = "https://willmassey8.github.io/faceoff-site"
bad = 0; n = 0
for s in range(6):
    for k in [0,1,2,3,4,5,6,7,8,9,10,15,20,30,50]:
        h = open(f"{root}/d/{s}-{k}/index.html").read(); n += 1
        g = lambda p: (re.search(r'<meta property="og:%s" content="([^"]*)"' % p, h) or [None, None])[1]
        img = g("image")
        ok = g("url") == f"{ORIGIN}/d/{s}-{k}/" and img == f"{ORIGIN}/og/d/{s}-{k}.jpg" and g("title").startswith(f"{s}/5 on the Daily Duel! ")
        ok = ok and "🔥" not in g("title") and not re.search(r"\d+ day|streak|#", g("title")) and g("title") == f"{s}/5 on the Daily Duel! " + ("See if you can match me!" if s == 5 else "See if you can beat me!") and "<script" in h and 'data-page="daily"' in h
        f = f"{root}/og/d/{s}-{k}.jpg"
        ok = ok and os.path.exists(f) and Image.open(f).size == (1200, 630) and os.path.getsize(f) < 300_000
        if not ok: bad += 1; print("BAD", s, k)
print(f"{n} pages checked, {bad} bad")
sys.exit(1 if bad else 0)
