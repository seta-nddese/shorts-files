# 声の聞き取り確認：listen.py 音か動画（音は ffmpeg で読む。av の新しい版では道具の読みこみが止まるため）
import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
b=subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout
m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=3)
s,_=m.transcribe(np.frombuffer(b,np.float32),language='ja',vad_filter=False,condition_on_previous_text=False)
for x in s: print(f'{x.start:5.1f}-{x.end:5.1f} {x.text}')
