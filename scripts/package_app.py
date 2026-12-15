#!/usr/bin/env python3
# package_app.py — 厨房助手软件安装包打包：应用 + 使用说明 + Win/Mac 启动脚本 → zip
import hashlib
import os
import shutil
import zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SRC_HTML = os.path.join(ROOT, "download", "厨房助手.html")
OUT_ZIP = os.path.join(ROOT, "download", "厨房助手安装包V1.5.zip")
FOLDER = "厨房助手"  # zip 内顶层文件夹（解压即得一个整洁目录）

README = """══════════════════════════════════════════════════════
  厨房助手 V1.5（离线绿色版 · 免安装）
══════════════════════════════════════════════════════

【软件简介】
  厨房助手是一款家常菜谱浏览与烹饪指导软件，对应《厨房助手软件
  产品需求文档（PRD）V1.5》。V1.5 版内置 37 道菜谱，覆盖荤菜、
  素菜、小吃、主食、早餐、甜品、饮品七大分类（荤菜 16、素菜 12、
  小吃 1、主食 3、早餐 3、甜品 1、饮品 1）；点击任意菜品即可查看
  完整食材清单（调味料精确到克数与勺数）与图文分步做法。

【V1.5 新增：本地离线账户】
  · 注册登录：首次打开先见登录页，可“去注册”创建账户（用户名
    2-20 字符、密码 6-20 位需含字母和数字），也可“游客浏览”；
  · 登录态保持：登录后重开软件自动登录，无需重复输入；
  · 多账户隔离：每人有自己的自定义菜谱（右下角账户菜单可修改
    密码 / 退出登录），内置菜谱对所有账户一致；
  · 游客可浏览全部内置菜谱，点“添加菜品/菜品管理”时会引导
    登录（不强制）；
  · 老用户升级：V1.4 时期录入的自定义菜谱，在你首次注册并登录
    后自动归属你的账户，数据不丢失；
  · 账户与个人菜谱仅存在本机（不联网、不上传），密码以加盐哈希
    保存，绝不明文存储。

【V1.4 功能：菜品管理】
  在任意菜品详情页底部有“菜品管理”区：
  · 修改分类：下拉框选好新分类后点“修改分类”；
  · 删除菜品：点“删除该菜品”→再点“确认删除”（二次确认）；
  · 找回菜品：误删内置菜品后，点“恢复已删除的内置菜品”即可
    全部找回（自定义菜品删除后无法恢复）。

【安装与启动】（免安装，解压即用）
  1. 将本压缩包解压到电脑任意位置（无需管理员权限、无需联网）。
  2. 双击「厨房助手.html」即可启动——浏览器（Edge / Chrome /
     Firefox / Safari 均可）会以软件界面样式打开。
     Windows 用户也可双击「启动厨房助手.bat」一键启动。
     macOS / Linux 用户可运行「启动厨房助手.sh」或直接双击 html。
  3. 本软件为绿色单文件应用：不写注册表、不装驱动、不联网；
     删除文件夹即完成“卸载”。

【桌面快捷方式】
  Windows：右键「厨房助手.html」→ 发送到 → 桌面快捷方式。
  macOS：把「厨房助手.html」拖到 Dock 中的浏览器图标上即可。

【数据存放与隐私】
  账户（密码加盐哈希后保存）、自定义菜谱、对内置菜谱的删除/
  分类修改，都保存在本机浏览器的本地存储中：刷新、重开浏览器
  不会丢失；但“清除浏览器缓存/Cookie”会连同删除账户与个人菜谱
  （内置菜谱会恢复默认），重要菜谱请自行留底。换设备或卸载重
  装后账户与个人菜谱不迁移、无法找回。

【常见问题】
  Q：双击 html 打开的是记事本/一堆代码？
  A：右键该文件 → 打开方式 → 选择 Edge / Chrome / Firefox，
     并勾选“始终使用此应用打开”。

  Q：想换一台电脑使用？
  A：整个文件夹拷贝过去即可，U 盘也能直接运行；但账户与个人
     菜谱仅存于原电脑，不会随文件迁移。

  Q：手机/平板能用吗？
  A：可以把「厨房助手.html」发送到手机用浏览器打开；本版界面
     以桌面分栏为主，窄屏下左右栏会压缩，建议横屏使用（安卓版
     有专门 APK，见安卓安装包）。

  Q：忘记密码怎么办？
  A：本地离线账户无法找回密码。可清除浏览器本地存储后重新注
     册（会连同清除该账户下的自定义菜谱，请谨慎）。

【版本信息】
  V1.5 · 依据《厨房助手软件产品需求文档（PRD）V1.5》开发
  V1.5 更新：新增本地离线账户体系（注册/登录/登录态保持/退出/
  修改密码/游客浏览/多账户数据隔离/历史菜谱自动归属）；文档版
  本号与软件版本号对齐。
  V1.4 更新：分类“面食”更名为“主食”；新增菜品管理功能。
  V1.3 更新：内置菜谱由 9 道扩至 37 道。
  功能：FR-01 菜谱浏览与检索 / FR-02 图文菜谱详情（调味料
  克数+勺数双量化）/ FR-03 菜谱切换 / FR-04 自定义菜谱上传
  / FR-05 七大分类导航 / FR-06 菜品管理（删除/改分类/找回）
  / FR-07 用户登录与账户管理。
"""

