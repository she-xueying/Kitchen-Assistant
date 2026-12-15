#!/usr/bin/env python3
# build_offline.py — 厨房助手离线单文件构建：
# recipes.json + public/images(68) → 压缩 base64 内联 → download/厨房助手.html
import base64
import io
import json
import os
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
IMG_DIR = os.path.join(ROOT, "kitchen-assistant", "public", "images")
OUT_HTML = os.path.join(ROOT, "download", "厨房助手.html")

COVER_MAX, COVER_Q = 880, 76   # 菜品封面图（原图 1344x768）
STEP_MAX, STEP_Q = 640, 74      # 步骤图（原图 1152x864）

def load(p):
    with open(p, encoding="utf-8") as f:
        return f.read()

def img_to_dataurl(path, max_side, quality):
    with Image.open(path) as im:
        im = im.convert("RGB")
        w, h = im.size
        scale = min(1.0, max_side / max(w, h))
        if scale < 1.0:
            im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=quality, optimize=True)
        raw = buf.getvalue()
    # 有效性：非空且非全白/全黑（像素方差检查）
    with Image.open(io.BytesIO(raw)) as chk:
        stat = list(chk.convert("L").getextrema())
    if stat[0] == stat[1]:
        raise RuntimeError(f"图片近乎空白: {path}")
    return "data:image/jpeg;base64," + base64.b64encode(raw).decode("ascii"), len(raw)

def main():
    data = json.loads(load(os.path.join(ROOT, "scripts", "recipes.json")))
    recipes = data["BUILTIN_RECIPES"]

    cover_refs, step_refs, order = set(), set(), []
    for r in recipes:
        cover_refs.add(r["dishImage"])
        for s in r["steps"]:
            step_refs.add(s["image"])
        order.append(("cover", r["dishImage"]))
        for s in r["steps"]:
            order.append(("step", s["image"]))

    IMG, total_bytes, missing = {}, 0, []
    for kind, ref in sorted(set(order), key=lambda x: (x[0], x[1])):
        path = os.path.join(IMG_DIR, ref + ".jpg")
        if not os.path.isfile(path) or os.path.getsize(path) == 0:
            missing.append(ref)
            continue
        max_side, q = (COVER_MAX, COVER_Q) if kind == "cover" else (STEP_MAX, STEP_Q)
        url, n = img_to_dataurl(path, max_side, q)
        IMG[ref] = url
        total_bytes += n
    if missing:
        print("MISSING IMAGES:", missing)
        sys.exit(1)

    css = load(os.path.join(ROOT, "kitchen-assistant", "app", "globals.css"))
    app_js = load(os.path.join(ROOT, "scripts", "app_offline.js"))
    tpl = load(os.path.join(ROOT, "scripts", "app_template.html"))

    prelude = (
        "const CATEGORIES = " + json.dumps(data["CATEGORIES"], ensure_ascii=False) + ";\n"
        + "const BUILTIN_RECIPES = " + json.dumps(recipes, ensure_ascii=False) + ";\n"
        + "const IMG = " + json.dumps(IMG, ensure_ascii=False) + ";\n"
    )
    app_js_full = prelude + app_js

    # script 标签安全检查
    for probe in ("</script", "<!--"):
        for label, content in (("data", prelude), ("css", css)):
            if probe in content:
                print(f"FATAL: {probe!r} found in {label}")
                sys.exit(1)

    html = tpl.replace("__CSS__", css).replace("__APP_JS__", app_js_full)
    for probe in ("__CSS__", "__APP_JS__"):
        if probe in html:
            print(f"FATAL: placeholder {probe} not replaced")
            sys.exit(1)

    os.makedirs(os.path.dirname(OUT_HTML), exist_ok=True)
    with open(OUT_HTML, "w", encoding="utf-8") as f:
        f.write(html)

    size = os.path.getsize(OUT_HTML)
    print(f"OK recipes={len(recipes)} images={len(IMG)} (covers={len(cover_refs)}, steps={len(step_refs)})")
    print(f"raw image bytes={total_bytes/1048576:.2f}MB, html size={size/1048576:.2f}MB -> {OUT_HTML}")

if __name__ == "__main__":
    main()
