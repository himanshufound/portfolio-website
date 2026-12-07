#!/bin/sh
set -eu
slug="$1"; video="$2"; time="${3:-1.5}"
case "$slug" in *[!a-z0-9-]*|'') exit 2;; esac
mkdir -p images/resources
ffmpeg -hide_banner -loglevel error -y -ss "$time" -i "$video" -frames:v 1 -vf 'scale=360:-2' -c:v mjpeg -q:v 5 "images/resources/$slug.jpg"
