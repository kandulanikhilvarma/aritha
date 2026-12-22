#!/usr/bin/env bash
# Renders every picture on the site. Slow on a laptop; it skips frames that already exist.
# BLENDER=/path/to/blender OUT=/tmp/aritha FONT=/path/to/anek.ttf bash art/render.sh
set -e
B="${BLENDER:-blender}"; O="${OUT:-art/out}"; T="${THREADS:-6}"
mkdir -p "$O/wide" "$O/tall" "$O/loop" "$O/still"
[ -f "$O/still/shelf.png" ] || "$B" -b -t "$T" --python art/shelf.py -- "$O/still/shelf.png" 2200 825 56
"$B" -b -t "$T" --python art/field.py -- "$O/wide" 1920 1080 40 0 0
"$B" -b -t "$T" --python art/field.py -- "$O/tall" 960 1500 40 0 0 portrait
"$B" -b -t "$T" --python art/field.py -- "$O/loop" 1152 648 32 0 0
"$B" -b -t "$T" --python art/field.py -- "$O/loop" 1152 648 14 1 59 border
python art/pictures.py "$O" "$FONT"
python art/blend_loop.py "$O" "$O/blend"
"$B" -b --python art/loop.py -- "$O/blend" site/img/field.mp4
echo RENDERS COMPLETE
