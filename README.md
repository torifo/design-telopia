[**日本語**](./README.md) ・ [English](./README.en.md)

# telopia — 字種別タイポ × 意味駆動テロップの比較検証ラボ

<!-- tech-stack:start -->
<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/No%20Build-000000?style=for-the-badge" alt="No Build">
</p>
<!-- tech-stack:end -->

MVや既存プロダクトサイト（Adobe・CLIP STUDIO PAINT 等）で見かける**映像的なテロップ表現を、CSS/JS でどこまで再現できるか**を検証するデザインサイト。日本語の字種ごとに書体とサイズを変え、辞書に登録したキーワードだけに単語の意味に応じた色と動きを与える。参考元は映像・グラフィックとして作られており CSS から流用できる情報が存在しないため、**「模倣・再現の手法自体」が検証テーマ**になっている。

バックエンドなし・依存ゼロ・ビルド工程なし。素の HTML / CSS / vanilla JS だけで動く。

## デモ

**https://torifo.github.io/design-telopia/**

## コンセプト

- **漢字は大きくカクカク**（極太ゴシック）、**ひらがなは小さく丸っこく**（丸ゴシック）、**カタカナは明朝風**（明朝の鋭さ）
- キーワードだけ色合いを変える。**名詞はその名詞の色**（海→青、炎→赤橙、夜→紺紫…）
- **動詞はその動詞の動き**（跳ねる→バウンス、流れる→ドリフト、光る→グロー…）

## 3本柱の実装

| 仕組み | 役割 | ファイル |
|---|---|---|
| **unicode-range 合成フォント** | 漢字/ひらがな/カタカナに別 Web フォントを割当て、`size-adjust` で字種サイズ差を実現。マークアップ不要で全テキストに一括適用 | `css/fonts.css` |
| **辞書駆動スキャナ** | 単語→品詞・色・モーションの辞書でテキストを最長一致スキャンし、登録語のみ span でラップ。1文字単位に分解して伝播アニメを付与 | `js/dictionary.js` / `js/scanner.js` |
| **data属性カスケード制御** | 4演出レイヤー（書体・サイズ・色・モーション）の ON/OFF をルートの `data-*` 切替だけで実現。再スキャン不要で即時反映 | `css/layers.css` |

### 字種の割当て

| 字種 | フォント | size-adjust | 狙い |
|---|---|---|---|
| 漢字（＋々） | Dela Gothic One | 130% | 極太でカクカク。行の中で壁のように立つ |
| ひらがな | Zen Maru Gothic 700 | 70% | 丸くて小さい。漢字の間をつなぐ |
| カタカナ | Shippori Mincho 600 | 100% | 明朝のトメハネ。外来語を凛とさせる |

## ページ構成

1. **Hero** — 日本語コピーをフル演出で表示（デモ兼用）
2. **Playground** — テキストを入力すると即座にスキャンして演出。4レイヤーを独立に ON/OFF できる。反応する言葉はチップで一覧表示（クリックで挿入）
3. **Variations** — 同一文章を4パターン並置（全部ON／字種のみ／意味演出のみ／通常）で見比べる
4. **再現ノート** — 辞書から生成する演出対応表＋再現に使った技法の解説
5. **Footer** — 参照元と使用フォントのクレジット

## 技術メモ

- **日本語 Google Fonts はスライス配信**（1書体 ≒ 100〜120 個の `@font-face`）。各スライスの `unicode-range` と字種レンジの**積集合**を取って `fonts.css` を生成している。ブラウザは使用文字を含むスライスのみをダウンロードするため、転送量は実用上問題ない
- `size-adjust` は Safari 17+ / Firefox 92+ 対応。非対応環境ではサイズ差なしに劣化（書体差は維持）
- キーワード一致は**表層形のみ**。「跳ねる」は「跳ねた」には効かない（必要な活用形は辞書に別登録）
- アニメーションは `prefers-reduced-motion` を尊重。テキストは実テキストのまま選択・コピー可能（画像化・canvas 化しない）

## 演出を増やす

`js/dictionary.js` に1エントリ追記するだけ。ほかのファイルの変更は不要。

```js
{
  word: "雷",              // 一致文字列（表層形）
  pos: "noun",             // "noun" | "verb"
  color: "#c9a227",        // 名詞: 意味の色
  gradient: null,          // 任意: linear-gradient 文字列
  motion: null,            // 動詞: motion.css の keyframes 名
  note: "雷の金。電光の金属的な輝き"
}
```

## 開発

ビルド不要。ローカルで見るには任意の静的サーバを立てるだけ。

```bash
python3 -m http.server 8000
# → http://localhost:8000/
```

`local/` に開発時の検証ページと SDD スペックの可視化（`spec-mvp.html` / PDF）、`specs/mvp/` に requirements / design / tasks を同梱している。

## 参照

Adobe / CLIP STUDIO PAINT 等のMV・プロダクトサイトのテロップ表現を「参照」した検証・学習目的の作品。フォントは Google Fonts（Dela Gothic One / Zen Maru Gothic / Shippori Mincho / Noto Sans JP、いずれも SIL Open Font License）。

## ライセンス

© 2026 torifo. All rights reserved.

無断での利用・改変・再配布はできません。

フォントは SIL Open Font License に従います。
