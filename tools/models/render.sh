#!/bin/sh
# Chụp ảnh xoay 1 model. Cần máy chủ tĩnh ở gốc NoelWeb (python -m http.server 5320).
# Dùng: sh tools/models/render.sh "<query>" <out.webp> [quality]
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
TMP=".work/dump-$$.html"
"$CHROME" --headless=new --disable-gpu-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist \
  --user-data-dir="$(pwd)/.work/chrome-$$" --virtual-time-budget=60000 --dump-dom "http://localhost:5320/tools/models/render.html?$1" > "$TMP" 2>/dev/null
python tools/models/sheet.py "$TMP" "$2" "${3:-82}"
rm -rf "$TMP" ".work/chrome-$$"
