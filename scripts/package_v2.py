#!/usr/bin/env python3
# package_v2.py — 厨房助手 V2.0 交付打包（桌面版 / 安卓安装包 / 项目源码）
import hashlib
import os
import shutil
import zipfile

ROOT = "/home/z/my-project"
PROJ = os.path.join(ROOT, "kitchen-uni")
H5 = os.path.join(PROJ, "dist", "build", "h5")
OUT = os.path.join(ROOT, "download")

DESKTOP_README = """══════════════════════════════════════════
  厨房助手 V2.0（Vue3 + uni-app 重构版）
══════════════════════════════════════════

【软件简介】
  厨房助手是一款离线家常菜谱应用。V2.0 采用 Vue 3 + uni-app 架构重构，
  功能与 V1.5 完全一致：内置 37 道家常菜谱（荤菜 16、素菜 12、小吃 1、
  主食 3、早餐 3、甜品 1、饮品 1），支持分类浏览、图文详情、自定义菜谱
  录入、菜品管理（删除/改分类/找回）与本地离线账户（注册/登录/多账户
  数据隔离），并新增“菜谱导出/导入”备份能力。

【安装与启动】（免安装，解压即用）
  1. 将本压缩包完整解压到电脑任意位置；
  2. 双击「index.html」，用浏览器打开即可（Chrome / Edge / Firefox 均可）；
  3. Windows 用户也可双击「启动厨房助手.bat」一键启动；
     macOS / Linux 用户可运行「启动厨房助手.sh」。
  注意：index.html 与 static 文件夹必须保持相对位置，请勿单独移动。

【V2.0 新增】
  · 菜品视频教程（FR-10）：每道内置菜预填小红书搜索直达链接，
    详情页「视频教程·小红书」一键跳转；登录后可更换为具体笔记
    链接（仅接受小红书域名），自定义菜谱录入时可填视频链接；
  · 菜谱导出/导入：登录后进入账户页，可将自定义菜谱导出为 JSON 备份
    文件（不含账户与密码，含视频链接），换机或重装时可导入恢复；
  · 页面优化：网页版统一左右分栏——左侧菜品导航、右侧显示当前选择的
    菜品详情（默认选中第一道，点左侧菜品即切换右侧详情），窄窗口下
    分栏自动收紧；安卓 App 保持手机单列版式；
  · 架构升级：Vue 3 + uni-app，一套代码支持网页版 / 安卓版 / 小程序，
    为后续智能填充等联网增强功能预留扩展。

【账户与数据】
  · 首次打开见登录页：可“去注册”（用户名 2-20 字符、密码 6-20 位需含
    字母和数字）或“游客浏览”；
  · 账户与菜谱保存在本机浏览器存储中，不联网、不上传；清除浏览器数据
    会连同删除，重要菜谱请用“导出菜谱”留底；
  · 从 V1.5 升级：在同一浏览器中打开本版，账户与自定义菜谱自动继承
    （存储键与数据格式完全兼容）。

【常见问题】
  Q：打开后页面空白或样式丢失？
  A：请确认已完整解压（index.html 与 static 文件夹在一起），并使用
     新版 Chrome / Edge / Firefox 打开。

  Q：换一台电脑使用？
  A：拷贝整个文件夹即可；账户与个人菜谱仅存于原电脑浏览器，可先在
     账户页导出菜谱备份，在新机导入。

  Q：忘记密码？
  A：本地离线账户无法找回密码；可在账户仍可登录时用“修改密码”，
     否则只能清除本机数据后重新注册（自定义菜谱会一并清除）。
"""

ANDROID_README = """══════════════════════════════════════════
  厨房助手 V2.0 · 安卓版（离线绿色软件）
══════════════════════════════════════════

【安装】
  将「厨房助手V2.0.apk」传到手机，点击安装；如系统提示
  “未知来源应用”，请允许本次安装。支持 Android 5.0 及以上。

【升级说明】
  V1.5 用户可直接覆盖安装本版（同包名、同签名），
  已注册账户与自定义菜谱自动保留，无需重新注册。

【功能】
  与桌面版一致：37 道内置菜谱（均预填小红书视频直达链接）、分类浏览、
  图文详情、菜品视频教程（优先拉起小红书 App，未装则用浏览器打开）、
  自定义菜谱录入、菜品管理（删除/改分类/找回）、本地离线账户
  （注册/登录/登录态保持/修改密码/多账户隔离）、菜谱导出导入。

【视频跳转说明】
  点「视频教程·小红书」时，若已安装小红书 App 将尝试直达对应笔记
  （具体笔记链接时）；未安装或为搜索直达链接时用系统浏览器打开。
  观看发生在小红书平台，与本应用无关；核心功能完全离线不受影响。

【数据与隐私】
  账户与菜谱保存在应用私有目录，不联网、不上传；卸载应用会删除数据，
  重要菜谱请先在账户页导出备份。密码以加盐哈希保存，绝不明文存储。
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
    out = os.path.join(OUT, "厨房助手V2.0桌面版.zip")
    if os.path.exists(out):
        os.remove(out)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        zf.write(os.path.join(H5, "index.html"), "厨房助手V2.0/index.html")
        for root, _, files in os.walk(os.path.join(H5, "static")):
            for f in sorted(files):
                full = os.path.join(root, f)
                rel = os.path.relpath(full, H5)
                zf.write(full, "厨房助手V2.0/" + rel)
        zf.writestr("厨房助手V2.0/使用说明.txt", DESKTOP_README.encode("utf-8-sig"))
        zf.writestr("厨房助手V2.0/启动厨房助手.bat", BAT.encode("gbk"))
        info = zipfile.ZipInfo("厨房助手V2.0/启动厨房助手.sh")
        info.external_attr = (0o755 << 16) | 0o1000
        zf.writestr(info, SH.encode("utf-8"))
    print("desktop zip:", out, f"{os.path.getsize(out)/1048576:.1f}MB")
    return out


def zip_android():
    apk = os.path.join(PROJ, "android_app", "厨房助手V2.0.apk")
    if not os.path.isfile(apk):
        raise SystemExit("FATAL: APK 不存在，请先构建")
    out = os.path.join(OUT, "厨房助手V2.0安卓安装包.zip")
    if os.path.exists(out):
        os.remove(out)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        zf.write(apk, "厨房助手V2.0.apk")
        zf.writestr("安装说明.txt", ANDROID_README.encode("utf-8-sig"))
    print("android zip:", out, f"{os.path.getsize(out)/1048576:.1f}MB")
    return out


def zip_source():
    out = os.path.join(OUT, "厨房助手V2.0项目源码.zip")
    if os.path.exists(out):
        os.remove(out)
    exclude_dirs = {"node_modules", ".vite", "build", "assets", "dist"}
    include_dist_mp = True
    entries = []
    for root, dirs, files in os.walk(PROJ):
        dirs[:] = [d for d in dirs if d not in exclude_dirs]
        for f in sorted(files):
            full = os.path.join(root, f)
            rel = os.path.relpath(full, os.path.dirname(PROJ))
            entries.append((full, rel))
    # 小程序构建产物单独并入（体积小，便于直接用开发者工具打开）
    mp = os.path.join(PROJ, "dist", "build", "mp-weixin")
    if include_dist_mp and os.path.isdir(mp):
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
