#!/usr/bin/env python3
# package_v22.py — 厨房助手 V2.2 交付打包（桌面版 / 安卓安装包 / 项目源码）
# V2.2 = V2.1 + 差异化价值线 P0 四项（PRD 增补 V2.0 修订 1）：
#   FR-14 冰箱库存、FR-15 今晚能做什么、FR-16 烹饪模式、FR-17 本地数据加固
import hashlib
import os
import shutil
import zipfile

ROOT = "/home/z/my-project"
PROJ = os.path.join(ROOT, "kitchen-uni")
H5 = os.path.join(PROJ, "dist", "build", "h5")
OUT = os.path.join(ROOT, "download")

DESKTOP_README = """══════════════════════════════════════════
  厨房助手 V2.2（Vue3 + uni-app 离线菜谱应用）
══════════════════════════════════════════

【软件简介】
  厨房助手是一款离线家常菜谱应用：不猜你喜欢，只管你家冰箱。
  内置 37 道家常菜（荤菜 16、素菜 12、小吃 1、主食 3、早餐 3、甜品 1、
  饮品 1），支持分类浏览、图文详情、菜品视频教程（小红书外链）、
  自定义菜谱录入、菜品管理与本地离线账户（注册/登录/多账户隔离）、
  菜谱与冰箱数据导出/导入备份。

【V2.2 新增（差异化价值线 P0 四项）】
  · 我的冰箱（FR-14）：记「家里有什么」的模糊清单——词库点选、手动输入、
    从菜谱带入三条录入通道，可选保质期与临期提醒，易腐 5 天未确认
    自动转「待确认」，一键「都在 / 没了」校准；
  · 今晚能做什么（FR-15）：首页按冰箱库存实时匹配全部菜谱，
    「现在就能做」「买 1~2 样就能做」两层置顶，含临期食材的菜上浮；
    菜谱详情页显示库存匹配覆盖比，点食材行可当场纠错（边读边修）；
  · 烹饪模式（FR-16）：详情页「开始烹饪」进入全屏跟做——单步大字、
    防误触长按退出、屏幕常亮、计时器到点提醒；做完可「顺手记一笔」
    划掉用掉的食材并记入「今天做过」；
  · 本地数据加固（FR-17）：主存储之外 IndexedDB 镜像互备，浏览器清了
    存储可一键恢复；存储结构版本化迁移；超 7 天未备份的提醒。
    备份文件升级 v3：含冰箱库存与做菜记录（旧 v2 文件仍可导入）。

【安装与启动】（免安装，解压即用）
  1. 将本压缩包完整解压到电脑任意位置；
  2. 双击「index.html」，用浏览器打开即可（Chrome / Edge / Firefox 均可）；
  3. Windows 用户也可双击「启动厨房助手.bat」一键启动；
     macOS / Linux 用户可运行「启动厨房助手.sh」。
  注意：index.html 与 static 文件夹必须保持相对位置，请勿单独移动。

【账户与数据】
  · 首次打开见登录页：可「去注册」（用户名 2-20 字符、密码 6-20 位需含
    字母和数字）或「游客浏览」（游客可浏览菜谱与烹饪模式，冰箱与
    今晚推荐需登录后使用）；
  · 账户、菜谱与冰箱库存均保存在本机，不联网、不上传；
  · 从 V2.0 / V2.1 升级：在同一浏览器打开本版，账户、菜谱、隐私同意
    状态自动继承（存储键完全兼容，新增数据键懒初始化）。

【常见问题】
  Q：今晚能做什么里没有菜？
  A：先去「我的冰箱」记几样现有主料（西红柿、鸡蛋、五花肉…），
    匹配只看「有没有」不看「有多少」，常备调料默认视为已备有，
    可在冰箱页关闭该假设。

  Q：清了浏览器数据还能找回吗？
  A：刷新本页若弹出「检测到本机数据曾丢失」，点「恢复」即可从镜像
    找回；平时也建议每 7 天导出一份 JSON 备份。

  Q：忘记密码？
  A：本地离线账户无法找回密码；可在账户仍可登录时用“修改密码”，
    否则只能注销账户或清除本机数据后重新注册。
"""

