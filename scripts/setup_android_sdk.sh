#!/bin/bash
# setup_android_sdk.sh — 重建安卓构建环境（沙箱回收后）：cmdline-tools + platform-34 + build-tools 34.0.0 + ecj
set -e
SDK=/home/z/android-sdk
mkdir -p "$SDK"
cd /tmp

echo "== 1) 下载并安装 cmdline-tools =="
curl -fsSL -o ct.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
rm -rf ct_extract && unzip -q ct.zip -d ct_extract
rm -rf "$SDK/cmdline-tools"
mkdir -p "$SDK/cmdline-tools"
mv ct_extract/cmdline-tools "$SDK/cmdline-tools/latest"

echo "== 2) sdkmanager 安装 platform-34 与 build-tools 34.0.0 =="
yes | "$SDK/cmdline-tools/latest/bin/sdkmanager" --sdk_root="$SDK" "platforms;android-34" "build-tools;34.0.0" >/tmp/sdkmgr.log 2>&1 || { tail -20 /tmp/sdkmgr.log; exit 1; }

echo "== 3) 下载 ecj 3.36.0（Eclipse 编译器，代替 javac）=="
curl -fsSL -o /home/z/ecj.jar https://repo1.maven.org/maven2/org/eclipse/jdt/ecj/3.36.0/ecj-3.36.0.jar

echo "== 4) 校验关键文件 =="
ls -la "$SDK/build-tools/34.0.0/aapt2" \
       "$SDK/build-tools/34.0.0/d8" \
       "$SDK/build-tools/34.0.0/zipalign" \
       "$SDK/build-tools/34.0.0/apksigner" \
       "$SDK/platforms/android-34/android.jar" \
       /home/z/ecj.jar
echo "SETUP OK"
