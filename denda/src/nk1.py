# 電田計ショート②「警察から電話がきても言うとおりにするな」（ニセ警察詐欺）  python3 nk1.py
# 事実：ニセ警察詐欺 2025年 1万1014件・被害1005億円（警察庁 確定値）。特殊詐欺の認知件数の39.6%。2025年から集計開始なので前年比は無い。
#       本物の警察はSNSやビデオ通話で逮捕状を見せない・お金を要求しない。切って110番、相談は#9110（埼玉県警・愛知県警・警察庁）。
import hashlib, json, os, wave, urllib.request, urllib.parse
import numpy as np
ID = "nk1"
OUT = f"/home/user/work/dk/{ID}"; os.makedirs(OUT + "/cache", exist_ok=True)
H = "http://127.0.0.1:50021"; op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
SR, FPS = 48000, 30
NARR = dict(id=13, speed=1.08, inton=1.0, sbv2=True)  # ナレーションは Style-Bert-VITS2（jvnv-M2）
# ナレーションの感情とアクセント（[ ]が高い音）。キーは台本の文（/ をぬいたもの）
SB = {
 "警察から電話がきても、お金を守りたければ、絶対に言うとおりにするな。": ("Neutral", 1, None, None),  # 田中の型。length0.88のテイクCをキャッシュに入れてある
 "ニセ警察の詐欺。去年の被害は、1000億円以上。": ("Neutral", 1, None, (0.6, 8)),
 "でも、警察。ビデオ通話。お金。この3つがそろったら、詐欺だ。": ("Neutral", 1, None, (0.6, 8)),
 "だれにも言うな、と言われたら、まず家族に話す。": ("Neutral", 1, None, (0.6, 8)),
 "男は、だれにも相談できなくなった。": ("Sad", 2, "オ[ト][コ]ワ,[ダ]レニモソ[オ][ダ][ン][デ][キ][ナ]クナッタ.", (0.6, 8)),
 "男は、言われるまま送金した。": ("Fear", 2, "オ[ト][コ]ワ,イ[ワ][レ][ル][マ]マソ[オ][キ][ン][シ][タ].", (0.7, 8)),
 "300万円が、ぜんぶ消えた。": ("Sad", 3, None, (0.6, 8)),
 "警察から電話がきても、電田計は": ("Neutral", 1, "ケ[エ][サ][ツ][カ][ラ]デ[ン][ワ][ガ][キ]テモ,デ[ン][ダ][ケ]イワ,"),
 "本物の警察は、ビデオ通話で逮捕状を見せない。お金を振り込めとも、言わない。": ("Neutral", 1, "ホ[ン][モ][ノ][ノ]ケ[エ][サ][ツ][ワ],ビ[デ][オ][ツ]ウワデタ[イ][ホ][ジョ][オ][オ]ミ[セ]ナイ.オ[カ][ネ][オ]フ[リ][コ]メトモ,イ[ワ][ナ][イ].", (0.6, 8)),
 "だから、いったん切る。": ("Neutral", 1, "[ダ]カラ,イ[ッ][タ][ン][キ]ル.", (0.5, 8)),
 "そして、自分で110番にかける。画面に警察の番号が出ても、信じない。": ("Neutral", 1, "ソ[シ][テ],ジ[ブ][ン][デ]ヒャ[ク][ト][オ]バンニ,カ[ケ][ル].ガ[メ][ン][ニ]ケ[エ][サ][ツ][ノ]バ[ン][ゴ]オガ[デ]テモ,シ[ン][ジ]ナイ.", (0.6, 8)),
 "言うとおりにするより、まず切る。": ("Neutral", 1, "イ[ウ][ト][オ][リ][ニ][ス][ル][ヨ]リ,[マ]ズ[キ]ル.", (0.5, 8)),
 "あなたなら、気づけた？": ("Happy", 1, "ア[ナ]タナラ,キ[ズ][ケ]タ?"),
 "電田計は": ("Neutral", 1, "デ[ン][ダ][ケ]イワ,"),
 "お金のピンチの正解、もっと知りたい人は、チャンネル登録。": ("Happy", 2, "オ[カ][ネ][ノ][ピ]ンチノセ[エ][カ][イ],[モ]ットシ[リ][タ]イヒ[ト][ワ],チャ[ン][ネ][ル][ト]オロク.", (0.75, 10)),
}
def sbv2_all(lines):
    jobs = []
    for t in lines:
        st, w, acc, *rest = SB[t]; fall = rest[0] if rest else None
        out = f"{OUT}/cache/sb_" + hashlib.md5(f"{t}|{st}|{w}|{acc}|{fall}".encode()).hexdigest() + ".wav"
        jobs.append(dict(out=out, text=t.replace("電田計", "でんだけい"), style=st, w=w, acc=acc, model="jvnv-M2-jp", fall=fall))
    json.dump(jobs, open(f"{OUT}/sb_jobs.json", "w"), ensure_ascii=False)
    os.system(f"/home/user/work/sbv2env/bin/python /home/user/youtube/dk/sbv2_batch.py {OUT}/sb_jobs.json 2>&1 | grep '^ok'")
    return {t: j["out"] for t, j in zip(lines, jobs)}
