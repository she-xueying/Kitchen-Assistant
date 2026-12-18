#!/bin/bash
# build-mp-weixin.sh — 微信小程序构建（瘦身版）
# 小程序主包限制 2MB：构建前暂移菜品大图（255 张，约 10MB），
# 仅保留占位图与 logo；菜品图通过 VITE_MP_IMAGE_BASE 指向 CDN 加载。
# 用法：bash scripts/build-mp-weixin.sh [CDN基址]
#   例：bash scripts/build-mp-weixin.sh https://cdn.example.com/kitchen/images
set -e
cd "$(dirname "$0")/.."

IMG_DIR="src/static/images"
HOLD="/tmp/kitchen-mp-images-hold"
KEEP1="placeholder.jpg"
KEEP2="logo-flame.png"

if [ -n "$1" ]; then
  export VITE_MP_IMAGE_BASE="$1"
  echo "小程序菜品图 CDN 基址：$1"
else
  echo "未提供 CDN 基址：小程序端菜品图将显示占位图（代码功能完整可测）"
fi

mkdir -p "$HOLD"
moved=0
for f in "$IMG_DIR"/*.jpg; do
  base=$(basename "$f")
  [ "$base" = "$KEEP1" ] && continue
  mv "$f" "$HOLD/" && moved=$((moved+1))
done
echo "暂移菜品图：$moved 张"

restore() {
  mv "$HOLD"/*.jpg "$IMG_DIR"/ 2>/dev/null || true
  rmdir "$HOLD" 2>/dev/null || true
}
trap restore EXIT

npx uni build -p mp-weixin
echo "小程序构建完成 -> dist/build/mp-weixin（发布前用微信开发者工具打开该目录）"
