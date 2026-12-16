#!/usr/bin/env bash
# Build the PULSE·脉冲 Android APK without Gradle: aapt2 + javac + d8 + apksigner.
# Reuses the Android SDK at ../.tools/android/sdk (build-tools 35.0.1 + platform 35).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WS="$ROOT/../.."
ANDROID_HOME="${ANDROID_HOME:-$WS/.tools/android/sdk}"
BUILD_TOOLS="${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.1}"
PLATFORM="${PLATFORM:-$ANDROID_HOME/platforms/android-35/android.jar}"
JAVAC="${JAVAC:-/snap/pycharm/161/jbr/bin/javac}"   # system JDKs here are JRE-only
KEYTOOL="${KEYTOOL:-/usr/lib/jvm/java-1.21.0-openjdk-amd64/bin/keytool}"
BUILD="$ROOT/build/manual"
DIST="$ROOT/dist"
# Version comes from package.json unless overridden with VERSION=x.y.z
if [[ -z "${VERSION:-}" ]]; then
  VERSION="$(python3 -c "import json;print(json.load(open('$ROOT/package.json'))['version'])")"
fi

# The plain-WebView wrapper lives in the repo's android-standalone dir;
# it replaces Capacitor's BridgeActivity so the APK has zero external deps.
SRC_DIR="$ROOT/android-standalone"

if [[ ! -x "$BUILD_TOOLS/aapt2" ]]; then echo "aapt2 missing under $BUILD_TOOLS" >&2; exit 1; fi
if [[ ! -f "$PLATFORM" ]]; then echo "android.jar missing at $PLATFORM" >&2; exit 1; fi
if [[ ! -d "$ROOT/dist" ]]; then echo "run 'npm run build' first (needs dist/)" >&2; exit 1; fi

rm -rf "$BUILD"
mkdir -p "$BUILD/assets" "$BUILD/classes" "$BUILD/dex" "$BUILD/gen" "$DIST"

cp -R "$ROOT/dist/." "$BUILD/assets/public/"

echo "[1/6] Compiling resources"
"$BUILD_TOOLS/aapt2" compile --dir "$SRC_DIR/res" -o "$BUILD/res.zip"

echo "[2/6] Linking APK resources and assets"
"$BUILD_TOOLS/aapt2" link \
  -o "$BUILD/unsigned.apk" \
  -I "$PLATFORM" \
  --manifest "$SRC_DIR/AndroidManifest.xml" \
  -R "$BUILD/res.zip" \
  -A "$BUILD/assets" \
  --java "$BUILD/gen" \
  --auto-add-overlay \
  --min-sdk-version 24 \
  --target-sdk-version 35 \
  --version-code "${VERSION//./}" \
  --version-name "$VERSION"

echo "[3/6] Compiling Java"
find "$SRC_DIR/java" "$BUILD/gen" -name '*.java' > "$BUILD/sources.txt"
"$JAVAC" --release 17 -classpath "$PLATFORM" -d "$BUILD/classes" @"$BUILD/sources.txt" 2>/dev/null

echo "[4/6] Dexing"
find "$BUILD/classes" -name '*.class' > "$BUILD/classes.txt"
"$BUILD_TOOLS/d8" --release --min-api 24 --lib "$PLATFORM" --output "$BUILD/dex" @"$BUILD/classes.txt"

echo "[5/6] Packaging"
cp "$BUILD/unsigned.apk" "$BUILD/with-dex.apk"
(cd "$BUILD/dex" && zip -q -u "$BUILD/with-dex.apk" classes.dex)
"$BUILD_TOOLS/zipalign" -f 4 "$BUILD/with-dex.apk" "$BUILD/aligned.apk"

echo "[6/6] Signing"
KEYSTORE="$ROOT/debug.keystore"
if [[ ! -f "$KEYSTORE" ]]; then
  "$KEYTOOL" -genkeypair \
    -keystore "$KEYSTORE" \
    -alias pulse \
    -storepass pulse123 \
    -keypass pulse123 \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=PULSE,O=Pulse,C=CN" >/dev/null 2>&1
fi
OUT="$DIST/pulse-$VERSION.apk"
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias pulse \
  --ks-pass pass:pulse123 \
  --key-pass pass:pulse123 \
  --out "$OUT" \
  "$BUILD/aligned.apk"
"$BUILD_TOOLS/apksigner" verify "$OUT"

echo "APK: $OUT"
ls -lh "$OUT"
