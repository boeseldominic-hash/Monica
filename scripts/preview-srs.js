// Nachbau von Vokabeltrainer (VocabTrainer.tsx), Lernserie (StreakCard.tsx) und Abzeichen (Badges.tsx)
// für die statische Vorschau. Erwartet window.SRS = { t: {trainer, streak, badges}, locale, vocab, links }.
// Logik wie src/lib/exercises/{srs,streak,badges}.ts; Daten aus localStorage (dcm-srs-v1, dcm-progress-v1).
(() => {
  const S = window.SRS;
  if (!S) return;
  const plural = (s, v) => s.replace(/\{(\w+), plural, one \{([^}]*)\} other \{([^}]*)\}\}/g, (_, x, one, other) => (v[x] === 1 ? one : other).replace("#", v[x]));
  const tr = (ns) => (k, v = {}) => plural(k.split(".").reduce((o, p) => o?.[p], S.t[ns]) ?? k, v).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const pad = (n) => String(n).padStart(2, "0");
  const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => localDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
  const INTERVALS = [0, 1, 2, 4, 7, 15, 30], MAX_BOX = 6, KNOWN_BOX = 4;
  const key = (de) => de.trim().toLowerCase();
  const loadSrs = () => { try { const s = JSON.parse(localStorage.getItem("dcm-srs-v1") || "{}"); return { cards: s.cards || {}, days: s.days || [] }; } catch { return { cards: {}, days: [] }; } };
  const saveSrs = (s) => localStorage.setItem("dcm-srs-v1", JSON.stringify({ cards: s.cards, days: s.days.slice(-400) }));
  const loadProg = () => { try { return { points: 0, answered: 0, archive: [], ...JSON.parse(localStorage.getItem("dcm-progress-v1") || "{}") }; } catch { return { points: 0, answered: 0, archive: [] }; } };

  // ── Lernserie ──
  const stampsLocal = () => [...loadProg().archive.map((a) => a.at), ...loadSrs().days];
  const streakInfo = (stamps, now = new Date()) => {
    const days = new Set(stamps.map((s) => (s.length === 10 ? s : localDay(new Date(s)))));
    const back = (n) => localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
    const today = days.has(back(0));
    let current = 0;
    for (let i = today ? 0 : 1; days.has(back(i)); i++) current++;
    let best = 0, run = 0, prev = null;
    [...days].sort().forEach((d) => { const nx = prev ? localDay(new Date(new Date(`${prev}T12:00:00`).getTime() + 86400000)) : null; run = nx === d ? run + 1 : 1; best = Math.max(best, run); prev = d; });
    return { current, best: Math.max(best, current), today, week: Array.from({ length: 7 }, (_, i) => ({ day: back(6 - i), active: days.has(back(6 - i)) })) };
  };
  const st = document.querySelector("[data-streak]");
  if (st) {
    const t = tr("streak");
    const s = streakInfo(stampsLocal());
    st.querySelector("[data-streak-n]").textContent = t("days", { n: s.current });
    st.querySelector("[data-streak-msg]").textContent = s.today ? t("today") : s.current ? t("keep") : t("start");
    st.querySelector("[data-streak-best]").textContent = t("best", { n: s.best });
    const dots = st.querySelectorAll("[data-streak-dot]");
    s.week.forEach((d, i) => { const el = dots[i]; if (!el) return; el.textContent = d.active ? "✓" : ""; el.classList.toggle("border-ink", d.active); el.classList.toggle("bg-sun", d.active); el.classList.toggle("bg-paper", !d.active); });
    st.querySelector("[data-streak-dog] svg")?.classList.toggle("dog-happy", s.today);
  }

  // ── Abzeichen ──
  const bd = document.querySelector("[data-badges]");
  if (bd) {
    const t = tr("badges");
    const p = loadProg();
    const kinds = {};
    p.archive.forEach((a) => { const k = a.ex.passage?.listen ? "listening" : a.ex.kind; kinds[k] = (kinds[k] || 0) + 1; });
    const kc = (...n) => n.reduce((s, x) => s + (kinds[x] || 0), 0);
    const best = streakInfo(stampsLocal()).best;
    const known = Object.values(loadSrs().cards).filter((c) => c.box >= KNOWN_BOX).length;
    const HAVE = {
      first: p.answered, streak3: best, streak7: best, streak14: best, streak30: best,
      answered100: p.answered, answered500: p.answered, answered1000: p.answered,
      words25: known, words100: known, words250: known, points1000: p.points,
      listener: kc("listening", "dictation"), reader: kc("reading"), detective: kc("error"),
      allkinds: Object.values(kinds).filter((n) => n > 0).length,
    };
    let done = 0;
    const items = bd.querySelectorAll("[data-badge]");
    items.forEach((li) => {
      const id = li.dataset.badge;
      const need = Number(li.dataset.need);
      const have = Math.min(need, HAVE[id] || 0);
      const ok = have >= need;
      if (ok) done++;
      li.classList.toggle("bg-cream", !ok);
      li.classList.toggle(li.dataset.tone, ok);
      const art = li.querySelector("[data-badge-art]");
      art.classList.toggle("opacity-40", !ok);
      art.classList.toggle("grayscale", !ok);
      art.querySelector("svg")?.classList.toggle("dog-happy", ok);
      li.querySelector("[data-badge-foot]").innerHTML = ok
        ? `<span class="text-xs font-bold uppercase tracking-widest">${esc(t("done"))}</span>`
        : `<span class="block h-2 rounded-full bg-paper"><span class="block h-2 rounded-full bg-mint" style="width:${(have / need) * 100}%"></span></span><span class="mt-1 block text-xs tabular-nums text-ink-soft">${have} / ${need}</span>`;
    });
    bd.querySelector("[data-badges-count]").textContent = t("text", { done, total: items.length });
  }

  // ── Vokabeltrainer ──
  const tabs = document.querySelectorAll("[data-vmode]");
  const list = document.querySelector("[data-vocab]");
  if (!tabs.length || !list) return;
  const t = tr("trainer");
  const box = document.createElement("div");
  box.hidden = true;
  list.after(box);
  const dog = document.querySelector("footer svg")?.outerHTML ?? "";
  const setMode = (m) => {
    tabs.forEach((b) => { const on = b.dataset.vmode === m; b.classList.toggle("bg-ink", on); b.classList.toggle("text-cream", on); b.setAttribute("aria-selected", String(on)); });
    list.hidden = m !== "list";
    box.hidden = m !== "train";
    if (m === "train") overview();
  };
  tabs.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.vmode)));

  // Meine Wörter wie in preview-learn.js
  const mine = () => {
    const seen = new Map();
    loadProg().archive.forEach(({ ex }) => {
      if (ex.kind !== "match" || !ex.right) return;
      ex.answer.split(" / ").forEach((w, i) => { const k = key(w); const r = ex.right[i];
        if (w && r && !seen.has(k)) seen.set(k, { de: w.trim(), tr: S.dict?.[k] ?? r, group: ex.level.startsWith("G-") ? ex.level.slice(2) : ex.level }); });
    });
    return [...seen.values()];
  };
  const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const sources = () => [{ id: "mine", label: t("mine"), words: mine() }, ...LEVELS.map((l) => ({ id: l, label: t("level", { level: l }), words: (S.vocab[l] || []).map(([de, es, en]) => ({ de, tr: S.locale === "es" ? es : en, group: l })) }))];
  let source = null;
  let srs = loadSrs();

  const summary = (words) => {
    const today = localDay(new Date());
    let due = 0, fresh = 0, known = 0, next = null;
    words.forEach((w) => { const c = srs.cards[key(w.de)]; if (!c) fresh++; else { if (c.due <= today) due++; else if (!next || c.due < next) next = c.due; if (c.box >= KNOWN_BOX) known++; } });
    return { due, fresh, known, next };
  };
  const session = (words) => {
    const today = localDay(new Date());
    const c = srs.cards;
    const due = words.filter((w) => c[key(w.de)] && c[key(w.de)].due <= today).sort((a, b) => c[key(a.de)].due.localeCompare(c[key(b.de)].due) || c[key(a.de)].box - c[key(b.de)].box);
    const fresh = words.filter((w) => !c[key(w.de)]);
    const q = [...due.slice(0, 20), ...fresh.slice(0, Math.max(0, Math.min(10, 20 - due.length)))];
    for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
    return q;
  };

  // Bewertung wie grade() (Lücke) + Artikelprüfung
  const norm = (s) => s.trim().toLowerCase().replace(/[.,!?;:„“"'»«]/g, "").replace(/\s+/g, " ");
  const plain = (s) => norm(s).replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  const dist = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; };
  const grade = (ans, g) => { if (norm(ans) === norm(g)) return "exact"; if (!norm(g)) return "wrong"; if (plain(ans) === plain(g)) return "close"; return norm(ans).length >= 5 && dist(plain(ans), plain(g)) <= 1 ? "close" : "wrong"; };
  const ART = /^(der|die|das)\s+/i;
  const check = (de, g) => { const r = grade(de, g); if (r !== "wrong") return r; if (ART.test(de) && grade(de.replace(ART, ""), g.trim().replace(ART, "")) !== "wrong") return "article"; return "wrong"; };
  // Synonyme wie synonyms.ts: gleiche Gruppe in synonyme.json oder gleiche Übersetzung im Wortschatz
  const strip = (s) => s.trim().toLowerCase().replace(/^(el|la|los|las|un|una|the|a|an|to)\s+/, "").replace(/[.,!?¿¡;:()]/g, "").replace(/\s+/g, " ");
  const trIdx = new Map();
  Object.values(S.vocab || {}).forEach((list) => list.forEach(([de, es, en]) => [es, en].forEach((x) => { if (!x) return; const k = strip(x); if (!trIdx.has(k)) trIdx.set(k, new Set()); trIdx.get(k).add(de); })));
  const synonyms = (de, tr) => { const out = new Set(), low = de.trim().toLowerCase();
    (S.syn || []).forEach((g) => { if (g.some((w) => w.toLowerCase() === low)) g.forEach((w) => out.add(w)); });
    (trIdx.get(strip(tr)) || []).forEach((w) => out.add(w));
    return [...out].filter((w) => w.toLowerCase() !== low); };
  const checkAnswer = (de, tr, g) => { const r = check(de, g); if (r === "exact" || r === "close") return { r, word: de };
    const alts = synonyms(de, tr);
    if (alts.some((a) => { const x = check(a, g); return x === "exact" || x === "close"; })) return { r: "synonym", word: de };
    if (r === "article") return { r, word: de };
    const a = alts.find((a) => check(a, g) === "article"); return a ? { r: "article", word: a } : { r: "wrong", word: de }; };

  function overview() {
    const src = sources();
    if (!source) source = (src.find((s) => s.words.length) || src[0]).id;
    const words = src.find((s) => s.id === source).words;
    const sum = summary(words);
    const ready = Math.min(sum.due, 20) + Math.min(sum.fresh, Math.max(0, Math.min(10, 20 - sum.due)));
    const nextDate = sum.next ? new Date(`${sum.next}T12:00:00`).toLocaleDateString(S.locale, { weekday: "long", day: "numeric", month: "long" }) : null;
    box.innerHTML = `<div class="mt-6 grid gap-6"><div class="flex flex-wrap items-center gap-2"><span class="mr-1 font-bold">${esc(t("source"))}</span>
      ${src.map((s) => `<button type="button" data-src="${s.id}" class="rounded-full border border-ink/10 px-4 py-1 font-display font-bold ${source === s.id ? "bg-ink text-cream" : "bg-paper"}">${esc(s.label)}</button>`).join("")}</div>
      <div class="card flex flex-col items-center gap-6 bg-paper p-7 sm:flex-row"><div class="w-28 shrink-0">${dog}</div><div class="flex-1">
      <div class="flex flex-wrap gap-2 text-sm font-bold"><span class="rounded-full bg-coral-soft px-3 py-1">${esc(t("due", { n: sum.due }))}</span><span class="rounded-full bg-sky-soft px-3 py-1">${esc(t("fresh", { n: sum.fresh }))}</span><span class="rounded-full bg-mint-soft px-3 py-1">${esc(t("known", { n: sum.known }))}</span></div>
      <p class="mt-4">${esc(words.length ? t("intro") : t("noWords"))}</p>
      ${words.length && !ready ? `<p class="mt-2 font-semibold">${esc(t("nothing"))} ${nextDate ? esc(t("nextDate", { date: nextDate })) : ""}</p>` : ""}
      ${ready ? `<button type="button" data-go class="btn btn-primary mt-5">${esc(t("start", { n: ready }))}</button>` : ""}</div></div></div>`;
    box.querySelectorAll("[data-src]").forEach((b) => b.addEventListener("click", () => { source = b.dataset.src; overview(); }));
    box.querySelector("[data-go]")?.addEventListener("click", () => run(words));
  }

  function run(words) {
    const queue = session(words);
    const retried = new Set();
    let pos = 0, score = { right: 0, total: 0 };
    const speak = (text) => { if (!("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = 0.9; speechSynthesis.speak(u); };
    const show = () => {
      const w = queue[pos];
      if (!w) {
        const s = summary(words);
        box.innerHTML = `<div class="card mx-auto mt-6 flex max-w-xl flex-col items-center gap-4 bg-sun-soft p-8 text-center"><div class="w-32">${dog}</div>
          <p class="font-display text-3xl font-bold">${esc(t("doneTitle"))}</p><p>${esc(t("doneText", { right: score.right, total: score.total }))}</p>
          <div class="flex flex-wrap justify-center gap-3">${s.due + s.fresh ? `<button type="button" data-more class="btn btn-primary">${esc(t("more"))}</button>` : ""}<button type="button" data-ov class="btn btn-light">${esc(t("overview"))}</button></div></div>`;
        box.querySelector("[data-more]")?.addEventListener("click", () => run(words));
        box.querySelector("[data-ov]").addEventListener("click", overview);
        return;
      }
      box.innerHTML = `<div class="card mx-auto mt-6 max-w-xl bg-paper p-6 sm:p-8">
        <div class="flex items-center justify-between text-sm font-bold text-ink-soft"><span>${esc(t("progress", { i: pos + 1, n: queue.length }))}</span><span class="rounded-full bg-cream px-3 py-0.5">${esc(w.group)}</span></div>
        <div class="mt-2 h-2 rounded-full bg-cream"><div class="h-2 rounded-full bg-mint" style="width:${(pos / queue.length) * 100}%"></div></div>
        <p class="mt-8 text-sm font-bold uppercase tracking-widest text-ink-soft">${esc(t("prompt"))}</p><p class="mt-2 font-display text-3xl font-bold">${esc(w.tr)}</p>
        <form class="mt-6 flex flex-col gap-3 sm:flex-row"><input autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(t("placeholder"))}" class="min-w-0 flex-1 rounded-2xl border-2 border-ink/20 bg-cream px-4 py-3 text-lg focus:border-ink focus:outline-none">
        <button type="submit" class="btn btn-primary">${esc(t("check"))}</button></form>
        <button type="button" data-skip class="mt-3 text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-coral">${esc(t("dontKnow"))}</button><div data-res></div></div>`;
      const form = box.querySelector("form"), input = form.querySelector("input"), btn = form.querySelector("button");
      input.focus();
      let answered = false;
      const answer = (skip) => {
        answered = true;
        const c = skip ? { r: "skip", word: w.de } : checkAnswer(w.de, w.tr, input.value);
        const r = c.r;
        const ok = r === "exact" || r === "close" || r === "synonym";
        const k = key(w.de), old = srs.cards[k];
        const b = ok ? Math.min(MAX_BOX, (old?.box ?? 0) + 1) : 0;
        srs.cards[k] = { box: b, due: addDays(new Date(), ok ? INTERVALS[b] : 0), right: (old?.right ?? 0) + (ok ? 1 : 0), wrong: (old?.wrong ?? 0) + (ok ? 0 : 1), last: new Date().toISOString() };
        const day = localDay(new Date());
        if (!srs.days.includes(day)) srs.days.push(day);
        saveSrs(srs);
        if (!retried.has(k)) score = { right: score.right + (ok ? 1 : 0), total: score.total + 1 };
        if (!ok && !retried.has(k)) { queue.push(w); retried.add(k); }
        input.readOnly = true;
        btn.textContent = `${t("next")} →`;
        box.querySelector("[data-skip]").remove();
        const res = box.querySelector("[data-res]");
        res.className = `mt-5 flex items-center gap-4 rounded-2xl p-4 ${ok ? "bg-mint-soft" : "bg-coral-soft"}`;
        res.innerHTML = `<div class="flex-1"><p class="font-display text-xl font-bold">${esc(ok ? t("right") : t("notQuite"))}</p><p class="mt-1">${esc(t(r === "skip" ? "wrong" : r, { word: c.word }))}</p>
          <p class="mt-1 text-sm text-ink-soft">${esc(ok ? t("box", { n: b, max: MAX_BOX }) : t("again"))}</p></div><button type="button" class="btn btn-light !px-3 !py-2 text-sm" aria-label="${esc(t("listen"))}">🔊</button>`;
        res.querySelector("button").addEventListener("click", () => speak(w.de));
        btn.focus();
      };
      form.addEventListener("submit", (e) => { e.preventDefault(); if (answered) { pos++; show(); } else if (input.value.trim()) answer(false); });
      box.querySelector("[data-skip]").addEventListener("click", () => answer(true));
    };
    show();
  }
})();
