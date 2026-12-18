#!/usr/bin/env python3
# make-android-assets.py — 将 H5 构建产物复制为安卓 assets
# 产物结构：assets/index.html（已内联 JS/CSS 的单文件）+ assets/static/images/*
import os
import shutil

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SRC = os.path.join(ROOT, "dist", "build", "h5")
DST = os.path.join(ROOT, "android_app", "assets")

if not os.path.isfile(os.path.join(SRC, "index.html")):
    raise SystemExit("FATAL: 未找到 H5 构建产物，请先执行 npm run build:h5")

shutil.rmtree(DST, ignore_errors=True)
os.makedirs(DST)
shutil.copy2(os.path.join(SRC, "index.html"), os.path.join(DST, "index.html"))
static_src = os.path.join(SRC, "static")
if os.path.isdir(static_src):
    shutil.copytree(static_src, os.path.join(DST, "static"))

n = sum(len(files) for _, _, files in os.walk(DST))
size = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(DST) for f in fs)
print(f"OK assets: {n} files, {size/1048576:.1f} MB -> {DST}")
