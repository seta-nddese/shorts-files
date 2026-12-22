# 元のスキン（orig.png）から、着せかえ8着を png/ に描く。顔と髪は元のまま使う。python3 make.py → python3 pack.py
import numpy as np, random
from PIL import Image
O=np.array(Image.open('orig.png').convert('RGBA'))
hx=lambda s:np.array([int(s[i:i+2],16) for i in (0,2,4)],float)
SK='ffe6e0'
# 帯（右→前→左→後ろ）の左上と幅。L0=内側 L1=外側
ST={'body':((16,20),(16,36),(4,8,4,8)),'ra':((40,20),(40,36),(4,3,4,3)),'la':((32,52),(48,52),(4,3,4,3)),'rl':((0,20),(0,36),(4,4,4,4)),'ll':((16,52),(0,52),(4,4,4,4)),'head':((0,8),(32,8),(8,8,8,8))}
CAP={'body':8,'ra':3,'la':3,'rl':4,'ll':4,'head':8}
LG={'body':[[.94]*4,[1]*8,[.94]*4,[.97]*8],'ra':[[1]*4,[1,.98,.95],[.88]*4,[.93]*3],'rl':[[1]*4,[1,1,.96,.93],[.87]*4,[.92,.93,.95,.95]],'head':[[.96]*8,[1]*8,[.96]*8,[.97]*8]}
def shade(c,k):
    t=min(1,max(0,(1-k)/.15)); return c*(1-t)+c*np.array([.83,.80,.90])*t if k<1 else c+(255-c)*min(.3,(k-1)*2)
def mirror(row,w):
    a=[];i=0
    for q in w: a.append(row[i:i+q]);i+=q
    return a[2][::-1]+a[1][::-1]+a[0][::-1]+a[3][::-1]
