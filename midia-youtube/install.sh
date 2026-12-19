#!/usr/bin/env bash
set -e

echo "=== Instalando dependencias para baixar video do YouTube ==="

if command -v pkg >/dev/null 2>&1; then
  # Termux (Android)
  pkg update -y && pkg install -y python nodejs ffmpeg
  python -m pip install -U yt-dlp
elif command -v apt-get >/dev/null 2>&1; then
  # Debian / Ubuntu
  sudo apt-get update && sudo apt-get install -y python3 python3-pip nodejs ffmpeg
  python3 -m pip install -U --break-system-packages yt-dlp || python3 -m pip install -U yt-dlp
elif command -v brew >/dev/null 2>&1; then
  # macOS
  brew install yt-dlp ffmpeg node
else
  echo "Instale manualmente: Node.js 18+, ffmpeg e yt-dlp."
  exit 1
fi

echo "Verificacao:"
node -v
ffmpeg -version | head -n 1
yt-dlp --version
