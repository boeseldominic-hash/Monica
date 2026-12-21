/*
 * Spielecke der Lernplattform: Wort-Memory, Artikel-Regen, Wort-Raten.
 * Reines Browser-JS, damit dieselbe Datei in der App (/lernen/spiele) und in der statischen Vorschau läuft.
 * Daten kommen aus dem Attribut data-games am Container: { locale, words: {A1: [[de, tr], ...]}, t: {...} }.
 * Bestwerte bleiben im Browser (localStorage dcm-games-v1), es gibt keine Server-Kosten.
 */
(function () {
  "use strict";
  var STORE = "dcm-games-v1";
  var LEVEL_KEY = "dcm-games-level";
  var LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  var PLURAL_ONLY = ["die Eltern", "die Großeltern", "die Geschwister", "die Leute", "die Ferien", "die Kinder"];

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function fmt(s, vars) {
    return String(s).replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ""; });
  }
  function loadBest() {
    try { return JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveBest(key, points) {
    var b = loadBest();
    var isNew = !(b[key] >= points);
    if (isNew) { b[key] = points; try { localStorage.setItem(STORE, JSON.stringify(b)); } catch (e) { /* voll oder gesperrt */ } }
    return isNew;
  }

  // Nomen mit Artikel (ohne reine Pluralwörter), wie der Artikel-Blitz
  function isNoun(de) { return /^(der|die|das) [A-ZÄÖÜ][^\s(]+$/.test(de) && PLURAL_ONLY.indexOf(de) < 0; }
  // Wörter für Wort-Raten: ein Wort, nur Buchstaben, 4–12 Zeichen (Artikel wird als Hinweis gezeigt)
  function guessable(de) {
    var w = de.replace(/^(der|die|das|sich) /, "");
    return /^[A-Za-zÄÖÜäöüß]{4,12}$/.test(w);
  }

  function mount(root) {
    if (!root || root.getAttribute("data-mounted")) return;
    root.setAttribute("data-mounted", "1");
    var data = JSON.parse(root.getAttribute("data-games") || "{}");
    var T = data.t || {};
    var level = (function () { try { return localStorage.getItem(LEVEL_KEY); } catch (e) { return null; } })();
    if (LEVELS.indexOf(level) < 0) level = data.level && LEVELS.indexOf(data.level) >= 0 ? data.level : "A1";
    var timers = [];
    var raf = 0;
    var keyHandler = null;

    function stop() {
      timers.forEach(clearTimeout); timers = [];
      if (raf) cancelAnimationFrame(raf); raf = 0;
      if (keyHandler) document.removeEventListener("keydown", keyHandler); keyHandler = null;
    }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function words() { return (data.words && data.words[level]) || []; }

    // ---------- Übersicht ----------
    var GAMES = [
      { key: "memory", color: "bg-sky-soft", icon: "🃏" },
      { key: "rain", color: "bg-mint-soft", icon: "🌧️" },
      { key: "guess", color: "bg-coral-soft", icon: "🦴" },
    ];
    function home() {
      stop();
      var best = loadBest();
      var chips = LEVELS.map(function (l) {
        var on = l === level;
        return '<button type="button" data-level="' + l + '" aria-pressed="' + on + '" class="rounded-full px-4 py-1.5 text-sm font-bold transition-colors ' +
          (on ? "bg-ink text-cream" : "bg-paper text-ink shadow-sm hover:bg-sun-soft") + '">' + l + "</button>";
      }).join("");
      var cards = GAMES.map(function (g) {
        var b = best[g.key + ":" + level];
        return '<button type="button" data-game="' + g.key + '" class="card lift flex flex-col items-start gap-3 p-6 text-left">' +
          '<span class="grid h-14 w-14 place-items-center rounded-2xl text-3xl ' + g.color + '" aria-hidden="true">' + g.icon + "</span>" +
          '<span class="font-display text-2xl font-bold">' + esc(T[g.key + "Name"]) + "</span>" +
          '<span class="text-ink-soft">' + esc(T[g.key + "Desc"]) + "</span>" +
          '<span class="mt-auto flex w-full items-center justify-between gap-2 pt-2 text-sm font-bold">' +
          '<span class="text-ink-soft" data-best>' + (b != null ? esc(fmt(T.best, { points: b })) : esc(T.noBest)) + "</span>" +
          '<span class="rounded-full bg-ink px-4 py-1.5 text-cream">' + esc(T.play) + " →</span></span></button>";
      }).join("");
      root.innerHTML =
        '<div class="flex flex-wrap items-center gap-2"><span class="mr-1 text-sm font-bold uppercase tracking-wide text-ink-soft">' + esc(T.level) + "</span>" + chips + "</div>" +
        '<div class="mt-6 grid gap-5 md:grid-cols-3">' + cards + "</div>" +
        '<p class="mt-6 text-sm text-ink-soft">' + esc(T.localNote) + "</p>";
      root.querySelectorAll("[data-level]").forEach(function (b) {
        b.addEventListener("click", function () {
          level = b.getAttribute("data-level");
          try { localStorage.setItem(LEVEL_KEY, level); } catch (e) { /* egal */ }
          home();
        });
      });
      root.querySelectorAll("[data-game]").forEach(function (b) {
        b.addEventListener("click", function () { start(b.getAttribute("data-game")); });
      });
    }

    function start(key) {
      stop();
      if (key === "memory") memory();
      else if (key === "rain") rain();
      else guess();
      root.scrollIntoView({ block: "nearest" });
    }

    function frame(key, body) {
      return '<div class="card p-5 sm:p-7" data-play="' + key + '">' +
        '<div class="flex flex-wrap items-center justify-between gap-3">' +
        '<button type="button" data-back class="btn btn-light !px-4 !py-2 text-sm">← ' + esc(T.back) + "</button>" +
        '<h2 class="font-display text-2xl font-bold">' + esc(T[key + "Name"]) + ' <span class="text-base text-ink-soft">· ' + level + "</span></h2>" +
        '<div class="flex items-center gap-3 text-sm font-bold" data-hud></div></div>' + body + "</div>";
    }
    function wireBack() {
      var b = root.querySelector("[data-back]");
      if (b) b.addEventListener("click", home);
    }

    function finish(key, points, extra) {
      stop();
      var isNew = points > 0 && saveBest(key + ":" + level, points);
      var box = root.querySelector("[data-stage]");
      box.innerHTML =
        '<div class="flex flex-col items-center gap-3 py-10 text-center" data-result>' +
        '<p class="font-display text-3xl font-bold">' + esc(key === "memory" ? T.wellDone : T.gameOver) + "</p>" +
        '<p class="text-5xl font-bold text-teal-deep" data-points>' + points + ' <span class="text-xl text-ink-soft">' + esc(T.points) + "</span></p>" +
        (extra ? '<p class="text-ink-soft">' + extra + "</p>" : "") +
        (isNew ? '<p class="rounded-full bg-sun px-4 py-1.5 font-bold" data-new-best>🏆 ' + esc(T.newBest) + "</p>" : "") +
        '<div class="mt-3 flex flex-wrap justify-center gap-3"><button type="button" data-again class="btn btn-primary">' + esc(T.again) + "</button>" +
        '<button type="button" data-home class="btn btn-light">' + esc(T.back) + "</button></div></div>";
      box.querySelector("[data-again]").addEventListener("click", function () { start(key); });
      box.querySelector("[data-home]").addEventListener("click", home);
    }

    // ---------- Wort-Memory ----------
    function memory() {
      var pool = shuffle(words().slice()).slice(0, 6);
      var cards = [];
      pool.forEach(function (w, i) {
        cards.push({ pair: i, text: w[0], de: true });
        cards.push({ pair: i, text: w[1], de: false });
      });
      shuffle(cards);
      root.innerHTML = frame("memory",
        '<p class="mt-3 text-ink-soft">' + esc(T.memoryHint) + "</p>" +
        '<div data-stage class="mt-5"><div class="grid grid-cols-3 gap-3 sm:grid-cols-4" data-grid>' +
        cards.map(function (c, i) {
          return '<button type="button" data-card="' + i + '" class="flex min-h-24 items-center justify-center rounded-2xl bg-ink p-2 text-center font-bold text-cream shadow-sm transition-colors sm:min-h-28">' +
            '<span class="text-2xl" data-face aria-hidden="true">?</span></button>';
        }).join("") + "</div></div>");
      wireBack();
      var hud = root.querySelector("[data-hud]");
      var moves = 0, found = 0, open = [], t0 = Date.now(), busy = false;
      function drawHud() { hud.innerHTML = '<span data-moves>' + esc(fmt(T.moves, { n: moves })) + "</span>"; }
      drawHud();
      function show(btn, c) {
        btn.className = btn.className.replace("bg-ink text-cream", (c.de ? "bg-sun-soft" : "bg-sky-soft") + " text-ink");
        btn.querySelector("[data-face]").outerHTML = '<span data-face class="break-words text-sm sm:text-base' + (c.de ? "" : " italic") + '">' + esc(c.text) + "</span>";
      }
      function hide(btn) {
        btn.className = btn.className.replace(/bg-(sun|sky)-soft text-ink/, "bg-ink text-cream");
        btn.querySelector("[data-face]").outerHTML = '<span class="text-2xl" data-face aria-hidden="true">?</span>';
      }
      root.querySelectorAll("[data-card]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var i = +btn.getAttribute("data-card");
          var c = cards[i];
          if (busy || c.done || open.indexOf(i) >= 0) return;
          show(btn, c);
          open.push(i);
          if (open.length < 2) return;
          moves++;
          drawHud();
          var a = cards[open[0]], b = cards[open[1]];
          var ba = root.querySelector('[data-card="' + open[0] + '"]');
          if (a.pair === b.pair) {
            a.done = b.done = true;
            [ba, btn].forEach(function (x) { x.className = x.className.replace(/bg-(sun|sky)-soft/, "bg-mint-soft ring-2 ring-teal-deep"); x.setAttribute("data-done", "1"); });
            open = [];
            found++;
            if (found === pool.length) {
              var secs = Math.round((Date.now() - t0) / 1000);
              var points = Math.max(10, 100 - 5 * (moves - pool.length) - Math.max(0, secs - 30));
              later(function () { finish("memory", points, esc(fmt(T.memoryDone, { n: moves, s: secs }))); }, 600);
            }
          } else {
            busy = true;
            later(function () { hide(ba); hide(btn); open = []; busy = false; }, 900);
          }
        });
      });
    }

    // ---------- Artikel-Regen ----------
    function rain() {
      var nouns = shuffle(words().filter(function (w) { return isNoun(w[0]); }));
      root.innerHTML = frame("rain",
        '<p class="mt-3 text-ink-soft">' + esc(T.rainHint) + "</p>" +
        '<div data-stage class="mt-5"><div class="relative h-72 overflow-hidden rounded-2xl bg-gradient-to-b from-sky-soft to-mint-soft sm:h-80" data-field>' +
        '<div data-drop class="absolute left-1/2 top-0 -translate-x-1/2 rounded-2xl bg-paper px-5 py-3 text-center shadow-md">' +
        '<span class="block font-display text-2xl font-bold" data-word></span><span class="block text-sm text-ink-soft" data-tr></span></div>' +
        '<div data-flash class="pointer-events-none absolute inset-x-0 bottom-3 text-center text-lg font-bold"></div></div>' +
        '<div class="mt-4 grid grid-cols-3 gap-3">' +
        ["der", "die", "das"].map(function (a, i) {
          return '<button type="button" data-art="' + a + '" class="btn ' + ["bg-sky", "bg-coral", "bg-sun"][i] + ' !py-4 text-xl text-ink">' + a + ' <span class="hidden text-xs opacity-60 sm:inline">(' + (i + 1) + ")</span></button>";
        }).join("") + "</div></div>");
      wireBack();
      var hud = root.querySelector("[data-hud]");
      var field = root.querySelector("[data-field]");
      var drop = root.querySelector("[data-drop]");
      var flash = root.querySelector("[data-flash]");
      var lives = 3, points = 0, streak = 0, idx = 0, count = 0, cur = null, t0 = 0, dur = 7000, paused = false;
      function drawHud() {
        hud.innerHTML = '<span data-lives aria-label="' + esc(fmt(T.lives, { n: lives })) + '">' + "❤️".repeat(lives) + '<span class="opacity-25">' + "❤️".repeat(3 - lives) + "</span></span>" +
          '<span data-score>' + esc(fmt(T.pointsN, { n: points })) + "</span>";
      }
      function next() {
        if (idx >= nouns.length) { shuffle(nouns); idx = 0; }
        var w = nouns[idx++];
        var parts = w[0].split(" ");
        cur = { art: parts[0], noun: parts[1], tr: w[1] };
        drop.querySelector("[data-word]").textContent = cur.noun;
        drop.querySelector("[data-tr]").textContent = cur.tr;
        drop.className = drop.className.replace(/ ring-\S+| bg-(mint|coral)-soft/g, "");
        dur = Math.max(2600, 7000 - count * 220);
        t0 = performance.now();
        paused = false;
        tick();
      }
      function tick() {
        raf = requestAnimationFrame(function (now) {
          if (paused) return;
          var p = (now - t0) / dur;
          var maxY = field.clientHeight - drop.offsetHeight - 8;
          drop.style.top = Math.min(p, 1) * maxY + "px";
          if (p >= 1) answer(null);
          else tick();
        });
      }
      function answer(art) {
        if (!cur || paused) return;
        paused = true;
        if (raf) cancelAnimationFrame(raf); raf = 0;
        var right = art === cur.art;
        count++;
        if (right) {
          streak++;
          var gain = 10 + Math.round(10 * Math.max(0, 1 - (performance.now() - t0) / dur)) + Math.min(streak - 1, 5);
          points += gain;
          drop.className += " bg-mint-soft ring-4 ring-teal-deep";
          flash.textContent = "+" + gain;
        } else {
          streak = 0;
          lives--;
          drop.className += " bg-coral-soft ring-4 ring-salmon-deep";
          flash.textContent = cur.art + " " + cur.noun;
        }
        drop.querySelector("[data-word]").textContent = cur.art + " " + cur.noun;
        drawHud();
        later(function () {
          flash.textContent = "";
          if (lives <= 0) finish("rain", points, esc(fmt(T.rainDone, { n: count })));
          else next();
        }, right ? 550 : 1300);
      }
      root.querySelectorAll("[data-art]").forEach(function (b) {
        b.addEventListener("click", function () { answer(b.getAttribute("data-art")); });
      });
      keyHandler = function (e) {
        var k = { "1": "der", "2": "die", "3": "das" }[e.key];
        if (k) { e.preventDefault(); answer(k); }
      };
      document.addEventListener("keydown", keyHandler);
      drawHud();
      if (!nouns.length) { finish("rain", 0, ""); return; }
      next();
    }

    // ---------- Wort-Raten ----------
    function guess() {
      var list = shuffle(words().filter(function (w) { return guessable(w[0]); }));
      var KEYS = "QWERTZUIOPÜASDFGHJKLÖÄYXCVBNMß".split("");
      var MAX = 6;
      root.innerHTML = frame("guess",
        '<p class="mt-3 text-ink-soft">' + esc(T.guessHint) + "</p>" +
        '<div data-stage class="mt-5"><div class="flex flex-col items-center gap-4 text-center">' +
        '<p class="text-lg"><span class="text-ink-soft">' + esc(T.meaning) + ':</span> <b data-tr></b></p>' +
        '<p class="flex flex-wrap items-end justify-center gap-1.5 font-display text-3xl font-bold" data-slots></p>' +
        '<p class="min-h-6 font-bold" data-msg></p>' +
        '<div class="flex max-w-xl flex-wrap justify-center gap-1.5" data-keys>' +
        KEYS.map(function (k) {
          return '<button type="button" data-key="' + k + '" class="h-11 w-9 rounded-xl bg-paper font-bold shadow-sm ring-1 ring-ink/10 hover:bg-sun-soft disabled:opacity-40 sm:w-10">' + k + "</button>";
        }).join("") + "</div></div></div>");
      wireBack();
      var hud = root.querySelector("[data-hud]");
      var slots = root.querySelector("[data-slots]");
      var msg = root.querySelector("[data-msg]");
      var points = 0, solved = 0, idx = 0, cur = null, wrong = 0, tried = [], done = false;
      function drawHud() {
        hud.innerHTML = '<span data-bones aria-label="' + esc(fmt(T.lives, { n: MAX - wrong })) + '">' + "🦴".repeat(MAX - wrong) + '<span class="opacity-25">' + "🦴".repeat(wrong) + "</span></span>" +
          '<span data-score>' + esc(fmt(T.pointsN, { n: points })) + "</span>";
      }
      var norm = function (c) { return c === "ß" ? "ß" : c.toUpperCase(); };
      function drawWord(reveal) {
        var art = /^(der|die|das|sich) /.exec(cur.de);
        slots.innerHTML = (art ? '<span class="mr-2 text-ink-soft">' + art[1] + "</span>" : "") +
          cur.word.split("").map(function (c) {
            var show = reveal || tried.indexOf(norm(c)) >= 0;
            return '<span class="inline-block min-w-7 border-b-4 ' + (show ? "border-teal-deep" : "border-ink/30") + ' px-0.5" data-slot>' + (show ? esc(c) : "&nbsp;") + "</span>";
          }).join("");
      }
      function next() {
        if (idx >= list.length) { shuffle(list); idx = 0; }
        var w = list[idx++];
        cur = { de: w[0], word: w[0].replace(/^(der|die|das|sich) /, ""), tr: w[1] };
        wrong = 0; tried = []; done = false;
        root.querySelector("[data-tr]").textContent = cur.tr;
        msg.textContent = "";
        root.querySelectorAll("[data-key]").forEach(function (b) { b.disabled = false; b.className = b.className.replace(/ bg-(mint|coral)-soft/, ""); });
        drawWord(false);
        drawHud();
      }
      function press(k) {
        if (done || tried.indexOf(k) >= 0) return;
        tried.push(k);
        var btn = root.querySelector('[data-key="' + k + '"]');
        var hit = cur.word.split("").some(function (c) { return norm(c) === k; });
        if (btn) { btn.disabled = true; btn.className += hit ? " bg-mint-soft" : " bg-coral-soft"; }
        if (!hit) wrong++;
        drawWord(false);
        var complete = cur.word.split("").every(function (c) { return tried.indexOf(norm(c)) >= 0; });
        if (complete) {
          done = true;
          solved++;
          var gain = 10 + 5 * (MAX - wrong);
          points += gain;
          msg.textContent = "✓ +" + gain;
          msg.className = msg.className.replace(/ text-\S+-deep/g, "") + " text-teal-deep";
          drawHud();
          later(next, 1200);
        } else if (wrong >= MAX) {
          done = true;
          drawWord(true);
          drawHud();
          msg.textContent = fmt(T.solution, { word: cur.de });
          msg.className = msg.className.replace(/ text-\S+-deep/g, "") + " text-salmon-deep";
          later(function () { finish("guess", points, esc(fmt(T.guessDone, { n: solved }))); }, 1800);
        } else drawHud();
      }
      root.querySelectorAll("[data-key]").forEach(function (b) {
        b.addEventListener("click", function () { press(b.getAttribute("data-key")); });
      });
      keyHandler = function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
        var k = e.key === "ß" ? "ß" : e.key.toUpperCase();
        if (KEYS.indexOf(k) >= 0) { e.preventDefault(); press(k); }
      };
      document.addEventListener("keydown", keyHandler);
      if (!list.length) { finish("guess", 0, ""); return; }
      next();
    }

    home();
    root._dcmStop = stop;
    return stop;
  }

  window.DCMGames = { mount: mount };
  function auto() { document.querySelectorAll("[data-games]").forEach(mount); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
  else auto();
})();