ANDROID_README = """══════════════════════════════════════════
  厨房助手 V2.2 · 安卓版（离线菜谱应用）
══════════════════════════════════════════

【安装】
  将「厨房助手V2.2.apk」传到手机，点击安装；如系统提示
  “未知来源应用”，请允许本次安装。支持 Android 5.0 及以上。

【升级说明】
  V1.5 / V2.0 / V2.1 用户可直接覆盖安装本版（同包名、同签名），
  已注册账户、自定义菜谱与隐私同意状态自动保留，无需重新注册。

【V2.2 新增（差异化价值线 P0 四项）】
  · 我的冰箱（FR-14）：模糊清单记「家里有什么」，保质期与临期提醒，
    五天未确认自动转「待确认」，一键校准；
  · 今晚能做什么（FR-15）：按冰箱库存实时匹配，「现在就能做」与
    「买 1~2 样就能做」两层置顶，详情页库存覆盖比与边读边修；
  · 烹饪模式（FR-16）：全屏单步大字跟做、防误触长按退出、屏幕常亮、
    计时器；做完「顺手记一笔」划掉食材并记入做菜记录；
  · 本地数据加固（FR-17）：镜像互备与一键恢复、版本迁移、备份提醒；
    备份 v3 含冰箱库存（旧 v2 文件仍可导入）。

【权限说明（唯一权限）】
  本版为版本更新检测申请了网络访问权限（INTERNET）——这是本应用
  唯一的主动网络请求；账户、菜谱与冰箱库存仍全程保存在本机、不上传。

【功能】
  与桌面版一致：37 道内置菜谱（均预填小红书视频直达链接）、分类浏览、
  图文详情、菜品视频教程、自定义菜谱录入、菜品管理、本地离线账户、
  菜谱与冰箱数据导出导入。

【数据与隐私】
  账户、菜谱与冰箱库存保存在应用私有目录，不联网、不上传；卸载应用
  会删除数据，重要内容请先在账户页导出备份。密码以加盐哈希保存，
  绝不明文存储。完整《隐私政策》见应用内
  「账户页 → 数据与隐私 → 查看《隐私政策》」。
"""

BAT = """@echo off
rem 启动厨房助手（用默认浏览器打开离线应用）
start "" "%~dp0index.html"
exit
"""

SH = """#!/bin/sh
# 启动厨房助手（macOS / Linux）
cd "$(dirname "$0")"
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "index.html"
else
  open "index.html"
fi
"""


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""):
            h.update(c)
    return h.hexdigest()


def zip_desktop():
    out = os.path.join(OUT, "厨房助手V2.2桌面版.zip")
    if os.path.exists(out):
        os.remove(out)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        zf.write(os.path.join(H5, "index.html"), "厨房助手V2.2/index.html")
        for root, _, files in os.walk(os.path.join(H5, "static")):
            for f in sorted(files):
                full = os.path.join(root, f)
                rel = os.path.relpath(full, H5)
                zf.write(full, "厨房助手V2.2/" + rel)
        zf.writestr("厨房助手V2.2/使用说明.txt", DESKTOP_README.encode("utf-8-sig"))
        zf.writestr("厨房助手V2.2/启动厨房助手.bat", BAT.encode("gbk"))
        info = zipfile.ZipInfo("厨房助手V2.2/启动厨房助手.sh")
        info.external_attr = (0o755 << 16) | 0o1000
        zf.writestr(info, SH.encode("utf-8"))
    print("desktop zip:", out, f"{os.path.getsize(out)/1048576:.1f}MB")
    return out


def zip_android():
    apk = os.path.join(PROJ, "android_app", "厨房助手V2.2.apk")
    if not os.path.isfile(apk):
        raise SystemExit("FATAL: APK 不存在，请先构建")
    out = os.path.join(OUT, "厨房助手V2.2安卓安装包.zip")
    if os.path.exists(out):
        os.remove(out)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        zf.write(apk, "厨房助手V2.2.apk")
        zf.writestr("安装说明.txt", ANDROID_README.encode("utf-8-sig"))
    print("android zip:", out, f"{os.path.getsize(out)/1048576:.1f}MB",
          "sha256:", sha256(apk)[:16])
    return out


def zip_source():
    out = os.path.join(OUT, "厨房助手V2.2项目源码.zip")
    if os.path.exists(out):
        os.remove(out)
    exclude_dirs = {"node_modules", ".vite", "build", "assets", "dist"}
    entries = []
    for root, dirs, files in os.walk(PROJ):
        dirs[:] = [d for d in dirs if d not in exclude_dirs]
        for f in sorted(files):
            if f.endswith(".apk") or f.endswith(".idsig"):
                continue  # APK 以独立安装包交付，不入源码包（与 V2.0 口径一致）
            full = os.path.join(root, f)
            rel = os.path.relpath(full, os.path.dirname(PROJ))
            entries.append((full, rel))
    # 小程序构建产物单独并入（发布前用微信开发者工具导入）
    mp = os.path.join(PROJ, "dist", "build", "mp-weixin")
    if os.path.isdir(mp):
        for root, _, files in os.walk(mp):
            for f in sorted(files):
                full = os.path.join(root, f)
                rel = os.path.relpath(full, os.path.dirname(PROJ))
                entries.append((full, rel))
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for full, rel in sorted(entries, key=lambda x: x[1]):
            zf.write(full, rel)
    print("source zip:", out, f"{os.path.getsize(out)/1048576:.1f}MB, {len(entries)} files")
    return out


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    zip_desktop()
    zip_android()
    zip_source()
    print("DONE")
