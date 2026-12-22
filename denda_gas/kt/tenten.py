# 字幕の帯を全部ならべて、縁取りのとがりで出る黒い点を目でさがす：tenten.py 動画 出力.jpg
# （自動で数える形は、本物を逃して背景を拾ったので、やめた。約10秒でできる）
import sys,subprocess,json,numpy as np
from PIL import Image,ImageDraw,ImageFont
v,out=sys.argv[1:3]; d=open('/home/user/youtube/anim/src/gas/data.ts').read(); j=json.loads(d[d.index('['):d.rindex(']')+1])
fr=sorted({x['start']+(c['a']+c['b'])//2 for x in j for l in x['lines'] for c in l['caps']})
raw=subprocess.run(['ffmpeg','-loglevel','error','-i',v,'-vf',"select='"+'+'.join(f'eq(n,{f})' for f in fr)+"',crop=900:150:90:1295,format=rgb24",'-fps_mode','passthrough','-f','rawvideo','-'],capture_output=True).stdout
A=np.frombuffer(raw,np.uint8).reshape(-1,150,900,3); assert len(A)==len(fr)
S=Image.new('RGB',(1800,150*((len(fr)+1)//2))); D=ImageDraw.Draw(S); L=ImageFont.load_default(20)
for i,f in enumerate(fr):
    x,y=i%2*900,i//2*150; S.paste(Image.fromarray(A[i]),(x,y)); D.text((x+4,y+2),str(f),fill='red',font=L,stroke_width=2,stroke_fill='white')
S.save(out,quality=92); print('字幕',len(fr),'個を並べた')
