#!/bin/sh
# Chụp màn hình bằng Chrome headless. Dùng: sh tools/shot.sh <url> <out.png> <rộng> <cao> [ms chờ]
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
OUT="$(cd "$(dirname "$2")" && pwd -W)/$(basename "$2")"
"$CHROME" --headless=new --disable-gpu-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist \
  --user-data-dir="$(pwd -W)/.work/chrome-shot-$$" --hide-scrollbars --force-device-scale-factor=1 --window-size="$3,$4" --virtual-time-budget="${5:-25000}" \
  --screenshot="$OUT" "$1" 2>/dev/null
rm -rf ".work/chrome-shot-$$"