BAT = """@echo off
rem 启动厨房助手（用默认浏览器打开离线应用）
start "" "%~dp0厨房助手.html"
exit
"""

SH = """#!/bin/sh
# 启动厨房助手（macOS / Linux）
cd "$(dirname "$0")"
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "厨房助手.html"
else
  open "厨房助手.html"
fi
"""


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    if not os.path.isfile(SRC_HTML) or os.path.getsize(SRC_HTML) == 0:
        raise SystemExit("FATAL: app html missing")

    with zipfile.ZipFile(OUT_ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        zf.write(SRC_HTML, f"{FOLDER}/厨房助手.html")
        zf.writestr(f"{FOLDER}/使用说明.txt", README.encode("utf-8-sig"))
        zf.writestr(f"{FOLDER}/启动厨房助手.bat", BAT.encode("gbk"))
        # .sh：UTF-8 内容 + 可执行权限位
        info = zipfile.ZipInfo(f"{FOLDER}/启动厨房助手.sh")
        info.external_attr = (0o755 << 16) | 0o1000
        zf.writestr(info, SH.encode("utf-8"))

    # ── 校验 ──
    with zipfile.ZipFile(OUT_ZIP) as zf:
        names = zf.namelist()
        bad = zf.testzip()
        sizes = {n: zf.getinfo(n).file_size for n in names}
    print("zip entries:")
    for n in names:
        print(f"  {n}  {sizes[n]/1024:.0f} KB")
    if bad:
        raise SystemExit(f"FATAL: corrupt entry {bad}")

    # 解包回读：html 应与源文件字节一致
    testdir = "/tmp/render/ziptest"
    shutil.rmtree(testdir, ignore_errors=True)
    os.makedirs(testdir, exist_ok=True)
    with zipfile.ZipFile(OUT_ZIP) as zf:
        zf.extractall(testdir)
    extracted = os.path.join(testdir, FOLDER, "厨房助手.html")
    same = sha256(extracted) == sha256(SRC_HTML)
    bat_bytes = open(os.path.join(testdir, FOLDER, "启动厨房助手.bat"), "rb").read()
    bat_ok = bat_bytes.decode("gbk").strip().startswith("@echo off")

    print(f"extracted html identical to source: {same}")
    print(f"bat decodable as GBK and starts with @echo off: {bat_ok}")
    print(f"zip size: {os.path.getsize(OUT_ZIP)/1048576:.2f} MB")
    if not (same and bat_ok):
        raise SystemExit("FATAL: package verification failed")
    print("PACKAGE OK ->", OUT_ZIP)


if __name__ == "__main__":
    main()
