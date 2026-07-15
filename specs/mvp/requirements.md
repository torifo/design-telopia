# telopia Requirements

## Overview

MVや既存プロダクトサイト（Adobe、CLIP STUDIO PAINT 等）で使われる映像的なテロップ表現を、**CSS/JSでどこまで再現できるか**を比較検証するデザインサイト。日本語の字種（漢字・ひらがな・カタカナ）ごとに異なる書体・サイズを与え、辞書登録されたキーワードには単語の意味に応じた色と動きを割り当てる。演出のON/OFF切替と複数バリエーション並置により、通常表示との差分・パターン間の差分を検証できる。

参考元は映像・グラフィックとして作られた表現であり、CSSから流用できる情報が存在しない。**「模倣・再現の手法自体」が本サイトの検証テーマ**である。

## User Stories

### US-001: 字種別タイポグラフィの検証
**As a** デザイン学習者（サイト制作者本人） **I want to** 同一の日本語文章を字種別スタイル（漢字=大きくカクカク太め／ひらがな=小さく丸ゴ／カタカナ=明朝風）で表示・切替する **So that** 字種コントラストが文章の印象に与える効果を通常表示と見比べて検証できる

**Acceptance Criteria:**
- WHEN ページが表示された THE SYSTEM SHALL 漢字をひらがなより視覚的に大きく、角張った太いゴシック体で描画する
- WHEN ページが表示された THE SYSTEM SHALL ひらがなを漢字より小さく、丸ゴシック体で描画する
- WHEN ページが表示された THE SYSTEM SHALL カタカナを明朝体系の書体で描画する
- WHEN 字種別スタイルのトグルをOFFにした THE SYSTEM SHALL 対象テキストを単一書体・単一サイズの通常表示に戻す
- THE SYSTEM SHALL 字種混在行でもベースラインが揃い、行として自然に読める状態を維持する

### US-002: 意味駆動キーワード演出の検証
**As a** デザイン学習者 **I want to** 辞書に登録した単語だけが品詞と意味に応じた色・動きで強調される表示を検証する **So that** 「名詞はその名詞の色、動詞はその動詞の動き」という演出ルールの効果と限界を確認できる

**Acceptance Criteria:**
- WHEN テキスト内に辞書登録済みの名詞が出現した THE SYSTEM SHALL その名詞の意味に対応する色（例:「海」→青系、「炎」→赤橙系）を当該単語のみに適用する
- WHEN テキスト内に辞書登録済みの動詞が出現した THE SYSTEM SHALL その動詞の意味に対応するアニメーション（例:「跳ねる」→上下バウンス、「流れる」→横方向ドリフト、「震える」→シェイク）を当該単語のみに適用する
- IF 単語が辞書に未登録である THEN THE SYSTEM SHALL その単語に色・動きを一切適用せず、字種別スタイルのみで表示する
- WHEN キーワード演出のトグルをOFFにした THE SYSTEM SHALL 全単語の色・動きを解除し、字種別スタイルのみの表示に戻す
- THE SYSTEM SHALL 動詞アニメーションを CSS の prefers-reduced-motion 設定下では停止する

### US-003: ハイブリッド比較UI
**As a** デザイン学習者 **I want to** 演出レイヤーごとのON/OFF切替と、複数スタイルパターンの並置表示の両方を使う **So that** 「何が効いているか」を要素単位でも、組み合わせ全体でも比較できる

**Acceptance Criteria:**
- WHEN 検証セクションを表示した THE SYSTEM SHALL 「字種別書体」「字種別サイズ」「意味色」「意味モーション」の4レイヤーを独立にON/OFFできるトグルUIを提供する
- WHEN トグルを操作した THE SYSTEM SHALL ページ再読込なしで即座に表示へ反映する
- WHEN バリエーション比較セクションを表示した THE SYSTEM SHALL 同一の文章を異なるスタイルパターン（最低3種: 全部ON／字種のみ／通常）で並置表示する
- IF ビューポート幅が768px未満である THEN THE SYSTEM SHALL 並置レイアウトを縦積みに切り替える

### US-004: 検証テキストの差し替え
**As a** デザイン学習者 **I want to** 検証対象の文章を自分で入力・差し替えられる **So that** 任意のコピー（キャッチコピー、MV歌詞的な短文）で演出の効き方を試せる

**Acceptance Criteria:**
- WHEN ユーザーがテキスト入力欄に文章を入力した THE SYSTEM SHALL 入力文章を自動スキャンし、辞書登録語へのマークアップと字種別スタイルを適用して即座にプレビュー表示する
- IF 入力が空である THEN THE SYSTEM SHALL 既定のサンプル文章を表示する

