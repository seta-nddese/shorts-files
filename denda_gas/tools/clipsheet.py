# できた動画を5コマおきに並べる：clipsheet.py フォルダ 開始コマ...
import sys,subprocess,glob,os,shutil
from PIL import Image,ImageDraw,ImageFont
d=sys.argv[1]; F=ImageFont.load_default(20)
for a in sys.argv[2:]:
    n0=int(a); t=f'{d}/fr_{n0}'; shutil.rmtree(t,ignore_errors=True); os.makedirs(t)
    subprocess.run(['ffmpeg','-loglevel','error','-i',f'{d}/p_{n0:05d}.mp4','-vf',"select='not(mod(n,5))',scale=240:-1",'-fps_mode','passthrough',f'{t}/%03d.png'],check=True)
    ps=sorted(glob.glob(t+'/*.png')); n=13; w,h=Image.open(ps[0]).size; S=Image.new('RGB',(w*n,h*((len(ps)+n-1)//n))); D=ImageDraw.Draw(S)
    for i,p in enumerate(ps):
        x,y=i%n*w,i//n*h; S.paste(Image.open(p),(x,y)); D.text((x+3,y+2),str(n0+i*5),fill='yellow',font=F,stroke_width=2,stroke_fill='black')
    S.save(f'{d}/s_{n0}.jpg',quality=86); shutil.rmtree(t)
