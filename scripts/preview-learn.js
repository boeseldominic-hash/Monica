// Nachbau der Lernplattform für die statische Vorschau (ohne React und ohne Server).
// Erwartet window.LEARN = { t, level?, ex? } und nutzt dieselben Tailwind-Klassen wie die App.
(() => {
  const L = window.LEARN;
  if (!L) return;
  const t = (k, v = {}) => k.split(".").reduce((o, p) => o?.[p], L.t)?.replace(/\{(\w+)\}/g, (_, x) => v[x]) ?? k;
  const KEY = "dcm-progress-v1";
  const load = () => { try { return { points: 0, answered: 0, correct: 0, seen: [], archive: [], ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { points: 0, answered: 0, correct: 0, seen: [], archive: [] }; } };
  const save = (p) => localStorage.setItem(KEY, JSON.stringify(p));
  const norm = (s) => s.normalize("NFC").replace(/[.,!?;:¿¡"„“”']/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  // wie grade() in src/lib/exercises/types.ts: exact / close (ae statt ä, kleiner Tippfehler) / wrong
  const plain = (s) => norm(s).replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  const dist = (a, b) => { if (Math.abs(a.length - b.length) > 3) return 99; let prev = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[b.length]; };
  const grade = (ex, g) => { if (ex.kind === "article") { const a = ex.answer.split(" / "), b = g.split(" / "); const w = a.filter((x, k) => norm(x) !== norm(b[k] ?? "")).length; return w === 0 ? "exact" : w === 1 && a.length >= 4 ? "close" : "wrong"; }
    const all = [ex.answer, ...ex.alternatives]; if (all.some((a) => norm(a) === norm(g))) return "exact";
    if (ex.kind === "picture" && norm(ex.answer).split(" ")[0] !== norm(g).split(" ")[0]) return "wrong";
    if (!["gap", "dictation", "picture"].includes(ex.kind) || !norm(g)) return "wrong"; if (all.some((a) => plain(a) === plain(g))) return "close";
    return all.some((a) => { const n = norm(a); const al = ex.kind === "dictation" ? Math.max(1, Math.floor(n.length / 20)) : n.length >= 5 ? 1 : 0; return al > 0 && dist(plain(a), plain(g)) <= al; }) ? "close" : "wrong"; };
  const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const pts = (l) => (LEVELS.includes(l) ? 10 + LEVELS.indexOf(l) * 2 : l.startsWith("G-") ? 12 + LEVELS.indexOf(l.slice(2)) * 2 : 16);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const SUMMARY = ["match", "article", "sort"];
  // wie archiveHeadline() in src/lib/exercises/types.ts
  const headline = (ex) => ex.kind === "order" || ex.kind === "dictation" ? ex.answer : SUMMARY.includes(ex.kind) ? ex.explanation : ex.kind === "error" ? ex.sentence + " → " + ex.answer + " → " + ex.hint
    : ex.kind === "reading" ? (ex.passage?.title || "") + ": " + ex.sentence + " → " + ex.answer : ex.kind === "transform" ? ex.sentence + " → " + ex.answer : ex.kind === "build" ? ex.answer + " = " + ex.hint : ex.kind === "picture" ? ex.explanation
    : ex.sentence.replace(/\n/g, " · ").replace("___", "[" + ex.answer + "]");
  const h = (html) => { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; };

  // Dashboard: Punkte aus dem Browser
  const p0 = load();
  const set = (k, v) => document.querySelectorAll(`[data-stat="${k}"]`).forEach((e) => (e.textContent = v));
  set("points", p0.points);
  set("answered", p0.answered);
  set("accuracy", (p0.answered ? Math.round((p0.correct / p0.answered) * 100) : 0) + "%");

  // Punktestand löschen (mit Bestätigung auf der Seite, ohne Browser-Dialog)
  const box = document.querySelector("[data-reset-box]");
  if (box) {
    const ask = () => {
      box.innerHTML = `<button type="button" data-reset-ask class="font-semibold text-ink-soft underline underline-offset-4 hover:text-coral">${t("resetScore")}</button>`;
      box.querySelector("[data-reset-ask]").onclick = confirmView;
    };
    const confirmView = () => {
      box.innerHTML = `<span class="font-semibold">${t("resetConfirm")}</span><button type="button" data-reset-yes class="btn btn-primary !px-4 !py-2 text-sm">${t("resetYes")}</button><button type="button" data-reset-no class="btn btn-light !px-4 !py-2 text-sm">${t("resetNo")}</button>`;
      box.querySelector("[data-reset-yes]").onclick = () => { localStorage.removeItem(KEY); set("points", 0); set("answered", 0); set("accuracy", "0%"); ask(); };
      box.querySelector("[data-reset-no]").onclick = ask;
    };
    ask();
  }

  // Archiv
  const arch = document.querySelector("[data-archive]");
  if (arch) {
    const list = h('<ul class="mt-6 grid gap-4"></ul>');
    const empty = arch.querySelector(".card");
    let filter = "all";
    const render = () => {
      const items = load().archive.filter((a) => filter === "all" || a.ex.level === filter);
      list.innerHTML = "";
      if (empty) empty.hidden = items.length > 0;
      items.forEach((a) => list.appendChild(h(`<li class="card p-5 ${a.correct ? "bg-paper" : "bg-coral-soft/50"}">
        <div class="flex flex-wrap items-center gap-2 text-xs font-bold"><span class="rounded-full border border-ink/10 bg-sun-soft px-2.5 py-0.5">${a.ex.level}</span>
        <span class="rounded-full border border-ink/10 bg-sky-soft px-2.5 py-0.5">${esc(a.ex.topic)}</span>
        <span class="ml-auto rounded-full px-2.5 py-0.5 ${a.correct ? "bg-mint text-ink" : "bg-coral text-white"}">${a.correct ? "✓ +" + a.points : "✗"}</span></div>
        <p class="mt-3 font-display text-xl font-bold">${esc(headline(a.ex))}</p>
        ${a.correct || SUMMARY.includes(a.ex.kind) ? "" : `<p class="mt-1 text-sm">${t("yourAnswer")}: <span class="font-semibold line-through decoration-coral decoration-2">${esc(a.given)}</span></p>`}
        ${SUMMARY.includes(a.ex.kind) ? "" : `<p class="mt-2 text-sm text-ink-soft">${esc(a.ex.explanation)}</p>`}${a.ex.translation ? `<p class="mt-1 text-sm text-ink-soft italic">${esc(a.ex.translation)}</p>` : ""}</li>`)));
    };
    arch.appendChild(list);
    arch.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => {
      filter = i === 0 ? "all" : LEVELS[i - 1];
      arch.querySelectorAll("button").forEach((x) => x.classList.remove("bg-ink", "text-cream"));
      arch.querySelectorAll("button").forEach((x) => x.classList.add("bg-paper"));
      b.classList.remove("bg-paper"); b.classList.add("bg-ink", "text-cream");
      render();
    }));
    render();
  }

  // Meine Vokabeln (wie src/lib/exercises/vocab.ts + VocabList.tsx)
  const voc = document.querySelector("[data-vocab]");
  if (voc) {
    const GROUPS = [...LEVELS, "MED", "TECH", "JUR"];
    const COLORS = { A1: "bg-mint-soft", A2: "bg-sky-soft", B1: "bg-coral-soft", B2: "bg-sun-soft", C1: "bg-mint-soft", C2: "bg-sky-soft", MED: "bg-coral-soft", TECH: "bg-sky-soft", JUR: "bg-sun-soft" };
    const gname = (g) => L.t.vocabGroups?.[g] ?? g;
    const seen = new Map();
    load().archive.forEach(({ ex }) => {
      if (ex.kind !== "match" || !ex.right) return;
      ex.answer.split(" / ").forEach((w, i) => { const tr = ex.right[i]; const k = w.trim().toLowerCase();
        if (w && tr && !seen.has(k)) seen.set(k, { de: w.trim(), tr: L.dict?.[k] ?? tr, group: ex.level.startsWith("G-") ? ex.level.slice(2) : ex.level }); });
    });
    const bare = (x) => x.replace(/^(der|die|das)\s+/i, "").toLowerCase();
    const vocab = [...seen.values()].sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || bare(a.de).localeCompare(bare(b.de), "de"));
    let filter = "all", q = "";
    const groups = GROUPS.filter((g) => vocab.some((v) => v.group === g));
    const draw = () => {
      const n = q.trim().toLowerCase();
      const shown = vocab.filter((v) => (filter === "all" || v.group === filter) && (!n || v.de.toLowerCase().includes(n) || v.tr.toLowerCase().includes(n)));
      voc.querySelector("[data-vocab-body]").innerHTML = !vocab.length ? `<p class="card mt-6 p-8 text-lg">${esc(t("vocabEmpty"))}</p>` :
        GROUPS.map((g) => { const ws = shown.filter((v) => v.group === g); if (!ws.length) return "";
          return `<section class="mt-8"><h2 class="flex items-baseline gap-3 font-display text-2xl font-semibold">${esc(gname(g))}<span class="text-sm font-bold text-ink-soft">${esc(t("vocabCount", { n: ws.length }))}</span></h2>
          <ul class="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">${ws.map((v) => `<li class="flex items-baseline justify-between gap-3 rounded-2xl px-4 py-3 ${COLORS[g]}"><span class="font-display text-lg font-semibold">${esc(v.de)}</span><span class="text-right text-sm text-ink-soft">${esc(v.tr)}</span></li>`).join("")}</ul></section>`; }).join("");
      voc.querySelectorAll("[data-vf]").forEach((b) => { const on = b.dataset.vf === filter; b.classList.toggle("bg-ink", on); b.classList.toggle("text-cream", on); b.classList.toggle("bg-paper", !on); });
    };
    voc.innerHTML = `<div class="flex flex-wrap items-center gap-2">${["all", ...groups].map((g) => `<button data-vf="${g}" class="rounded-full border border-ink/10 px-4 py-1 font-display font-bold bg-paper">${esc(g === "all" ? t("allLevels") : gname(g))}</button>`).join("")}
      <input data-vq placeholder="${esc(t("vocabSearch"))}" class="ml-auto w-full rounded-full border border-ink/10 bg-paper px-4 py-1.5 sm:w-64"></div><div data-vocab-body></div>`;
    voc.querySelectorAll("[data-vf]").forEach((b) => b.addEventListener("click", () => { filter = b.dataset.vf; draw(); }));
    voc.querySelector("[data-vq]").addEventListener("input", (e) => { q = e.target.value; draw(); });
    draw();
  }

  // Übungsrunde
  const root = document.querySelector("[data-round]");
  if (!root || !L.rounds) return;
  const ALL = L.rounds.flat();
  const SEP = " / ";
  const dogSvg = root.querySelector("svg")?.outerHTML ?? "";
  const links = L.links;
  let items, i, results;

  const start = () => {
    const seen = new Set(load().seen);
    items = L.rounds.find((r) => r.some((e) => !seen.has(e.id))) || [];
    i = 0; results = [];
    if (!items.length) return emptyView();
    view();
  };

  const note = `<p class="mb-6 rounded-2xl border-2 border-dashed border-ink/40 bg-paper/70 px-4 py-3 text-sm text-ink-soft">${t("previewNote")}</p>`;
  const centered = (inner) => `<div class="card flex flex-col items-center gap-4 p-10 text-center"><div class="w-[150px]">${dogSvg}</div><div>${inner}</div></div>`;

  const emptyView = () => {
    root.innerHTML = note + centered(`<p class="font-display text-xl font-bold">${t("bankDone")}</p><div class="mt-5 flex flex-wrap justify-center gap-3"><button class="btn btn-primary" data-reset>${t("resetBank")}</button><a class="btn btn-light" href="${links.dash}">${t("back")}</a></div>`);
    root.querySelector("[data-reset]").onclick = () => { const p = load(); const ids = new Set(ALL.map((e) => e.id)); p.seen = p.seen.filter((x) => !ids.has(x)); save(p); start(); };
  };

  const listenPlays = {};
  let blitzTimer = null;
  const ARTS = ["der", "die", "das"], ART_COL = { der: "bg-sky-soft", die: "bg-coral-soft", das: "bg-mint-soft" }, SORT_COL = ["bg-sky-soft", "bg-coral-soft", "bg-mint-soft"];
  const turns = (text) => { const names = []; return text.split("\n").map((line) => { const m = /^([^:]{1,24}):\s*(.*)$/.exec(line); const name = m ? m[1].trim() : ""; if (name && !names.includes(name)) names.push(name); return { name, text: m ? m[2] : line, side: name ? names.indexOf(name) % 2 : 0 }; }); };
  const view = () => {
    clearInterval(blitzTimer);
    const ex = items[i];
    const done = results.length > i;
    const r = done ? results[i] : null;
    const [before, after = ""] = ex.sentence.split("___");
    const dots = items.map((_, k) => `<span class="h-2.5 w-7 min-w-1.5 shrink rounded-full border border-ink/10 ${k < results.length ? (results[k].correct ? "bg-mint" : "bg-coral") : k === i ? "bg-sun" : "bg-paper"}"></span>`).join("");
    let body = "";
    if (ex.kind === "reading" && ex.passage) {
      const paras = ex.passage.text.split(/\n\s*\n/).map((p) => `<p class="mt-3 whitespace-pre-line leading-relaxed">${esc(p)}</p>`).join("");
      if (ex.passage.listen) {
        const can = "speechSynthesis" in window;
        body += `<div data-listen class="mt-5 rounded-2xl border border-ink/10 bg-sky-soft p-5"><div class="flex flex-wrap items-center gap-3"><span aria-hidden="true" class="grid h-11 w-11 place-items-center rounded-full border border-ink/10 bg-paper text-xl">🎧</span><h3 class="font-display text-xl font-bold">${esc(ex.passage.title)}</h3></div>
          ${can ? `<div class="mt-4 flex flex-wrap items-center gap-3"><button type="button" data-play class="btn btn-primary">▶ ${t("listen.play")}</button><button type="button" data-slow class="btn btn-light">${t("listen.slow")}</button><button type="button" data-stop class="btn btn-light hidden">■ ${t("listen.stop")}</button><span data-plays class="font-pixel text-sm text-ink-soft"></span></div>` : `<p class="mt-3 text-sm text-ink-soft">${t("listen.noVoice")}</p>`}
          ${done ? `<details open class="mt-4 rounded-xl border-2 border-ink/30 bg-paper p-4"><summary class="cursor-pointer font-semibold">${t("listen.transcript")}</summary>${paras}</details>` : ""}</div>`;
      } else body += `<article class="mt-5 max-h-[22rem] overflow-y-auto rounded-2xl border border-ink/10 bg-cream p-5"><h3 class="font-display text-xl font-bold">${esc(ex.passage.title)}</h3>${paras}</article>`;
      body += `
        <p class="mt-5 font-display text-xl font-bold leading-snug sm:text-2xl">${esc(ex.sentence)}</p>
        <div class="mt-4 grid gap-3">${ex.options.map((o, k) => `<button data-o="${k}" ${done ? "disabled" : ""} class="btn btn-light justify-start !rounded-2xl text-left whitespace-normal ${done ? (o === ex.answer ? "bg-mint-soft" : o === r.given ? "bg-coral-soft" : "opacity-60") : ""}"><span class="mr-2 font-display font-bold">${"abcd"[k]})</span>${esc(o)}</button>`).join("")}</div>`;
    } else if (ex.kind === "match") {
      body += `<div class="mt-5"><p class="text-sm text-ink-soft">${t("matchHelp")}</p><div data-match class="mt-4 grid grid-cols-2 gap-3 sm:gap-6"></div>
        ${done ? "" : `<div class="mt-5 flex gap-3"><button data-check class="btn btn-primary" disabled>${t("check")}</button><button data-clear class="btn btn-light">${t("clear")}</button></div>`}</div>`;
    } else if (ex.kind === "dictation") {
      const can = "speechSynthesis" in window;
      body += `<div data-dictation class="mt-5 rounded-2xl border border-ink/10 bg-sky-soft p-5">${can ? `<div class="flex flex-wrap items-center gap-3"><span aria-hidden="true" class="grid h-11 w-11 place-items-center rounded-full border border-ink/10 bg-paper text-xl">🎧</span><button type="button" data-play class="btn btn-primary">▶ ${t("dictPlay")}</button><button type="button" data-slow class="btn btn-light">${t("dictSlow")}</button></div>` : `<p class="text-sm text-ink-soft">${t("dictNoVoice")} <strong>${esc(ex.answer)}</strong></p>`}${done ? `<p class="mt-4 font-display text-xl font-bold">${esc(ex.answer)}</p>` : ""}</div>`;
    } else if (ex.kind === "error") {
      body += `<div data-error-words class="mt-5 flex flex-wrap gap-2">${ex.sentence.split(" ").map((w, k) => { const word = w.replace(/[.,!?;:„“"]/g, ""); const st = !done ? "bg-paper hover:bg-sun-soft" : word === ex.answer ? "bg-mint-soft" : word === r.given ? "bg-coral-soft" : "bg-paper opacity-70";
        return `<button data-word="${esc(word)}" ${done ? "disabled" : ""} class="rounded-xl border border-ink/10 px-3 py-2 font-display text-xl font-bold sm:text-2xl ${st}">${esc(w)}</button>`; }).join("")}</div>`;
    } else if (ex.kind === "article") {
      body += `<div data-article class="mt-5"></div>`;
    } else if (ex.kind === "sort") {
      body += `<div data-sort class="mt-5"></div>`;
    } else if (ex.kind === "build") {
      body += `<div data-build class="mt-5"></div>`;
    } else if (ex.kind === "picture") {
      // wie PictureCard.tsx: w = Wort wählen, b = Bild wählen, t = tippen
      const mode = (/^p-[A-Z0-9]+-([wbt])-/.exec(ex.id) || [])[1] || "w";
      const img = (c, cls) => `<img src="${(L.img && L.img[c]) || "bilder/" + c + ".svg"}" alt="" class="${cls}" draggable="false">`;
      const st = (o) => (!done ? "" : o === ex.answer ? "bg-mint-soft" : o === r.given ? "bg-coral-soft" : "opacity-60");
      body += `<div class="mt-5" data-picture="${mode}">`;
      if (mode !== "b") body += `<div class="mx-auto flex w-fit justify-center rounded-3xl border border-ink/10 bg-cream p-4">${img(ex.image, "h-36 w-36 sm:h-40 sm:w-40")}</div>`;
      else body += `<p class="text-center font-display text-3xl font-bold sm:text-4xl">${esc(ex.sentence)}</p>`;
      if (mode === "w") body += `<div class="mt-6 grid gap-3 sm:grid-cols-2">${ex.options.map((o, k) => `<button data-o="${k}" ${done ? "disabled" : ""} class="btn btn-light justify-center !rounded-2xl text-lg ${st(o)}">${esc(o)}</button>`).join("")}</div>`;
      if (mode === "b") body += `<div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">${ex.options.map((o, k) => `<button data-o="${k}" ${done ? "disabled" : ""} class="flex flex-col items-center gap-1 rounded-2xl border-2 border-ink/10 p-3 transition ${done ? st(o) || "bg-paper" : "bg-paper hover:bg-sun-soft"}">${img(ex.pictures[k], "h-20 w-20 sm:h-24 sm:w-24")}<span class="text-sm font-semibold ${done ? "" : "invisible"}">${esc(o)}</span></button>`).join("")}</div>`;
      if (mode === "t") body += `<form data-f class="mt-6 flex flex-col gap-3 sm:flex-row"><input ${done ? `disabled value="${esc(r.given)}"` : ""} placeholder="${t("pictureTypeHere")}" autocapitalize="off" autocomplete="off" spellcheck="false" class="flex-1 rounded-2xl border border-ink/10 bg-cream px-4 py-3 text-lg outline-none focus:bg-paper focus:ring-4 focus:ring-sun">${done ? "" : `<button class="btn btn-primary">${t("check")}</button>`}</form>`;
      body += `</div>`;
    } else if (ex.kind === "dialog" || ex.kind === "transform") {
      body += ex.kind === "dialog" ? `<div data-dialog class="mt-5 grid gap-2 rounded-2xl border border-ink/10 bg-cream p-4">${turns(ex.sentence).map((tu) => `<div class="flex ${tu.side ? "justify-end" : "justify-start"}"><div class="max-w-[85%] rounded-2xl px-4 py-2.5 ${tu.side ? "rounded-br-sm bg-sky-soft" : "rounded-bl-sm bg-paper"}">${tu.name ? `<p class="text-xs font-bold text-ink-soft">${esc(tu.name)}</p>` : ""}<p class="text-lg">${tu.text.split("___").map(esc).join(`<span class="mx-1 inline-block min-w-16 border-b-4 border-dashed border-coral px-1 text-center font-semibold text-coral">${done ? esc(ex.answer) : "?"}</span>`)}</p></div></div>`).join("")}</div>`
        : `<div data-transform class="mt-5"><p class="rounded-2xl border border-ink/10 bg-cream p-4 font-display text-xl font-bold leading-snug sm:text-2xl">${esc(ex.sentence)}</p><p class="mt-3 font-bold text-coral">→ ${esc(ex.hint)}</p></div>`;
      body += `<div class="mt-5 grid gap-3">${ex.options.map((o, k) => `<button data-o="${k}" ${done ? "disabled" : ""} class="btn btn-light justify-start !rounded-2xl text-left whitespace-normal ${done ? (o === ex.answer ? "bg-mint-soft" : o === r.given ? "bg-coral-soft" : "opacity-60") : ""}"><span class="mr-2 font-display font-bold">${"abc"[k]})</span>${esc(o)}</button>`).join("")}</div>`;
    } else if (ex.kind !== "order") {
      body += `<p class="mt-5 font-display text-2xl font-bold leading-relaxed sm:text-3xl">${esc(before)}<span data-blank class="mx-1 inline-block min-w-20 border-b-4 border-dashed border-coral px-1 text-center text-coral">${done ? esc(ex.answer) : ex.kind === "choice" ? "?" : "&nbsp;"}</span>${esc(after)}${ex.hint ? `<span class="ml-2 text-base font-semibold text-ink-soft">(${esc(ex.hint)})</span>` : ""}</p>`;
    }
    if (ex.kind === "choice") {
      body += `<div class="mt-6 grid gap-3 sm:grid-cols-2">${ex.options.map((o, k) => `<button data-o="${k}" ${done ? "disabled" : ""} class="btn btn-light justify-start !rounded-2xl text-left whitespace-normal text-lg ${done ? (o === ex.answer ? "bg-mint-soft" : o === r.given ? "bg-coral-soft" : "opacity-60") : ""}">${esc(o)}</button>`).join("")}</div>`;
    } else if (ex.kind === "gap" || ex.kind === "dictation") {
      body += `<form data-f class="mt-6 flex flex-col gap-3 sm:flex-row"><input ${done ? `disabled value="${esc(r.given)}"` : ""} placeholder="${t("typeHere")}" autocapitalize="off" autocomplete="off" spellcheck="false" class="flex-1 rounded-2xl border border-ink/10 bg-cream px-4 py-3 text-lg outline-none focus:bg-paper focus:ring-4 focus:ring-sun">${done ? "" : `<button class="btn btn-primary">${t("check")}</button>`}</form>`;
    } else if (ex.kind === "order") {
      body += `<div class="mt-5"><p class="text-sm text-ink-soft">${t("tapWords")}</p><div data-picked class="mt-3 flex min-h-16 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-ink/50 bg-cream p-3"></div><div data-pool class="mt-3 flex flex-wrap gap-2"></div>
        ${done ? `<p class="mt-4 text-ink-soft">${t("yourAnswer")}: <span class="font-semibold text-ink">${esc(r.given)}</span></p>` : `<div class="mt-5 flex gap-3"><button data-check class="btn btn-primary" disabled>${t("check")}</button><button data-clear class="btn btn-light">${t("clear")}</button></div>`}</div>`;
    }
    const fb = done ? `<div role="status" class="card mt-5 p-5 ${r.correct ? "bg-mint-soft" : "bg-coral-soft"}"><p class="font-display text-xl font-bold">${r.close ? t("almost") : r.correct ? t("correct") : t("wrong")}</p>
      ${r.close && ex.kind !== "article" ? `<p class="mt-1">${t("almostNote")} <strong>${esc(ex.answer)}</strong></p>` : ""}
      ${ex.kind === "error" ? `<p class="mt-1">${t("errorFix")}: <span class="font-semibold line-through decoration-coral decoration-2">${esc(ex.answer)}</span> → <strong>${esc(ex.hint)}</strong></p>` : ""}
      ${ex.kind === "build" ? `<p class="mt-1 font-display text-lg font-bold">${esc(ex.answer)} = ${esc(ex.hint)}</p>` : ""}
      ${r.correct || SUMMARY.includes(ex.kind) || ex.kind === "error" || ex.kind === "build" ? "" : `<p class="mt-1">${t("solution")}: <strong>${esc(ex.answer)}</strong></p>`}<p class="mt-2 text-ink-soft">${esc(ex.explanation)}</p>
      ${ex.translation ? `<p class="mt-2 text-sm text-ink-soft"><span class="font-bold">${t("translation")}:</span> ${esc(ex.translation)}</p>` : ""}
      <div class="mt-4"><button data-next class="btn btn-primary">${i + 1 < items.length ? t("next") : t("finish")}</button></div></div>` : "";
    root.innerHTML = `${note}<div class="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_180px] md:items-start"><div class="min-w-0">
      <div class="mb-4 flex items-center justify-between gap-4"><p class="shrink-0 text-sm font-bold whitespace-nowrap text-ink-soft">${t("progress", { n: i + 1, total: items.length })}</p><div class="flex min-w-0 flex-1 justify-end gap-1">${dots}</div></div>
      <div class="card bg-paper p-6 sm:p-8"><div class="flex flex-wrap items-center gap-2"><span class="rounded-full border border-ink/10 bg-sky-soft px-3 py-0.5 text-xs font-bold">${esc(ex.topic)}</span><p class="text-sm font-bold text-ink-soft">${esc(ex.instruction)}</p></div>${body}</div>${fb}</div>
      <div class="hidden justify-center md:flex"><div class="w-[170px] ${r ? (r.correct ? "dog-happy" : "dog-sad") : ""}">${dogSvg}</div></div></div>`;

    const lb = root.querySelector("[data-listen]");
    if (lb && "speechSynthesis" in window) {
      const synth = window.speechSynthesis, pl = lb.querySelector("[data-play]"), sl = lb.querySelector("[data-slow]"), st = lb.querySelector("[data-stop]"), cnt = lb.querySelector("[data-plays]");
      const key = ex.passage.id;
      listenPlays[key] = listenPlays[key] || 0;
      const ui = (on) => { pl.classList.toggle("hidden", on); sl.classList.toggle("hidden", on); st.classList.toggle("hidden", !on); if (listenPlays[key]) { cnt.textContent = t("listen.plays", { n: listenPlays[key] }); pl.textContent = "▶ " + t("listen.again"); } };
      const speak = (rate) => { synth.cancel(); const u = new SpeechSynthesisUtterance(ex.passage.text.replace(/\n+/g, " ")); u.lang = "de-DE"; u.rate = rate; const v = synth.getVoices().find((x) => x.lang.toLowerCase().startsWith("de")); if (v) u.voice = v; u.onend = u.onerror = () => ui(false); listenPlays[key]++; ui(true); synth.speak(u); };
      ui(false);
      pl.onclick = () => speak(0.95); sl.onclick = () => speak(0.75); st.onclick = () => { synth.cancel(); ui(false); };
    }
    const answer = (g) => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); const gr = grade(ex, g); results.push({ ex, given: g, correct: gr !== "wrong", close: gr === "close" }); view(); };
    root.querySelectorAll("[data-word]").forEach((b) => (b.onclick = () => answer(b.dataset.word)));
    const db = root.querySelector("[data-dictation]");
    if (db && "speechSynthesis" in window && db.querySelector("[data-play]")) {
      const say = (rate) => { const synth = window.speechSynthesis; synth.cancel(); const u = new SpeechSynthesisUtterance(ex.answer); u.lang = "de-DE"; u.rate = rate; const v = synth.getVoices().find((x) => x.lang.toLowerCase().startsWith("de")); if (v) u.voice = v; synth.speak(u); };
      db.querySelector("[data-play]").onclick = () => say(0.9); db.querySelector("[data-slow]").onclick = () => say(0.65);
    }
    root.querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => answer(ex.options[+b.dataset.o])));
    const f = root.querySelector("[data-f]");
    if (f && !done) { const inp = f.querySelector("input"); inp.focus(); f.onsubmit = (e) => { e.preventDefault(); if (inp.value.trim()) answer(inp.value.trim()); }; }
    if (ex.kind === "order") {
      const picked = [], pk = root.querySelector("[data-picked]"), pool = root.querySelector("[data-pool]"), chk = root.querySelector("[data-check]");
      const draw = () => {
        pk.innerHTML = picked.map((k) => `<button data-k="${k}" class="rounded-xl border border-ink/10 bg-sun px-3 py-1.5 font-semibold">${esc(ex.options[k])}</button>`).join("");
        pool.innerHTML = done ? "" : ex.options.map((w, k) => (picked.includes(k) ? "" : `<button data-w="${k}" class="rounded-xl border border-ink/10 bg-paper px-3 py-1.5 font-semibold hover:bg-sun-soft">${esc(w)}</button>`)).join("");
        pk.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { if (done) return; picked.splice(picked.indexOf(+b.dataset.k), 1); draw(); }));
        pool.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => { picked.push(+b.dataset.w); draw(); }));
        if (chk) chk.disabled = picked.length !== ex.options.length;
      };
      if (!done) { draw(); chk.onclick = () => answer(picked.map((k) => ex.options[k]).join(" ")); root.querySelector("[data-clear]").onclick = () => { picked.length = 0; draw(); }; }
    }
    if (ex.kind === "match") {
      const COLORS = ["bg-sun", "bg-sky-soft", "bg-mint-soft", "bg-coral-soft", "bg-sun-soft"];
      const sol = ex.answer.split(SEP), right = ex.right || [], board = root.querySelector("[data-match]"), chk = root.querySelector("[data-check]");
      let pairs = done ? right.map((_, k) => { const g = r.given.split(SEP)[k]; const i = ex.options.indexOf(g); return i >= 0 ? i : null; }) : right.map(() => null);
      let sel = null;
      const draw = () => {
        const left = ex.options.map((w, l) => { const k = pairs.indexOf(l); return `<button data-l="${l}" ${done ? "disabled" : ""} class="rounded-2xl border border-ink/10 px-3 py-2.5 text-left font-semibold ${k >= 0 ? COLORS[k % 5] : "bg-paper"} ${sel === l ? "ring-2 ring-ink" : ""}">${esc(w)}</button>`; }).join("");
        const rightH = right.map((w, k) => {
          const p = pairs[k], ok = done && p !== null && ex.options[p] === sol[k];
          const st = done ? (ok ? "bg-mint-soft" : "bg-coral-soft") : p !== null ? COLORS[k % 5] : "bg-cream";
          const sub = done ? `<span class="block text-xs font-bold">${ok ? "✓ " + esc(sol[k]) : "✗ " + (p !== null ? esc(ex.options[p]) : "–") + " → " + esc(sol[k])}</span>` : p !== null ? `<span class="block text-xs font-bold text-ink-soft">↔ ${esc(ex.options[p])}</span>` : "";
          return `<button data-r="${k}" ${done ? "disabled" : ""} class="rounded-2xl border border-ink/10 px-3 py-2.5 text-left ${st}"><span class="block">${esc(w)}</span>${sub}</button>`;
        }).join("");
        board.innerHTML = `<div class="grid content-start gap-2">${left}</div><div class="grid content-start gap-2">${rightH}</div>`;
        if (done) return;
        board.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { const l = +b.dataset.l, k = pairs.indexOf(l); if (k >= 0) { pairs[k] = null; sel = null; } else sel = sel === l ? null : l; draw(); }));
        board.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { const k = +b.dataset.r; if (sel === null) { pairs[k] = null; } else { pairs = pairs.map((p) => (p === sel ? null : p)); pairs[k] = sel; sel = null; } draw(); }));
        chk.disabled = pairs.some((p) => p === null);
      };
      draw();
      if (!done) { chk.onclick = () => answer(pairs.map((p) => ex.options[p]).join(SEP)); root.querySelector("[data-clear]").onclick = () => { pairs = right.map(() => null); sel = null; draw(); }; }
    }
    const ab = root.querySelector("[data-article]");
    if (ab) {
      const sol = ex.answer.split(SEP), picks = done ? r.given.split(SEP) : [];
      const result = () => { ab.innerHTML = `<ul class="grid gap-2 sm:grid-cols-2">${ex.options.map((n, k) => { const ok = picks[k] === sol[k]; return `<li class="flex items-baseline justify-between gap-3 rounded-2xl px-4 py-2.5 ${ok ? "bg-mint-soft" : "bg-coral-soft"}"><span class="font-display text-lg font-bold">${esc(sol[k])} ${esc(n)}</span><span class="text-sm text-ink-soft">${ok ? "✓" : "✗ " + esc(picks[k] ?? "–")}</span></li>`; }).join("")}</ul>`; };
      const play = () => {
        let k = picks.length, started = Date.now();
        const pick = (a) => { picks.push(a); clearInterval(blitzTimer); if (picks.length === ex.options.length) answer(picks.join(SEP)); else play(); };
        ab.innerHTML = `<div class="text-center"><p class="text-sm font-bold text-ink-soft">${t("blitzCount", { n: k + 1, total: ex.options.length })}</p><div class="mx-auto mt-2 h-2 max-w-sm rounded-full bg-cream"><div data-bar class="h-2 rounded-full bg-mint" style="width:100%"></div></div>
          <p data-noun class="mt-6 font-display text-5xl font-bold">${esc(ex.options[k])}</p>${ex.right?.[k] ? `<p class="mt-1 text-ink-soft">${esc(ex.right[k])}</p>` : ""}
          <div class="mt-6 grid grid-cols-3 gap-3">${ARTS.map((a) => `<button type="button" data-art="${a}" class="btn btn-light !rounded-2xl !py-4 font-display text-2xl ${ART_COL[a]}">${a}</button>`).join("")}</div></div>`;
        ab.querySelectorAll("[data-art]").forEach((b) => (b.onclick = () => pick(b.dataset.art)));
        const bar = ab.querySelector("[data-bar]");
        blitzTimer = setInterval(() => { const rest = 10000 - (Date.now() - started); bar.style.width = Math.max(0, rest / 100) + "%"; bar.className = "h-2 rounded-full " + (rest < 3000 ? "bg-coral" : "bg-mint"); if (rest <= 0) pick("–"); }, 100);
      };
      if (done) result();
      else { ab.innerHTML = `<div data-article-start class="rounded-2xl border border-ink/10 bg-sun-soft p-6 text-center"><p class="text-lg">${t("blitzIntro", { n: ex.options.length })}</p><button type="button" data-blitz-go class="btn btn-primary mt-4">⚡ ${t("blitzStart")}</button></div>`; ab.querySelector("[data-blitz-go]").onclick = play; }
    }
    const sb = root.querySelector("[data-sort]");
    if (sb) {
      const cats = ex.right || [], sol = ex.answer.split(SEP).map(Number);
      const place = done ? r.given.split(SEP).map(Number) : ex.options.map(() => null);
      let sel = null;
      const chip = (w, inCol) => { const ok = done && place[w] === sol[w]; return `<button type="button" data-sw="${w}" ${done ? "disabled" : 'draggable="true"'} data-in="${inCol ? 1 : 0}" class="rounded-xl border border-ink/10 px-3 py-1.5 font-semibold ${done ? (ok ? "bg-mint-soft" : "bg-coral-soft") : inCol ? "bg-paper" : sel === w ? "bg-sun ring-2 ring-ink" : "bg-paper hover:bg-sun-soft"}">${esc(ex.options[w])}${done && !ok ? `<span class="ml-1 text-xs text-ink-soft">→ ${esc(cats[sol[w]])}</span>` : ""}</button>`; };
      const draw = () => {
        sb.innerHTML = `<p class="text-sm text-ink-soft">${t("sortHelp")}</p>${done ? "" : `<div class="mt-3 flex min-h-12 flex-wrap gap-2">${ex.options.map((_, w) => (place[w] === null ? chip(w, false) : "")).join("")}</div>`}
          <div class="mt-4 grid gap-3 ${cats.length === 3 ? "sm:grid-cols-3" : "grid-cols-2"}">${cats.map((c, ci) => `<div data-col="${ci}" class="min-h-32 min-w-0 cursor-pointer rounded-2xl border-2 border-dashed border-ink/30 p-3 ${SORT_COL[ci % 3]} ${sel !== null ? "ring-2 ring-sun" : ""}"><p class="font-display text-base font-bold break-words hyphens-auto sm:text-lg">${esc(c)}</p><div class="mt-2 flex flex-wrap gap-2">${ex.options.map((_, w) => (place[w] === ci ? chip(w, true) : "")).join("")}</div></div>`).join("")}</div>
          ${done ? "" : `<div class="mt-5 flex gap-3"><button data-check class="btn btn-primary" ${place.some((p) => p === null) ? "disabled" : ""}>${t("check")}</button><button data-clear class="btn btn-light">${t("clear")}</button></div>`}`;
        if (done) return;
        sb.querySelectorAll("[data-sw]").forEach((b) => { const w = +b.dataset.sw;
          b.onclick = (e) => { if (b.dataset.in === "1" && sel !== null) return; e.stopPropagation(); if (b.dataset.in === "1") place[w] = null; else sel = sel === w ? null : w; draw(); };
          b.ondragstart = (e) => e.dataTransfer.setData("text/plain", String(w)); });
        sb.querySelectorAll("[data-col]").forEach((c) => { const ci = +c.dataset.col;
          c.onclick = () => { if (sel === null) return; place[sel] = ci; sel = null; draw(); };
          c.ondragover = (e) => e.preventDefault();
          c.ondrop = (e) => { e.preventDefault(); const w = Number(e.dataTransfer.getData("text/plain")); if (!Number.isNaN(w)) { place[w] = ci; sel = null; draw(); } }; });
        sb.querySelector("[data-check]").onclick = () => answer(place.map(String).join(SEP));
        sb.querySelector("[data-clear]").onclick = () => { place.fill(null); sel = null; draw(); };
      };
      draw();
    }
    const bb = root.querySelector("[data-build]");
    if (bb) {
      const picked = done ? r.given.split(" + ").map((g) => ex.options.indexOf(g)).filter((k) => k >= 0) : [];
      const draw = () => {
        bb.innerHTML = `<p class="rounded-2xl border border-ink/10 bg-cream p-4 text-lg"><span class="text-sm font-bold text-ink-soft">${t("buildMeaning")}: </span>${esc(ex.sentence)}</p><p class="mt-4 text-sm text-ink-soft">${t("buildHelp")}</p>
          <div class="mt-3 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-ink/50 bg-cream p-3">${picked.map((k, n) => `${n > 0 ? '<span class="font-bold text-ink-soft">+</span>' : ""}<button data-k="${k}" ${done ? "disabled" : ""} class="rounded-xl border border-ink/10 bg-sun px-3 py-1.5 font-semibold">${esc(ex.options[k])}</button>`).join("")}${done ? `<span class="ml-2 font-display text-xl font-bold">= ${esc(ex.hint)}</span>` : ""}</div>
          ${done ? "" : `<div class="mt-3 flex flex-wrap gap-2">${ex.options.map((w, k) => (picked.includes(k) ? "" : `<button data-piece="${k}" class="rounded-xl border border-ink/10 bg-paper px-3 py-1.5 font-semibold hover:bg-sun-soft">${esc(w)}</button>`)).join("")}</div>
          <div class="mt-5 flex gap-3"><button data-check class="btn btn-primary" ${picked.length < 2 ? "disabled" : ""}>${t("check")}</button><button data-clear class="btn btn-light">${t("clear")}</button></div>`}`;
        if (done) return;
        bb.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { picked.splice(picked.indexOf(+b.dataset.k), 1); draw(); }));
        bb.querySelectorAll("[data-piece]").forEach((b) => (b.onclick = () => { picked.push(+b.dataset.piece); draw(); }));
        bb.querySelector("[data-check]").onclick = () => answer(picked.map((k) => ex.options[k]).join(" + "));
        bb.querySelector("[data-clear]").onclick = () => { picked.length = 0; draw(); };
      };
      draw();
    }
    const nx = root.querySelector("[data-next]");
    if (nx) nx.onclick = () => { if (i + 1 < items.length) { i++; view(); } else finish(); };
  };

  const finish = () => {
    const perfect = results.every((r) => r.correct);
    const entries = results.map((r, k) => ({ ...r, points: (r.correct ? pts(r.ex.level) : 0) + (perfect && k === results.length - 1 ? 10 : 0), at: new Date().toISOString() }));
    const p = load();
    const earned = entries.reduce((s, e) => s + e.points, 0);
    save({ points: p.points + earned, answered: p.answered + entries.length, correct: p.correct + entries.filter((e) => e.correct).length,
      seen: [...new Set([...p.seen, ...entries.map((e) => e.ex.id)])], archive: [...entries, ...p.archive].slice(0, 300) });
    root.innerHTML = note + centered(`<p class="font-display text-4xl font-bold">${t("roundDone")}</p><p class="mt-2 text-lg">${t("roundScore", { correct: results.filter((r) => r.correct).length, total: results.length })}</p>
      <p class="mt-3 inline-block rounded-full border border-ink/10 bg-sun px-4 py-1 font-display text-2xl font-bold">${t("pointsEarned", { points: earned })}</p>
      ${perfect ? `<p class="mt-3 font-bold text-mint">${t("perfect", { bonus: 10 })}</p>` : ""}
      <div class="mt-6 flex flex-wrap justify-center gap-3"><button data-again class="btn btn-primary">${t("again")}</button><a class="btn btn-light" href="${links.archive}">${t("archive")}</a><a class="btn btn-light" href="${links.dash}">${t("back")}</a></div>`);
    root.querySelector("[data-again]").onclick = start;
  };

  start();
})();
