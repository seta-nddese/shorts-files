#!/bin/bash
# 本番の書き出し：gren.sh 出力フォルダ 画質 同時に走らせる数 "a-b" ...（場面ごとに p_開始コマ.mp4）
O=$1; Q=$2; N=$3; shift 3; mkdir -p $O; cd /home/user/youtube/anim
npx remotion bundle src/index.ts --out-dir=$O/bundle --log=error >/dev/null
one(){ r=$1; npx remotion render $O/bundle ${COMP:-Gas} $O/tmp_$r.mp4 --frames=$r --props="{\"q\":$Q}" --concurrency=1 --gl=angle --muted --timeout=400000 --crf=16 --scale=${SCALE:-1} > $O/p_$r.log 2>&1; c=$?; [ $c = 0 ] && mv $O/tmp_$r.mp4 $O/p_$(printf %05d ${r%-*}).mp4; echo "$r 終了 $c" >> $O/done.log; }
export -f one; export O Q SCALE COMP; printf '%s\n' "$@" | xargs -P $N -I{} bash -c 'one {}'
