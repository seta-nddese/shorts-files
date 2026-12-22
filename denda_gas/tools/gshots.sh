#!/bin/bash
# 使い方：gshots.sh 出力フォルダ 倍率 画質 "カット:コマ[:mode]"...
O=$1; SC=$2; Q=$3; shift 3; J=(); for a in "$@"; do IFS=: read s f m <<<"$a"; J+=("$s${f}|$f|{\"shot\":\"$s\",\"mode\":\"$m\",\"q\":$Q}"); done
cd /home/user/youtube/anim && timeout 900 node gstills.mjs $O $SC GasShot "${J[@]}"
