# 声の聞き取り確認：listen.py 音か動画
import sys
from faster_whisper import WhisperModel
m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=3)
s,_=m.transcribe(sys.argv[1],language='ja',vad_filter=False,condition_on_previous_text=False)
for x in s: print(f'{x.start:5.1f}-{x.end:5.1f} {x.text}')
