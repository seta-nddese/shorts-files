import json,subprocess,sys
O=sys.argv[1]
s=open('/home/user/youtube/anim/src/tk/ktData.ts').read();j=json.loads(s[s.index('['):s.rindex(']')+1])
T=sum(x['dur'] for x in j)/30
ins=[];flt=[];K='/home/user/youtube/anim/public/tk/kt/'
ins+=['-stream_loop','-1','-i',K+'rain.wav']; flt.append(f'[0]atrim=0:{T},volume=0.12[r]'); n=1; lab=['[r]']
for sc in j:
  for l in sc['lines']:
    t=(sc['start']+l['at'])/30*1000; ins+=['-i',K+l['wav']]; flt.append(f'[{n}]adelay={t:.0f}|{t:.0f}[a{n}]'); lab.append(f'[a{n}]'); n+=1
  for a,k in sc['sfx']:
    t=(sc['start']+a)/30*1000; ins+=['-i',K+k+'.wav']; flt.append(f'[{n}]volume=0.9,adelay={t:.0f}|{t:.0f}[a{n}]'); lab.append(f'[a{n}]'); n+=1
flt.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0,atrim=0:{T},aresample=48000,volume=4.2dB,alimiter=limit=0.84:level=0[o]')
subprocess.run(['ffmpeg','-y','-loglevel','error',*ins,'-filter_complex',';'.join(flt),'-map','[o]','-ac','2',O+'/audio.wav'],check=True)
print(T)
