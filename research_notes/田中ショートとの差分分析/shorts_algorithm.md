# YouTubeショートが配信され・伸びる条件（2026年12月時点の調査メモ）

> 調査日：2026-12-17。
> **注意（調査の限界）**：この環境では support.google.com、blog.youtube、searchenginejournal.com、vidiq.com、outlierkit.com、contentmatch.io のページを直接開けなかった（ネットワーク設定で未許可）。そのため、公式ページの中身は **検索結果の抜粋** と **報道記事の引用** から確認している。原文の一語一句までは確認できていない。数字を最終判断に使う前に、これらのサイトを許可して原文を読み直すのが望ましい。
> 表記：【公式】＝YouTube本体（ヘルプ・ブログ・社員の発言）。【報道】＝報道機関がYouTubeの発表を伝えたもの。【業者・通説】＝分析ツール会社やブログの数字。根拠がはっきりしないものが多い。

---

## 1. YouTubeが公式に言っている「ショートの順位の決め方」

### Takeaway
公式に確認できたのは「見ることを選んだ割合（viewed vs swiped away）」「平均視聴率」「高評価・満足度アンケート」などで評価し、視聴者ごとに個別に推薦する、という骨組みだけ。2025年3月31日から「再生回数」はループ・再生のたびに数えるようになったが、収益と収益化条件は旧来の基準「エンゲージビュー」のまま。投稿頻度・投稿時刻・ハッシュタグを優遇するという公式の話はない。

