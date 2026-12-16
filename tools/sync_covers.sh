#!/bin/bash
# 1) covers/ 里新合成的 1920×1080 封面 → content/covers/
# 2) content/covers/ 全部原图 → 压成 1024×576（quality 58）放入 src/assets/covers，供网页内置（避免单文件构建 OOM）
mkdir -p content/covers src/assets/covers
for f in covers/*.jpg; do [ -e "$f" ] && cp -f "$f" content/covers/"$(basename "$f")"; done
for f in content/covers/*.jpg; do convert "$f" -resize 1024x576 -quality 58 -sampling-factor 4:2:0 -strip src/assets/covers/"$(basename "$f")"; done
