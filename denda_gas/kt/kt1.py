# 電田計「雷が鳴っても、木の下に逃げるな」試し動画（最初の約15秒）の声と時刻表を作る  python3 kt1.py
# 声：VOICEVOX 青山龍星（Duet とそろえる。speed 1.15・intonation 1.35・pre 0.03・post 0.06・48kHz）
import json, os, wave, urllib.request, urllib.parse, hashlib
H = "http://127.0.0.1:50021"; op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
OUT = "/home/user/youtube/anim/public/tk/kt"; os.makedirs(OUT, exist_ok=True)
FPS = 30; GAP = 6  # セリフのあいだ（コマ）
# 出典：雷鳴が聞こえれば15km以内（熊本県 https://www.pref.kumamoto.jp/uploaded/attachment/282754.pdf）、2m・4m・45度・20分（気象庁 https://www.jma.go.jp/jma/kishou/know/toppuu/thunder4-3.html）
YOMI = [("15キロ", "じゅうごキロ"), ("電田計", "デンダケイ"), ("あの木の下だ", "あの木のしただ")]
def tts(text, spk=13, speed=1.15, inton=1.35):
    t = text.replace("/", "")
    for a, b in YOMI: t = t.replace(a, b)
    key = hashlib.md5(f"{t}|{spk}|{speed}|{inton}".encode()).hexdigest()[:10]
    fn = f"{OUT}/v_{key}.wav"
    if not os.path.exists(fn):
        q = json.loads(op.open(urllib.request.Request(f"{H}/audio_query?speaker={spk}&text={urllib.parse.quote(t)}", method="POST")).read())
        q.update(speedScale=speed, intonationScale=inton, prePhonemeLength=0.03, postPhonemeLength=0.06, outputSamplingRate=48000)
        w = op.open(urllib.request.Request(f"{H}/synthesis?speaker={spk}", data=json.dumps(q).encode(), headers={"Content-Type": "application/json"})).read()
        open(fn, "wb").write(w)
    with wave.open(fn) as wf: dur = wf.getnframes() / wf.getframerate()
    return os.path.basename(fn), dur
def query(text, spk=13):
    t = text.replace("/", "")
    for a, b in YOMI: t = t.replace(a, b)
    return json.loads(op.open(urllib.request.Request(f"{H}/audio_query?speaker={spk}&text={urllib.parse.quote(t)}", method="POST")).read())
def mora_n(text): return max(1, sum(len(ap["moras"]) for ap in query(text)["accent_phrases"]))
def mora_times(text, speed=1.15):
    q = query(text); tt = 0.03; out = []
    for ap in q["accent_phrases"]:
        for m in ap["moras"]: out.append(tt / speed); tt += (m.get("consonant_length") or 0) + m["vowel_length"]
        if ap.get("pause_mora"): tt += ap["pause_mora"]["vowel_length"]
    return out
