#!/bin/sh
# Chụp màn hình bằng Chrome headless. Dùng: sh tools/shot.sh <url> <out.png> <rộng> <cao> [ms chờ]
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
"$CHROME" --headless=new --disable-gpu-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist \
  --hide-scrollbars --force-device-scale-factor=1 --window-size="$3,$4" --virtual-time-budget="${5:-25000}" \
  --screenshot="$2" "$1" 2>/dev/null
