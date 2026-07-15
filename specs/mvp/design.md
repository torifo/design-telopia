# telopia Design (MVP)

## Overview

静的HTML/CSS/vanilla JS（ビルドなし）の単一ページ。技術の核は3つ：

1. **unicode-range合成フォント** — 漢字/ひらがな/カタカナに別Webフォントを割り当て、`size-adjust` で字種サイズ差を実現。spanラップ不要で全テキストに一括適用
2. **辞書駆動スキャナ** — JS辞書（単語→品詞/色/動き）でテキストノードを最長一致スキャンし、キーワードのみspanラップ
3. **data属性カスケード制御** — 4演出レイヤーのON/OFFをルートの`data-*`切替だけで実現（JS状態最小）

ローカルデザインスタディ資産を流用する：`animation/letter-split`（1文字分解＋stagger再生機構）、`animation/text-shuffle`（起点からの伝播タイミング設計）。全スタディ共通基盤（Pure HTML + CSS Custom Properties + Vanilla JS、モバイルファースト375px）に準拠。

## Architecture

### File Structure

```
telopia/
├── index.html          # 単一ページ（hero / 検証ダッシュボード / バリエーション並置 / 再現ノート）
├── css/
│   ├── fonts.css       # @font-face 合成フォント定義（unicode-range + size-adjust）
│   ├── base.css        # デザイントークン・レイアウト・レスポンシブ
│   ├── layers.css      # data属性ゲートの演出レイヤーCSS
│   └── motion.css      # 動詞モーション keyframes ライブラリ
├── js/
│   ├── dictionary.js   # キーワード辞書（唯一の演出定義箇所）
│   ├── scanner.js      # テキストスキャン＆マークアップエンジン
│   └── main.js         # トグルUI・テキスト入力・初期化
└── specs/mvp/          # 本スペック
```

### Components

- **fonts.css（合成フォント）**: 字種→フォントの割当てとサイズ比の定義。フォントファミリー4種を合成
- **dictionary.js（辞書）**: 演出の追加・調整はこのファイルのみ変更（FR-002）
- **scanner.js（スキャナ）**: 描画対象要素のテキストを走査し `<span class="kw" data-motion="...">` を生成（FR-003）
- **layers.css（レイヤー制御）**: `[data-font] [data-size] [data-color] [data-motion]` のカスケードゲート（FR-005）
- **motion.css（モーション）**: 動詞用 keyframes セット。1文字spanに stagger delay で適用（FR-004）
- **main.js（UI）**: トグル⇔data属性同期、textarea入力→再スキャン、バリエーションカード生成（FR-006）

### Data Flow

```mermaid
sequenceDiagram
  participant U as User
  participant M as main.js
  participant S as scanner.js
  participant D as dictionary.js
  participant DOM as DOM/CSS

  U->>M: テキスト入力 or 初期ロード
  M->>S: render(text, stageEl)
  S->>D: 辞書取得（長さ降順ソート済み）
  S->>S: 最長一致スキャン→kw span＋1文字span生成
  S->>DOM: innerHTML差し替え（--kw-color, data-motion付与）
  U->>M: レイヤートグル操作
  M->>DOM: ルートのdata属性切替のみ
  DOM-->>U: CSSカスケードで即時反映（再スキャン不要）
```

## 1. 合成フォント設計（FR-001 / US-001）

### フォント選定（Google Fonts、無償）

| 字種 | unicode-range | フォント | 狙い |
|---|---|---|---|
| 漢字 | U+4E00-9FFF, U+3400-4DBF, U+F900-FAFF, U+3005 (々) | **Dela Gothic One** | カクカク・極太・メリハリ |
| ひらがな | U+3040-309F | **Zen Maru Gothic** (700) | 丸っこい・柔らかい |
| カタカナ | U+30A0-30FF, U+31F0-31FF, U+FF66-FF9F | **Shippori Mincho** (600) | 明朝の鋭さ・トメハネ |
| 約物・英数（共通） | それ以外 | Zen Maru Gothic | 地の文になじませる |

### 実装方式

- Google Fonts CSS APIが返す `@font-face`（woff2 URL）を **fonts.css にベンダリング**し、`size-adjust` を追記する。CSS APIのURLを直接読むと unicode-range / size-adjust を制御できないため
- **注意：日本語Google Fontsはスライス配信**（1書体につき約100〜120個の `@font-face` ブロックに分割）。単純コピーでは字種を絞れないため、各スライスの `unicode-range` と上表の字種rangeの**積集合**を取って書き換える。積が空のスライスは削除（かな用フォントは1〜3スライスまで減る。漢字用は多数残るが、ブラウザは使用文字を含むrangeのスライスしかダウンロードしないため転送量は実用上問題ない）
- この積集合変換は一度きりの生成作業として小スクリプト（scratch実行、成果物は fonts.css のみコミット）で行う。**ランタイムは静的CSSのまま**（NFR: ビルドなしを維持）
- サイズ比は `size-adjust` で実現：漢字 **130%** / カタカナ **100%** / ひらがな **70%**（露骨なコントラストを狙う。漢字:ひらがな≒1.85倍。実装時に視覚調整するが「控えめに寄せない」こと）。マークアップ不要で「漢字大・ひらがな小」が全テキストに効く
- `font-display: swap`、woff2のみ（3ブラウザ対応十分）
- **合成ファミリーを4種定義**し、レイヤー組合せをfont-family切替だけで表現する：

