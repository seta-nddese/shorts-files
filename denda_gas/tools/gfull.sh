#!/bin/bash
# 本編の好きなコマを試し絵に：gfull.sh 出力フォルダ 倍率 画質 コマ...
O=$1; SC=$2; Q=$3; shift 3; J=(); for f in "$@"; do J+=("f$(printf %04d $f)|$f|{\"q\":$Q}"); done
cd /home/user/youtube/anim && timeout 900 node gstills.mjs $O $SC Gas "${J[@]}"