class Skin:
    def __init__(s,name,hair='long'):
        s.n=name; s.A=O.copy(); s.r=random.Random(name); s.hair=hair
        for y0,y1 in ((16,32),(32,48),(48,64)): s.A[y0:y1]=0
        s.pal={'s':SK}
    def put(s,x,y,h,k=1,noise=.012):
        if h=='_': s.A[y,x]=0; return
        c=shade(hx(s.pal.get(h,h)) if len(h)<6 else hx(h),k+s.r.uniform(-noise,noise)); s.A[y,x,:3]=c.clip(0,255); s.A[y,x,3]=255
    def band(s,part,lay,r0,rows,flat=False):
        base=ST[part][lay]; w=ST[part][2]; tot=sum(w); src={'la':'ra','ll':'rl'}.get(part,part)
        lg=[v for f in LG[src] for v in f]
        if part in('la','ll'): lg=mirror(lg,w)
        for i,r in enumerate(rows):
            r=r.replace('|','').replace(' ',''); r=r*tot if len(r)==1 else r; assert len(r)==tot,(s.n,part,i,len(r),tot,r)
            for x,ch in enumerate(r):
                if ch!='.': s.put(base[0]+x,base[1]+r0+i,ch,1 if flat else lg[x]*(1-.004*(r0+i))*(.94 if src=='ra' and r0+i==5 and x%14 not in(1,2,9) else .92 if src=='ra' and r0+i==6 and x%14 in(3,4,5,10,11) else 1)*(.965 if src=='rl' and (x+r0+i)%5==0 else 1))
    def lr(s,part,lay,r0,rows):       # 右を描いて左右対称に
        w=ST['r'+part][2]; f=[]
        for r in rows:
            r=r.replace('|','').replace(' ',''); f.append(r*sum(w) if len(r)==1 else r)
        s.band('r'+part,lay,r0,f); s.band('l'+part,lay,r0,[mirror(r,w) for r in f])
    def cap(s,part,lay,which,rows):   # 上の面・下の面
        b=ST[part][lay]; d=8 if part=='head' else 4; w=CAP[part]; x0=b[0]+d+(w if which=='bot' else 0)
        rows=[rows]*d if isinstance(rows,str) else rows
        for i,r in enumerate(rows):
            r=r*w if len(r)==1 else r
            for x,ch in enumerate(r):
                if ch!='.': s.put(x0+x,b[1]-d+i,ch,1 if which=='top' else .9)
    def flower(s,part,lay,pts,shape='p'):
        b=ST[part][lay]; w=sum(ST[part][2])
        for x,y,c,m in pts:
            for dx,dy in ((0,0),(1,0),(-1,0),(0,1),(0,-1)) if shape=='p' else ((0,0),(1,0),(0,1),(1,1)):
                X,Y=(x+dx)%w,y+dy
                if 0<=Y<12 and s.A[b[1]+Y,b[0]+X,3]: s.put(b[0]+X,b[1]+Y,m if (dx,dy)==(0,0) else c)
    def longhair(s,over=False):       # 元の長い髪を服の上に戻す
        for y in range(12):
            for x in range(24):
                p=O[20+y,16+x].astype(int); back=x>=16; fr=4<=x<12
                h=(p[0]>235 and 30<p[0]-p[2]<116 and p[1]>180) or (back and y<=10 and p[0]>=p[2]) or (fr and x-4 in(1,6) and y in(7,8))
                if h:
                    s.A[20+y,16+x]=O[20+y,16+x]
                    if over and (fr or back or True) and s.A[36+y,16+x,3]: s.A[36+y,16+x]=O[20+y,16+x]
                if fr and x-4 in(1,6) and y in(7,8): s.put(16+x,20+y,'ffcdd5' if y==7 else 'ffb9c7')
                if back and y in(8,9) and x in(21,22) and O[20+y,16+x,0]<O[20+y,16+x,2]: s.put(16+x,20+y,'f3b2d2')
                q=O[36+y,16+x]
                if q[3] and (back or (fr and x-4 in(1,6) and y in(2,3))): s.A[36+y,16+x]=q
    def noribbon(s):                  # 後ろ頭のリボンを髪の色で消す
        for y in range(8,16):
            for x in range(24,32):
                if s.A[y,x,0]<140:
                    c=[O[yy,x] for yy in (8,15,14) if O[yy,x,0]>200]; k=(y-8)/7; s.A[y,x,:3]=(c[0][:3]*(1-k)+c[1][:3]*k) if len(c)>1 else c[0][:3]
        for y in range(8,16):
            for x in range(56,64):
                if s.A[y,x,3] and (s.A[y,x,0]<150 or (y,x) in ((12,61),(13,61))): s.A[y,x]=0   # 2つの点はリボンの影の残り（鼻に見える）
    def lowribbon(s):                 # 帽子の回：後ろ頭のリボンを、背中の髪へ付けかえる
        s.noribbon(); s.pal.update({'1':'8a0f1c','2':'5e0711'}); s.band('body',1,3,['.'*16+x for x in ['.11..11.','.112211.','.1.22.1.']],flat=True)
    def updo(s):                      # まとめ髪：後ろにおだんご、うなじ
        s.pal.update(h='ffe6b4',H='fff9d6',j='f6c68e',q='e6ab78',R='8a0f1c',r='5e0711')
        s.noribbon(); s.A[8:16,56:64]=0; s.A[0:8,48:56]=0
        s.band('head',1,0,['.'*24+x for x in ['.RR..RR.','.RRrrRR.','.RhhhhR.','.hHHhhj.','.hHhhhj.','.jhhhjq.','..jjqq..']],flat=True)
        for x,y,c in ((26,14,'ffd9bd'),(27,14,SK),(28,14,SK),(29,14,'ffd9bd'),(25,15,'ffd9bd'),(26,15,SK),(27,15,SK),(28,15,SK),(29,15,SK),(30,15,'ffd9bd')): s.put(x,y,c)
        s.cap('body',0,'top','s')
    def hands(s,c='s'):
        s.lr('a',0,11,[c]); 
        for p in('ra','la'): s.cap(p,0,'bot',c)
    def fill(s):
        for p,(b,_,w) in ST.items():
            if p=='head': continue
            d=4; c=CAP[p]
            for k,(x0,yy) in enumerate(((b[0]+d,b[1]),(b[0]+d+c,b[1]+11))):
                for y in range(4):
                    for x in range(c):
                        if not s.A[b[1]-4+y,x0+x,3]:
                            q=s.A[yy,b[0]+d+x].copy(); q[:3]=(q[:3]*(1 if k==0 else .85)).astype(np.uint8); s.A[b[1]-4+y,x0+x]=q
    def save(s):
        s.fill()
        im=Image.fromarray(s.A); im.save(f'png/{s.n}.png'); return im
