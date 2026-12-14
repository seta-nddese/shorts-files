# せたーん（@annnakoto）長尺動画 制作ノウハウまとめ（2026-12-14時点）

新しいチャットでは、まずこのファイルを読んでから作業を始めること。

---

## 0. いつも守るルール（ユーザーとの約束）

- 返事は**日本語で、分かりやすく**。ユーザーは**Androidスマホだけ**で作業している。
- 私（Claude）は**司令塔**。自分で決めて進め、本当に選んでほしいことだけ聞く。
- プロンプトや文章は**全部そのままコピペできる形**で送る。1つのプロンプトにつき1つのコードブロック。
  - 「全部プロンプト」と言われたら、**全部を省略なしで**送り直す。
- **GitHubのトークンは絶対に表示・出力しない。** 秘密の値はチャットにも環境変数にも書かない。
- vidIQ はクレジット0。**有料のツールは使わない。**
- **動画は、許可なく消さない。**
- **効果音は、使う前に一度ユーザーに送って許可をもらう。**
  - 許可ずみの音：pon / don / wind / knock / heart / chin / tick
- **PRは作らない。** push先はブランチ `claude/youtube-video-concept-ur04cs`（seta-nddese/shorts-files）だけ。
- 「知らない日本」はユーザーが自分で運営しているチャンネル。**こちらは触らない。**
  - Zapier の接続 02660085-... は使わない。
- アップロード先は**せたーん（@annnakoto）だけ**。Zapier の connection_id は `02744903-c4cf-8255-890d-082140771e93`。
- メインチャンネルの動画は、**できたら自分でアップしてよい**（ユーザーの許可あり）。
- **背景画像はユーザーが作る。** こちらはプロンプトを送るだけ。

---

## 1. 今までの結果（数字）と分かったこと

| 動画 | ID | 再生数 | メモ |
|---|---|---|---|
| ネットカフェで1か月暮らすとどうなるのか？ | yqq4OK4T1a4 | 4,984（12/14） | **伸びた。** シリーズの原点 |
| カプセルホテルで1か月 | JFlD6-Coplg | 365（公開直後） | 12/14 15:00 公開 |
| 軽バンで1か月 | HpgZYkMEIFM | - | 12/15 15:00 公開予約ずみ |
| コロナ系シミュレーション | m-bAJg_6bno | 72 | **伸びなかった** |
| もしも③（ショート） | gKT4WocP8Tg | 984 | 12/13 時点 |

分かったこと：

- **「〇〇で1か月暮らすとどうなるのか？」シリーズは強い。** 続ける。
- 長尺は**8分以上**にする（途中にも広告を入れられるため）。
- サムネは**伸びたネカフェ版と同じ雰囲気**を守り、絵と言葉だけ毎回変える。
  - 左側に大きな文字を縦に積み、1語だけ色を変える。
  - 左下に、少し傾けた赤いバッジ。
  - 右上に、白い丸いラベル。
  - **まったく違うデザインはNG**（「伸びたのとおんなじ雰囲気ではありたい」）。
  - **寝ている棒人間はNG**（「不自然すぎ」）。座っている姿にする。
- 投稿時間は **15:00（日本時間）** がおすすめ。ユーザーは 9:00 か 15:00 を希望している。
- 参考になる他チャンネルの数字：
  - 避難所系：46.5万（レスキューハウス）、36.7万（CBC）、16.7万（避難所に行ってはいけない）
  - 「〇〇で暮らす」系：1日1000円生活 18.7万、軽キャンピングカー 8.3万

---

## 2. これから作る順番（合意ずみ「それでいこ」）

1. 軽バン編（kv1）… 12/15 15:00 に予約公開
2. **避難所で1か月**（災害シリーズ）
   - 背景プロンプト15枚はユーザーに送りずみ。画像が届いたら作る。
   - 01 地震直後の部屋 / 02 停電の町 / 03 夜の学校の門・避難所 / 04 体育館の避難所（昼）
   - 05 体育館（夜） / 06 段ボールベッドの仕切り / 07 仮設トイレ / 08 給水車
   - 09 炊き出し / 10 壊れた家 / 11 空っぽのコンビニ / 12 救護室
   - 13 充電コーナー / 14 仮設住宅 / 15 仮設住宅の中（夕方）
