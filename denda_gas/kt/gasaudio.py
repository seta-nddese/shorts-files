# ガスの回の音を1本にまとめる：python3 gasaudio.py 出力.wav（効果音は許可ずみの sfx-kit、CC0）
import json,subprocess,sys,os
A='/home/user/youtube/anim/'; K=A+'public/tk/kt/'; X='/home/user/work/sfx-kit/sounds/'; W='/home/user/work/gas_sfx/'; os.makedirs(W,exist_ok=True)
ff=lambda *a: subprocess.run(['ffmpeg','-y','-loglevel','error',*a],check=True)
def mix(name,parts,ex=''):
    i=[]; f=''; l=''
    for n,(p,db,ms) in enumerate(parts): i+=['-i',X+p+'.wav']; f+=f'[{n}]aresample=48000,aformat=channel_layouts=stereo,volume={db}dB,adelay={ms}|{ms}[p{n}];'; l+=f'[p{n}]'
    ff(*i,'-filter_complex',f+l+f'amix=inputs={len(parts)}:normalize=0{ex}[o]','-map','[o]',W+name+'.wav')
mix('boom',[('cinematic-hits/cinematic-slam-massive',6,0),('booms-and-bass/boom-hit-strong',7,0),('impacts/impact-deep-hard',0,0),('booms-and-bass/bass-rumble-medium',8,60)],',alimiter=limit=0.8:level=0')
mix('spark',[('interface/click-snap-firm',0,0),('interface/click-snap-firm',-5,55),('interface/click-snap-firm',-8,95)])
mix('click',[('mechanical/mechanical-switch-heavy',1,0)])
mix('slide',[('mechanical/mechanical-slider-heavy',6,0)])
mix('door',[('mechanical/mechanical-latch-heavy',2,0),('foley/foley-wood-slide',8,120)])
mix('valve',[('mechanical/mechanical-ratchet-light',5,0)])
mix('phone',[('phone/phone-ring-modern',2,0)],',atrim=0:2,afade=t=out:st=1.6:d=0.4')
s=open(A+'src/gas/data.ts').read(); j=json.loads(s[s.index('['):s.rindex(']')+1]); T=sum(x['dur'] for x in j)/30
ins=[];f=[];lab=[];n=0
def put(p,fr,vol=0,cutto=None):
    global n
    t=int(fr/30*1000); ins.extend(['-i',p]); c=f',atrim=0:{cutto},afade=t=out:st={cutto-0.12}:d=0.12' if cutto else ''
    f.append(f'[{n}]aresample=48000,aformat=channel_layouts=stereo{c},volume={vol}dB,adelay={t}|{t}[a{n}]'); lab.append(f'[a{n}]'); n+=1
V={'boom':-1,'spark':-3,'click':-1,'slide':-1,'door':0,'valve':-1,'phone':-5}
for sc in j:
    for l in sc['lines']: put(K+l['wav'],sc['start']+l['at'],4.2)
    for a,k in sc['sfx']:
        # 冒頭・図・比べの爆発は、声のじゃまをしないように小さく短く。場面6だけ大きく
        big=bool(sc.get('fail')); put(W+k+'.wav',sc['start']+a,V[k]+(-3 if big else 0 if k!='boom' else -5),1.05 if k=='boom' and big else 1.5 if k=='boom' else None)
f.append(''.join(lab)+f'amix=inputs={n}:normalize=0,apad,atrim=0:{T},alimiter=limit=0.84:level=0[o]')
ff(*ins,'-filter_complex',';'.join(f),'-map','[o]','-ac','2',sys.argv[1]); print(T,'秒',n,'個')