def kimono(s,N,E,W,ob,ob2,cord,out):
    s.pal.update(N=N,E=E,W=W,O=ob,o=ob2,c=cord,v=out)
    # 衿は「右前」（正しい着方。見る人から見て「y」の形）。逆向きの「左前」は亡くなった人の着方なので描かない
    s.band('body',0,0,['NNNN|NEWssWEN|NNNN|NNNEENNN','NNNN|NNEWsWEN|NNNN|N','NNNN|NNNEWEEN|NNNN|N','NNNN|NNNNEENN|NNNN|N','NNNN|NNNEENNN|NNNN|N'][0:1])
    b='N'*8
    s.band('body',0,1,['NNNN|NNEWsWEN|NNNN|'+b,'NNNN|NNNEWEEN|NNNN|'+b,'NNNN|NNNNEENN|NNNN|'+b,'NNNN|NNNEENNN|NNNN|'+b,'o','O','c','O','o','N','N'])
    s.cap('body',0,'bot','N')
    s.lr('a',0,0,['N']*11); [s.cap(p,0,'top','N') for p in('ra','la')]
    s.lr('l',0,0,['N']*10)
    for y in range(12):            # 上前のふち（着る人の右側）
        if y>=10: s.band('body',0,y,['....|..v.....|....|........'])
        if y<10: s.band('rl',0,y,['....|.v..|....|....'])
def yukata():
    s=Skin('01_浴衣'); s.pal.update(a='ff9fbd',b='8fd3ff',y='ffe27a',w='fff6f0',g='7fc9a8',k='b57b4e',K='8a5a36',z='e0364f')
    kimono(s,'27386f','a9cdf5','fff6f0','ff9c2b','e87d12','ff6f94','1b2852')
    s.lr('a',1,4,['N']*7); s.lr('a',1,10,['v'])
    s.flower('body',0,[(1,1,'a','y'),(18,2,'b','w'),(13,3,'w','y'),(21,1,'a','y'),(4,11,'b','w'),(17,11,'a','y'),(10,11,'a','y')])
    s.flower('ra',1,[(1,6,'a','y'),(5,9,'b','w'),(9,6,'w','y'),(12,8,'a','y')]); s.flower('la',1,[(9,7,'b','w'),(5,6,'a','y'),(1,9,'w','y'),(12,8,'b','w')])
    s.flower('ra',0,[(2,2,'b','w'),(12,1,'w','y')]); s.flower('la',0,[(8,2,'a','y'),(4,1,'w','y')])
    s.flower('rl',0,[(1,3,'a','y'),(6,6,'b','w'),(2,8,'w','y'),(10,4,'a','y'),(13,2,'b','w'),(14,7,'a','y')]); s.flower('ll',0,[(5,3,'a','y'),(6,8,'w','y'),(10,5,'b','w'),(9,1,'w','y'),(1,7,'a','y'),(13,4,'w','y'),(14,8,'b','w')])
    s.lr('l',0,10,['ssss|szzs|ssss|ssss','kkkk|kkkk|kkkk|kkkk']); [s.cap(p,0,'bot','K') for p in('rl','ll')]
    d='.'*16
    s.band('body',1,4,[d+x for x in ['OO....OO','OOO..OOO','oOOzzOOo','.oOzzOo.','..OooO..','.OO..OO.','.oo..oo.']])
    s.updo(); s.hands()
    s.band('head',1,1,['.'*8+'.......a|bwb.....|........','........|......ay|a.wb....|........','.'*8+'.......a|gab.....|........'],flat=True)
    return s