3. そのあと、数字を見て決める：**刑務所** / **無人島** / **家賃1万円**
4. ほかにやりたいこと
   - ネカフェ版の予告ショート
   - 再生リスト「〇〇で1か月暮らしてみた」を作る
   - ネカフェ・カプセルの視聴維持率を確認する
   - 毎日の「もしも」ショート

---

## 3. 作業場所（クラウドのLinux）

```
/home/user/youtube/            制作キット本体（このzipの中身）
  anim/                        Remotion 4.0.290（アニメ）
    src/Nc.tsx                 長尺テンプレート（コンポジション名 Nc-<id>）
    src/NcThumb.tsx            サムネ（NcThumb1 / CpThumb1 / KvThumb1）
    src/Cv.tsx                 コロナ編（walkOffset を Nc.tsx から使う）
    src/WalkTest.tsx           歩き方テスト用
    src/Root.tsx               コンポジションの登録
    public/nc|cp|kv|cv/bgNN.jpg  背景（1920×1080）
    public/nc_<id>.json        台本から作ったタイムライン
  netcafe/ capsule/ kei/ corona/  台本（nc1.py, cp1.py, kv1.py ...）と build.py
  moshi/                       もしもショート
/home/user/work/audio/         BGM（bgm_sad / warm / pop）と効果音
/home/user/work/vv/linux-cpu-x64/  VOICEVOX エンジン 0.26.2
/home/user/shorts-files/       GitHub（アップロード用の置き場）
```

- 作業環境は**チャットごとに別**。新しいチャットではこのzipから戻す。
  1. `unzip` する。
  2. `anim/` で `npm install` を実行する。
  3. VOICEVOX を入れ直す（GitHub の VOICEVOX/voicevox_engine の Releases にある linux-cpu-x64 版）。
  4. `/home/user/work/audio/` に音を置く（zip の `audio/` にある）。

---

## 4. 長尺動画の作り方（手順）

### 4-1. 台本を書く（例：kei/kv1.py）

- 1行が1カット：`dict(t="セリフ", bg="bg03", pose="sit", face="happy", card=..., chap="1日目", st=...)`
- 主な変数：
  - `ID`：コンポジション名になる（例：`Nc-kv1`）
  - `DIR`：背景のフォルダ名（例：`kv`）
  - `MLABEL`：HUDのお金のラベル（例：「浮いた額」。書かなければ「所持金」）
  - `TITLE`：動画のタイトル
- 冒頭のつかみの型：
  - 「もしもあなたが〇〇したら？」で始める。
  - 「これは〇〇の30日間の記録。そして30日後、〜した話。」で本編へつなぐ。
- 章の目安：1,3,5,7,10,14,17,20,25,30日目。
- 事実は調べて、台本の頭にコメントで出典を書く。
  - 例：国交省「道の駅は宿泊目的の利用は遠慮を」
  - 例：雪でマフラーがふさがるとCO中毒
  - 例：熊本地震の車中泊でエコノミークラス症候群
- 時間が足りないとき（8分未満）は、導入や章の中にセリフを足す。

### 4-2. 声とタイムラインを作る

```
# VOICEVOX を起動する（起動まで約20秒）
cd /home/user/work/vv/linux-cpu-x64 && (nohup ./run --host 127.0.0.1 --port 50021 > /home/user/work/vv.log 2>&1 &)

# ビルドする（声・字幕・タイムライン・BGM入りの音・概要欄の章）
cd /home/user/youtube/kei && python3 build.py kv1
# 出力先：/home/user/work/kei/kv1/
#   mix_raw.wav, desc.txt, chaps.txt
#   anim/public/nc_kv1.json
```

- ナレーターは **青山龍星（VOICEVOX id 13）**、speed 1.0 / inton 1.05。

### 4-3. 静止画で点検する（全部のカットを見る）

```
cd /home/user/youtube/anim && node stills.mjs Nc-kv1 /home/user/work/kei/stills 0 300 600 ...
```

点検のポイント：

- 字幕に人物が隠れていないか。
- 昼と夜の背景がセリフと合っているか。
- 立ち位置が背景の床と合っているか。
  - Nc.tsx の `PLACE_*` に、背景ごとの `{x, y, h}` を書く。
  - 姿勢ごとに `sit` / `lie` / `bench` を分けて書ける。

