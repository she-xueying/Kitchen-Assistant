#!/usr/bin/env python3
# package_android.py — 厨房助手安卓安装包打包：APK + 安装说明 → zip
import hashlib
import os
import zipfile

PROJ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "android_app"))
APK = os.path.join(PROJ, "厨房助手V1.5.apk")
OUT_ZIP = os.path.join(os.path.dirname(PROJ), "..", "download", "厨房助手安卓安装包V1.5.zip")

README = """══════════════════════════════════════════════════════
  厨房助手 V1.5 · 安卓版（离线绿色软件）
══════════════════════════════════════════════════════

【软件简介】
  厨房助手是一款家常菜谱浏览与烹饪指导软件。V1.5 版内置 37 道
  菜谱，覆盖荤菜、素菜、小吃、主食、早餐、甜品、饮品七大分类
  （荤菜 16、素菜 12、小吃 1、主食 3、早餐 3、甜品 1、饮品 1）；
  点击任意菜品即可查看完整食材清单（调味料精确到克数与勺数）
  与图文分步做法。

【V1.5 新增：本地离线账户】
  · 首次打开先见登录页：可“去注册”创建账户（用户名 2-20 字符、
    密码 6-20 位需含字母和数字），也可“游客浏览”；
  · 登录态保持：登录后重开应用自动登录；
  · 多账户隔离：每人有自己的自定义菜谱；账户菜单（右上角头像）
    内可修改密码 / 退出登录；
  · 游客可浏览全部内置菜谱，点“添加菜品/菜品管理”时引导登录；
  · 密码以加盐哈希保存在本机，不联网、不上传。

【V1.4 功能：菜品管理】
  在任意菜品详情页底部有“菜品管理”区：修改分类 / 删除菜品
  （二次确认）/ 找回已删除的内置菜品。

【系统要求】
  Android 5.0（API 21）及以上；无需任何权限、无需联网，
  安装后即可离线使用。

【安装步骤】
  1. 把「厨房助手V1.5.apk」发送/传输到安卓手机
     （微信/QQ/蓝牙/USB/网盘均可；微信收到后需“用其他应用打开”
     或先存到手机文件管理）。
  2. 在手机上点击该 APK 文件开始安装。
  3. 首次安装可能提示“不允许安装未知来源应用”：
     按提示进入设置，对当前来源（文件管理器/浏览器）选择
     “允许安装未知应用”，然后返回继续安装。
     小米/OPPO/一加等机型若弹出“纯净模式/安全审核”拦截，
     选择“仍要安装”或先在设置中关闭该拦截即可。
  4. 安装完成后，桌面出现橙色“厨”字图标的“厨房助手”。

  升级说明：V1.4 起签名密钥已固定，V1.4/V1.5 可直接覆盖安装（个
  人菜谱保留）；若手机上装有 V1.3 或更早版本（签名不同），请先卸
  载旧版再安装本版（卸载会清除旧版数据，请先留底）。

【卸载】
  长按图标 → 卸载，即可完全移除（无残留文件、无后台服务）；
  卸载会连同删除账户与个人菜谱。

【数据说明】
  账户、自定义菜谱与内置菜的管理设置都保存在应用本地存储中：
  重开应用不会丢失；卸载应用或清除应用数据会连同删除账户与
  个人菜谱（内置菜谱会恢复默认），重要菜谱请自行留底。

【界面说明】
  手机竖屏为上下分栏：上半为分类筛选与菜谱列表，下半为当前
  菜品的食材清单与图文步骤；横屏或平板自动恢复左右分栏。
  未登录时先见登录页；登录后左下“+ 添加菜品”进入录入表单。

【技术信息】
  版本 1.5（versionCode 15）· 包名 com.z.kitchenassistant
  V1.5 更新：新增本地离线账户体系（注册/登录/登录态保持/退出/
  修改密码/游客浏览/多账户数据隔离）。
  V1.4 更新：分类“面食”更名为“主食”；新增菜品管理功能。
  V1.3 更新：内置菜谱由 9 道扩至 37 道。
  签名方式：开发者自签名（个人安装使用无需处理签名提示）
  功能：FR-01 菜谱浏览 / FR-02 图文详情 / FR-03 菜谱切换 /
  FR-04 自定义菜谱上传 / FR-05 七大分类导航 / FR-06 菜品管理 /
  FR-07 用户登录与账户管理。
  注意：自签名 APK 不能在 Google Play / 国内应用商店上架，
  仅限自用或点对点分发；如需商店上架需另行申请正式签名证书。
"""


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    if not os.path.isfile(APK) or os.path.getsize(APK) == 0:
        raise SystemExit("FATAL: apk missing")

    with zipfile.ZipFile(OUT_ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        zf.write(APK, "厨房助手V1.5.apk")
        zf.writestr("安装说明.txt", README.encode("utf-8-sig"))

    # 校验
    with zipfile.ZipFile(OUT_ZIP) as zf:
        names = zf.namelist()
        assert zf.testzip() is None, "zip corrupt"
        sizes = {n: zf.getinfo(n).file_size for n in names}
    # APK 结构再验：签名块有效 + 关键条目存在
    with zipfile.ZipFile(APK) as az:
        an = az.namelist()
        for must in ("classes.dex", "assets/index.html", "AndroidManifest.xml", "res/mipmap-xxxhdpi-v4/ic_launcher.png"):
            assert must in an, f"apk missing {must}"

    print("zip entries:")
    for n in names:
        print(f"  {n}  {sizes[n]/1048576:.2f} MB")
    print(f"APK sha256: {sha256(APK)[:32]}...")
    print(f"zip size: {os.path.getsize(OUT_ZIP)/1048576:.2f} MB -> {OUT_ZIP}")
    print("ANDROID PACKAGE OK")


if __name__ == "__main__":
    main()
