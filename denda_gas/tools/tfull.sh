#!/bin/bash
# 雷の本編の好きなコマを試し絵に：tfull.sh 出力フォルダ 倍率 コマ...
O=$1; SC=$2; shift 2; J=(); for f in "$@"; do J+=("f$(printf %04d $f)|$f|{\"q\":${Q:-0.4}}"); done
cd /home/user/youtube/anim && timeout 900 node gstills.mjs $O $SC TkThunder "${J[@]}"