### Cited Findings
- 【報道・公式発表】2025年3月31日から、ショートの再生回数は「再生または再生し直しが始まった瞬間」に1回と数える（最低視聴時間なし）。YouTubeは「再生回数は今後増える可能性がある」と説明 — [TechCrunch](https://techcrunch.com/2025/03/26/youtube-is-changing-how-youtube-shorts-views-are-counted); [Tubefilter](https://www.tubefilter.com/2025/03/26/youtube-shorts-views-counting-stats/)
- 【報道・公式発表】旧来の数え方は「エンゲージビュー（engaged views）」に名前を変え、アナリティクスの「詳細モード」で見られる。YPP（収益化）の条件と収益分配はエンゲージビューで決まり、変更なし。変更前後の動画を比べるときはエンゲージビューを使うよう案内 — [Search Engine Journal](https://www.searchenginejournal.com/youtube-changes-shorts-view-counts-no-change-to-monetization/543005/); [Sprout Social](https://support.sproutsocial.com/hc/en-us/articles/35874991211533-YouTube-Shorts-View-Count-Update-March-2025)
  - → 自分の動画を田中ショートと比べるときは、**表の再生数ではなくエンゲージビュー** で比べる。
- 【公式ヘルプ・日本語】ショートのRPMは「エンゲージビュー1,000回あたりの収益」 — [YouTubeヘルプ（検索抜粋）](https://support.google.com/youtube/answer/9314357?hl=ja)
- 【二次情報で引用された公式の言い回し】ショートは「成績（performance）」と「視聴者ごとの好み（personalization）」で順位が決まり、成績は「見ることを選んだ割合」「平均視聴率」、次いで高評価やアンケート結果に結びつく、という趣旨のYouTube文言が複数のブログで引用されている。原文未確認 — [goviraldev（YouTubeの発言まとめ）](https://goviraldev.com/blog/youtube-shorts-recommendations-official); [iimagined.ai](https://iimagined.ai/blog/youtube-shorts-strategy)
- 【二次情報】満足度の材料として、高評価・低評価・「興味なし」・視聴後アンケートが挙がる。アンケートはたまにしか出ない — [metricool](https://metricool.com/youtube-shorts-algorithm/); [monty.fast](https://monty.fast/blog/youtube-shorts-algorithm/)
- 【公式発言の要約・Creator Insider】推薦は「視聴者がアプリを開いたときに、その人向けに引っぱり出される（pull型）」もので、新しい視聴者への表示は何週間も続くことがある（Todd Beaupré） — [Search Engine Journal（YouTube Growth チームの話のまとめ）](https://www.searchenginejournal.com/youtube-algorithm-myths-debunked-insights-from-the-growth-team/510091/)
- 【公式発言の要約】ショートで見ているチャンネルの最近の長尺動画を推薦に使うようになった（Beaupré, 2025） — [vidIQブログ](https://vidiq.com/blog/post/youtube-recommends-long-form-videos-shorts-viewers/)
- 【公式・2023年なので古い】ショート責任者 Todd Sherman：投稿の頻度でアルゴリズムが優遇することはない。1日10本出しても成績に影響しない。伸びなかった動画を消して再投稿するのはおすすめしない（スパム扱いのおそれ）。特定の時間帯を優遇しない — [Benzinga](https://www.benzinga.com/news/23/08/34020532/youtube-shorts-chief-debunks-popular-myths-no-posting-10-videos-a-day-doesnt-affect-your-performance)
  - これと逆に「Creator Insiderは毎日1本以上をすすめている」とするブログもあるが、元動画で確認できず — [Conbersa](https://www.conbersa.ai/learn/best-time-to-post-youtube-shorts-2026)
- 【公式】3分ショート：2024年10月15日から、正方形・縦長で最大3分までがショートになった。開始時、長いショートの推薦は「今後数か月で改善する」と説明 — [YouTube公式ブログ](https://blog.youtube/news-and-events/tall-updates-coming-to-shorts/); [PetaPixel](https://petapixel.com/2024/10/04/youtube-shorts-expands-video-length-to-three-minutes/)
- 【公式ヘルプ】長いショートは、最初しばらくチャンネルページやショートフィードに出ないことがある。1分を超え、Content IDの申し立てがある曲を使ったショートはブロックされる。2025年12月8日以降、3分以内の縦長・正方形はショート扱い — [YouTubeヘルプ「3分のショートについて」](https://support.google.com/youtube/answer/15424877?hl=en)
- 【業者】ある業者の約80万本の調査では、ショートのオーガニック再生の6割超がショートフィードから — [検索結果の要約より・出典ブログ群](https://virlo.ai/data/youtube-shorts-algorithm)（単独の業者データ）

### Inferences
- 公式が明言しているのは「見ることを選んだか」「どれだけ見たか」「満足したか」の3系統。**最初の1〜2秒で止めさせる力**と**最後まで（できれば2周目まで）見させる力**が中心と考えてよい。
- 頻度・時刻は「優遇はない」が公式見解（2023年）。頻度は「試行回数を増やす」意味しかない。
- 再生数が「ループごとにカウント」になったため、表の再生数は膨らむ。比較には必ずエンゲージビューを使う。

### Gaps
- 「新しい視聴者への小さなテスト配信（最初の数百人など）」の **人数や時間** を公式が言った記録は見つからなかった。業者ブログの通説のみ。
- 公式ヘルプ「ショートの推薦のしくみ」原文は、サイトに接続できず読めていない。
- 2026年に入ってからのBeaupréの新しい発言（「登録者と新規視聴者は別々に学習する」等）は、ブログの一行要約でしか見つからず、未確認 — [Fliki](https://fliki.ai/blog/youtube-shorts-algorithm)（見出しが「2027」になっているなど日付が怪しい）

---

## 2. 数字の目安（見る選択率・平均視聴率・ループ・長さ・冒頭）

### Takeaway
**YouTubeは公式の目安を一切出していない。** 業者の数字は「見ることを選んだ割合70〜80%」「平均視聴率は長さによって60〜90%、短いものは100%超（ループ）」あたりに集まるが、出どころは互いの引用が多く、通説として扱う。40〜60秒の解説ショートなら、**見る選択率70%以上・平均視聴率75〜80%前後** を一応の合格ラインと見るのが妥当。

### Cited Findings
- 【業者】YouTubeは「見ることを選んだ割合」や視聴維持率の公式ベンチマークを出していない、と明記するガイドあり — [1of10](https://1of10.com/blog/youtube-shorts-analytics/)
- 【業者・通説】見ることを選んだ割合：最低70%、バズるものは80%超 / 75%以上が目安 / 65%未満なら最初の2秒を作り直す — [ContentMatch](https://contentmatch.io/youtube-shorts-algorithm-viewed-vs-swiped-ratio-2026/); [quso.ai](https://quso.ai/blog/youtube-shorts-algorithm); [unityfilms](https://unityfilms.net/youtube-shorts-analytics/)
- 【業者・通説】「70%を超えないと配信が続かない」という話は多くのサイトにあるが、公式の確認はない。Tubularの「スワイプ率30%未満は配信が4倍」という話も元データ未確認 — 同上の検索結果より
- 【業者・二次報道】よく引用される「見る選択率70〜90%」はPaddy Gallowayによる33億本のショートの分析が出どころとされるが、原典は確認できず — [revid.ai](https://www.revid.ai/youtube-shorts-statistics); [reaction9](https://reaction9.com/blog/en/shorts-shown-in-feed-swiped-away)
- 【業者】平均視聴率（長さ別）：35秒未満は90%以上でループにより100%超も、35〜60秒は80%以上、60秒超は75%以上。健全ラインは35秒未満で80〜90%、1分超で60〜75% — [vidpal.ai](https://www.vidpal.ai/blog/good-retention-rate-for-youtube-shorts-benchmarks-2026)
- 【業者】平均視聴率110%＝平均で1回以上見られている。2026年の健全ラインは70%超 — [unityfilms](https://unityfilms.net/youtube-shorts-analytics/)
- 【業者】15秒なら85%超、30秒なら70%超が必要、という別の数字もあり、互いに食い違う — [grow-it.se](https://www.grow-it.se/en/resources/short-form-video-retention-benchmarks); [virvid.ai](https://virvid.ai/blog/ai-shorts-increase-retention-watch-time)
- 【業者】Socialinsider（2025年8月）の集計として、ショートの平均視聴完了率は約73% — [thunderbit](https://thunderbit.com/blog/youtube-shorts-statistics-engagement-metrics)（孫引き）
- 【業者】「独自調査は見当たらず、ページ同士で引用し合っている」と注意書きするまとめもある — [owlclaw](https://owlclaw.com/benchmarks/youtube-shorts-benchmarks/)

### Inferences
- 40〜60秒は、ループで100%を超えるのは難しい長さ。**目標は平均視聴率75〜85%、見る選択率70%以上**。60秒に近いほど中だるみに厳しい。
- ループさせたいなら、**最後の一文が冒頭の一文につながる作り**（例：オチの言葉→冒頭の問いに戻る）が有効、というのが業界の定番の工夫。ただし効果の数値は見つからなかった。
- 冒頭：見る選択率は「最初の1〜2秒」で決まる、というのが業者の共通見解。最初のフレームで「何の話か・なぜ気になるか」が分かる絵と文字を出す。前置き・ロゴ・あいさつは入れない。
- 3分まで伸ばせるが、公式は「長いほど有利」とは言っていない。解説ものでも、**60秒以内に収まる内容なら60秒以内** が無難。

### Gaps
- 公式の目安・合格ラインは存在しない（YouTubeは出していない）。
- 「ジャンル別の理想の長さ」について信頼できる一次データは見つからなかった。
- ループ・再視聴が順位にどれだけ効くかの公式説明はない（平均視聴率に含まれるという理解が一般的だが未確認）。
- 共有・保存・コメント・登録率の具体的な目安（%）は、信頼できる出典が見つからなかった。

---

## 3. チャンネルのテーマの一貫性（ジャンル混在・新しいチャンネル）

### Takeaway
「ショートでテーマを混ぜると不利」という公式の明言は見つからなかった。公式寄りの話は「推薦は視聴者ごとに動画単位で行われる」こと。ただし業者データと通説では、**テーマがばらばらだと登録につながりにくい**。新しいチャンネルは1つのテーマに絞るのが安全。

### Cited Findings
- 【公式発言の要約】推薦は視聴者ごとに引っぱり出す方式（Beaupré） — [Search Engine Journal](https://www.searchenginejournal.com/youtube-algorithm-myths-debunked-insights-from-the-growth-team/510091/)
- 【ブログ要約・未確認】2026年9月のBeaupréのインタビューとして「登録者と新規視聴者は別々に学習され、形式を混ぜても問題ない」という一行の要約あり。原典未確認 — [Fliki](https://fliki.ai/blog/youtube-shorts-algorithm)
- 【業者データ】AIR Media-Techの1.8万チャンネル調査（2025年3月〜2026年3月）：教育・料理・ビジネス・フィットネスでは、ショートを混ぜたチャンネルのほうが登録者が多い。ゲーム・科学・大型エンタメでは長尺のみが有利。投稿数の25〜40%をショートにするのが良く、55%を超えると長尺の視聴者が減る。ただし相関であって因果ではない — [AIR Media-Tech](https://air.io/en/audience-growth/do-youtube-shorts-help-your-long-form-videos-grow-data-from-18000-channels)
- 【通説】テーマがばらばらなチャンネルは、ショートから来た人が「何のチャンネルか」分からず登録率が下がる。長尺を本編、ショートを同じテーマの入り口にするのが良い — [ytgrowth.io](https://ytgrowth.io/blog/shorts-vs-long-form); [virvid.ai](https://virvid.ai/blog/niching-down-shorts-strategy-2026)

### Inferences
- 配信（おすすめに出るか）は動画単位なので、テーマ混在で即座に不利になるわけではなさそう。
- しかし**登録への転換**と、登録者に新作が出たときの反応はテーマの一貫性で変わる可能性が高い。「もしも」シリーズのような**決まった型・決まった語り口**で揃えるのが安全。

### Gaps
- テーマ混在がショートの配信量に与える影響の公式説明・定量データは見つからなかった。
- 「新しいチャンネル」と「既存チャンネル」でショートの初動に差があるかの公式説明は見つからなかった。

---

## 4. AI生成コンテンツ・AI音声の方針（収益化への影響）

### Takeaway
2025年7月15日、YPPの「繰り返しの多いコンテンツ」方針が「**オーセンティックでないコンテンツ（inauthentic content）**」に名前を変えた。YouTubeは「新しい禁止ではなく明確化」で、**AIを使うこと自体は収益化を妨げない**と説明。問題になるのは「大量生産・テンプレート的・ほぼ同じ繰り返し」。AI音声そのものを禁止する公式文言は確認できなかった。アニメ（非写実）は、AI表示が必要な場合でも説明欄の表示だけで、表示は推薦・収益に影響しないと公式は説明。

### Cited Findings
- 【報道・公式発表】2025年7月15日にYPPのガイドラインを更新し、大量生産・繰り返しのコンテンツを対象に。「repetitious content」を「inauthentic content」に改名。YouTubeのRene Ritchieは「既存方針の明確化で、新しい禁止ではない」と説明 — [TechCrunch](https://techcrunch.com/?p=3144190); [Plagiarism Today](https://www.plagiarismtoday.com/2025/07/08/youtube-targets-inauthentic-content/); [Gulf News](https://gulfnews.com/technology/youtube-updates-monetisation-policies-ai-and-repetitive-content-ban-begins-july-15-1.500192660)
- 【報道】AIを使うだけで収益化不可になるわけではない。判断の決め手は「作り手自身の創造的な表現があるか」 — [eWeek](https://www.eweek.com/news/youtube-responds-to-ai-concerns/); [TechRepublic](https://techrepublic.com/article/news-youtube-ai-video-monetization-rules)
- 【食い違い】「合成音声の動画」も対象に挙げる報道（ウクライナの媒体）がある一方、「方針ページにはAIナレーションや顔出しなしチャンネルへの言及はない」とする記事もある。AI音声が名指しされているかは未確認 — [mezha.ua](https://mezha.ua/en/news/youtube-to-fight-ai-slop-303260/amp/); 反対：[Fliki](https://fliki.ai/blog/youtube-monetization-policy-2025)
- 【公式ヘルプ】「本物に見える・意味のある」改変・合成は開示が必要。明らかに非現実的なもの（アニメ等）や軽い編集は開示不要。アップロード時の「AIの使用」で設定 — [YouTubeヘルプ「生成AIコンテンツの開示」](https://support.google.com/youtube/answer/14328491?hl=en)
- 【公式】写実的なものはプレーヤー上に表示、アニメ・非写実は説明欄に表示。2026年5〜6月の更新で、写実的なもののラベルはショートでは動画の上に重ねて表示されるようになった — [YouTube公式ブログ「AIラベルの改善」](https://blog.youtube/news-and-events/improving-ai-labels-viewers-creators/); [Social Media Today](https://www.socialmediatoday.com/news/youtube-introduces-more-prominent-ai-labels/821305/)
- 【公式】YouTubeのAIツールで作ったもの、C2PA情報を含むもの、システムがAI生成と判定したものには自動でラベルが付くことがある。**ラベルだけでは推薦や収益化の可否は変わらない** — [YouTubeヘルプ](https://support.google.com/youtube/answer/14328491); [KTVU](https://www.ktvu.com/news/youtube-ai-content-labels-auto-detection-2026)

### Inferences
- AI音声（VOICEVOXなど）＋自作アニメの解説ショートは、それだけでは収益化NGにならない。危ないのは**同じ型の動画を中身だけ差し替えて大量に出す**こと。毎回、独自の台本・構成・演出があることが大事。
- アニメなので「写実的な改変」には当たらず、AI表示が必要でも説明欄の表示で済む可能性が高い（AIで背景画像を作っている場合は、写実的かどうかで判断が分かれうる）。

### Gaps
- 公式ヘルプの「オーセンティックでないコンテンツ」の原文（例の一覧）を直接読めていない。AI音声・テキスト読み上げが例として名指しされているか未確認。
- 2025年7月以降のさらなる改定（2026年）の有無は、信頼できる情報が見つからなかった（「2027年2月からYPP条件が変わる」とするブログがあるが未確認）。

---

## 5. 日本向けの情報（RPM・投稿時刻・収益化条件）

### Takeaway
日本のショート単独RPMを示す信頼できる公開データは見つからなかった。参考値は「日本の視聴者・全形式で1,000回あたり約2.58ドル」「ショート全般（国別なし）の中央値約0.03ドル」。投稿時刻は国内ブログで「平日17〜20時・土日10〜12時」が多いが、公式は「時刻の優遇なし」。

### Cited Findings
- 【業者】Dynamoi接続チャンネルの日本視聴者からの収益：1,000回あたり2.58ドル（2025/11/02〜2026/11/01、全形式込み、国全体の値ではない） — [Dynamoi](https://dynamoi.com/ja/data/youtube-adsense-rpm/jp)
- 【業者】ショートのRPM中央値0.03ドル（中間50%が0.01〜0.09ドル、65チャンネル、国別なし） — [Vidio.ai](https://www.vidio.ai/ja-JP/resources/creator-earnings)
- 【公式（報道経由）】収益化クリエイターはショート収益の配分のうち45%を受け取る（長尺は55%） — 同上
- 【日本メディア】ショートでの収益化条件の一つは「直近90日間で有効な公開ショートが1,000万回以上再生」（登録者1,000人と合わせて） — [DIME](https://dime.jp/genre/2018254/)
- 【国内ブログ】ショートのベスト投稿時刻は平日17〜20時・土日10〜12時、頻度は週2〜4回 — [パムクリエイト系ブログ](https://pamxy.co.jp/marke-driven/sns-marketing/youtube/youtube-short-time/amp/)
- 【業者】23時〜8時の投稿は、同じアカウントの普段よりエンゲージメントが約17%低いという分析の紹介あり（条件不明） — [screenapp](https://screenapp.io/jp/blog/best-time-to-post-youtube-shorts)
- 【公式・2023年】ショートは特定の時刻を優遇しない（Sherman） — [Benzinga](https://www.benzinga.com/news/23/08/34020532/youtube-shorts-chief-debunks-popular-myths-no-posting-10-videos-a-day-doesnt-affect-your-performance)

### Inferences
- ショートの収益は小さい（1万エンゲージビューで数十〜数百円程度の目安）。ショートは**長尺への入り口・登録獲得**として位置づけるのが現実的。
- 投稿時刻は大きな差にはならないが、日本の視聴者が多い夕方（17〜20時）に出すのは無難。

### Gaps
- 日本のショート単独のRPM：信頼できるデータなし。自分のYouTube Studioで確認するしかない。
- 日本で人気のショート形式についての信頼できる調査は、今回見つけられなかった。
- 「冒頭1秒」の作り方に特化した日本語の信頼できる資料も見つからなかった。

---

## 6. 40〜60秒の日本語アニメ解説ショート用 チェックリスト（上記からのまとめ・推論）

| 項目 | 目安 | 根拠の強さ |
|---|---|---|
| 見ることを選んだ割合 | 70%以上（80%超なら強い） | 業者の通説（公式の数字なし） |
| 平均視聴率（40〜60秒） | 75〜85%以上 | 業者の通説 |
| ループ | 最後の一文を冒頭につなげ、2周目に入りやすく | 業界の定番（数値なし） |
| 冒頭1〜2秒 | 前置きなし。1枚目で「何の話か」と「気になる問い」を絵と文字で | 業者の共通見解 |
| 満足度 | 高評価・低評価・興味なし・アンケートが材料。釣りタイトルは逆効果 | 公式（二次情報で確認） |
| 比べる数字 | 表の再生数ではなくエンゲージビュー | 公式 |
| 投稿頻度 | 頻度そのものは優遇されない。質を優先 | 公式（2023年） |
| 伸びない動画の削除・再投稿 | しない | 公式（2023年） |
| 投稿時刻 | 優遇なし。日本なら17〜20時が無難 | 公式＋国内ブログ |
| テーマ | 1つの型・語り口にそろえる（登録率のため） | 業者データ・通説 |
| AI音声・AI素材 | 使ってよい。同じ型の量産・中身の薄い繰り返しは収益化NGのおそれ | 公式（報道経由） |
| AI表示 | 写実的なら開示。アニメは基本不要か説明欄表示。表示は推薦に影響なし | 公式 |
| 長さ | 3分まで可。ただし長いほど有利という公式発言なし。60秒以内が無難 | 公式＋推論 |
| 曲 | 1分超でContent ID付きの曲を使うとブロック | 公式 |