def winter():
    s=Skin('02_冬コート'); s.pal.update(C='b9793f',c='a16632',D='8a5429',t='5a3218',i='f3dfb8',M='d2283c',m='a81a2e',w='fff4ea',W='ffffff',T='34323a',e='262430',B='9a6240',b='7a4a2f',p='ffd3dc')
    s.band('body',0,0,['C','C','C']+['CCCC|CCCCcCCC|CCCC|CCCCCCCC','CCCC|CCttitCC|CCCC|CCCCCCCC','CCCC|CCCCcCCC|CCCC|CCCCCCCC','CCCC|CCCCcCCC|CCCC|CCCCCCCC','CCCC|CCttitCC|CCCC|CCCCCCCC','CCCC|DDDCcDDD|CCCC|CCCCCCCC','CCCC|CCCCcCCC|CCCC|CCCCCCCC','CCCC|CCttitCC|CCCC|CCCCCCCC','CCCC|CCCCcCCC|CCCC|CCCCCCCC']); s.cap('body',0,'top','C'); s.cap('body',0,'bot','c')
    s.lr('a',0,0,['C']*9+['w','M','M']); s.lr('a',1,8,['W','w']); [(s.cap(p,0,'top','C'),s.cap(p,0,'bot','m')) for p in('ra','la')]
    s.lr('l',0,0,['T']*7+['w']+['B','B','B','b']); s.lr('l',1,0,['C','C','C','D']); s.lr('l',1,7,['WwWw|WwWw|wWwW|WwWw']); [s.cap(p,0,'bot','b') for p in('rl','ll')]
    s.band('rl',1,0,['....|...c|....|....']*3)
    s.longhair()
    s.band('body',1,0,['MMmM|MmMMmMMm|MMmM|MmMMmMMm','mmwm|mwmmwmmw|mmwm|mwmmwmmw','MMmM|MmMMmMMm|MMmM|MmMMmMMm']); s.cap('body',1,'top','M')
    s.band('body',1,3,['....|.....Mm.|....|........','....|.....mw.|....|........','....|.....Mm.|....|........','....|.....mw.|....|........','....|.....w..|....|........'])
    ear=['...WW...','..WWWp..','..WWWp..','..WWpp..','...pp...']; s.band('head',1,2,[e+'........'+e+'........' for e in ear],flat=True)
    s.band('head',1,0,['...mm...'+'........'+'...mm...'+'........']*2); s.cap('head',1,'top',['........']*3+['m','M']+['........']*3)
    return s
def santa():
    s=Skin('03_クリスマス'); s.pal.update(R='d8263a',r='b2182c',w='fff4f0',W='ffffff',k='2c2830',y='ffcf4d',Y='e0a020',G='2f9a5b',g='23774a',B='5b3626',b='43271b',v='ff6f7e')
    s.band('body',0,0,['R','R','R','R','R','R','R','R','R','k','R','R']); s.cap('body',0,'top','R'); s.cap('body',0,'bot','r')
    s.band('body',1,0,['RRRR|RRRRRRRR|RRRR|........','RRRR|RRGggGRR|RRRR|........','RRRR|RRRyyRRR|RRRR|........','RRRR|RRRYyRRR|RRRR|........','WwWw|WwWwWwWw|wWwW|........'])
    s.band('body',1,9,['....|..yYYy..|....|........'])
    s.lr('a',0,0,['R']*9+['w','G','g']); s.lr('a',1,0,['R','R','R','R','WwWw|WwW|wWwW|wWw']); s.lr('a',1,8,['WwWw|WwW|wWwW|wWw','wWwW|wWw|WwWw|WwW']); [(s.cap(p,0,'top','R'),s.cap(p,1,'top','R'),s.cap(p,0,'bot','g')) for p in('ra','la')]
    s.lr('l',0,0,['w','w','R','w','R','w','R']+['w','B','B','B','b']); s.lr('l',1,0,['R','R','r','WwWw|WwWw|wWwW|WwWw']); s.lr('l',1,7,['wWwW|wWwW|WwWw|wWwW']); [s.cap(p,0,'bot','b') for p in('rl','ll')]
    s.longhair(over=True); s.lowribbon()
    s.cap('head',1,'top',['RRRRRRRR','RRRRRRRR','RRRRRRRR','RRRRRRRR','RRRRRRRR','RRRRRRRR','RRRRRRRR','RRRRRRRR'])
    s.band('head',1,0,['R','WwWWwWWw'*4,'wWwwWwwW'*4]); s.band('head',1,1,['.'*16+x+'.'*8 for x in ['.RRRRr..','.RRRRr..','..RRRr..','..RRr...','..WWWw..','..WWWw..']],flat=True)
    return s
