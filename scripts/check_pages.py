#!/usr/bin/env python3
# check_pages.py — 像素级空白页/低内容页检测
import glob, sys
from PIL import Image

pages = sorted(glob.glob("/tmp/render/page-*.jpg"))
if not pages:
    print("no pages"); sys.exit(1)
print(f"total pages: {len(pages)}")
issues = []
for p in pages:
    im = Image.open(p).convert("L")
    px = list(im.getdata())
    n = len(px)
    nonwhite = sum(1 for v in px if v < 245) / n
    if nonwhite < 0.01:
        issues.append((p, "BLANK", nonwhite))
    elif nonwhite < 0.03:
        issues.append((p, "NEARLY-BLANK", nonwhite))
for p, tag, r in issues:
    print(f"{tag}: {p} nonwhite={r:.4f}")
if not issues:
    print("PASS: no blank / nearly-blank pages")
