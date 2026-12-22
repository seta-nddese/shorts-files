# スキンパック（統合版マイクラ .mcpack）と見本の画像を作る。先に make.py を動かして png/ に入れておく
import json,zipfile,uuid,os,glob,sys
from PIL import Image,ImageDraw,ImageFont
from view import render
H=os.path.dirname(os.path.abspath(__file__)); K='KisekaeSkins'
L=[('00','uniform','制服（元のスキン）','School Uniform (Original)'),('01','yukata','浴衣','Yukata'),('02','winter','冬コート','Winter Coat'),('03','santa','クリスマス','Christmas'),('04','furisode','お正月の振袖','New Year Kimono'),('05','spring','春の花かんむり','Spring Flower Crown'),('06','autumn','秋のベレー帽','Autumn Beret'),('07','witch','ハロウィンの魔女','Halloween Witch'),('08','pajama','もこもこパジャマ','Fluffy Pajamas')]
f={n:glob.glob(f'{H}/png/{n}_*.png')[0] for n,*_ in L}
U=lambda s:str(uuid.uuid5(uuid.NAMESPACE_URL,'kisekae-skins/'+s)); V=[1,0,0]     # 直して配り直すときは V を上げる（uuid は変えない）
man={"format_version":1,"header":{"name":"着せかえスキンパック","description":"制服の女の子の着せかえ 9着","uuid":U('header'),"version":V},"modules":[{"type":"skin_pack","uuid":U('module'),"version":V}]}
sk={"serialize_name":K,"localization_name":K,"skins":[{"localization_name":k,"geometry":"geometry.humanoid.customSlim","texture":k+".png","type":"free"} for _,k,_,_ in L]}
lang=lambda i,t:'\n'.join([f'skinpack.{K}={t}']+[f'skin.{K}.{x[1]}={x[i]}' for x in L])+'\n'
out=f'{H}/kisekae_skins.mcpack'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json',json.dumps(man,ensure_ascii=False,indent=2)); z.writestr('skins.json',json.dumps(sk,indent=2))
    z.writestr('texts/en_US.lang',lang(3,'Dress-Up Skin Pack')); z.writestr('texts/ja_JP.lang',lang(2,'着せかえスキンパック')); z.writestr('texts/languages.json',json.dumps(["en_US","ja_JP"]))
    for n,k,*_ in L: z.write(f[n],k+'.png')
# 開き直して確かめる
z=zipfile.ZipFile(out); assert z.testzip() is None; m=json.loads(z.read('manifest.json')); s=json.loads(z.read('skins.json')); names=z.namelist(); print(names)
assert m['header']['uuid']!=m['modules'][0]['uuid'] and s['serialize_name']==s['localization_name']
for q in ('en_US','ja_JP'):
    d=dict(l.split('=',1) for l in z.read(f'texts/{q}.lang').decode().split('\n') if l); assert f"skinpack.{s['localization_name']}" in d
    for x in s['skins']: assert f"skin.{s['localization_name']}.{x['localization_name']}" in d and x['texture'] in names
for x in s['skins']: i=Image.open(z.open(x['texture'])); assert i.size==(64,64) and i.mode=='RGBA'
print('検査ずみ',len(s['skins']),'着',os.path.getsize(out),'バイト')
F=ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',34); cw,ch=660,560; S=Image.new('RGB',(cw*3,ch*3),(232,236,242)); d=ImageDraw.Draw(S)
for i,(n,k,j,_) in enumerate(L):
    im=Image.open(f[n]); x,y=i%3*cw,i//3*ch
    for a,yaw in enumerate((28,208)): S.paste(render(im,yaw,S=13.5,W=325,H=490),(x+4+a*325,y+4))
    w=d.textlength(j,font=F); d.rectangle((x,y+498,x+cw,y+ch),fill=(255,255,255)); d.text((x+(cw-w)/2,y+510),j,fill=(60,60,70),font=F); d.rectangle((x,y,x+cw-1,y+ch-1),outline=(255,255,255),width=4)
S.save(f'{H}/見本.png')
