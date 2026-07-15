// dictionary.js — 演出定義はこのファイルだけを編集する
// classic script（ES modules不使用）。file:// で動作。グローバル TELOPIA_DICT を公開する。
//
// スキーマ:
// {
//   word: string,               // 一致文字列（表層形）
//   pos: "noun" | "verb",
//   color: string | null,       // 単色（名詞は原則指定、動詞は原則null）
//   gradient: string | null,    // linear-gradient文字列（効果的なものだけ設定）
//   motion: string | null,      // motion.css の keyframes 名（動詞のみ）
//   note: string                // 色/動きの由来メモ（再現ノート自動生成元）
// }

const TELOPIA_DICT = [
  // ===== 名詞8語：意味に応じた色（色相環を広くカバー） =====
  {
    word: "海",
    pos: "noun",
    color: "#1a6ee0",
    gradient: "linear-gradient(135deg,#1a6ee0,#5ad0e6)",
    motion: null,
    note: "海の青。Adobeの水面表現MV参照。深い群青から水面のシアンへ抜けるグラデ"
  },
  {
    word: "炎",
    pos: "noun",
    color: "#ff4500",
    gradient: "linear-gradient(135deg,#ff8a00,#c81e0a)",
    motion: null,
    note: "炎の赤橙。オレンジから燃え尽きる赤への焔グラデ。熱量の強い暖色"
  },
  {
    word: "森",
    pos: "noun",
    color: "#2f8f4e",
    gradient: "linear-gradient(135deg,#1f6b3a,#8fd14f)",
    motion: null,
    note: "森の緑。深緑から若葉色へのグラデで木々の重なりを表現"
  },
  {
    word: "太陽",
    pos: "noun",
    color: "#d98e00",
    gradient: "linear-gradient(135deg,#f0b400,#e86a00)",
    motion: null,
    note: "太陽の黄。光の黄からオレンジへ抜けるグラデで発光感を演出（明地で沈まない濃度に調整）"
  },
  {
    word: "夜",
    pos: "noun",
    color: "#2d1b5e",
    gradient: "linear-gradient(135deg,#0d0d2b,#4b2e83)",
    motion: null,
    note: "夜の紫。漆黒に近い紺から深紫へのグラデ。CLIP STUDIO PAINT MVの夜景カット参照"
  },
  {
    word: "桜",
    pos: "noun",
    color: "#e26b96",
    gradient: "linear-gradient(135deg,#f3a0bf,#d9527f)",
    motion: null,
    note: "桜のピンク。花弁の淡い色から濃いめの桃色へのグラデ（明地向けに濃度調整）"
  },
  {
    word: "雷",
    pos: "noun",
    color: "#c9a227",
    gradient: null,
    motion: null,
    note: "雷の金/茶。電光の金属的な輝きを単色で表現。グラデは視認性を損なうため不採用"
  },
  {
    word: "雪",
    pos: "noun",
    color: "#6fa5c8",
    gradient: null,
    motion: null,
    note: "雪の氷青。白銀の印象を保ちつつ明地で読める青灰に調整。グラデは視認性のため不採用"
  },
  {
    word: "山",
    pos: "noun",
    color: "#4c7a45",
    gradient: "linear-gradient(180deg,#4c7a45,#6e5b3e)",
    motion: null,
    note: "山の深緑。稜線の緑から山肌の土色へ縦に沈むグラデ"
  },
  {
    word: "空",
    pos: "noun",
    color: "#2f8fd6",
    gradient: "linear-gradient(180deg,#2f8fd6,#8fc8ef)",
    motion: null,
    note: "空の青。上空の青から地平の淡青へ縦に抜けるグラデ"
  },
  {
    word: "星",
    pos: "noun",
    color: "#6b5bd2",
    gradient: null,
    motion: null,
    note: "星の青紫。夜空ににじむ星明かりの色"
  },
  {
    word: "月",
    pos: "noun",
    color: "#b8912a",
    gradient: null,
    motion: null,
    note: "月の金。満月の鈍い輝きを単色で表現"
  },
  {
    word: "風",
    pos: "noun",
    color: "#3f9a8e",
    gradient: null,
    motion: null,
    note: "風の青緑。目に見えないものに涼しさの色を与える"
  },
  {
    word: "水",
    pos: "noun",
    color: "#1f96c9",
    gradient: "linear-gradient(135deg,#1f96c9,#63c8e0)",
    motion: null,
    note: "水の水色。海より明るく軽いシアン寄りのグラデ"
  },
  {
    word: "雨",
    pos: "noun",
    color: "#5b7fa6",
    gradient: null,
    motion: null,
    note: "雨の鈍青。曇天の下で落ちる雨脚のくすんだ青"
  },
  {
    word: "虹",
    pos: "noun",
    color: "#7a5fd0",
    gradient: "linear-gradient(90deg,#d9527f,#e86a00,#d98e00,#2f8f4e,#1f96c9,#7a5fd0)",
    motion: null,
    note: "虹の多色。スペクトルを横方向グラデで再現（グラデ非対応時は紫にフォールバック）"
  },

  // ===== 動詞8語：motion.css の keyframes に対応 =====
  {
    word: "跳ねる",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "bounce",
    note: "クリスタMVのキャラ跳躍カットのリズム参照。減衰する上下バウンス"
  },
  {
    word: "流れる",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "drift",
    note: "水や雲の流れをイメージした横方向のゆらぎドリフト。Adobe MVの水面表現参照"
  },
  {
    word: "震える",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "shake",
    note: "緊張・寒さを表す小刻みシェイク。振幅は行を乱さないよう抑制"
  },
  {
    word: "弾ける",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "pop",
    note: "炭酸や花火の弾けをイメージしたスケールポップ＋微回転"
  },
  {
    word: "溶ける",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "melt",
    note: "アイスや氷が崩れるイメージ。下方へにじむtranslateY＋blur"
  },
  {
    word: "光る",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "glow",
    note: "ネオンサインのような明滅グロー。text-shadowの強弱で表現"
  },
  {
    word: "回る",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "spin",
    note: "1文字単位の回転。風車やレコードの回転をイメージ"
  },
  {
    word: "昇る",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "rise",
    note: "太陽や気泡が昇るイメージのゆっくりした上昇ループ"
  },

  {
    word: "燃える",
    pos: "verb",
    color: "#e04a00",
    gradient: null,
    motion: "glow",
    note: "炎の明滅グロー。動詞だが例外的に橙色を併用し、text-shadowが火色でにじむ"
  },
  {
    word: "揺れる",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "shake",
    note: "ゆらぎのシェイク。「震える」より穏やかな意図だがMVPでは同モーションを共用"
  },
  {
    word: "舞う",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "spin",
    note: "花びらや雪が舞う回転。1文字ごとの回転で浮遊感を出す"
  },
  {
    word: "降る",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "melt",
    note: "雨や雪が落ちる下方向の動き。meltの下方にじみを流用"
  },
  {
    word: "走る",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "drift",
    note: "疾走の横方向ドリフト。driftを速度感の表現として流用"
  },
  {
    word: "輝く",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "glow",
    note: "強い発光の明滅グロー。「光る」と同系の輝き"
  },

  // ===== 主要動詞の活用形（別エントリ。motion/noteは本体と共通。一致は表層形のみのため） =====
  {
    word: "跳ね",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "bounce",
    note: "「跳ねる」の活用形。クリスタMVのキャラ跳躍カットのリズム参照"
  },
  {
    word: "流れ",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "drift",
    note: "「流れる」の活用形。Adobe MVの水面表現参照"
  },
  {
    word: "震え",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "shake",
    note: "「震える」の活用形。緊張・寒さを表す小刻みシェイク"
  },
  {
    word: "溶け",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "melt",
    note: "「溶ける」の活用形。下方へにじむtranslateY＋blur"
  },
  {
    word: "光り",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "glow",
    note: "「光る」の活用形。ネオンサインのような明滅グロー"
  },
  {
    word: "燃え",
    pos: "verb",
    color: "#e04a00",
    gradient: null,
    motion: "glow",
    note: "「燃える」の活用形。橙色併用の明滅グロー"
  },
  {
    word: "揺れ",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "shake",
    note: "「揺れる」の活用形。ゆらぎのシェイク"
  },
  {
    word: "降り",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "melt",
    note: "「降る」の活用形。下方向の動き"
  },
  {
    word: "走り",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "drift",
    note: "「走る」の活用形。疾走の横ドリフト"
  },
  {
    word: "舞い",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "spin",
    note: "「舞う」の活用形。浮遊する回転"
  },
  {
    word: "輝き",
    pos: "verb",
    color: null,
    gradient: null,
    motion: "glow",
    note: "「輝く」の活用形。強い発光の明滅"
  }
];

// 最長一致優先のため word.length 降順にソートして公開する
TELOPIA_DICT.sort(function (a, b) {
  return b.word.length - a.word.length;
});
