// Einstufungstest für die statische Vorschau (gleiche Logik wie src/components/PlacementTest.tsx).
// Erwartet window.PLACEMENT = { t, levels, questions, links }.
(() => {
  const P = window.PLACEMENT;
  const intro = document.querySelector('[data-placement="intro"]');
  if (!P || !intro) return;
  const root = intro.parentElement;
  const t = (k, v = {}) => String(k.split(".").reduce((o, p) => o?.[p], P.t) ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"], PER = 4, PASS = 3, KEY = "dcm-placement-v1";
  const TILES = ["bg-mint-soft", "bg-sky-soft", "bg-coral-soft", "bg-sun-soft", "bg-mint-soft", "bg-sky-soft"];
  const dog = intro.querySelector("div.hidden")?.innerHTML ?? "";
  const introHtml = intro.outerHTML;
  const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const block = (lv) => shuffle(P.questions[lv].map((q, i) => ({ id: lv + "-" + (i + 1), q: q[0], ok: q[1], opts: shuffle(q.slice(1)) }))).slice(0, PER);
  let stage, qs, k, right, scores;

  const showIntro = () => {
    root.innerHTML = introHtml;
    let last = null; try { last = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
    const box = root.querySelector("[data-placement-start]").parentElement;
    if (last?.level && !root.querySelector("[data-last]")) box.insertAdjacentHTML("afterend", `<p data-last class="mt-5 text-sm font-semibold text-ink-soft">${esc(t("last", { level: last.level }))}</p>`);
    root.querySelector("[data-placement-start]").onclick = begin;
    root.querySelector("[data-placement-beginner]").onclick = () => finish([]);
  };
  const begin = () => { stage = 0; qs = block("A1"); k = 0; right = 0; scores = []; question(); };

  const question = () => {
    const q = qs[k], [before, after = ""] = q.q.split("___");
    const n = scores.reduce((s, x) => s + x.total, 0) + k + 1;
    root.innerHTML = `<div class="card bg-paper p-6 sm:p-10" data-placement="test" data-level="${LEVELS[stage]}">
      <div class="flex flex-wrap items-center justify-between gap-3"><p class="text-sm font-bold text-ink-soft">${esc(t("question", { n }))} · ${esc(t("level", { level: LEVELS[stage] }))}</p>
      <div class="flex gap-1.5">${LEVELS.map((l, i) => `<span class="rounded-full px-2 py-0.5 font-display text-xs font-bold ${i < stage ? "bg-mint" : i === stage ? "bg-sun" : "bg-cream text-ink-soft"}">${l}</span>`).join("")}</div></div>
      <div class="mt-2 flex gap-1">${qs.map((_, i) => `<span class="h-1.5 flex-1 rounded-full ${i < k ? "bg-ink" : i === k ? "bg-sun" : "bg-cream"}"></span>`).join("")}</div>
      <p class="mt-6 text-sm text-ink-soft">${esc(t("help"))}</p>
      <p class="mt-3 font-display text-2xl font-bold leading-relaxed sm:text-3xl" data-q="${q.id}">${esc(before)}${q.q.includes("___") ? '<span class="mx-1 inline-block min-w-20 border-b-4 border-dashed border-coral px-1 text-center text-coral">?</span>' : ""}${esc(after)}</p>
      <div class="mt-6 grid gap-3 sm:grid-cols-2">${q.opts.map((o, i) => `<button type="button" data-i="${i}" data-opt="${o === q.ok ? "ok" : "no"}" class="btn btn-light justify-start !rounded-2xl text-left text-lg">${esc(o)}</button>`).join("")}</div>
      <button type="button" data-dont-know class="mt-5 font-semibold text-ink-soft underline underline-offset-4 hover:text-coral">${esc(t("dontKnow"))}</button></div>`;
    root.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => answer(q.opts[+b.dataset.i])));
    root.querySelector("[data-dont-know]").onclick = () => answer(null);
  };

  const answer = (choice) => {
    const r = right + (choice !== null && choice === qs[k].ok ? 1 : 0);
    if (k + 1 < qs.length) { right = r; k++; return question(); }
    scores.push({ level: LEVELS[stage], correct: r, total: qs.length });
    if (r >= PASS && stage + 1 < LEVELS.length) { stage++; qs = block(LEVELS[stage]); k = 0; right = 0; question(); }
    else finish(scores);
  };

  const finish = (all) => {
    const passed = all.filter((s) => s.correct >= PASS);
    const res = { level: passed.length ? passed[passed.length - 1].level : "A1", start: !passed.length, scores: all, at: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(res)); } catch {}
    const idx = LEVELS.indexOf(res.level), info = P.levels[idx], live = idx <= 2;
    const practice = `<a href="${P.links.practice[res.level]}" class="btn ${live ? "btn-light" : "btn-primary"}" data-cta="practice">${esc(t("practiceCta", { level: res.level }))}${live ? "" : " →"}</a>`;
    root.innerHTML = `<div class="grid gap-5" data-placement="result" data-result="${res.level}">
      <div class="card grid gap-6 p-6 sm:p-10 md:grid-cols-[auto_1fr_180px] md:items-center ${TILES[idx]}"><span class="grid h-28 w-28 place-items-center rounded-3xl bg-paper font-display text-5xl font-bold">${res.level}</span>
        <div><p class="text-sm font-bold text-ink-soft">${esc(t("resultKicker"))}</p><h2 class="mt-1 font-display text-4xl font-semibold">${esc(res.start ? t("resultStart") : t("resultTitle", { level: res.level + " · " + info.name }))}</h2>
        <p class="mt-3 text-lg text-ink-soft">${esc(res.start ? t("resultStartText") : info.text)}</p></div>
        <div class="hidden justify-center md:flex">${dog}</div></div>
      <div class="grid gap-5 md:grid-cols-2"><div class="card bg-paper p-6"><h3 class="font-display text-2xl font-semibold">${esc(live ? t("liveTitle") : t("selfTitle"))}</h3><p class="mt-2 text-ink-soft">${esc(live ? t("liveText") : t("selfText"))}</p>
        <div class="mt-5 flex flex-wrap gap-3">${live ? `<a href="${P.links.trial}" class="btn btn-primary" data-cta="trial">${esc(t("liveCta"))} →</a>${practice}` : `${practice}<a href="${P.links.native}" class="btn btn-light" data-cta="native">${esc(t("nativeCta"))}</a>`}</div></div>
        <div class="card bg-paper p-6"><h3 class="font-display text-2xl font-semibold">${esc(t("detail"))}</h3>${all.length ? `<ul class="mt-3 grid gap-2">${all.map((s) => `<li class="flex items-center gap-3"><span class="w-10 font-display font-bold">${s.level}</span><span class="flex flex-1 gap-1">${Array.from({ length: s.total }, (_, i) => `<span class="h-2.5 flex-1 rounded-full ${i < s.correct ? (s.correct >= PASS ? "bg-mint" : "bg-coral") : "bg-cream"}"></span>`).join("")}</span><span class="w-32 text-right text-sm text-ink-soft">${esc(t("detailRow", { correct: s.correct, total: s.total }))}</span></li>`).join("")}</ul>` : '<p class="mt-3 text-ink-soft">–</p>'}
        <button type="button" data-again class="mt-5 font-semibold text-ink-soft underline underline-offset-4 hover:text-coral">${esc(t("again"))}</button></div></div>
      <p class="text-center text-sm text-ink-soft">${esc(t("disclaimer"))}</p></div>`;
    root.querySelector("[data-again]").onclick = begin;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  showIntro();
})();
