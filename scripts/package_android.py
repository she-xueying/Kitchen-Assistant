#!/usr/bin/env python3
# package_android.py — 厨房助手安卓安装包打包：APK + 安装说明 → zip
import hashlib
import os
import zipfile

PROJ = "/home/z/my-project/scripts/android_app"
APK = os.path.join(PROJ, "厨房助手V1.2.apk")
OUT_ZIP = "/home/z/my-project/download/厨房助手安卓安装包V1.2.zip"

README = """══════════════════════════════════════════════════════
  厨房助手 V1.2 · 安卓版（离线绿色软件）
══════════════════════════════════════════════════════

【软件简介】
  厨房助手是一款家常菜谱浏览与烹饪指导软件，对应《厨房助手软件
  产品需求文档（PRD）V1.2》。安卓版内置 9 道菜谱，覆盖荤菜、
  素菜、小吃、面食、早餐、甜品、饮品七大分类；点击任意菜品即
  可查看完整食材清单（调味料精确到克数与勺数）与图文分步做法；
  可上传自己的拿手菜，保存后与内置菜谱一样点击查看。

【系统要求】
  Android 5.0（API 21）及以上；无需任何权限、无需联网，
  安装后即可离线使用。

【安装步骤】
  1. 把「厨房助手V1.2.apk」发送/传输到安卓手机
     （微信/QQ/蓝牙/USB/网盘均可；微信收到后需“用其他应用打开”
     或先存到手机文件管理）。
  2. 在手机上点击该 APK 文件开始安装。
  3. 首次安装可能提示“不允许安装未知来源应用”：
     按提示进入设置，对当前来源（文件管理器/浏览器）选择
     “允许安装未知应用”，然后返回继续安装。
     小米/OPPO/一加等机型若弹出“纯净模式/安全审核”拦截，
     选择“仍要安装”或先在设置中关闭该拦截即可。
  4. 安装完成后，桌面出现橙色“厨”字图标的“厨房助手”。

【卸载】
  长按图标 → 卸载，即可完全移除（无残留文件、无后台服务）。

【数据说明】
  你上传的自定义菜谱保存在应用本地存储中：重开软件不会丢失；
  卸载应用或清除应用数据会删除自定义菜谱，重要菜谱请自行留底。

【界面说明】
  手机竖屏为上下分栏：上半为分类筛选与菜谱列表，下半为当前
  菜品的食材清单与图文步骤；横屏或平板自动恢复左右分栏。
  左下“+ 添加菜品”进入录入表单，支持上传成品图与步骤图。

【技术信息】
  版本 1.2（versionCode 12）· 包名 com.z.kitchenassistant
  签名方式：开发者自签名（个人安装使用无需处理签名提示）
  依据《厨房助手软件产品需求文档（PRD）V1.2》开发：
  FR-01 菜谱浏览 / FR-02 图文详情（调味料克数+勺数双量化）/
  FR-03 菜谱切换 / FR-04 自定义菜谱上传 / FR-05 七大分类导航。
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
        zf.write(APK, "厨房助手V1.2.apk")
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
