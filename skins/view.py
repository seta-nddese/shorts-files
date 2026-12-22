import sys
import numpy as np
from PIL import Image
# スキンを立体の絵にする（前ななめ・後ろななめ）。普通の正射影で面ごとに描く
def boxes(slim):
    a=3 if slim else 4
    # 名前, 大きさ(w,h,d), 位置(左下手前: x,y,z), 内側uv, 外側uv
    return [('head',(8,8,8),(-4,24,-4),(0,0),(32,0),.5),('body',(8,12,4),(-4,12,-2),(16,16),(16,32),.25),
            ('ra',(a,12,4),(-4-a,12,-2),(40,16),(40,32),.25),('la',(a,12,4),(4,12,-2),(32,48),(48,48),.25),
            ('rl',(4,12,4),(-4,0,-2),(0,16),(0,32),.25),('ll',(4,12,4),(0,0,-2),(16,48),(0,48),.25)]
def faces(sz,pos,uv,g):
    w,h,d=sz;x,y,z=pos;u,v=uv
    X0,X1,Y0,Y1,Z0,Z1=x-g,x+w+g,y-g,y+h+g,z-g,z+d+g
    # 正面は-z、体の右は-x。(左上,横ベクトル,縦ベクトル,uv,幅,高さ,法線)
    return [((X0,Y1,Z0),(X1-X0,0,0),(0,Y0-Y1,0),(u+d,v+d),w,h,(0,0,-1)),
            ((X1,Y1,Z1),(X0-X1,0,0),(0,Y0-Y1,0),(u+2*d+w,v+d),w,h,(0,0,1)),
            ((X0,Y1,Z1),(0,0,Z0-Z1),(0,Y0-Y1,0),(u,v+d),d,h,(-1,0,0)),
            ((X1,Y1,Z0),(0,0,Z1-Z0),(0,Y0-Y1,0),(u+d+w,v+d),d,h,(1,0,0)),
            ((X0,Y1,Z1),(X1-X0,0,0),(0,0,Z0-Z1),(u+d,v),w,d,(0,1,0)),
            ((X0,Y0,Z1),(X1-X0,0,0),(0,0,Z0-Z1),(u+d+w,v),w,d,(0,-1,0))]
def render(im,yaw,pitch=12,S=10,slim=True,W=300,H=420,outer=True):
    A=np.array(im.convert('RGBA')); cy,sy=np.cos(np.radians(yaw)),np.sin(np.radians(yaw)); cp,sp=np.cos(np.radians(pitch)),np.sin(np.radians(pitch))
    R=np.array([[1,0,0],[0,cp,sp],[0,-sp,cp]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])
    col=np.zeros((H,W,3));col[:]=(232,236,242);zb=np.full((H,W),1e9)
    for layer in (0,1):
        if layer and not outer: break
        for n,sz,pos,uv,uv2,g in boxes(slim):
            for o,a,b,(u,v),nw,nh,nn in faces(sz,pos,uv2 if layer else uv,g if layer else 0):
                N=R@np.array(nn,float)
                if N[2]>=0 and not layer: continue
                o2=R@(np.array(o,float)-[0,16,0]);a2=R@np.array(a,float);b2=R@np.array(b,float)
                M=np.array([[a2[0],b2[0]],[a2[1],b2[1]]]);
                if abs(np.linalg.det(M))<1e-6: continue
                Mi=np.linalg.inv(M); P=np.array([o2,o2+a2,o2+b2,o2+a2+b2]); px=W/2+P[:,0]*S;py=H/2-P[:,1]*S
                x0,x1,y0,y1=[int(t) for t in (max(0,px.min()-1),min(W,px.max()+2),max(0,py.min()-1),min(H,py.max()+2))]
                yy,xx=np.mgrid[y0:y1,x0:x1]; qx=(xx+.5-W/2)/S-o2[0]; qy=(H/2-yy-.5)/S-o2[1]
                s=Mi[0,0]*qx+Mi[0,1]*qy;t=Mi[1,0]*qx+Mi[1,1]*qy; ok=(s>=0)&(s<1)&(t>=0)&(t<1)
                z=o2[2]+s*a2[2]+t*b2[2]; tx=np.clip((s*nw).astype(int),0,nw-1)+u;ty=np.clip((t*nh).astype(int),0,nh-1)+v
                c=A[np.clip(ty,0,63),np.clip(tx,0,63)]; al=(c[...,3]>127) if layer else np.ones_like(ok)
                sh=1.0 if nn[1]>0 else (.96 if nn[2] else .86); m=ok&al&(z<zb[y0:y1,x0:x1])
                col[y0:y1,x0:x1][m]=(c[...,:3]*sh)[m]; zb[y0:y1,x0:x1][m]=z[m]
    return Image.fromarray(col.clip(0,255).astype(np.uint8))
def pair(im,slim=True):
    S=Image.new('RGB',(600,420)); S.paste(render(im,28,slim=slim),(0,0)); S.paste(render(im,180+28,slim=slim),(300,0)); return S
if __name__=='__main__':
    im=Image.open('orig.png').convert('RGBA'); print(im.size); A=np.array(im)
    print('細腕の判定（右腕の54,20〜 の透明）',A[20:32,54:56,3].min(),A[20:32,54:56,3].max(),'左腕',A[52:64,46:48,3].max())
    bg=Image.new('RGBA',(64,64),(120,160,120,255)); 
    for y in range(64):
        for x in range(64):
            if (x+y)%2: bg.putpixel((x,y),(140,175,140,255))
    bg.alpha_composite(im); big=bg.resize((1280,1280),0).convert('RGB')
    S=Image.new('RGB',(1900,1280),'white'); S.paste(big,(0,0)); S.paste(render(im,0,0),(1290,0));S.paste(render(im,180,0),(1590,0)); S.paste(pair(im),(1290,430)); S.paste(render(im,0,0,outer=False),(1290,858)); S.paste(render(im,180,0,outer=False),(1590,858)); S.save('orig_view.png')
    for nm,(x,y,w,h) in dict(head=(8,8,8,8),hat=(40,8,8,8),body=(20,20,8,12),jacket=(20,36,8,12),rarm=(44,20,4,12),rl=(4,20,4,12),ll=(20,52,4,12)).items():
        print(nm); [print('  ',' '.join('%02x%02x%02x'%tuple(p[:3]) if p[3] else '......' for p in r)) for r in A[y:y+h,x:x+w]]
