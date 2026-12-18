# 電田計ショート③「雪で車が動けなくても、エンジンをかけたまま眠るな」  python3 yk1.py
# 事実（JAF公式ページ。検索の要約で確認）：JAFユーザーテスト（2015年2月・旭川）で、マフラーが雪にうまった車は、開始16分で車内の一酸化炭素が400ppm（短時間の限度）に達した。マフラーのまわりを除雪した車はほとんど検知されず。窓を5cm開けても約40分で400ppm。
#       福井県警：できるだけエンジンを切る。かけるならマフラーのまわりをこまめに除雪。立ち往生は道路緊急ダイヤル #9910（JAF記事）。JAFの別テスト：エンジンを切っても毛布＋カイロで寒さをしのげた。
import hashlib, json, os, wave, urllib.request, urllib.parse
import numpy as np
ID = "yk1"
OUT = f"/home/user/work/dk/{ID}"; os.makedirs(OUT + "/cache", exist_ok=True)
H = "http://127.0.0.1:50021"; op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
SR, FPS = 48000, 30
NARR = dict(id=13, speed=1.08, inton=1.0, sbv2=True)  # ナレーションは Style-Bert-VITS2（jvnv-M2）
F = None  # 語尾を下げる加工は声がロボットっぽくなるので使わない（2026-12-17）
SB = {
 "雪で車が動けなくても、生き残りたいなら、エンジンをかけたまま眠るな。": ("Fear", 2, "ユ[キ]デク[ル][マ][ガ]ウ[ゴ][ケ]ナクテモ,イ[キ][ノ][コ][リ][タ]イナラ,[エ]ンジンオカ[ケ]タマ[マ]ネムル[ナ]!", F),
 "JAFのテストでは、マフラーが雪にうまると、たった16分で、危ないレベルに。": ("Surprise", 3, "[ジャ]フノ[テ]ストデワ,[マ]フラアガユ[キ]ニウ[マ][ル][ト],タ[ッ][タ]ジュ[ウ][ロ]ップンデ,ア[ブ][ナ]イ[レ]ベルニ.", F),
 "ひどい雪で、車が動けなくなった。": ("Sad", 3, None, F),
 "雪がつもって、マフラーがうまった。": ("Fear", 3, None, F),
 "逃げ場をなくした排気ガスが、車の中に入ってくる。": ("Fear", 3, "ニ[ゲ][バ][オ]ナ[ク][シ][タ]ハ[イ][キ][ガ]スガ,ク[ル][マ][ノ][ナ]カニ[ハ]イッテ[ク]ル.", F),
 "男は、そのまま目を覚まさなかった。": ("Sad", 4, "オ[ト][コ]ワ,ソ[ノ][マ][マ][メ]オサ[マ]サナカッタ.", None),
 "雪で車が動けなくても、電田計は": ("Happy", 2, None, None),
 "まず、できるだけエンジンを切る。寒さは、毛布やカイロでしのぐ。": ("Happy", 3, None, F),
 "エンジンをかけるなら、マフラーのまわりの雪を、こまめにどける。": ("Happy", 3, "[エ]ンジンオカ[ケ]ルナラ,[マ]フラアノマ[ワ][リ][ノ]ユ[キ]オ,コ[マ][メ][ニ]ド[ケ][ル].", F),
 "窓を少し開けても、それだけでは防げない。": ("Angry", 3, None, F),
 "動けないときは、道路緊急ダイヤル、シャープ9910。具合が悪ければ、すぐ119番に電話。": ("Happy", 3, "ウ[ゴ][ケ]ナイ[ト]キワ,[ド]オロキ[ン][キュ][ウ]ダ[イ][ヤ][ル],[シャ]アプ,[キュ]ウ[キュ]ウイ[チ]マル.グ[ア][イ][ガ]ワ[ル]ケレバ,[ス]グヒャ[ク][ジュ][ウ][キュ]ウバンニ,デ[ン][ワ].", None),
 "あなたの車に、スコップ、積んでる？": ("Happy", 4, "ア[ナ]タノク[ル][マ][ニ],ス[コ]ップ,ツ[ン][デ][ル]?", None),
 "電田計は": ("Happy", 2, None, None),
 "さむっ…暖房つけて待とう。": ("Sad", 2, "サ[ム]イ...ダ[ン][ボ][オ]ツ[ケ]テマ[ト]オ.", None),
 "なんか…ねむい…": ("Sad", 3, None, None),
 "いつも、計算どおり。": ("Neutral", 1, "[イ]ツモ,ケ[エ][サ][ン][ド]オリ.", None),
 "暖房、スイッチオン…": ("Happy", 2, None, None),
 "…計算、しなおし。": ("Sad", 2, None, None),
 "排気ガスの出口、確保。": ("Happy", 3, "ハ[イ][キ][ガ]スノ[デ]グチ,[カ]クホ.", None),
}
YOMI = [("眠るな。", "眠るな！"), ("電田計", "デンダケイ"), ("シャープ9910", "シャープ、キュウキュウイチマル"), ("9910", "キュウキュウイチマル"), ("119番に電話", "ひゃくじゅうきゅうばんに、でんわ"), ("カイロ", "かいろ"), ("積んでる", "つんでる"), ("さむっ", "さむい")]
def yomi(t):
    for k, r in YOMI: t = t.replace(k, r)
    return t
