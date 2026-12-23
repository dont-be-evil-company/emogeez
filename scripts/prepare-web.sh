#!/usr/bin/env bash

# Exit immediately if a command exits with a non-zero status.
set -euo pipefail

SCRIPTDIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" &> /dev/null && pwd)
cd "$SCRIPTDIR/.." || exit 1

IMAGEMAGICK_FOUND=false
IMAGEMAGICK_VERSION="nok"

# Newer versions of ImageMagick use the 'magick' command
if command -v magick &> /dev/null
then
  IMAGEMAGICK_FOUND=true
  IMAGEMAGICK_VERSION="ok"
else
  # Older versions of ImageMagick use the 'convert' command
  if command -v convert &> /dev/null
  then
    IMAGEMAGICK_FOUND=true
    IMAGEMAGICK_VERSION="nok"
  fi
fi

# Check if ImageMagick is found
if ! $IMAGEMAGICK_FOUND
then
    echo "ImageMagick could not be found, please install it to proceed."
    exit 1
fi

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null
then
    echo "pnpm could not be found, please install it to proceed."
    exit 1
fi

mkdir -p ./web/static/assets

if [ "$IMAGEMAGICK_VERSION" = "ok" ]; then
  magick ./assets/logo.png -resize 64x64 ./web/static/favicon.ico
  magick ./assets/logo.png -resize 256x256 ./web/static/favicon.png
  magick ./assets/logo.png -resize 180x180 ./web/static/apple-touch-icon.png
  magick ./assets/logo.png -resize 512x512 ./web/static/assets/icon512_rounded.png
  magick ./assets/logo.png -resize 400x400 -background '#ffd93b' -gravity center -extent 512x512 ./web/static/assets/icon512_maskable.png
else
  convert ./assets/logo.png -resize 64x64 ./web/static/favicon.ico
  convert ./assets/logo.png -resize 256x256 ./web/static/favicon.png
  convert ./assets/logo.png -resize 180x180 ./web/static/apple-touch-icon.png
  convert ./assets/logo.png -resize 512x512 ./web/static/assets/icon512_rounded.png
  convert ./assets/logo.png -resize 400x400 -background '#ffd93b' -gravity center -extent 512x512 ./web/static/assets/icon512_maskable.png
fi

cp ./assets/logo.svg ./assets/logo.png ./web/static/

# build web
cd web || exit 1
pnpm install || exit 1