KEI = dict(id=12, speed=1.0, inton=1.0, robo=True)  # 白上虎太郎＋ロボット加工（抑揚はふつう）
MAN = dict(id=11, speed=1.05, inton=1.35)  # 男：玄野武宏
MANS = dict(id=41, speed=1.0, inton=1.1)  # 男（悲しみ）
COPV = dict(id=53, speed=0.95, inton=1.05, col="r")  # ニセ警官：麒ヶ島宗麟
ROBO = "aeval='val(0)*(0.8+0.2*sin(2*PI*55*t))':c=same,aecho=0.8:0.85:7|13:0.4|0.25,highpass=f=150"

# who: man / kei / cop,  set: room / office,  cams: カメラの順
FAIL = "❌ 言われたとおりにする"
S = [
    # 0秒目：いちばん派手な場面（逮捕状を見せられて土下座）＋タイトルを読む
    dict(who="man", set="room", pose="dogeza", face="shock", cams=["orz", "orz2"], z=0, title=("警察から電話がきても", "絶対に言うとおりにするな"),
         acts=[(0, "dogeza", "shock")], ev=[(0, "hit")],
         sfx=[(0, "impact-heavy-hard", -6), (0.5, "phone-ring-modern", -12)],
         say=[("警察から/電話がきても、/お金を/守りたければ、/絶対に/言うとおりにするな。", NARR)]),
    dict(who="man", set="room", pose="stand", face="shock", cams=["close", "med"], z=0, num=True, sweat=True,
         sfx=[(0, "data-countup-medium", -6), (26, "impact-medium-hard", -4)],
         say=[("ニセ警察の/詐欺。/去年の被害は、/1000億円以上。", NARR)]),
    dict(who="cop", set="office", pose="stand", cams=["med", "sign", "close"], z=0, call=True, label=FAIL,
         sfx=[(0, "notification-message-in-clear", -8)],
         say=[("あなたの/口座が、/犯罪に/使われています。", COPV, "アナ'タノ/コ'オザガ、ハ'ンザイニ/ツカワレテ'イマス")]),
    dict(who="man", set="room", pose="vcall", cams=["close"], z=0, label=FAIL,
         acts=[(0, "vcall", "normal"), (3, "vcall", "shock")], ev=[(3, "hit")], sfx=[(3, "impact-medium-hard", -5)],
         say=[("えっ、/ぼくの/口座が！？", MAN, "エ'ッ、ボ'クノ/コ'オザガ？")]),
    dict(who="cop", set="office", pose="present", cams=["med", "low"], z=0, call=True, label=FAIL,
         acts=[(0, "stand"), (5, "present")], ev=[(8, "hit"), (9, "sparkle")],
         sfx=[(4, "whoosh-medium-hard", -5), (8, "cinematic-metal-big", -6), (10, "shimmer-medium-bright", -6)],
         say=[("これが、/逮捕状だ。", COPV, "コレ'ガ、タイホジョ'オダ")]),
    dict(who="man", set="room", pose="dogeza", cams=["orz"], z=0, label=FAIL,
         acts=[(0, "vcall", "shock"), (3, "dogeza", "shock")], ev=[(4, "hit")], sfx=[(4, "impact-heavy-soft", -3)],
         say=[("ははーっ！", MAN, "ハハ'ア")]),
    dict(who="cop", set="office", pose="stand", cams=["med", "close"], z=0, call=True, label=FAIL, nobgm=True,
         sfx=[(0, "bass-rumble-short", -8)],
         say=[("捜査の/秘密だ。/だれにも/言うな。", COPV, "ソ'オサノ/ヒミツダ'、ダ'レニモ/イウ'ナ")]),
    dict(who="man", set="room", pose="vcall", face="tired", cams=["high", "close"], z=0, label=FAIL, nobgm=True,
         say=[("男は、/だれにも/相談/できなくなった。", NARR)]),
    dict(who="cop", set="office", pose="stand", cams=["med", "close"], z=0, call=True, label=FAIL, nobgm=True,
         say=[("調べる/ために、/お金を/移して/ください。", COPV, "シラベ'ル/タメ'ニ、オカネオ'/ウツ'シテ/クダサ'イ")]),
    dict(who="man", set="room", pose="vcall", face="tired", cams=["med", "close"], z=0, label=FAIL, nobgm=True, ev=[(0.3, "bank")],
         sfx=[(0.3, "click-button-firm", -4), (0.32, "data-decrease-medium", -4), (0.9, "impact-medium-firm", -4)],
         say=[("男は、/言われるまま/送金した。", NARR)]),
    dict(who="man", set="room", pose="kneel", face="sad", cams=["orz", "high"], z=0, label=FAIL, fx="xmark", col="r", gray=True, roll=0.12, nobgm=True,
         acts=[(0, "vcall", "sad"), (5, "kneel", "sad")], sfx=[(5, "bass-sub-drop-medium", -3), (8, "notification-failure-fall", -6)],
         say=[("300万円が、/ぜんぶ/消えた。", NARR), ("うそだろ…", MANS, "ウ'ソダロ")]),
    # ここから電田計：一度だまされかけてから、手順を見せる
    dict(who="kei", set="room", pose="stand", cams=["kfull", "close"], z=0, ring=True, glint=22, lines=True, title=("警察から電話がきても", "電田計はいつも計算どおり"),
         ev=[(4, "hit")], sfx=[(0, "phone-ring-modern", -8), (4, "cinematic-slam-big", -6), (22, "shimmer-short-bright", -5)],
         say=[("警察から/電話がきても、/電田計は", NARR), ("いつも、/計算どおり。", KEI, "イ'ツモ、ケエサンド'オリ")]),
    dict(who="cop", set="office", pose="present", cams=["low"], z=0, call=True,
         acts=[(0, "stand"), (4, "present")], ev=[(6, "sparkle")], sfx=[(3, "whoosh-medium-medium", -6), (6, "shimmer-medium-bright", -8)],
         say=[("これが、/逮捕状だ。", COPV, "コレ'ガ、タイホジョ'オダ")]),
    dict(who="kei", set="room", pose="vcall", cams=["med", "full"], z=0, pad=0.9, screen="…",
         acts=[(0, "vcall"), (8, "kneel")], sfx=[(8, "whoosh-medium-medium", -6)],
         say=[("た、/逮捕…！？", KEI, "タ'、タイホ'？")]),
    dict(who="kei", set="room", pose="stand", cams=["close", "med", "close"], z=0, label="✅ 警察＋ビデオ通話＋お金＝サギ",
         acts=[(0, "kneel"), (4, "stand")], ev=[(4, "hit")],
         screens=[(0, "ERROR")], screensAt=[(1, "警察"), (2, "+ビデオ"), (3, "+お金"), (6, "=サギ")], labelAtChunk=6,
         chunkT=[0, 0.30, 1.16, 2.10, 2.94, 4.08, 4.62],  # Whisperで測った言葉の始まり（秒）
         sfx=[(0, "digital-denied", -4), (4, "impact-medium-hard", -6), (0.86, "data-number-land", -4)],
         say=[("でも、/警察。/ビデオ通話。/お金。/この3つが/そろったら、/詐欺だ。", NARR)]),
    dict(who="kei", set="room", pose="vcall", cams=["close", "low", "med"], z=0, label="✅ 本物の警察は逮捕状を見せない", screen="=サギ",
         say=[("本物の/警察は、/ビデオ通話で/逮捕状を/見せない。/お金を/振り込めとも、/言わない。", NARR)]),
    dict(who="kei", set="room", pose="hang", cams=["close", "med"], z=0, label="✅① いったん切る", screen="=サギ",
         acts=[(0, "vcall"), (5, "hang")], ev=[(8, "end")], sfx=[(7, "click-button-firm", -2), (8, "notification-message-out-clear", -6)],
         say=[("だから、/いったん/切る。", NARR)]),
    dict(who="cop", set="office", pose="stand", face="shock", cams=["close"], z=0, sweat=True,
         acts=[(0, "stand", "shock")], sfx=[(0, "notification-failure-pluck", -6)],
         say=[("えっ、/ちょっと…", COPV, "エ'ッ、チョ'ット")]),
    dict(who="kei", set="room", pose="vcall", cams=["close", "med", "close"], z=0, dial=True, label="✅② 自分で110番（相談は#9110）", screen="110",
         sfx=[(6, "phone-keypad", -6), (11, "phone-keypad", -6), (16, "phone-keypad", -6)],
         say=[("そして、/自分で/110番に/かける。/画面に/警察の/番号が/出ても、/信じない。", NARR)]),
    dict(who="kei", set="room", pose="phone", cams=["med", "close"], z=0, fam=True, label="✅③ 家族に話す", screen="家族",
         sfx=[(0, "notification-message-out-clear", -8)],
         say=[("だれにも/言うな、と/言われたら、/まず/家族に/話す。", NARR)]),
    dict(who="kei", set="room", pose="thumbs", screen="", mood="happy", cams=["close", "kfull"], z=0, glint=8, sub_card=True, pad=1.0,
         acts=[(0, "stand"), (5, "thumbs")], ev=[(8, "sparkle"), (0.8, "press")],
         sfx=[(5, "swish-medium", -8), (8, "shimmer-medium-sparkle", -5), (0.8, "click-button-firm", -1), (0.82, "notification-success-ding-ding", -8)],
         say=[("電田計は", NARR), ("いつも、/計算どおり。", KEI, "イ'ツモ、ケエサンド'オリ")]),
]

