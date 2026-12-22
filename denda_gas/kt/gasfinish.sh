#!/bin/bash
# 仕上げ：gasfinish.sh 書き出しフォルダ 版の名前（例 全部版1）
D=$1; N=$2; R=/home/user/shorts-files/reports; O="$R/電田計_ガス_$N.mp4"; cd $D
ls p_*.mp4 | sort | sed "s/^/file '/; s/$/'/" > l.txt; ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -c copy v.mp4
python3 /home/user/youtube/kt/gasaudio.py $D/a.wav
ffmpeg -y -loglevel error -i v.mp4 -i a.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$O"
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration -of csv=p=0 "$O"; ls -la "$O"
# 測る仕事と比較画像は同時に走らせる
(echo "[黒い所・止まった所]"; ffmpeg -hide_banner -i "$O" -vf "blackdetect=d=0.1:pix_th=0.05,freezedetect=n=0.0005:d=0.7" -an -f null - 2>&1 | grep -oE "black_start.*|freeze_(start|duration).*") &
ffmpeg -hide_banner -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2 &
# 手本と並べる（上の段は前に作った比較画像の手本をそのまま使う）
python3 - "$O" "$R" "$N" <<'P'
import sys,subprocess,os
from PIL import Image,ImageDraw,ImageFont
o,r,n=sys.argv[1:]; old=[x for x in os.listdir(r) if x.endswith('全部版2_手本と比較.jpg') and 'ガス' not in x][0]
top=Image.open(f'{r}/{old}').convert('RGB'); top=top.crop((0,0,1620,522)); w,h=270,480; S=Image.new('RGB',(1620,522+38+h),'white'); S.paste(top,(0,0))
D=ImageDraw.Draw(S); D.text((10,526),f'下：今回（ガス {n}）',fill='black',font=ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',28))
for i,f in enumerate([4,349,690,945,1276,1384]):
    t=f'/tmp/_c{i}.png'; subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(f/30),'-i',o,'-frames:v','1','-vf',f'scale={w}:{h}',t],check=True); S.paste(Image.open(t),(i*w,560)); os.remove(t)
S.save(f'{r}/電田計_ガス_{n}_手本と比較.jpg',quality=90)
P
wait
