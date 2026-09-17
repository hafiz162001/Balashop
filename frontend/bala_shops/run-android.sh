#!/usr/bin/env bash
set -e

echo "🚀 Building and installing Bala Shops to Android device..."
./gradlew :app:androidApp:installDebug

echo "📱 Launching MainActivity..."
adb shell am start -n com.dwd.balashops/.MainActivity

echo "✅ App running! Showing logs (Press Ctrl+C to stop logs):"
adb logcat -c
adb logcat --pid=$(adb shell pidof -s com.dwd.balashops) 2>/dev/null || adb logcat | grep --line-buffered "com.dwd.balashops"
