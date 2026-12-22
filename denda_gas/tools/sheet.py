# 試し絵を名前つきで並べる：python3 sheet.py フォルダ 出力.jpg 1行の数 名前...
import sys,os
from PIL import Image,ImageDraw,ImageFont
d,o,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); ns=sys.argv[4:] or sorted(x[:-4] for x in os.listdir(d) if x.endswith('.png'))
ims=[(x,Image.open(f'{d}/{x}.png').convert('RGB')) for x in ns if os.path.exists(f'{d}/{x}.png')]
w,h=ims[0][1].size; r=(len(ims)+n-1)//n; S=Image.new('RGB',(w*n,h*r)); D=ImageDraw.Draw(S); F=ImageFont.load_default(26)
for i,(x,im) in enumerate(ims): S.paste(im.resize((w,h)),(i%n*w,i//n*h)); D.text((i%n*w+6,i//n*h+4),x,fill='yellow',font=F,stroke_width=3,stroke_fill='black')
S.save(o,quality=88)
