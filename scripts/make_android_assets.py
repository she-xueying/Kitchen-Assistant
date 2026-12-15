#!/usr/bin/env python3
# make_android_assets.py — 生成安卓 assets/index.html（注入手机端上下分栏布局 CSS）与应用图标
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SRC_HTML = os.path.join(ROOT, "download", "厨房助手.html")
PROJ = os.path.join(ROOT, "scripts", "android_app")
ASSET_HTML = os.path.join(PROJ, "assets", "index.html")

# 手机端（≤720px）：桌面左右分栏 → 上下分栏；列表区滚动限高，表单行换行适配窄屏
MOBILE_CSS = """
/* ── 手机端布局适配（安卓版）：上下分栏 ── */
@media (max-width: 720px) {
  body { font-size: 14px; }
  .app-shell { flex-direction: column; }
  .left-panel { width: 100%; border-right: none; border-bottom: 1px solid var(--line); }
  .brand { padding: 10px 16px 8px; }
  .brand-title { font-size: 17px; }
  .brand-sub { font-size: 11px; }
  .recipe-list { max-height: 34vh; padding: 10px 12px; gap: 9px; }
  .recipe-thumb { width: 44px; height: 44px; }
  .recipe-card { padding: 8px; gap: 9px; }
  .recipe-card-name { font-size: 15px; }
  .recipe-card-meta { font-size: 11.5px; }
  .add-btn { margin: 0 12px 10px; padding: 9px 0; font-size: 14px; }
  .cat-bar { padding: 8px 12px 2px; gap: 5px; }
  .cat-btn { padding: 3px 10px; font-size: 12px; }
  .detail-panel { padding: 14px 14px 28px; }
  .detail-hero { aspect-ratio: 16 / 9; max-height: 200px; }
  .detail-title { font-size: 19px; }
  .detail-flavor { font-size: 13px; }
  .tag { font-size: 11.5px; padding: 2px 9px; }
  .section-title { font-size: 15px; margin: 20px 0 10px; }
  .ing-table { font-size: 13.5px; }
  .ing-table th, .ing-table td { padding: 7px 9px; }
  .step-item { padding: 10px 11px; gap: 10px; }
  .step-no { width: 24px; height: 24px; font-size: 12px; }
  .step-img { width: 104px; height: 78px; }
  .step-text { font-size: 13.5px; line-height: 1.65; }
  .tips-box { font-size: 13.5px; }
  .form-wrap { max-width: 100%; }
  .row-2 { grid-template-columns: 1fr; }
  .hero-upload { width: 150px; height: 100px; }
  .ing-row { flex-wrap: wrap; }
  .ing-row .input.name { flex: 1 1 100%; }
  .ing-row .amount-wrap { flex: 1 1 55%; }
  .ing-row .input.note { flex: 1 1 55%; }
  .icon-btn { width: 30px; height: 34px; }
  .form-title { font-size: 18px; }
  .form-sub { font-size: 12.5px; }
  .field { margin-bottom: 12px; }
  .field-label { font-size: 13px; }
  .input, .select, .textarea { font-size: 14px; padding: 8px 10px; }
  .manage-box { padding: 10px; gap: 8px; }
  .manage-row { gap: 8px; }
  .manage-row .select { flex: 1 1 45%; }
  .btn-mini, .btn-ghost-mini, .btn-danger { padding: 8px 14px; font-size: 12.5px; }
  .manage-warn, .manage-note { font-size: 11.5px; }
  /* ── V1.5 账户体系手机适配 ── */
  .topbar { padding: 7px 12px; }
  .account-name { font-size: 12.5px; max-width: 96px; }
  .guest-actions .link-btn { padding: 3px 12px; font-size: 12px; }
  .auth-view { padding: 16px 12px; gap: 12px; }
  .auth-card { width: 100%; padding: 22px 20px 18px; }
  .auth-notice { width: 100%; }
  .btn-auth { letter-spacing: 4px; text-indent: 4px; height: 44px; }
  .modal-card { width: 100%; padding: 18px 16px; }
  .toast { bottom: 20px; max-width: 84%; text-align: center; }
}
"""

def inject_mobile_css():
    html = open(SRC_HTML, encoding="utf-8").read()
    if html.count("</style>") != 1:
        raise SystemExit("FATAL: unexpected style count")
    out = html.replace("</style>", MOBILE_CSS + "\n</style>")
    os.makedirs(os.path.dirname(ASSET_HTML), exist_ok=True)
    with open(ASSET_HTML, "w", encoding="utf-8") as f:
        f.write(out)
    print(f"assets/index.html: {os.path.getsize(ASSET_HTML)/1048576:.2f} MB (mobile css injected)")

# ── 应用图标：暖橙圆角方 + 白色“厨”字（Noto Sans SC） ──
def make_icon():
    from PIL import Image, ImageDraw, ImageFont

    # 先做 512 母版，再缩到各密度（清晰）
    S = 512
    icon = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(icon)
    R = S // 5  # 圆角半径（约 20%）
    d.rounded_rectangle([8, 8, S - 8, S - 8], radius=R, fill=(232, 84, 47, 255))
    # 右上小火焰点缀（白）
    fx, fy, fr = S * 0.72, S * 0.20, S * 0.10
    d.ellipse([fx - fr, fy - fr, fx + fr, fy + fr], fill=(255, 255, 255, 255))
    # 中心“厨”字
    font = ImageFont.truetype("/usr/share/fonts/truetype/chinese/NotoSansSC-Bold.ttf", int(S * 0.52))
    if not os.path.exists("/usr/share/fonts/truetype/chinese/NotoSansSC-Bold.ttf"):
        font = ImageFont.truetype("/usr/share/fonts/truetype/chinese/NotoSansSC-Regular.ttf", int(S * 0.52))
    text = "厨"
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text(((S - tw) / 2 - bbox[0], (S - th) / 2 - bbox[1] + S * 0.02), text, font=font, fill=(255, 255, 255, 255))

    sizes = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
    for dens, px in sizes.items():
        outdir = os.path.join(PROJ, "res", f"mipmap-{dens}")
        os.makedirs(outdir, exist_ok=True)
        icon.resize((px, px), Image.LANCZOS).save(os.path.join(outdir, "ic_launcher.png"))
    # 校验非空白
    stat = icon.convert("L").getextrema()
    if stat[0] == stat[1]:
        raise SystemExit("FATAL: icon blank")
    print("icons: 48/72/96/144/192 px generated, lum range", stat)

if __name__ == "__main__":
    inject_mobile_css()
    make_icon()