| ファミリー名 | 書体レイヤー | サイズレイヤー | 構成 |
|---|---|---|---|
| `telopia-full` | ON | ON | 3書体 + size-adjust |
| `telopia-face` | ON | OFF | 3書体、size-adjust なし |
| `telopia-scale` | OFF | ON | 全字種 Noto Sans JP、字種別 size-adjust のみ |
| （base: Noto Sans JP） | OFF | OFF | 通常表示 |

### 制約と対策（FEEDBACK.md 教訓の反映）

- Safariでの折返し破綻対策：見出し・キーワードspanは `white-space: nowrap` とfluid font-sizeのclamp検証をセットで行う
- `size-adjust` はSafari 17+対応。非対応環境ではサイズ差なしに劣化（書体差は維持）— 許容とする
- 字種混在行のベースライン：`ascent-override` / `descent-override` を必要に応じ追加し、行間の暴れを抑える
- モバイル横はみ出し禁止：ステージは `overflow-wrap: anywhere` ではなく適切な改行制御＋`max-width` で管理
- **既知の癖（許容・再現ノートに記録）**: 長音「ー」(U+30FC) はカタカナレンジ所属のため、ひらがな語中（「らーめん」等）でも明朝で描画される。促音・拗音は各字種レンジ内なので問題なし

## 2. 辞書スキーマ（FR-002）

```javascript
// dictionary.js — 演出定義はこのファイルだけを編集する
const TELOPIA_DICT = [
  {
    word: "海",              // 一致文字列（表層形）
    pos: "noun",             // noun | verb
    color: "#1a6ee0",        // 名詞: 単色 or グラデーション
    gradient: "linear-gradient(135deg,#1a6ee0,#5ad0e6)", // 任意
    motion: null,            // 名詞は原則 null
    note: "海の青。Adobe MVの水面表現参照"  // 再現ノート用出典メモ
  },
  {
    word: "跳ねる",
    pos: "verb",
    color: null,             // 動詞は原則色なし（動きが主役）。併用も可
    motion: "bounce",        // motion.css の keyframes 名
    note: "クリスタMVのキャラ跳躍カットのリズム参照"
  },
  // ...
];
```

- **名詞→色 / 動詞→動き** を原則としつつ、両フィールドを持たせて併用可能にする（検証の自由度）
- `note` は FR-007 再現ノートの生成元を兼ねる
- **一致は表層形のみ**：「跳ねる」は「跳ねた」「跳ね」に効かない。必要な活用形は別エントリとして登録する（`motion` 等を共有した複数word登録を許容。MVPでは形態素解析を導入しない）
- 初期辞書は名詞8語＋動詞8語程度（色相環・モーション種を網羅するよう選定）＋主要動詞の活用形数個

## 3. スキャナ設計（FR-003）

アルゴリズム：

1. 辞書を `word.length` 降順ソート（最長一致優先）
2. ステージ要素のプレーンテキストを先頭から走査し、一致位置で分割
3. 一致部分を `<span class="kw" data-pos data-motion style="--kw-color:...">` でラップ
4. kw span内をさらに1文字ずつ `<span class="ch" style="--i:n">` に分割（motion のstagger用。letter-split の分解機構を流用）
5. 非一致部分はテキストノードのまま（合成フォントはCSSで勝手に効く）

- 入力はユーザーtextarea由来のため **必ずテキストとして扱い、HTMLエスケープしてから組み立てる**（XSS防止）
- 再スキャンは差し替えのみ（インクリメンタル不要）。短文前提で100ms以内は余裕（NFR）
- 空入力時は既定サンプル文へフォールバック（US-004）

## 4. モーションライブラリ（FR-004）

`motion.css` に keyframes を集約。1文字span（`.ch`）に `animation-delay: calc(var(--i) * 60ms)` で**語頭からの伝播**を付ける（一様タイミング禁止・起点からの伝播 — text-shuffle の設計原則を踏襲）。

初期セット：

| motion名 | 動詞例 | 動き | 主プロパティ |
|---|---|---|---|
| `bounce` | 跳ねる | 上下バウンス（減衰） | translateY + cubic-bezier |
| `drift` | 流れる | 横方向ゆらぎドリフト | translateX + opacity |
| `shake` | 震える | 小刻みシェイク | translate 微振動 |
| `pop` | 弾ける | スケールポップ | scale + rotate微 |
| `melt` | 溶ける | 下方へにじみ | translateY + blur |
| `glow` | 光る | 明滅グロー | text-shadow + opacity |
| `spin` | 回る | 1文字回転 | rotate |
| `rise` | 昇る | ゆっくり上昇ループ | translateY |