def furisode():
    s=Skin('04_お正月の振袖'); s.pal.update(a='ffffff',b='ffc6d4',y='ffd65a',Y='e8b030',w='fffaf4',W='ffffff',G='3aa37a',z='c01830',l='eef0f6')
    kimono(s,'cf2138','ffb3c4','fffaf4','f2c14a','3aa37a','fffaf4','9d1229')
    s.pal['e']='e0a52e'; s.band('body',0,6,['O'*24,'c','OeOO|eOOzzOOe|OOeO|OOeOOeOO'])
    s.lr('a',1,2,['N']*9); s.lr('a',1,10,['Y'])
    s.flower('rl',0,[(1,4,'a','y'),(6,2,'b','y'),(6,7,'y','a'),(2,8,'b','y'),(10,5,'a','y'),(13,3,'y','a'),(14,8,'a','y')]); s.flower('ll',0,[(5,5,'a','y'),(9,3,'y','a'),(10,8,'b','y'),(6,8,'y','a'),(2,4,'b','y'),(13,6,'a','y'),(14,2,'b','y')])
    s.flower('body',0,[(2,11,'a','y'),(8,11,'b','y'),(14,11,'y','a'),(19,11,'a','y'),(18,3,'b','y'),(22,3,'a','y')])
    s.flower('ra',1,[(1,4,'a','y'),(5,7,'b','y'),(1,8,'y','a'),(9,5,'a','y'),(12,7,'a','y')]); s.flower('la',1,[(9,4,'b','y'),(5,6,'a','y'),(9,8,'a','y'),(1,5,'y','a'),(12,7,'b','y')])
    s.lr('l',0,9,['Y']); s.lr('l',0,10,['wwww|wyyw|wwww|wwww','z']); [s.cap(p,0,'bot','z') for p in('rl','ll')]
    d='.'*16; s.band('body',1,3,[d+x for x in ['eOOeeOOe','OOOOOOOO','OOOeeOOO','eOeGGeOe','.eeGGee.','..OOOO..','..eOOe..']])
    s.band('body',1,0,['WlWW|Wl....lW|WWlW|WWlWWlWW','lWWl|lW....Wl|lWWl|lWWlWWlW','WlWW|Wl....lW|WWlW|WlWWWWlW'][0:3]); s.lr('a',1,0,['WlWW|lWW|WlWW|WWl','lWWl|WWl|WlWl|lWW']); [s.cap(p,1,'top','W') for p in('ra','la')]
    s.updo(); s.hands()
    s.band('head',1,0,['.'*8+'.......a|aa......|........','.'*8+'......aa|yab.....|........','.'*8+'.......a|abyb....|........','.'*8+'........|zzb.....|........','.'*8+'........|y.......|........','.'*8+'........|Y.......|........'],flat=True)
    return s
def spring():
    s=Skin('05_春の花かんむり'); s.pal.update(P='ffbccb',p='f79fb4',w='fffdf8',W='ffffff',M='a9dcb8',m='86c69c',L='6fb27c',l='4f9a63',a='ff9db8',y='ffe27a',b='a9d5ff',S='f6e3d6',B='c98a78',e='a76a5c')
    s.band('body',0,0,['PPPP|PPwwwwPP|PPPP|P'.replace('|P','|P',1)[:0]+'PPPP|PPWssWPP|PPPP|PPPPPPPP','PPPP|PPWwwWPP|PPPP|PPPPPPPP','PPPP|PPwaawPP|PPPP|PPPPPPPP','PPPP|PPwwwwPP|PPPP|PPPPPPPP','PPPP|PPwLwwPP|PPPP|PPPPPPPP'.replace('L','w'),'PPPP|PPwwwwPP|PPPP|PPPPPPPP','PPPP|PPwwwwPP|PPPP|PPPPPPPP','PPPP|PpwwwwpP|PPPP|PPPPPPPP','pppp|ppmmmmpp|pppp|pppppppp','M','M','M']); s.cap('body',0,'bot','m'); s.cap('body',0,'top','s')
    s.band('body',1,3,['PPPP|PP....PP|PPPP|........']*5+['pppp|pp....pp|pppp|........'])
    s.lr('a',0,0,['P']*10+['p']); s.lr('a',1,8,['P','P','p']); [s.cap(p,0,'top','P') for p in('ra','la')]; s.hands()
    s.lr('l',0,0,['s']*8+['W','W','B','e']); s.lr('l',1,0,['MmMM|mMMm|MMmM|MMmM']*7+['m','WwWw|WwWw|wWwW|WwWw']); s.lr('l',0,10,['BBBB|BssB|BBBB|BBBB'.replace('s','W')]); [s.cap(p,0,'bot','e') for p in('rl','ll')]
    s.flower('rl',1,[(1,2,'W','y'),(5,4,'a','y'),(10,2,'W','y'),(14,5,'W','y')]); s.flower('ll',1,[(6,2,'W','y'),(10,4,'a','y'),(1,5,'W','y'),(13,2,'a','y')])
    s.longhair(over=True); s.lowribbon()
    F='aWbaWabW'; s.band('head',1,0,[''.join('.%s..'%c for c in F),''.join('%sy%sL'%(c,c) for c in F),''.join('l%sL.'%c for c in F)],flat=True)
    return s
