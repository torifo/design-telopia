// scanner.js — テキストスキャン＆マークアップエンジン
// classic script（ES modules不使用）。file:// で動作。グローバル TelopiaScanner を公開する。
//
// 依存: dictionary.js が先に読み込まれ、グローバル TELOPIA_DICT
// （word.length 降順ソート済み配列）が存在すること。
//
// API:
//   TelopiaScanner.markup(text) -> HTML文字列
//   TelopiaScanner.render(text, stageEl) -> stageEl.innerHTML に markup(text) を反映
//   TelopiaScanner.SAMPLE_TEXT -> 既定サンプル文（空/空白入力時のフォールバック）

(function (global) {
  "use strict";

  // 漢字・ひらがな・カタカナ・辞書語（海/炎/夜/流れる/跳ねる/雪/溶ける）を
  // 豊富に含む既定サンプル文。空/空白のみ入力時のフォールバックに使う。
  var SAMPLE_TEXT =
    "炎のコトバが夜のミチを流れる。海へ跳ねるヒカリ、雪は静かに溶ける。";

  var ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return ESCAPE_MAP[ch];
    });
  }

  // 一致した辞書語 word を <span class="kw" ...> に組み立てる。
  // 内部はさらに1文字ずつ <span class="ch" style="--i:n"> に分割する。
  function buildKeywordSpan(entry) {
    var styleParts = [];
    if (entry.color) {
      styleParts.push("--kw-color:" + entry.color);
    }
    if (entry.gradient) {
      styleParts.push("--kw-gradient:" + entry.gradient);
    }

    var attrs = ['class="kw"', 'data-pos="' + entry.pos + '"'];
    if (entry.motion) {
      attrs.push('data-motion="' + entry.motion + '"');
    }
    if (styleParts.length > 0) {
      attrs.push('style="' + styleParts.join("; ") + '"');
    }

    var chars = Array.from(entry.word);
    var inner = chars
      .map(function (ch, i) {
        return (
          '<span class="ch" style="--i:' +
          i +
          '">' +
          escapeHtml(ch) +
          "</span>"
        );
      })
      .join("");

    return "<span " + attrs.join(" ") + ">" + inner + "</span>";
  }

  // 生テキストの position から始まる最長一致の辞書エントリを返す（なければ null）。
  // TELOPIA_DICT は word.length 降順ソート済みのため、配列を先頭から走査して
  // 最初に一致したエントリが自動的に最長一致になる。
  function findLongestMatch(text, position, dict) {
    for (var i = 0; i < dict.length; i++) {
      var entry = dict[i];
      if (text.startsWith(entry.word, position)) {
        return entry;
      }
    }
    return null;
  }

  function markup(text) {
    // dictionary.js は `const TELOPIA_DICT = [...]` をトップレベルで宣言している。
    // classic script のトップレベル const/let は window のプロパティにならず、
    // グローバル字句スコープ上の束縛としてのみ後続スクリプトから見える。
    // そのため window.TELOPIA_DICT ではなく素の識別子で参照する。
    var dict = typeof TELOPIA_DICT !== "undefined" ? TELOPIA_DICT : [];

    var raw = typeof text === "string" ? text : "";
    if (raw.trim() === "") {
      raw = SAMPLE_TEXT;
    }

    var html = "";
    var plainBuffer = "";

    function flushPlain() {
      if (plainBuffer.length > 0) {
        html += escapeHtml(plainBuffer);
        plainBuffer = "";
      }
    }

    var i = 0;
    var len = raw.length;
    while (i < len) {
      var ch = raw.charAt(i);

      if (ch === "\n") {
        flushPlain();
        html += "<br>";
        i += 1;
        continue;
      }

      var match = findLongestMatch(raw, i, dict);
      if (match) {
        flushPlain();
        html += buildKeywordSpan(match);
        i += match.word.length;
        continue;
      }

      plainBuffer += ch;
      i += 1;
    }
    flushPlain();

    return html;
  }

  function render(text, stageEl) {
    if (!stageEl) {
      return;
    }
    stageEl.innerHTML = markup(text);
  }

  global.TelopiaScanner = {
    markup: markup,
    render: render,
    SAMPLE_TEXT: SAMPLE_TEXT
  };
})(typeof window !== "undefined" ? window : this);