TAKE = {"JAFのテストでは、マフラーが雪にうまると、たった16分で、危ないレベルに。": 2, "雪がつもって、マフラーがうまった。": 3, "エンジンをかけるなら、マフラーのまわりの雪を、こまめにどける。": 2, "雪で車が動けなくても、生き残りたいなら、エンジンをかけたまま眠るな。": 2, "いつも、計算どおり。": 4, "動けないときは、道路緊急ダイヤル、シャープ9910。具合が悪ければ、すぐ119番に電話。": 2}
def sbv2_all(lines):
    jobs = []
    for t in lines:
        st, w, acc, *rest = SB[t]; fall = rest[0] if rest else None
        out = f"{OUT}/cache/sb_" + hashlib.md5(f"{t}|{st}|{w}|{acc}|{fall}|nat1.1|{yomi(t)}{"|t" + str(TAKE[t]) if t in TAKE else ""}".encode()).hexdigest() + ".wav"
        jobs.append(dict(out=out, text=yomi(t), style=st, w=w, acc=acc, model="jvnv-M2-jp", fall=fall, inton=1.1, sdp=0.5))
    json.dump(jobs, open(f"{OUT}/sb_jobs.json", "w"), ensure_ascii=False)
    os.system(f"/home/user/work/sbv2env/bin/python /home/user/youtube/dk/sbv2_batch.py {OUT}/sb_jobs.json 2>&1 | grep '^ok'")
    return {t: j["out"] for t, j in zip(lines, jobs)}
KEI = dict(sbv2=True, kei=True)  # 1つの声：ナレーターと同じ声
KEIR = dict(sbv2=True, kei=True, robo=True)  # 決めゼリフ「いつも、計算どおり」だけロボット加工
MAN = dict(sbv2=True)  # 男もナレーターと同じ声
MANS = dict(sbv2=True)
ROBO = "aeval='val(0)*(0.8+0.2*sin(2*PI*55*t))':c=same,aecho=0.8:0.85:7|13:0.4|0.25,highpass=f=150"