def autumn():
    s=Skin('06_秋のベレー帽'); s.pal.update(W='fff3df',w='f3dfc3',V='8f2438',v='6f182a',K='95603c',k='70402a',x='d9a05a',o='e8792b',y='f2b04a',T='4a2f2a',t='3a2420',B='5c3426',b='43241a')
    def pl(y,n=24): return ''.join('x' if (y%4==1 and i%4==1) else ('k' if (y%4==1 or i%4==1) else 'K') for i in range(n))
    s.band('body',0,0,['W','WWWW|wWwWWwWw|WWWW|WWWWWWWW','W','WWWW|KWWWWWWK|WWWW|WWWWWWWW']+[pl(y) for y in range(4,12)]); s.band('body',0,9,['t']); s.band('body',0,9,['....|...yy...|....|........']); s.cap('body',0,'top','W'); s.cap('body',0,'bot','k')
    s.band('body',1,0,['wWwW|wWwWWwWw|WwWw|........']); s.band('body',1,4,['....|.....oy.|....|........','....|......o.|....|........'])
    s.lr('a',0,0,['WwWw|WwW|wWwW|wWw']*11); s.lr('a',1,8,['W','W','wWwW|wWw|wWwW|wWw']); [s.cap(p,0,'top','W') for p in('ra','la')]; s.hands()
    s.lr('l',0,0,['T']*8+['B','B','B','b']); s.lr('l',0,8,['BBBB|BxxB|BBBB|BBBB','BBBB|BxxB|BBBB|BBBB']); s.lr('l',1,8,['x']); s.lr('l',1,0,[pl(y,16) for y in range(12,16)]); [s.cap(p,0,'bot','b') for p in('rl','ll')]
    s.longhair(over=True); s.lowribbon()
    s.cap('head',1,'top',['VVVVVVVV','VVVVVVVV','VVVVVVVV','VVVvvVVV','VVVvvVVV','VVVVVVVV','VVVVVVVV','VVVVVVVV']); s.band('head',1,0,['V','vvvvVVVV|vvvvvvVV|VVVVVVVV|VVVVvvvv']); s.band('head',1,2,['........|........|vvvvvvvv|vvvv....']); s.band('head',1,1,['........|.oy.....|........|........'])
    return s
