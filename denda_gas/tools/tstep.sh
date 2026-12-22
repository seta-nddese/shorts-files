#!/bin/bash
# 雷の本編を間引いて描く（1回開いて続けて描くので速い）：STEP=15 tstep.sh 出力フォルダ "a-b" ...  → f0000.jpg の名前でそろう
O=$1; shift; ST=${STEP:-15}; mkdir -p $O; cd /home/user/youtube/anim; npx remotion bundle src/index.ts --out-dir=$O/bundle --log=error >/dev/null
one(){ r=$1; d=$O/s_$r; t=$(date +%s); npx remotion render $O/bundle TkThunder $d --sequence --image-format=jpeg --frames=$r --every-nth-frame=$ST --props="{\"q\":${Q:-0.4}}" --concurrency=1 --gl=angle --muted --timeout=400000 --scale=${SC:-0.33333333} > $O/$r.log 2>&1; c=$?; i=0; for x in $(ls $d/*.jp*g 2>/dev/null | sort); do mv $x $O/f$(printf %04d $((${r%-*}+i*ST))).jpg; i=$((i+1)); done; echo "$r 終了 $c $(( $(date +%s)-t ))秒 $i枚"; }
export -f one; export O ST Q SC; printf '%s\n' "$@" | xargs -P ${N:-3} -I{} bash -c 'one {}'