- transform / opacity / filter 中心（レイアウトを揺らさない）。振幅は `em` 基準で行内に収める（FR-004「読みやすさを損なわない」）
- `@media (prefers-reduced-motion: reduce)` で `animation: none`（US-002）
- Chrome限定プロパティ不使用（NFR互換性）

## 5. レイヤー制御（FR-005 / US-003）

ステージ共通ラッパーの data属性でゲート：

```css
/* layers.css の骨子 */
.stage                         { font-family: "Noto Sans JP", sans-serif; }
[data-font="on"][data-size="on"]  .stage { font-family: "telopia-full"; }
[data-font="on"][data-size="off"] .stage { font-family: "telopia-face"; }
[data-font="off"][data-size="on"] .stage { font-family: "telopia-scale"; }

[data-color="off"] .kw { --kw-color: currentColor; background: none; }
[data-motion="off"] .kw .ch { animation: none; }
```

- **グラデーション文字の実装と復帰**: グラデ指定のkwは `background-image` + `background-clip: text`（`-webkit-` 併記）+ `color: transparent` で描画する。そのため色レイヤーOFF時は `--kw-color` のリセットに加えて **`background-image: none` と `color` / `-webkit-text-fill-color` の復帰を必ずセットで行う**（片方だけ戻すと文字が消える）

- main.js はトグル⇔data属性の同期のみ。**再スキャン不要で即時反映**（US-003）
- 検証ダッシュボードのトグルは4つ：字種別書体 / 字種別サイズ / 意味色 / 意味モーション

## 6. ページ構成とバリエーション並置（FR-006 / US-005）

```
① Hero          — 日本語コピーをフル演出で（デモを兼ねる。例:「言葉が、跳ねる。色づく。」
                   ※Latin文字 "telopia" には字種演出が効かないため、telopiaはロゴ扱いに留め
                   ヒーローの主役は漢字・ひらがな・カタカナを全て含む日本語コピーとする）
② Playground    — textarea＋4トグル＋メインステージ（検証ダッシュボード）
③ Variations    — 同一テキストを4パターン並置：
                   [A] 全部ON / [B] 字種のみ（書体+サイズ） / [C] 意味演出のみ / [D] 通常
                   各カードは独自のdata属性セットを持つラッパー
④ Notes         — 再現ノート：辞書noteから自動生成する表＋
                   手書きの技法解説（unicode-range合成 / size-adjust / stagger伝播）
⑤ Footer        — 出典クレジット（Adobe / CLIP STUDIO PAINT等のMVを「参照」した旨）
```

- Variations は `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))`、768px未満で縦積み（US-003）
- ②のテキスト変更は③にも同期反映（同一ソーステキスト原則）

## Error Handling

- **辞書の重複一致**: 長さ降順ソートで最長一致を機械的に優先（FR-003）
- **フォント読込失敗**: font-familyフォールバック（各合成ファミリー → Noto Sans JP → sans-serif）で常に可読
- **空/空白のみ入力**: 既定サンプル文へフォールバック
- **不正入力（HTMLタグ等）**: 全入力をエスケープしてテキストとして描画

## Security Considerations

- ユーザー入力はtextarea→エスケープ→span組み立てのみ。`eval`・外部送信なし
- 外部リソースはGoogle Fonts woff2のみ（ベンダリングしたURLを明示）

## Testing Strategy

- **Unit相当（手動コンソール）**: scanner.js の最長一致・エスケープ・1文字分解を代表ケースで確認（重複語「流れる/流れ」、辞書語が行頭/行末、英数混在）
- **Visual**: 4トグル×ON/OFF全16組合せのうち代表8組合せをスクリーンショット確認。バリエーション4カードの並置崩れ確認（375px / 768px / 1280px）
- **Cross-browser**: Chrome / Safari / Firefox で 字種別書体・size-adjustサイズ差・モーションを確認（CLAUDE.md規約）
- **A11y**: prefers-reduced-motion 有効時にアニメーション停止、テキスト選択・コピー可能
- **ja-html-lint**: CJK空白・改行混入チェック（NFR）

## Requirements Coverage

| Req | 対応設計 |
|---|---|
| US-001 / FR-001 | §1 合成フォント（4ファミリー） |
| US-002 / FR-002-004 | §2 辞書 / §3 スキャナ / §4 モーション |
| US-003 / FR-005-006 | §5 レイヤー制御 / §6 ②③ |
| US-004 | §3 スキャナ＋§6 ② textarea |
| US-005 / FR-007 | §2 note フィールド＋§6 ④ Notes |
| NFR | §1 制約と対策 / §4 / Testing Strategy |
