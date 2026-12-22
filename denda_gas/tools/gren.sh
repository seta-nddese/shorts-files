#!/bin/bash
# 本番の書き出し：gren.sh 出力フォルダ 画質 "a-b" ...（同時に走らせる数＝範囲の数）
O=$1; Q=$2; shift 2; mkdir -p $O; cd /home/user/youtube/anim
[ -n "$BUNDLE" ] || { BUNDLE=$O/bundle; npx remotion bundle src/index.ts --out-dir=$BUNDLE --log=error >/dev/null; }
for r in "$@"; do (npx remotion render $BUNDLE Gas $O/p_$(printf %05d ${r%-*}).mp4 --frames=$r --props="{\"q\":$Q}" --concurrency=1 --gl=angle --muted --timeout=120000 --crf=16 --scale=${SCALE:-1} > $O/p_$r.log 2>&1; echo "$r 終了 $?" >> $O/done.log) & done; wait
