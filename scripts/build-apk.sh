#!/bin/bash
# build-apk.sh — 厨房助手 V2.0 安卓 APK 构建链（无 Gradle：aapt2 → ecj → d8 → zip → zipalign → apksigner）
# 环境变量可覆盖：SDK（Android SDK 根目录）、ECJ（ecj.jar 路径）
set -e

SDK="${SDK:-/home/z/android-sdk}"
ECJ="${ECJ:-/home/z/ecj.jar}"
BT="$SDK/build-tools/34.0.0"
AJAR="$SDK/platforms/android-34/android.jar"
PROJ="$(cd "$(dirname "$0")/../android_app" && pwd)"
OUT_APK="$PROJ/厨房助手V2.2.apk"

cd "$PROJ"
rm -rf build && mkdir -p build/gen build/obj build/dex

echo "== 1) aapt2 compile res =="
"$BT/aapt2" compile --dir res -o build/res.zip

echo "== 2) aapt2 link（manifest/assets/res → R.java）=="
"$BT/aapt2" link \
  -o build/unsigned.apk \
  --manifest AndroidManifest.xml \
  -I "$AJAR" \
  -A assets \
  --java build/gen \
  --min-sdk-version 21 \
  --target-sdk-version 34 \
  --version-code 20 \
  --version-name "2.2" \
  --auto-add-overlay \
  build/res.zip

echo "== 3) ecj 编译（R.java + MainActivity.java）=="
java -jar "$ECJ" -source 1.8 -target 1.8 -encoding UTF-8 \
  -nowarn \
  -classpath "$AJAR" \
  -d build/obj \
  build/gen/com/z/kitchenassistant/R.java \
  src/com/z/kitchenassistant/MainActivity.java

echo "== 4) d8 转 dex =="
find build/obj -name '*.class' | xargs "$BT/d8" --min-api 21 --lib "$AJAR" --output build/dex

echo "== 5) 注入 classes.dex =="
cd build/dex && zip -q -u "../unsigned.apk" classes.dex && cd "$PROJ"

echo "== 6) zipalign =="
"$BT/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk

echo "== 7) 签名（与 V1.5 同一密钥，支持覆盖升级）=="
KS="$PROJ/kitchen.keystore"
"$BT/apksigner" sign \
  --ks "$KS" \
  --ks-pass pass:kitchen123 --key-pass pass:kitchen123 \
  --out "$OUT_APK" \
  build/aligned.apk

echo "== 8) 验证 =="
"$BT/apksigner" verify --print-certs "$OUT_APK" | head -4
"$BT/aapt" dump badging "$OUT_APK" | grep -E "^(package|application-label|sdkVersion|targetSdkVersion|launchable-activity)" | head -6
echo "--- APK 内容 ---"
unzip -l "$OUT_APK" | grep -E "(classes.dex|assets/index.html|assets/static/images/placeholder|mipmap|resources.arsc|AndroidManifest)" | head -10
ls -lh "$OUT_APK" | cat
echo "APK OK -> $OUT_APK"