READ = {"電田計": "デンダケイ"}
def synth(text, v, kana=None):
    if v.get("sbv2"):
        import soundfile as sf
        a, sr = sf.read(SBP[text], dtype="float32")
        return np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a).astype(np.float32)
    for k, r in READ.items(): text = text.replace(k, r)
    p = f"{OUT}/cache/" + hashlib.md5(f"{text}|{v}|{kana}".encode()).hexdigest() + ".wav"
    if not os.path.exists(p):
        q = json.loads(op.open(urllib.request.Request(f"{H}/audio_query?" + urllib.parse.urlencode({"text": text, "speaker": v["id"]}), method="POST")).read())
        if kana:  # アクセントを手で指定
            q["accent_phrases"] = json.loads(op.open(urllib.request.Request(f"{H}/accent_phrases?" + urllib.parse.urlencode({"text": kana, "speaker": v["id"], "is_kana": "true"}), method="POST")).read())
        q.update(speedScale=v["speed"], intonationScale=v["inton"], outputSamplingRate=SR, prePhonemeLength=0.03, postPhonemeLength=0.05)
        open(p, "wb").write(op.open(urllib.request.Request(f"{H}/synthesis?speaker={v['id']}", data=json.dumps(q).encode(), headers={"Content-Type": "application/json"})).read())
        if v.get("robo"):
            os.system(f"ffmpeg -v error -y -i {p} -af \"{ROBO}\" -ar {SR} -ac 1 {p}.r.wav && mv {p}.r.wav {p}")
    with wave.open(p) as f:
        return np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768