### 4-4. 型チェックと書き出し

```
cd /home/user/youtube/anim
npx tsc --noEmit -p . --ignoreDeprecations 6.0   # Main.tsx(92) の古いエラーだけならOK
npx remotion render src/index.ts Nc-kv1 /home/user/work/kei/kv1/v_noaudio.mp4 --concurrency=4 --crf=21 --muted --log=error > r.log 2>&1
```

- 約1.5万フレームで、だいたい20〜40分かかる。バックグラウンドで実行する。

### 4-5. 音を重ねて仕上げる（100MB未満にする）

```
ffmpeg -i mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 mix.wav
ffmpeg -i v_noaudio.mp4 -i mix.wav -map 0:v -map 1:a -c:v libx264 -b:v 1250k -maxrate 2500k -bufsize 5000k -preset slow -tune animation -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart -shortest v.mp4
```

- 8分12秒で約84MBになる。

### 4-6. サムネ

```
npx remotion still src/index.ts KvThumb1 /home/user/work/kei/kv1/thumb.png
```

- 背景を拡大したいときは、親の div に `transform: scale(1.38)` をかける。
  - 画像だけを拡大すると、左に黒い帯が出た。

---

## 5. アップロードと予約（Zapier）

1. 動画とサムネを GitHub に置く。
   - `/home/user/shorts-files/up_kv1.mp4` と `.jpg` にコピーする。
   - `git add -f` して、コミットして、push する。
   - push は失敗したら、間をあけて最大4回まで再試行する。
2. アップロードする。
   - 使うツール：`mcp__Zapier__execute_zapier_write_action`
   - selected_api：`YouTubeV4CLIAPI`
   - action：`upload_video`
   - connection_id：`02744903-c4cf-8255-890d-082140771e93`
   - 設定する値：
     - title
     - video：`https://raw.githubusercontent.com/seta-nddese/shorts-files/claude/youtube-video-concept-ur04cs/up_kv1.mp4`
     - description
     - tags（リスト）
     - category_id："24"
     - privacy_status："private"
     - made_for_kids："false"
     - notify_subscribers："false"
     - default_language："ja"
     - default_audio_language："ja"
3. 予約公開を設定する。
   - action：`_zap_raw_request`（youtube_make_api_mutating_request）
   - params：`{url: "https://www.googleapis.com/youtube/v3/videos", method: "PUT", fail_on_errors: false, querystring: {part: "status"}, body: "<JSONの文字列>"}`
   - **body は必ず「JSONの文字列」で渡す。** 辞書で渡すと 400 エラーになる。
   - body の例：`"{\"id\":\"ID\",\"status\":{\"privacyStatus\":\"private\",\"publishAt\":\"2026-12-15T06:00:00Z\",\"selfDeclaredMadeForKids\":false,\"embeddable\":true,\"license\":\"youtube\",\"publicStatsViewable\":true}}"`
   - 日本時間の15:00は、UTCの06:00Z。
4. サムネを設定する。
   - action：`upload_video_thumbnail`
   - 値：`{video_id, thumbnail: <rawのURL>}`
5. 片づける。GitHub の一時ファイルを `git rm` して、push する。
6. 再生数を見る。
   - action：`_zap_raw_request`（youtube_make_api_get_request）
   - videos の part=statistics、method GET。

---

## 6. 背景画像のコツ

- 画像が届いたら、PILで 1920×1080 に直して、`anim/public/<dir>/bgNN.jpg` に保存する。
- **番号と中身の対応は、一覧画像（コンタクトシート）で必ず確認する。**
  - カプセル編では 09 と 11 が入れ替わっていた。
