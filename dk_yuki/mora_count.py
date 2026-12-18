# 使い方: sbv2env/bin/python mora_count.py in.json out.json  （文字列のリスト → 音の数）
import sys, json
from style_bert_vits2.nlp import bert_models
from style_bert_vits2.constants import Languages
bert_models.load_tokenizer(Languages.JP, "ku-nlp/deberta-v2-large-japanese-char-wwm")
from style_bert_vits2.nlp.japanese.g2p_utils import g2kata_tone
from style_bert_vits2.nlp.japanese.normalizer import normalize_text
out = {}
for t in json.load(open(sys.argv[1])):
    try: kt = g2kata_tone(normalize_text(t))
    except Exception: kt = [(c, 0) for c in t]
    out[t] = max(1, sum(1 for k, _ in kt if k not in ",.?!…-'"))
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False)