RED = {"セミだけ。", "計算どおり", "すぐ入る。", "2メートル以上", "しゃがむ。", "20分たってから、", "逃げるな。", "15キロ以内に", "来ている。", "飛び移る。", "逃げられなかった。", "意識を失った。"}
# 場面：shot（カメラを順に切りかえる）、say（セリフ。/ で字幕を区切る）
S = [
  dict(cams=["strike", "strikeMan"], bolt=[[0, 6], [9, 40], [62, 67], [70, 100]], title=True, sfx=[(0, "thunder")], say=["雷が鳴っても、/生き残りたいなら、/木の下に/逃げるな。"]),
  dict(cams=["park", "back", "map"], say=["ゴロゴロが/聞こえたら、/雷はもう、/15キロ以内に/来ている。"]),
  dict(cams=["strikeMan", "strikeClose"], bolt=[[0, 9], [12, 40], [42, 43], [46, 999]], arrow=True, say=["木に落ちた雷は、/そばの人に/飛び移る。"]),
  dict(cams=["semiWide", "semi"], say=["木の下で/雨宿りしていいのは、/セミだけ。"], tail=8),
  dict(cams=["run", "runFace"], say=["うわ、/雨だ！", "とりあえず、/あの木の下だ。"]),
  dict(cams=["shelter", "strikeClose"], fail="木の下で雨宿り", hold=30, flashAt=-27, boltEnd=[[-30, -27], [-22, -21]], sfx=[(-30, "thunder")], say=[]),
  dict(cams=["after", "afterRoot"], say=["この男は、/意識を失った。"], tail=12),
  dict(cams=["dkFace", "dkFace2"], say=[{"wav": "ending_dentakei2.wav", "dur": 2.84, "caps": [["電田計は", 0.0, 0.8], ["いつも、", 0.8, 1.98], ["計算どおり", 1.98, 2.84]]}], tail=10),
  dict(cams=["dkWalk", "dkWalk2", "carIn", "carDoor"], check="近くの車に入る", bolt=[[75, 79], [82, 83]], sfx=[(75, "thunder")], say=["近くの車に、/すぐ入る。", "ドアや窓には、/さわらない。"]),
  dict(cams=["dkAway", "dkAwayLow"], check="木から2m以上はなれる", say=["車がないときは、/木の枝や葉から、/2メートル以上/離れる。"]),
  dict(cams=["pole45", "poleUp", "dkCrouch", "dkHands"], check="電柱から4m以上の所でしゃがむ", say=["電柱から/4メートル以上、/てっぺんを/45度以上で/見上げる所で、/しゃがむ。", "持ち物は、/上に出さない。"]),
  dict(cams=["dkCrouch2", "dkGo"], check="雷がやんで20分待つ", timer=True, say=["雷がやんで/20分たってから、/移動する。"]),
  dict(cams=["cmp"], cmp=True, bolt=[[34, 37], [40, 41], [44, 47]], sfx=[(34, "thunder")], say=[{"wav": "robot_keisan_doori.wav", "dur": 0.85, "caps": [["計算どおり", 0.0, 0.85]]}], tail=58),
  # 最後の1コマ＝最初の1コマ（ループ。KNOWHOW 20節）：最初と同じ雷とタイトル
  dict(cams=["strike"], title=True, bolt=[[24, 30]], say=[]),
]
out = []; f0 = 0
for sc in S:
    lines = []; t = 6
    for s in sc["say"]:
        if isinstance(s, dict):
            n = round(s["dur"] * FPS)
            caps = [dict(text=c[0], a=t + round(c[1] * FPS), b=t + round(c[2] * FPS), red=c[0] in RED) for c in s["caps"]]
            lines.append(dict(wav=s["wav"], at=t, len=n, caps=caps)); t += n + GAP; continue
        fn, d = tts(s); n = round(d * FPS)
        parts = s.split("/"); caps = []
        # 字幕の切りかえ：音の数（モーラ）で分け、声の中の時刻に合わせる（KNOWHOW 22節）
        st = mora_times(s); cnt = [mora_n(p) for p in parts]; tot = sum(cnt); k = len(st) / tot; acc = 0
        for p, c in zip(parts, cnt):
            i0 = min(len(st) - 1, round(acc * k)); acc += c; i1 = round(acc * k)
            a = t + round(st[i0] * FPS); b = t + (n if i1 >= len(st) else round(st[i1] * FPS))
            caps.append(dict(text=p, a=a, b=b, red=p in RED))
        lines.append(dict(wav=fn, at=t, len=n, caps=caps)); t += n + GAP
    dur = max(t, 30) + sc.get("hold", 0) + sc.get("tail", 0)
    fl = sc.get("flashAt"); 
    if fl is not None and fl < 0: fl = dur + fl
    sfx = [(dur + a if a < 0 else a, k) for a, k in sc.get("sfx", [])]
    if "boltEnd" in sc: sc = dict(sc, bolt=[[dur + a, dur + b] for a, b in sc["boltEnd"]])
    out.append(dict(sc, start=f0, dur=dur, lines=lines, flashAt=fl, sfx=sfx)); f0 += dur
open("/home/user/youtube/anim/src/tk/ktData.ts", "w").write("export const KT = " + json.dumps(out, ensure_ascii=False, indent=1) + " as const;\nexport const KT_LEN = " + str(f0) + ";\n")
print("合計", f0, "コマ =", round(f0 / FPS, 1), "秒")
for sc in out: print(sc["start"], sc["dur"], [c["text"] for l in sc["lines"] for c in l["caps"]])