- 同じ車や部屋が何枚も出るときは、プロンプトで毎回**同じ言葉で説明する**（例：白い軽バン）。
- 車の中は**横から見ると不自然**になった。**後ろのドアを開けて、後ろから見た構図**にすると良くなった。
- 夜の背景は、Nc.tsx の `NIGHTS` に書いておく。夜の背景では人物が暗くなる。
- 背景の一覧（これまでのもの）：
  - **cp（カプセル）**
    - 01 外観夜 / 02 受付 / 03 廊下 / 04 カプセル明 / 05 カプセル暗
    - 06 脱衣所 / 07 ロッカー / 08 ラウンジ / 09 パウダールーム / 10 倉庫
    - 11 ラーメン / 12 河川敷 / 13 夜コンビニ / 14 不動産屋 / 15 新しい部屋
  - **kv（軽バン）**
    - 01 中古車屋 / 02 道の駅夜 / 03 バン後ろ開け昼 / 04 同夜ランタン / 05 夜のトイレ
    - 06 銭湯夕方 / 07 コインランドリー / 08 雪の駐車場 / 09 海の朝日 / 10 引っ越し中の部屋
    - 11 夜のオフィス / 12 ファミレス / 13 峠の夕日 / 14 ホームセンター / 15 畳の部屋（夕日、外にバン）

---

## 7. 棒人間の歩き方（ユーザーが「かんぺき」と言った設定）

- 歩きの進み具合：`位相 = 進んだ距離 / (身長 × 0.2)`
- 足が地面についている時間が60%、浮いている時間が40%。
- 地面についている足は**すべらせない**（固定する）。
- ひざは、ももとすねを同じ長さ（0.235）にした2本の骨で計算する（IK）。
- 腰は、足の真上に来たときにいちばん高くなるよう、少し上下させる。
- かかとを上げ、足を前に出すときは早めに持ち上げる。
- 腕は±18°振り、前に出すときにひじを曲げる。目は進む方向に少し寄せる。
- **手足は全部黒。** 奥の手足を灰色にするのはNG（「色が違うのはなんで？」と言われた）。
- 速さ：`D = min(0.36 × 身長 × フレーム数 / 30, 1000)`。`walkOffset()` で使う。

---

## 8. 軽バン編（kv1）の情報

- タイトル：賃貸をやめて軽バンで1か月暮らすとどうなるのか？いくら貯まるか計算したら…
  - 「家賃」ではなく「**賃貸**」と書く（ユーザーの指摘）。
- お金の設定：
  - アパート暮らしは1日3,500円、軽バン暮らしは1日2,620円 → 1日880円浮く。
  - 出費：道具 −75,000（1日目）、冬用寝袋 −15,000（14日目）、駐車場 −8,000（20日目）。
  - 30日目の HUD は −71,600。
- 結末：家賃35,000円の畳の部屋を借りる。バンは手放さない。
- 長さは8:10。サムネは「浮いたお金がマイナス!?」「家賃 0円」。
- タグ：車中泊, 軽バン, 軽バン生活, 1か月生活, もしも, 節約, リアル, 漫画 など。

---

## 9. 予告ショートの作り方（軽バン編で作成：WxG4GvE0w0g）

- スクリプト：`/home/user/work/kei/short/mk.py`（エンドカード）、`mk2.py`（本体）。zip には入っていないので、作り直すときは下の説明どおりに作る。
- 本編の見どころのカットを7つ選んで、約50秒にする。
  - 選ぶのは、つかみ → 驚き（出費） → 良いところ → 現実 → 危険 → 結末の直前。
  - **答え（最後の金額）は見せない。** 最後は「浮いたお金はいくら？ 答えは本編で」のカードにする。
- 縦の画面（1080×1920）のつくり：
  - 上：タイトル3行（1語だけオレンジ）
  - 真ん中：本編の映像（1080×608）。背景は本編をぼかして敷く。
  - 映像の下：**大きい字幕**（72px）。「、」で2行に分ける。
  - 下：赤いバッジと「▼ 本編は関連動画から」
- 書き出しの設定（ユーザー指定）：
  - H.264、fpsはそのまま（30）、8Mbps、BT.709
  - 音声は AAC-LC / 48kHz / 384kbps
- 投稿：本編の3時間後（18:00）に予約する。概要欄に本編のURLを書く。
- **関連動画の設定はAPIではできない。** ユーザーがYouTube Studioアプリで、ショートの「関連動画」に本編をつなぐ。
- 長尺は GitHub の100MB制限があるため、1.25Mbps にしている。
  - アニメなので見た目はほぼ問題ない。
  - 8Mbps にすると8分で約500MBになり、今のアップ方法では上げられない。
