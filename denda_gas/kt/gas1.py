# 電田計④「ガスくさくても、換気扇のスイッチにさわるな」の声と時刻表を作る  python3 gas1.py
# 声：VOICEVOX 青山龍星（Duet とそろえる。speed 1.15・intonation 1.35・pre 0.03・post 0.06・48kHz）
import json, os, wave, urllib.request, urllib.parse, hashlib
H = "http://127.0.0.1:50021"; op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
OUT = "/home/user/youtube/anim/public/tk/kt"; os.makedirs(OUT, exist_ok=True)
FPS = 30; GAP = 6  # セリフのあいだ（コマ）
# 出典：reports/電田計_ガス_台本_v2.md（都市ガス 4.3〜14.5%、プロパン 2.1〜9.5%、スイッチは入り切りどちらも小さな火花）
YOMI = [("電田計", "デンダケイ")]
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
RED = {"計算どおり", "さわるな。", "約4パーセント", "爆発する。", "小さな火花が出る。", "サンマだけ。", "意識を失った。", "すぐ外へ。", "切らない。", "使わない。", "大きく開ける。", "閉める。", "外に出てから。"}
# 場面：cams＝カメラの順、at＝カットの分け目（割合。なければ等分）
S = [
  dict(cams=["hook", "swOn", "hook2"], cut=[39, 75], title=True, sfx=[(0, "boom"), (48, "spark"), (75, "boom")], say=["ガスくさくても、/生き残りたいなら、/換気扇のスイッチに/さわるな。"]),
  dict(cams=["room", "card4", "boomCard"], cut=[46, 96], sfx=[(107, "spark"), (118, "boom")], say=["都市ガスは、/空気に/約4パーセント/まじると、/小さな火花で/爆発する。"]),
  dict(cams=["hookIn", "swOn", "swOff", "swZoom"], cut=[34, 62, 92], onoff=True, sfx=[(43, "click"), (45, "spark"), (71, "click"), (73, "spark"), (95, "spark")], say=["スイッチは、/入れても、/切っても、/小さな火花が出る。"]),
  dict(cams=["fishFan", "fishUp", "fish"], cut=[36, 78], say=["くさくて、/換気扇を/回していいのは、/サンマだけ。"], tail=6),
  dict(cams=["leak", "enter", "sniff", "fanStop"], cut=[41, 72, 116], lead=34, say=["あれ、/ガスくさいな。", "とりあえず、/換気扇だ。"]),
  dict(cams=["press", "boom"], cut=[32], fail="換気扇のスイッチを入れる", hold=34, say=[], sfx=[(17, "click"), (21, "spark"), (32, "boom")]),
  dict(cams=["after", "after2"], cut=[36], say=["この男は、/意識を失った。"], tail=12),
  dict(cams=["dkFace", "dkFace2"], cut=[55], say=[{"wav": "ending_dentakei2.wav", "dur": 2.84, "caps": [["電田計は", 0.0, 0.8], ["いつも、", 0.8, 1.98], ["計算どおり", 1.98, 2.84]]}], tail=10),
  dict(cams=["dkNo", "dkNo2", "stove"], cut=[58, 108], check="スイッチは入れない・切らない", say=["換気扇も、電気も、/入れない、/切らない。/火も、/使わない。"]),
  dict(cams=["dkWide", "exit"], cut=[44], check="においが強いなら すぐ外へ", say=["においが強いなら、/すぐ外へ。"], tail=6),
  dict(cams=["winIn", "winOut", "doorOpen"], cut=[30, 54], check="窓とドアを大きく開ける", weak=True, sfx=[(4, "slide"), (54, "door")], say=["窓とドアを、/大きく開ける。"], tail=24),
  dict(cams=["valve", "valveIn"], cut=[34], check="ガスの元栓を閉める", weak=True, sfx=[(41, "valve")], say=["ガスの元栓を、/閉める。"], tail=10),
  dict(cams=["phone", "phone2"], cut=[33], check="ガス会社へ電話", sfx=[(0, "phone")], say=["電話は、/外に出てから。"], tail=6),
  dict(cams=["cmp"], cmp=True, sfx=[(10, "boom")], say=[{"wav": "robot_keisan_doori.wav", "dur": 0.85, "caps": [["計算どおり", 0.0, 0.85]]}], tail=30),
  dict(cams=["press"], title=True, say=[], loopEnd=True),
]
out = []; f0 = 0
for sc in S:
    lines = []; t = 6 + sc.get("lead", 0)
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
open("/home/user/youtube/anim/src/gas/data.ts", "w").write("export const GD = " + json.dumps(out, ensure_ascii=False, indent=1) + " as const;\nexport const GD_LEN = " + str(f0) + ";\n")
print("合計", f0, "コマ =", round(f0 / FPS, 1), "秒")
for sc in out: print(sc["start"], sc["dur"], [c["text"] for l in sc["lines"] for c in l["caps"]])
