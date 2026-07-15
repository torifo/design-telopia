# telopia Tasks (MVP)

## Implementation Plan

### Wave 1 (parallel — no dependencies)

- [x] **Task 1.1**: fonts.css — unicode-range合成フォント生成
  - What: Google Fonts CSS API から Dela Gothic One / Zen Maru Gothic 700 / Shippori Mincho 600 / Noto Sans JP の @font-face を取得し、スライスrange×字種rangeの積集合変換スクリプト（scratch実行）で `telopia-full` / `telopia-face` / `telopia-scale` の3合成ファミリーを生成。size-adjust（漢字130% / カナ100% / かな70%、露骨版）付与
  - Files: `telopia/css/fonts.css`
  - Done when: 3字種混在テキストに `telopia-full` を当てると、漢字カクカク大・ひらがな丸ゴ小・カタカナ明朝で描画される（最小HTMLで目視確認）
  - Depends on: none

- [x] **Task 1.2**: dictionary.js — 初期キーワード辞書
  - What: スキーマ（word/pos/color/gradient/motion/note）どおりに名詞8語＋動詞8語＋主要活用形を定義。長さ降順ソートのexport
  - Files: `telopia/js/dictionary.js`
  - Done when: 全エントリがスキーマに適合し、8モーション名・色相環をカバーしている
  - Depends on: none

- [x] **Task 1.3**: motion.css — 動詞モーションライブラリ
  - What: bounce/drift/shake/pop/melt/glow/spin/rise の keyframes。`.ch` への stagger（`--i`×60ms）、em基準振幅、prefers-reduced-motion で停止
  - Files: `telopia/css/motion.css`
  - Done when: ダミーの1文字span列に各motionクラスを当てて8種全て意図どおり動く（最小HTMLで確認）
  - Depends on: none

- [x] **Task 1.4**: base.css — トークン・レイアウト骨格
  - What: カラートークン・spacing・375pxモバイルファースト・Variationsグリッド（auto-fit minmax(280px,1fr)）・見出しのnowrap+clamp検証（FEEDBACK教訓）
  - Files: `telopia/css/base.css`
  - Done when: 空のセクション骨格が375/768/1280pxで横はみ出しなく組める
  - Depends on: none

### Wave 2 (after Wave 1)

- [x] **Task 2.1**: scanner.js — スキャン＆マークアップエンジン
  - What: HTMLエスケープ→最長一致スキャン→kw span（--kw-color, data-pos, data-motion）→1文字.ch分解。空入力フォールバック
  - Files: `telopia/js/scanner.js`
  - Done when: 代表ケース（最長一致優先・行頭行末一致・英数混在・タグ入り入力の無害化）がコンソール確認で通る
  - Depends on: Task 1.2

- [x] **Task 2.2**: layers.css — レイヤーゲートCSS
  - What: data-font/data-size/data-color/data-motion のカスケードゲート。4ファミリー切替、グラデ文字（background-clip: text）とそのOFF復帰（background-image/color/-webkit-text-fill-color セット復帰）
  - Files: `telopia/css/layers.css`
  - Done when: 手動でdata属性を書き換えると4レイヤーが独立に効く／グラデOFFで文字が消えない
  - Depends on: Task 1.1, 1.3

### Wave 3 (after Wave 2)

- [x] **Task 3.1**: index.html + main.js — ページ組み立てと配線
  - What: Hero（日本語コピー主役・telopiaはロゴ）／Playground（textarea＋4トグル）／Variations（A全ON・B字種のみ・C意味のみ・D通常の4カード、②とテキスト同期）／Notes（辞書noteから表を自動生成＋技法解説）／Footer（参照クレジット）。main.jsでトグル⇔data属性同期・入力→再スキャン
  - Files: `telopia/index.html`, `telopia/js/main.js`
  - Done when: 全セクションが機能し、テキスト差し替えが②③に即時反映される
  - Depends on: Task 2.1, 2.2, 1.4

### Wave 4 (after Wave 3)

- [ ] **Task 4.1**: 検証 — cross-browser & レスポンシブ & a11y
  - What: Chrome/Safari/Firefoxで字種書体・size-adjust・モーション確認、375/768/1280px確認、prefers-reduced-motion確認、テキスト選択可能確認、ja-html-lint
  - Done when: NFR全項目にチェックが付き、Testing Strategyの代表8組合せスクリーンショットが揃う
  - Depends on: Task 3.1

- [ ] **Task 4.2**: 再現ノート仕上げ & size-adjust視覚調整
  - What: 実表示を見てsize-adjust比率・stagger間隔・色を微調整。Notesセクションの技法解説（unicode-range合成/size-adjust/伝播stagger）を実装結果に合わせ確定
  - Done when: 調整値が確定しnoteと実装が一致
  - Depends on: Task 4.1

## Progress
- Total: 8 tasks | Completed: 7 | In Progress: 0（残: 4.1 cross-browser手動確認の一部, 4.2 視覚微調整）