FAIL = "❌ エンジンをかけたまま待つ"
RED = {"眠るな", "16分で", "危ないレベルに", "入ってくる", "覚まさなかった", "防げない", "119番に"}  # 危ない言葉は赤い字幕
SN = dict(set="snow")
S = [
    # 0秒目：雪にうもれた車の中で、排気ガスがたまっている
    dict(SN, who="man", pose="sitsleep", face="tired", cams=["close", "carside", "close"], z=0, snow=0.9, gas=0.8, engine=True, title=("雪で車が動けなくても", "エンジンをかけたまま眠るな"),
         ev=[(0, "hit")], sfx=[(0, "impact-heavy-hard", -6), (0.4, "bass-rumble-long", -10)],
         say=[("雪で車が/動けなくても、/生き残りたいなら、/エンジンを/かけたまま/眠るな。", NARR)]),
    dict(SN, who="man", pose="sitsleep", face="tired", cams=["muffler", "rear", "gasside"], z=0, snow=0.9, gas=0.8, engine=True, mark=True,
         num=dict(top="マフラーが雪にうまると", n=16, unit="分", sub="車内が危ないレベル（JAFのテスト）", tag="たった16分！", src="出典：JAFユーザーテスト（2015年）"),
         sfx=[(0, "data-countup-medium", -6), (26, "impact-medium-hard", -4)],
         say=[("JAFの/テストでは、/マフラーが/雪にうまると、/たった/16分で、/危ないレベルに。", NARR)]),
    dict(SN, who="man", pose="sit", cams=["carwide", "close"], z=0, snow=0.25, engine=True,
         sfx=[(0, "whoosh-slow-soft", -8)],
         say=[("ひどい雪で、/車が/動けなくなった。", NARR)]),
    dict(SN, who="man", pose="sitcold", face="normal", cams=["close", "carside"], z=0, snow=0.3, engine=True, label=FAIL,
         acts=[(0, "sitcold", "normal"), (0.55, "sit", "normal")], sfx=[(0.55, "click-button-firm", -4)],
         say=[("さむっ…/暖房つけて/待とう。", MAN)]),
    dict(SN, who="man", pose="sit", cams=["rear", "muffler"], z=0, snow0=0.3, snow=0.85, engine=True, label=FAIL, mark=True,
         ev=[(0.75, "hit")], sfx=[(0.75, "impact-medium-hard", -6)],
         say=[("雪が/つもって、/マフラーが/うまった。", NARR)]),
    dict(SN, who="man", pose="sit", cams=["gasside", "close"], z=0, snow=0.85, gas0=0.2, gas=0.8, engine=True, label=FAIL, nobgm=True,
         sfx=[(0, "bass-rumble-medium", -6)],
         say=[("逃げ場を/なくした/排気ガスが、/車の中に/入ってくる。", NARR)]),
    dict(SN, who="man", pose="sit", face="tired", cams=["close"], z=0, snow=0.85, gas=0.75, engine=True, label=FAIL, nobgm=True,
         acts=[(0, "sit", "tired"), (0.6, "sitsleep", "tired")],
         say=[("なんか…/ねむい…", MANS)]),
    dict(SN, who="man", pose="sitsleep", face="tired", cams=["carside", "carwide"], z=0, snow=0.95, gas=0.85, engine=True, label=FAIL, fx="xmark", gray=True, roll=0.1, nobgm=True,
         sfx=[(0, "bass-sub-drop-medium", -3), (8, "notification-failure-fall", -6)],
         say=[("男は、/そのまま/目を/覚まさなかった。", NARR)]),
    # ここから電田計
    dict(SN, who="kei", pose="sitcold", cams=["kfront", "close", "kfront"], z=0, snow=0.85, engine=True, glint=22, lines=True, title=("雪で車が動けなくても", "電田計はいつも計算どおり"),
         ev=[(4, "hit")], sfx=[(4, "cinematic-slam-big", -6), (22, "shimmer-short-bright", -5)],
         say=[("雪で車が/動けなくても、/電田計は", NARR), ("いつも、/計算どおり。", KEIR, "イ'ツモ、ケエサンド'オリ")]),
    dict(SN, who="kei", pose="sitpoint", cams=["close", "close", "muffler"], z=0, snow=0.85, engine=True, gas=0.4, label="❌ マフラーがうまったまま暖房", pad=0.4,
         acts=[(0, "sit"), (8, "sitpoint")], screens=[(0, ""), (0.3, "ERROR")], ev=[(0.3, "hit")], sfx=[(14, "click-button-firm", -6), (0.3, "digital-denied", -2)],
         say=[("暖房、/スイッチオン…", KEI), ("…計算、/しなおし。", KEI, "ケエサン'、シナオシ'")]),
    dict(SN, who="kei", pose="sit", cams=["kfront", "close", "kfront"], z=0, snow=0.85, engine=False, blanket=True, label="✅① できるだけエンジンを切る",
         acts=[(0, "sit"), (0.25, "sitcold")], ev=[(0.05, "hit")], screen="OFF",
         sfx=[(0.05, "digital-power-down", -4), (0.5, "swish-medium", -8)],
         say=[("まず、/できるだけ/エンジンを/切る。/寒さは、/毛布や/カイロで/しのぐ。", NARR)]),
    dict(SN, who="kei", pose="shovel", out=True, cams=["dig", "digclose", "digback"], z=0, snow0=0.85, snow=0.85, clear=True, engine=True, mark=True,
         label="✅② かけるならマフラーの雪をどける", sfx=[(0.1, "swish-hard", -8), (0.35, "swish-hard", -8), (0.6, "swish-hard", -8)],
         say=[("エンジンを/かけるなら、/マフラーの/まわりの/雪を、/こまめに/どける。", NARR)]),
    dict(SN, who="kei", pose="shovel", out=True, cams=["digface"], z=0, snow=0.85, clear=True, engine=True, screen="OK", mood="happy",
         ev=[(0.4, "sparkle")], sfx=[(0.4, "shimmer-medium-sparkle", -6)],
         say=[("排気ガスの/出口、/確保。", KEI, "ハイキガ'スノ/デ'グチ、カクホ'")]),
    dict(SN, who="kei", pose="sit", cams=["wingap", "kfront"], z=0, snow=0.85, engine=True, gas0=0.3, gas=0.7, win=1, mood="sad", screens=[(0, ""), (0.55, "NG")], label="❌ 窓を開けるだけで安心する",
         sfx=[(0.1, "whoosh-medium-soft", -8), (0.6, "notification-failure-pluck", -8)],
         say=[("窓を/少し/開けても、/それだけでは/防げない。", NARR)]),
    dict(SN, who="kei", pose="sitphone", cams=["close", "kfront", "close", "kfront"], z=0, snow=0.85, clear=True, engine=False, blanket=True, label="✅③ 動けないときは #9910", screen="#9910",
         sfx=[(0.15, "phone-keypad", -6), (0.3, "phone-keypad", -6)],
         say=[("動けない/ときは、/道路緊急/ダイヤル、/シャープ/9910。/具合が/悪ければ、/すぐ/119番に/電話。", NARR)]),
    dict(SN, who="kei", pose="sitpoint", cams=["kfront", "close"], z=0, snow=0.85, engine=False, blanket=True, mood="happy",
         sfx=[(0, "notification-success-soft", -8)],
         say=[("あなたの/車に、/スコップ、/積んでる？", NARR)]),
    dict(SN, who="kei", pose="sitthumbs", screen="", mood="happy", cams=["kfront", "close"], z=0, snow=0.85, engine=False, blanket=True, glint=8, sub_card=True, pad=1.0,
         acts=[(0, "sit"), (5, "sitthumbs")], ev=[(8, "sparkle"), (0.8, "press")],
         sfx=[(5, "swish-medium", -8), (8, "shimmer-medium-sparkle", -5), (0.8, "click-button-firm", -7), (0.82, "notification-success-ding-ding", -8)],
         say=[("電田計は", NARR), ("いつも、/計算どおり。", KEIR, "イ'ツモ、ケエサンド'オリ")]),
]

