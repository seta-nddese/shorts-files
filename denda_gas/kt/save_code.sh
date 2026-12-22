#!/bin/bash
# 3Dのプログラムの控えを shorts-files に置く
D=/home/user/shorts-files/denda_gas; A=/home/user/youtube; mkdir -p $D/src $D/kt $D/tools
cp -r $A/anim/src/tk $A/anim/src/gas $D/src/; cp $A/anim/src/Root.tsx $D/src/; cp $A/kt/*.py $A/kt/{save_code,gasfinish,thfinish}.sh $D/kt/; cp $A/anim/{gstills.mjs,gshots.sh,gfull.sh,gren.sh,tfull.sh,tstep.sh,sheet.py,clipsheet.py} $D/tools/
