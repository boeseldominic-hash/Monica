// Nachbau von "Mein Fortschritt" (src/components/learn/ProgressStats.tsx) für die statische Vorschau.
// Erwartet window.STATS = { t, locale, links: { learn, grammar } }; Daten aus localStorage (dcm-progress-v1).
(() => {
  const S = window.STATS;
  const root = document.querySelector("[data-progress]");
  if (!S || !root) return;
  const plural = (s, v) => s.replace(/\{(\w+), plural, one \{([^}]*)\} other \{([^}]*)\}\}/g, (_, x, one, other) => (v[x] === 1 ? one : other).replace("#", v[x]));
  const t = (k, v = {}) => plural(k.split(".").reduce((o, p) => o?.[p], S.t) ?? k, v).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const pct = (x) => (x === null ? "–" : `${Math.round(x * 100)} %`);
  let p;
  try { p = { points: 0, answered: 0, correct: 0, archive: [], ...JSON.parse(localStorage.getItem("dcm-progress-v1") || "{}") }; } catch { p = { points: 0, answered: 0, correct: 0, archive: [] }; }
  const dog = document.querySelector("svg[shape-rendering]")?.outerHTML ?? "";

  if (!p.answered) {
    root.outerHTML = `<div class="card flex flex-col items-center gap-6 bg-paper p-8 text-center sm:flex-row sm:text-left"><div>
      <p class="text-lg font-semibold">${esc(t("empty"))}</p><a href="${S.links.learn}" class="btn btn-primary mt-5">${esc(t("start"))}</a></div></div>`;
    return;
  }

  // ── wie src/lib/exercises/stats.ts ──
  const entries = p.archive.map((a) => ({ level: a.ex.level, kind: a.ex.passage?.listen ? "listening" : a.ex.kind, correct: a.correct, at: a.at }));
  const pad = (n) => String(n).padStart(2, "0");
  const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const now = new Date();
  const back = (n) => localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  const perDay = new Map();
  entries.forEach((e) => { const k = localDay(new Date(e.at)); perDay.set(k, (perDay.get(k) || 0) + 1); });
  const days = Array.from({ length: 14 }, (_, i) => ({ day: back(13 - i), count: perDay.get(back(13 - i)) || 0 }));
  // Serie zählt auch Tage mit Vokabel-Wiederholung (dcm-srs-v1)
  let srsDays = [];
  try { srsDays = JSON.parse(localStorage.getItem("dcm-srs-v1") || "{}").days || []; } catch {}
  const all = new Set([...perDay.keys(), ...srsDays]);
  let streak = 0;
  for (let i = all.has(back(0)) ? 0 : 1; all.has(back(i)); i++) streak++;
  const active30 = Array.from({ length: 30 }, (_, i) => back(i)).filter((d) => perDay.has(d)).length;
  const group = (key) => {
    const m = new Map();
    entries.forEach((e) => { const g = m.get(key(e)) || { answered: 0, right: 0 }; g.answered++; if (e.correct) g.right++; m.set(key(e), g); });
    return m;
  };
  const ORDER = ["A1", "A2", "B1", "B2", "C1", "C2", "G-A1", "G-A2", "G-B1", "G-B2", "G-C1", "G-C2", "MED", "TECH", "JUR"];
  const levels = [...group((e) => e.level)].map(([level, g]) => ({ level, answered: g.answered, accuracy: g.right / g.answered })).sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level));
  const byKind = group((e) => e.kind);
  const kinds = ["choice", "gap", "order", "match", "reading", "listening", "dictation", "error", "article", "sort", "dialog", "transform", "build", "picture"].filter((k) => byKind.has(k)).map((kind) => ({ kind, answered: byKind.get(kind).answered, accuracy: byKind.get(kind).right / byKind.get(kind).answered }));
  const weakest = kinds.filter((k) => k.answered >= 5 && k.accuracy < 0.8).sort((a, b) => a.accuracy - b.accuracy)[0]?.kind ?? null;

  const max = Math.max(1, ...days.map((d) => d.count));
  const dFmt = (d, o) => new Date(`${d}T12:00:00`).toLocaleDateString(S.locale, o);
  const tiles = [
    [t("tiles.points"), p.points, "bg-sun-soft"],
    [t("tiles.answered"), p.answered, "bg-sky-soft"],
    [t("tiles.accuracy"), pct(p.correct / p.answered), "bg-mint-soft"],
    [t("tiles.streak"), t("tiles.days", { n: streak }), "bg-coral-soft"],
  ];
  const bars = (list, label, color) => list.map((x) => `<li class="grid ${label === "kind" ? "grid-cols-[6.5rem_1fr_auto]" : "grid-cols-[3.5rem_1fr_auto]"} items-center gap-3 text-sm">
      <span class="truncate font-bold">${esc(label === "kind" ? t(`kinds.${x.kind}`) : x.level)}</span>
      <span class="h-3 rounded-full bg-cream"><span class="block h-3 rounded-full ${color(x)}" style="width:${x.accuracy * 100}%"></span></span>
      <span class="tabular-nums text-ink-soft">${pct(x.accuracy)} · ${x.answered}</span></li>`).join("");
  const showGrammar = weakest && !["listening", "reading", "match", "dictation"].includes(weakest);

  root.outerHTML = `<div class="grid gap-8" data-stats-root>
    <div class="grid grid-cols-2 gap-4 md:grid-cols-4">${tiles.map(([l, v, c]) => `<div class="card p-5 ${c}"><p class="text-xs font-bold uppercase tracking-widest text-ink-soft">${esc(l)}</p><p class="mt-1 font-display text-3xl font-bold tabular-nums">${esc(v)}</p></div>`).join("")}</div>
    <section class="card bg-paper p-6"><h2 class="font-display text-2xl font-bold">${esc(t("activity.title"))}</h2>
      <p class="mt-1 text-sm text-ink-soft">${esc(t("activity.note", { n: active30 }))}</p>
      <div class="mt-6 flex h-40 items-end gap-1.5 border-b-2 border-ink/30 sm:gap-2">${days.map((d) => `<div class="group flex h-full min-w-0 flex-1 flex-col items-center justify-end" title="${esc(dFmt(d.day, { weekday: "short", day: "numeric", month: "short" }))}: ${d.count}">
        <span class="mb-1 text-xs font-bold tabular-nums">${d.count || ""}</span><div class="w-full max-w-10 rounded-t-[4px] bg-sky group-hover:brightness-90" style="height:${(d.count / max) * 100}%;min-height:${d.count ? 2 : 0}px"></div></div>`).join("")}</div>
      <div class="mt-2 flex gap-1.5 sm:gap-2">${days.map((d) => `<span class="min-w-0 flex-1 text-center text-xs text-ink-soft">${dFmt(d.day, { day: "numeric" })}</span>`).join("")}</div></section>
    <div class="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
      <section class="card bg-paper p-6"><h2 class="font-display text-2xl font-bold">${esc(t("levels.title"))}</h2><ul class="mt-5 grid gap-3">${bars(levels, "level", () => "bg-mint")}</ul><p class="mt-4 text-xs text-ink-soft">${esc(t("levels.note"))}</p></section>
      <section class="card bg-paper p-6"><h2 class="font-display text-2xl font-bold">${esc(t("kinds.title"))}</h2><ul class="mt-5 grid gap-3">${bars(kinds, "kind", (x) => (x.kind === weakest ? "bg-coral" : "bg-mint"))}</ul></section>
    </div>
    <section class="card flex flex-col items-center gap-5 bg-sun-soft p-6 sm:flex-row">${dog}<div>
      <p class="font-display text-xl font-bold">${esc(t("tip.title"))}</p><p class="mt-1">${esc(weakest ? t(`tip.${weakest}`) : t("tip.good"))}</p>
      <div class="mt-4 flex flex-wrap gap-3"><a href="${S.links.learn}" class="btn btn-primary">${esc(t("start"))}</a>${showGrammar ? `<a href="${S.links.grammar}" class="btn btn-light">${esc(t("grammar"))}</a>` : ""}</div></div></section>
  </div>`;
})();
