# 決めゼリフ「電田計は いつも、」＋ロボ声「計算どおり」を作る。前半は、ほかのセリフと同じ声（青山龍星 13・1.15・1.35）。python3 ending.py（VOICEVOX を起動しておく）
import json,wave,urllib.request,urllib.parse,numpy as np
H='http://127.0.0.1:50021'; op=urllib.request.build_opener(urllib.request.ProxyHandler({})); K='/home/user/youtube/anim/public/tk/kt/'; SR=48000
def post(p,prm,body=None): return op.open(urllib.request.Request(H+'/'+p+'?'+urllib.parse.urlencode(prm),data=body,method='POST',headers={'Content-Type':'application/json'})).read()
def rd(b):
    w=wave.open(b); return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
import io
q=json.loads(post('audio_query',dict(text='あ',speaker=13))); q['accent_phrases']=json.loads(post('accent_phrases',dict(text="デンダ'ケイワ、イ'ツモ",speaker=13,is_kana='true')))
q['accent_phrases'][0]['moras'][0]['consonant_length']*=0.6   # 出だしの「デ」を短くはっきり（長いと「レ」に聞こえる）
q.update(speedScale=1.15,intonationScale=1.35,prePhonemeLength=0.03,postPhonemeLength=0.06,outputSamplingRate=SR)
v=rd(io.BytesIO(post('synthesis',dict(speaker=13),json.dumps(q).encode())))*10**(1.5/20)   # ロボ声との大きさの差をへらす
c=int(0.92*SR); v=np.concatenate([v[:c],np.zeros(int(0.08*SR)),v[c:]])                        # 「いつも」の始まりを字幕に合わせる
old=rd(K+'ending_dentakei.wav'); s=int(1.95*SR); out=np.zeros(len(old)); out[s:]=old[s:]        # ロボ声の「計算どおり」は前のまま
assert len(v)<s,(len(v)/SR); out[:len(v)]+=v
w=wave.open(K+'ending_dentakei2.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes()); w.close(); print(len(out)/SR,'秒 前半',round(len(v)/SR,2))