SBP = sbv2_all([sy[0].replace("/", "") for sc in S for sy in sc["say"] if sy[1] is NARR])
t = 0.15; scenes = []; voices = []; sfxs = []
for i, s in enumerate(S):
    st = t; chunks = []
    for sy in s["say"]:
        text, v = sy[0], sy[1]; kana = sy[2] if len(sy) > 2 else None
        parts = text.split("/")
        x = synth(text.replace("/", ""), v, kana); d = len(x) / SR
        w = [len(pp) for pp in parts] if v.get("sbv2") else [len(synth(pp, v)) for pp in parts]; tot = sum(w); acc = 0
        for ci, (pp, ww) in enumerate(zip(parts, w)):
            ct = s["chunkT"][ci] if s.get("chunkT") and v is NARR else acc / tot * d
            chunks.append([round((t + ct) * FPS), pp.strip("、。"), v.get("col") or ("y" if v is KEI else s.get("col", "w"))]); acc += ww
        voices.append((t, x)); t += d + 0.08
    t += 0.12 + s.get("pad", 0)
    df = round(t * FPS) - round(st * FPS)
    fr = lambda w: w if isinstance(w, int) else round(w * df)
    for w, sid, g in s.get("sfx", []): sfxs.append((st + fr(w) / FPS, sid, g))
    extra = {}
    if s.get("acts"): extra["acts"] = [[fr(a[0])] + list(a[1:]) for a in s["acts"]]
    if s.get("ev"): extra["ev"] = [[fr(e[0]), e[1]] for e in s["ev"]]
    if s.get("screensAt"): extra["screens"] = [[fr(e[0]), e[1]] for e in s["screens"]] + [[chunks[k][0] - round(st * FPS), v] for k, v in s["screensAt"]]
    if s.get("labelAtChunk") is not None: extra["labelAt"] = chunks[s["labelAtChunk"]][0] - round(st * FPS)
    if s.get("labelAt") is not None: extra["labelAt"] = fr(s["labelAt"])
    if s.get("screens") and not s.get("screensAt"): extra["screens"] = [[fr(e[0]), e[1]] for e in s["screens"]]
    scenes.append(dict(s, **extra, start=round(st * FPS), end=round(t * FPS), chunks=chunks, say=None, sfx=None))