READ = {"電田計": "デンダケイ"}
def synth(text, v, kana=None):
    if v.get("sbv2"):
        import soundfile as sf
        sp = SBP[text]
        lp = sp + ".low.wav"
        if not os.path.exists(lp): os.system(f"ffmpeg -v error -y -i {sp} -af rubberband=pitch=0.944:formant=preserved {lp}")
        sp = lp
        if v.get("robo"):
            rp = sp + ".robo.wav"
            if not os.path.exists(rp): os.system(f"ffmpeg -v error -y -i {sp} -af \"{ROBO}\" -ac 1 {rp}")
            sp = rp
        a, sr = sf.read(sp, dtype="float32")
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

SBP = sbv2_all(list(dict.fromkeys(sy[0].replace("/", "") for sc in S for sy in sc["say"] if sy[1].get("sbv2"))))
# 字幕の時刻：文字数ではなく「音の数（モーラ）」と、声の中の「間（無音）」で決める
_all = sorted({yomi(pp) for sc in S for sy in sc["say"] if sy[1].get("sbv2") for pp in sy[0].split("/")})
json.dump(_all, open(f"{OUT}/mora_in.json", "w"), ensure_ascii=False)
os.system(f"/home/user/work/sbv2env/bin/python /home/user/youtube/dk/mora_count.py {OUT}/mora_in.json {OUT}/mora.json 2>/dev/null")
MORA = json.load(open(f"{OUT}/mora.json"))
def chunk_times(parts, x):
    a = np.abs(x); hop = int(SR * 0.01); n = len(a) // hop
    rms = np.array([a[i * hop:(i + 1) * hop].mean() for i in range(n)]); on = rms > rms.max() * 0.04
    idx = np.where(on)[0]; s0, s1 = idx[0], idx[-1] + 1
    gaps = []; i = s0
    while i < s1:
        if not on[i]:
            j = i
            while j < s1 and not on[j]: j += 1
            if j - i >= 7: gaps.append((i, j))
            i = j
        else: i += 1
    m = [MORA.get(yomi(pp), len(pp)) for pp in parts]
    bounds = [k for k, pp in enumerate(parts[:-1]) if pp.strip()[-1:] in "、。…？"]
    if bounds and len(gaps) >= len(bounds):
        tot_m = sum(m); cum = np.cumsum(m); g = []; used = set()
        for b in bounds:  # 音の数から見込んだ時刻に、いちばん近い「間」を選ぶ
            exp = s0 + (s1 - s0) * cum[b] / tot_m
            cand = [q for q in gaps if q not in used and (not g or q[0] > g[-1][0])]
            if not cand: break
            q = min(cand, key=lambda q: abs((q[0] + q[1]) / 2 - exp)); g.append(q); used.add(q)
        if len(g) < len(bounds): g = sorted(sorted(gaps, key=lambda q: q[0] - q[1])[:len(bounds)])
        edges = [(s0, g[0][0])] + [(g[k][1], g[k + 1][0]) for k in range(len(g) - 1)] + [(g[-1][1], s1)]
        groups = []; st = 0
        for b in bounds: groups.append(list(range(st, b + 1))); st = b + 1
        groups.append(list(range(st, len(parts))))
    else:
        edges = [(s0, s1)]; groups = [list(range(len(parts)))]
    ct = [0.0] * len(parts)
    for (e0, e1), gr in zip(edges, groups):
        tot = sum(m[k] for k in gr); acc = 0
        for k in gr: ct[k] = (e0 + (e1 - e0) * acc / tot) * 0.01; acc += m[k]
    return ct
t = 0.15; scenes = []; voices = []; sfxs = []
for i, s in enumerate(S):
    st = t; chunks = []
    for sy in s["say"]:
        text, v = sy[0], sy[1]; kana = sy[2] if len(sy) > 2 else None
        parts = text.split("/")
        x = synth(text.replace("/", ""), v, kana); d = len(x) / SR
        w = [len(pp) for pp in parts] if v.get("sbv2") else [len(synth(pp, v)) for pp in parts]; tot = sum(w); acc = 0
        CT = chunk_times(parts, x) if v.get("sbv2") else None
        for ci, (pp, ww) in enumerate(zip(parts, w)):
            ct = CT[ci] if CT else acc / tot * d
            chunks.append([round((t + ct) * FPS), pp.strip("、。"), "r" if pp.strip("、。？") in RED else (v.get("col") or ("y" if v.get("kei") else s.get("col", "w")))]); acc += ww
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
loop = dict(scenes[0], start=total - 18, end=total, chunks=[], loop=True, cams=scenes[0]["cams"][:1]); scenes[-1]["end"] = total - 18; scenes.append(loop)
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