def witch():
    s=Skin('07_ハロウィンの魔女'); s.pal.update(K='3a2a52',k='2a1d3d',U='6b4a9a',u='51357a',o='ff8a1f',O='e06c0a',y='ffd24d',w='fff4ec',g='6fae3c',n='241833',s=SK)
    s.band('body',0,0,['KKKK|KKwsswKK|KKKK|KKKKKKKK','KKKK|KKwwwwKK|KKKK|KKKKKKKK','K','K','K','KKKK|KKUkkUKK|KKKK|KKKKKKKK','KKKK|KKkUUkKK|KKKK|KKKKKKKK','KKKK|KKUkkUKK|KKKK|KKKKKKKK','KKKK|KKkUUkKK|KKKK|KKKKKKKK','oooo|oooyyooo|oooo|oooooooo','K','K']); s.cap('body',0,'top','s'); s.cap('body',0,'bot','k')
    s.band('body',1,2,['....|..UuuU..|....|........','....|...oo...|....|........','....|...yO...|....|........'])
    s.lr('a',0,0,['K']*9+['u','s']); s.lr('a',1,6,['K','K','K','OoOo|OoO|oOoO|oOo']); [s.cap(p,0,'top','K') for p in('ra','la')]; s.hands()
    s.lr('l',0,0,['u','u','n','n','u','u','n','n','u','nnnn|nnnn|nnnn|nnnn','nnnn|nyyn|nnnn|nnnn','n']); s.lr('l',1,0,['K','K','K','oKoK|oKoK|oKoK|oKoK','o.o.|o.o.|o.o.|o.o.']); [s.cap(p,0,'bot','n') for p in('rl','ll')]
    s.band('ll',1,0,['....|...o|gooo|o...'.replace('o','O',1),'....|...o|nono|o...','....|...o|oooo|o...','....|...O|nnno|O...'])
    s.longhair(over=True); s.lowribbon()
    s.cap('head',1,'top',['KKKKKKKK','KUUUUUUK','KUKKKKUK','KUKUUKUK','KUKUUKUK','KUKKKKUK','KUUUUUUK','KKKKKKKK']); s.band('head',1,0,['K','oooooooo|oooyyooo|oooooooo|oooooooo','U']); s.band('head',1,1,['.'*16+x+'.'*8 for x in ['.KKKKKU.','.KKKKKU.','..KKKU..','..KKKU..','...KU...','...yy...']],flat=True)
    return s
def pajama():
    s=Skin('08_もこもこパジャマ'); s.pal.update(B='a9d6f7',b='8cc3ee',W='ffffff',w='f1f5fb',P='ffb9c9',p='ff93ab',e='5a4a5a',V='c9b6f2',v='a78fe0',n='6d55a3')
    st=lambda y:'B' if y%4<2 else 'W'
    s.band('body',0,0,[st(y) for y in range(12)]); s.band('body',0,0,['....|..WssW..|....|........','....|..wWWw..|....|........']); s.cap('body',0,'top','s'); s.cap('body',0,'bot','b')
    s.band('body',1,3,['....|..W..W..|....|........','....|..P..P..|....|........','....|..WWWW..|....|........','....|..eWWe..|....|........','....|..WppW..|....|........'])
    s.lr('a',0,0,[st(y) for y in range(11)]); s.lr('a',1,9,['WwWw|WwW|wWwW|wWw','wWwW|wWw|WwWw|WwW']); [s.cap(p,0,'top','B') for p in('ra','la')]; s.hands()
    s.lr('l',0,0,[st(y) for y in range(8)]+['W','W','W','w']); s.lr('l',1,8,['WwWw|WwWw|wWwW|WwWw']); s.lr('l',1,9,['WWWW|PWWP|WWWW|WWWW','WWWW|WWWW|WWWW|WWWW','WWWW|WppW|WWWW|WWWW']); [(s.cap(p,0,'bot','w'),s.cap(p,1,'bot','w')) for p in('rl','ll')]
    s.longhair(over=False); s.lowribbon()
    s.band('head',1,0,['........|VVVVVVVV|........|........','vvvvvvvv|VnnVVnnV|vvvvvvvv|vvvvvvvv','........|PVVVVVVP|........|........'],flat=True)
    return s
if __name__=='__main__':
    L=[f().save() for f in (yukata,winter,santa,furisode,spring,autumn,witch,pajama)]
    # 検査：大きさ・内側の透明・半透明・顔が元と同じか
    for f,im in zip(('浴衣','冬','サンタ','振袖','春','秋','魔女','パジャマ'),L):
        A=np.array(im); bad=0
        for p,(b,_,w) in ST.items():
            d=8 if p=='head' else 4; h=8 if p=='head' else 12; c=CAP[p]
            bad+=(A[b[1]:b[1]+h,b[0]:b[0]+sum(w),3]!=255).sum()+(A[b[1]-d:b[1],b[0]+d:b[0]+d+2*c,3]!=255).sum()
        print(f,im.size,im.mode,'内側の穴',int(bad),'半透明',int(((A[...,3]>0)&(A[...,3]<255)).sum()),'顔のちがい',int((A[8:16,8:16]!=O[8:16,8:16]).sum()))