total = round((t + 0.6) * FPS); scenes[-1]["end"] = total
# 最後に最初の場面へもどる（ループ）
loop = dict(scenes[0], start=total - 18, end=total, chunks=[], loop=True); scenes[-1]["end"] = total - 18; scenes.append(loop)
json.dump(dict(id=ID, total=total, scenes=scenes), open(f"/home/user/youtube/anim/public/dk_{ID}.json", "w"), ensure_ascii=False)

AU = "/home/user/work/audio/"
def load(p):
    w = wave.open(p); ch = w.getnchannels(); sr = w.getframerate()
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, ch).mean(1) / 32768
    if sr != SR: a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a)
    return a
N = int(total / FPS * SR) + SR
out = np.zeros(N, np.float32)
for st, x in voices:
    i = int(st * SR); out[i:i + len(x)] += x[: N - i]
vo_only = out.copy()
# 効果音：sfx-kit（CC0）。音の「当たる点」(sync.at) を場面のタイミングにそろえる
import soundfile as sf
KIT = "/home/user/work/sfx-kit/"; CAT = {x["id"]: x for x in json.load(open(KIT + "sounds.json"))["sounds"]}
for st, sid, g in sfxs:
    c = CAT[sid]; a, sr = sf.read(KIT + c["file"], dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    if sr != SR: a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a)
    a = a[: int(2.5 * SR)]; i = max(0, int((st - c["sync"]["at"]) * SR)); m = min(len(a), N - i)
    out[i:i + m] += a[:m] * 2.0 * 10 ** (g / 20)
np.save(OUT + "/sfx_only.npy", out - vo_only); np.save(OUT + "/vo_only.npy", vo_only)
bg = load(AU + "bgm_pop.wav"); bg = np.tile(bg, N // len(bg) + 1)[:N] * 0.07
env = np.ones(N, np.float32)
for sc in scenes:
    if sc.get("nobgm"): env[int(sc["start"] / FPS * SR):int(sc["end"] / FPS * SR)] = 0.0
k = int(0.3 * SR); env = np.convolve(env, np.ones(k) / k, "same"); bg *= env
out += bg; out[-SR:] *= np.linspace(1, 0, SR); out /= max(1.0, np.abs(out).max() / 0.95)
with wave.open(OUT + "/mix_raw.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print("total", round(total / FPS, 1), "sec", len(scenes), "scenes")
