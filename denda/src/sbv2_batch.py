# Style-Bert-VITS2 でまとめて読む。アクセントは [高] と 低 の書き方で手で指定できる。
# 使い方: sbv2env/bin/python sbv2_batch.py jobs.json   （jobs: [{"out","text","style","w","acc","model"}]）
import sys, json, os, glob, numpy as np, soundfile as sf
from style_bert_vits2.nlp import bert_models
from style_bert_vits2.constants import Languages
B = "ku-nlp/deberta-v2-large-japanese-char-wwm"
bert_models.load_model(Languages.JP, B).float()  # 新しいtransformersは半精度で読むので戻す
bert_models.load_tokenizer(Languages.JP, B)
from style_bert_vits2.tts_model import TTSModel
from style_bert_vits2.nlp.japanese.g2p_utils import kata_tone2phone_tone

SMALL = set("ャュョァィゥェォヮ")
def parse(acc):
    """'サ[ガ][ス]マエニ,' → [('サ',0),('ガ',1),...]"""
    out, i = [], 0
    while i < len(acc):
        c = acc[i]
        if c == "[":
            j = acc.index("]", i); out.append([acc[i + 1:j], 1]); i = j + 1; continue
        if c in ",.?!":
            out.append([c, 0])
        elif c in SMALL and out:
            out[-1][0] += c
        else:
            out.append([c, 0])
        i += 1
    return [tuple(x) for x in out]

def fall_end(a, sr, sec, semis):
    """語尾を下げる：最後の sec 秒の声の高さを、なめらかに semis 半音まで下げる（声色はそのまま）"""
    import pyworld as pw
    x = a.astype(np.float64)
    f0, t = pw.harvest(x, sr, f0_floor=70, f0_ceil=400, frame_period=5)
    sp = pw.cheaptrick(x, f0, t, sr); ap = pw.d4c(x, f0, t, sr)
    v = np.where(f0 > 0)[0]
    if len(v) == 0: return a
    end = t[v[-1]]; k = np.clip((t - (end - sec)) / sec, 0, 1)
    k = k * k * (3 - 2 * k)
    f0 = f0 * 2 ** (-semis * k / 12)
    y = pw.synthesize(f0, sp, ap, sr, frame_period=5)
    return (y[: len(a)] * (np.abs(a).max() / max(1e-6, np.abs(y).max()))).astype(np.float32)

models = {}
for j in json.load(open(sys.argv[1])):
    if os.path.exists(j["out"]): continue
    M = j.get("model", "jvnv-M2-jp")
    if M not in models:
        D = f"/home/user/work/sbv2/models/{M}"
        models[M] = TTSModel(model_path=glob.glob(D + "/*.safetensors")[0], config_path=D + "/config.json", style_vec_path=D + "/style_vectors.npy", device="cpu")
    kw = {}
    if j.get("acc"):
        pt = kata_tone2phone_tone(parse(j["acc"])); ph = [p for p, _ in pt]; to = [t for _, t in pt]
        kw = dict(given_phone=ph, given_tone=to)
    sr, a = models[M].infer(j["text"], style=j.get("style", "Neutral"), style_weight=j.get("w", 1), length=j.get("length", 0.95), sdp_ratio=0.3, **kw)
    if j.get("fall"): a = fall_end(a.astype(np.float32) / 32768 if a.dtype == np.int16 else a, sr, *j["fall"])
    sf.write(j["out"], a, sr)
    print("ok", j["text"])