### US-005: 参考元表現の再現ノート
**As a** デザイン学習者 **I want to** 各演出について「参考元のどの表現を」「どのCSS/JS技法で再現したか」の対応が分かる **So that** 映像由来の表現をWebで模倣する際の手法カタログとして再利用できる

**Acceptance Criteria:**
- WHEN 各検証セクションを表示した THE SYSTEM SHALL 参考元の表現（出典名）と再現に使った技法（プロパティ・手法名）を注記として表示する

## Functional Requirements

### FR-001: unicode-range合成フォント
**Priority:** P0
**Persona:** デザイン学習者
THE SYSTEM SHALL @font-face の unicode-range を用いて、漢字（CJK統合漢字）・ひらがな（U+3040-309F）・カタカナ（U+30A0-30FF）に別々のWebフォントを割り当てる。
THE SYSTEM SHALL @font-face の size-adjust（または同等手段）を用いて、マークアップなしで字種ごとの視覚サイズ差（漢字 > カタカナ > ひらがな）を実現する。
**Rationale:** span分割せず全テキストに一括で効く方式が、テキスト差し替え（US-004）と両立する。

### FR-002: キーワード辞書
**Priority:** P0
**Persona:** デザイン学習者
THE SYSTEM SHALL 単語 → { 品詞, 色（またはグラデーション）, モーション名, 由来メモ } を保持するJS辞書を単一ファイルで管理する。
WHEN 辞書に新エントリを追加した THE SYSTEM SHALL コード他所の変更なしに新キーワードを演出対象へ含める。
**Rationale:** 演出の追加・調整を辞書1箇所に集約し、検証イテレーションを高速化する。

### FR-003: テキスト自動スキャン＆マークアップ
**Priority:** P0
**Persona:** デザイン学習者
WHEN 対象テキストが描画または差し替えされた THE SYSTEM SHALL テキストノードを走査し、辞書登録語に一致する部分文字列を span でラップして対応クラスを付与する。
IF 複数の辞書語が重なって一致する THEN THE SYSTEM SHALL より長い一致を優先する。
**Rationale:** 手書きマークアップを不要にしつつ、辞書ベースで制御可能な範囲に演出を限定する。

### FR-004: モーションライブラリ
**Priority:** P1
**Persona:** デザイン学習者
THE SYSTEM SHALL 動詞用モーションをCSSアニメーション（keyframes）のセットとして定義し、モーション名で辞書から参照可能にする。
THE SYSTEM SHALL 各モーションを1文字単位（またはinline-block単語単位）で適用し、読みやすさを損なう無限大振幅の変形を用いない。
**Rationale:** MVのキネティックタイポを、テキスト選択・コピー可能なDOMのまま再現する。

### FR-005: レイヤートグルと状態管理
**Priority:** P0
**Persona:** デザイン学習者
WHEN トグルを操作した THE SYSTEM SHALL ルート要素のクラス（またはdata属性）切替のみで演出レイヤーを有効/無効化する。
**Rationale:** CSSカスケードで一括制御することで、JS側の状態を最小化する。

### FR-006: バリエーション並置
**Priority:** P1
**Persona:** デザイン学習者
THE SYSTEM SHALL 同一ソーステキストから複数のスタイルパターンを生成し、グリッドで並置表示する。
**Rationale:** レイヤー単体の効果（トグル）と組み合わせの印象（並置）は別の検証軸であり、両方必要（ハイブリッド方針）。

### FR-007: 再現ノート表示
**Priority:** P2
**Persona:** デザイン学習者
THE SYSTEM SHALL 各セクションに参考元（Adobe / CLIP STUDIO PAINT 等のMV・サイト表現）と使用技法の注記を表示する。
**Rationale:** 「CSSに元情報がない表現の模倣」という検証テーマの記録を成果物に残す。

## Non-Functional Requirements

- **構成:** 静的HTML/CSS/JS。ビルド工程なし。単一ページ（index.html＋分離したcss/js/辞書ファイル可）。GitHub Pages等にそのまま配置可能であること
- **フォント:** Google Fonts等の無償Webフォントのみ使用。font-display: swap を指定
- **Performance:** 初回表示でのフォント起因レイアウトシフト後、テキスト差し替え時の再スキャン＆再描画は体感即時（100ms以内）であること
- **互換性:** Chrome / Safari / Firefox 最新版で字種別書体・サイズ差・モーションが動作すること（Chrome限定プロパティ不使用）
- **アクセシビリティ:** prefers-reduced-motion 尊重。テキストは実テキストとして選択・コピー可能（画像化・canvas化しない）
- **日本語組版:** CJKの不要な空白・改行混入がないこと（ja-html-lint 基準）
