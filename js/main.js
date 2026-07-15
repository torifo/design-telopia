// main.js — サイト組み立て（Task 3.1）
// classic script（ES modules不使用）。file:// / http:// 双方で動作。
//
// 依存（この順で先に読み込まれていること）:
//   dictionary.js -> グローバル TELOPIA_DICT（word.length 降順ソート済み）
//   scanner.js    -> グローバル TelopiaScanner { markup, render, SAMPLE_TEXT }
//
// 役割（design.md §5 / §6・requirements US-003/004/005）:
//   1. Hero を固定コピーでフル演出描画（デモ兼用）
//   2. Playground: textarea入力 → 100ms debounce → 全描画先を再スキャン再描画
//   3. 4トグル ⇔ Playgroundラッパーの data属性 同期（再スキャン不要・即時反映）
//   4. Variations 4カードを Playground と同一テキストで同期
//   5. Notes: TELOPIA_DICT から対応表を自動生成
//
// レイヤー制御はすべて data属性の切替に集約する（layers.css がカスケードで解決）。

(function () {
  "use strict";

  // Hero 固定コピー。漢字/ひらがな/カタカナ/辞書語（炎・夜・光る・海・跳ね）を全て含む。
  // 日本語テキストノードをソース改行しないため、改行は \n（scanner が <br> に変換）で表現する。
  var HERO_TEXT = "炎のコトバが、夜空に光る。\n海の記憶が跳ねて、ヒカリになる。";

  // トグルの data-layer 値 → ラッパーの data属性サフィックス（同名なのでそのまま使う）
  var LAYER_KEYS = ["font", "size", "color", "motion"];

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  // --- Notes 表の自動生成 -------------------------------------------------

  function buildEffectCell(entry) {
    var td = document.createElement("td");
    if (entry.pos === "noun") {
      var swatch = document.createElement("span");
      swatch.className = "note-swatch";
      // グラデーションがあれば優先してスウォッチに反映、なければ単色
      swatch.style.background = entry.gradient || entry.color || "transparent";
      td.appendChild(swatch);
      var label = document.createElement("span");
      label.className = "note-effect";
      label.textContent = entry.gradient ? "gradient" : (entry.color || "—");
      td.appendChild(label);
    } else {
      var motion = document.createElement("span");
      motion.className = "note-effect";
      motion.textContent = entry.motion ? "motion: " + entry.motion : "—";
      td.appendChild(motion);
    }
    return td;
  }

  function buildNotesTable() {
    var tbody = document.getElementById("notes-tbody");
    if (!tbody || typeof TELOPIA_DICT === "undefined") {
      return;
    }

    // 表示順：名詞群 → 動詞群（辞書自体は長さ降順ソート済みなので、表示用に品詞で並べ替える）
    var rows = TELOPIA_DICT.slice().sort(function (a, b) {
      if (a.pos !== b.pos) {
        return a.pos === "noun" ? -1 : 1;
      }
      return 0;
    });

    var frag = document.createDocumentFragment();
    rows.forEach(function (entry) {
      var tr = document.createElement("tr");

      var wordTd = document.createElement("td");
      wordTd.setAttribute("lang", "ja");
      wordTd.textContent = entry.word;
      tr.appendChild(wordTd);

      var posTd = document.createElement("td");
      var posBadge = document.createElement("span");
      posBadge.className = "note-pos";
      posBadge.textContent = entry.pos === "noun" ? "名詞" : "動詞";
      posTd.appendChild(posBadge);
      tr.appendChild(posTd);

      tr.appendChild(buildEffectCell(entry));

      var noteTd = document.createElement("td");
      noteTd.setAttribute("lang", "ja");
      noteTd.textContent = entry.note || "";
      tr.appendChild(noteTd);

      frag.appendChild(tr);
    });

    tbody.innerHTML = "";
    tbody.appendChild(frag);
  }

  // --- Playground トグル ⇔ data属性 同期 ---------------------------------

  function wireToggles(wrapper) {
    var toggles = document.querySelectorAll("#pg-toggles .toggle");
    Array.prototype.forEach.call(toggles, function (label) {
      var layer = label.getAttribute("data-layer");
      var input = label.querySelector('input[type="checkbox"]');
      if (!layer || !input || LAYER_KEYS.indexOf(layer) === -1) {
        return;
      }

      function sync() {
        var on = input.checked;
        wrapper.setAttribute("data-" + layer, on ? "on" : "off");
        label.classList.toggle("is-on", on);
      }

      input.addEventListener("change", sync);
      sync(); // 初期状態（HTMLのchecked）をラッパーへ反映
    });
  }

  // --- 辞書チップ：「何が反応するか」を見せる。クリックでtextareaに挿入 ----

  function buildDictChips(input, onChanged) {
    var box = document.getElementById("pg-chips");
    if (!box || typeof TELOPIA_DICT === "undefined") {
      return;
    }

    // 活用形（同一motion＋短い語）はノイズになるため、基本形のみ表示する。
    // 名詞は全表示、動詞は「る」「う」「く」で終わる基本形だけをチップにする。
    var entries = TELOPIA_DICT.slice()
      .filter(function (e) {
        return e.pos === "noun" || /[るうく]$/.test(e.word);
      })
      .sort(function (a, b) {
        if (a.pos !== b.pos) {
          return a.pos === "noun" ? -1 : 1;
        }
        return a.word.localeCompare(b.word, "ja");
      });

    var frag = document.createDocumentFragment();
    entries.forEach(function (entry) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "dict-chip";
      chip.setAttribute("lang", "ja");

      if (entry.pos === "noun") {
        var swatch = document.createElement("span");
        swatch.className = "dict-chip__swatch";
        swatch.style.background = entry.gradient || entry.color || "transparent";
        chip.appendChild(swatch);
      }

      var word = document.createElement("span");
      word.textContent = entry.word;
      chip.appendChild(word);

      if (entry.pos === "verb" && entry.motion) {
        var motion = document.createElement("span");
        motion.className = "dict-chip__motion";
        motion.textContent = entry.motion;
        chip.appendChild(motion);
      }

      chip.addEventListener("click", function () {
        if (!input) {
          return;
        }
        var current = input.value;
        input.value = current + (current && !/\s$/.test(current) ? "" : "") + entry.word;
        input.focus();
        if (onChanged) {
          onChanged();
        }
      });

      frag.appendChild(chip);
    });

    box.appendChild(frag);
  }

  // --- テキスト同期（Playground + Variations 全カード） -------------------

  function renderTargets(text, targets) {
    for (var i = 0; i < targets.length; i++) {
      TelopiaScanner.render(text, targets[i]);
    }
  }

  function debounce(fn, wait) {
    var t = null;
    return function () {
      var ctx = this;
      var args = arguments;
      if (t) {
        clearTimeout(t);
      }
      t = setTimeout(function () {
        t = null;
        fn.apply(ctx, args);
      }, wait);
    };
  }

  // --- 初期化 -------------------------------------------------------------

  ready(function () {
    if (typeof TelopiaScanner === "undefined") {
      // 依存未読込。ここで止めても他機能に影響しないよう静かに返す。
      return;
    }

    // ① Hero：フル演出で固定描画（ラッパーは data-*全on を HTML 側で保持）
    var heroStage = document.getElementById("hero-stage");
    if (heroStage) {
      TelopiaScanner.render(HERO_TEXT, heroStage);
    }

    // ② Playground ステージ ＋ ③ Variations ステージを描画対象として集約
    var pgStage = document.getElementById("pg-stage");
    var variationStages = document.querySelectorAll(
      "#variations-grid .variation-card__stage"
    );

    var targets = [];
    if (pgStage) {
      targets.push(pgStage);
    }
    Array.prototype.push.apply(targets, variationStages);

    // 初期描画：textarea は空 → scanner が SAMPLE_TEXT にフォールバック
    var input = document.getElementById("pg-input");
    var initialText = input ? input.value : "";
    renderTargets(initialText, targets);

    // 入力 → 100ms debounce → 全描画先を同一テキストで再描画（US-004 / 同一ソース原則）
    var onInput = debounce(function () {
      renderTargets(input ? input.value : "", targets);
    }, 100);
    if (input) {
      input.addEventListener("input", onInput);
    }

    // 辞書チップ（クリックで挿入 → 即再描画）
    buildDictChips(input, onInput);

    // ③（レイヤー制御）Playground トグル同期
    var pgWrapper = document.getElementById("pg-wrapper");
    if (pgWrapper) {
      wireToggles(pgWrapper);
    }

    // ④ Notes 自動生成
    buildNotesTable();
  });
})();
