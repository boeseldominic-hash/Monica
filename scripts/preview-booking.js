// Nachbau von Buchung, "Meine Termine" und Monicas Übersicht für die statische Vorschau (ohne React und Server).
// Erwartet window.BOOK = { t, locale, page, links: { mine, book }, avail }. Buchungen liegen im Browser (localStorage).
(() => {
  const B = window.BOOK;
  if (!B) return;
  // ICU-Plural (=0, one, other) wie next-intl, dann einfache Platzhalter
  const plural = (str, v) => str.replace(/\{(\w+), plural, ((?:[^{}]|\{[^{}]*\})*)\}/g, (_, x, body) => {
    const opts = {}; body.replace(/(=\d+|\w+) \{([^{}]*)\}/g, (_, k, txt) => (opts[k] = txt));
    const n = v[x]; return (opts["=" + n] ?? (n === 1 ? opts.one : undefined) ?? opts.other ?? "").replace(/#/g, n);
  });
  const t = (k, v = {}) => plural(k.split(".").reduce((o, p) => o?.[p], B.t) ?? k, v).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // Wochenzeiten, die Monica in der Vorschau geändert hat
  const AV = "dcm-avail-v1";
  const loadAv = () => { try { return JSON.parse(localStorage.getItem(AV) || "{}"); } catch { return {}; } };
  for (const [k, v] of Object.entries(loadAv())) if (B.avail[k]) Object.assign(B.avail[k], v);
  const KEY = "dcm-bookings-v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const save = (l) => localStorage.setItem(KEY, JSON.stringify(l));
  const KIND = { trial: { teacher: "monica", minutes: 30, price: 10 }, lesson: { teacher: "monica", minutes: 60, price: 25 }, native: { teacher: "dominic", minutes: 60, price: 35 } };
  const loc = B.locale;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const f = (iso, o, zone) => new Intl.DateTimeFormat(loc, { ...o, timeZone: zone }).format(new Date(iso));
  const fDay = (iso, z = tz) => f(iso, { weekday: "long", day: "numeric", month: "long" }, z);
  const fTime = (iso, z = tz) => f(iso, { hour: "2-digit", minute: "2-digit" }, z);
  const active = (b) => b.status === "requested" || b.status === "confirmed";
  // Automatische Chat-Nachricht (Absage, Verschiebung, Vorschlag, Antwort): Warteschlange, die preview-chat.js einliest
  const chatPush = (teacher, fromAdmin, body) => {
    let q = []; try { q = JSON.parse(localStorage.getItem("dcm-chat-v1-queue") || "[]"); } catch {}
    let name = null; try { name = JSON.parse(localStorage.getItem("dcm-profile-v1") || "{}").name || null; } catch {}
    q.push({ key: teacher === "dominic" ? "you~dominic" : "you", name, msg: { id: `p-${Date.now()}`, fromAdmin, body, createdAt: new Date().toISOString(), readAt: null } });
    localStorage.setItem("dcm-chat-v1-queue", JSON.stringify(q));
  };
  const whenTxt = (iso) => `${fDay(iso)}, ${fTime(iso)}`;
  const localInput = (iso) => { const d = new Date(iso), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

  // ── Freie Termine (wie src/lib/booking/slots.ts) ──
  const off = (d, zone) => {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(d);
    const g = (x) => +p.find((q) => q.type === x).value;
    return Math.round((Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second")) - d.getTime()) / 60000);
  };
  const toUtc = (day, min, zone) => {
    const [y, m, d] = day.split("-").map(Number), guess = new Date(Date.UTC(y, m - 1, d, 0, min));
    const o1 = off(guess, zone), first = new Date(guess - o1 * 60000), o2 = off(first, zone);
    return o1 === o2 ? first : new Date(guess - o2 * 60000);
  };
  const dayIn = (d, zone) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const addDays = (day, n) => { const [y, m, d] = day.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
  const mins = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  function freeSlots(av, busy, minutes) {
    const now = Date.now(), earliest = now + av.leadHours * 36e5, latest = now + av.horizonDays * 864e5;
    const taken = busy.map((b) => [Date.parse(b.startsAt), Date.parse(b.startsAt) + b.minutes * 6e4]);
    const out = [], first = dayIn(new Date(), av.timezone);
    for (let i = 0; i <= av.horizonDays + 1; i++) {
      const day = addDays(first, i), [y, m, d] = day.split("-").map(Number), wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      if (av.blocked.includes(day)) continue;
      for (const r of av.rules.filter((x) => x.weekday === wd))
        for (let s = Math.ceil(mins(r.start) / 30) * 30; s + minutes <= mins(r.end); s += 30) {
          const a = toUtc(day, s, av.timezone).getTime(), e = a + minutes * 6e4;
          if (a < earliest || a > latest || taken.some(([x, y2]) => a < y2 && e > x)) continue;
          out.push(new Date(a).toISOString());
        }
    }
    return [...new Set(out)].sort();
  }

  // ── Monatskalender (wie src/components/booking/MonthGrid.tsx) ──
  const pad2 = (n) => String(n).padStart(2, "0");
  const todayKey = new Date().toLocaleDateString("en-CA");
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(loc, { weekday: "short", timeZone: "UTC" }));
  function monthHtml(month, o) {
    const { y, m } = month, key = `${y}-${pad2(m + 1)}`;
    const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const cells = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${key}-${pad2(i + 1)}`)];
    while (cells.length % 7) cells.push(null);
    const cell = (d) => {
      if (!d) return "<span></span>";
      const en = o.enabled(d);
      return `<button type="button" data-cal-day="${d}" ${en ? "" : "disabled"} title="${esc(o.title?.(d) ?? "")}" class="relative min-w-0 rounded-xl border-2 text-sm font-bold ${o.large ? "flex min-h-16 flex-col items-stretch gap-0.5 p-1 text-left sm:min-h-24 sm:p-1.5" : "flex aspect-square flex-col items-center justify-center"} ${o.selected === d ? "border-ink bg-sun" : en ? "border-ink/20 bg-cream hover:border-ink" : "border-transparent text-ink/25"} ${o.cls?.(d) ?? ""}">
        <span class="${d === todayKey ? "underline decoration-2 underline-offset-4" : ""}">${Number(d.slice(8))}</span>${o.inner?.(d) ?? ""}</button>`;
    };
    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(`<div class="grid grid-cols-7 gap-1">${cells.slice(i, i + 7).map(cell).join("")}</div>`);
    return `<div class="card min-w-0 bg-paper p-4 sm:p-5" data-calendar><div class="flex items-center justify-between gap-2">
      <button type="button" data-month-prev ${key <= o.from.slice(0, 7) ? "disabled" : ""} class="btn btn-light !px-3 !py-1 disabled:opacity-30">‹</button>
      <p class="font-display text-xl font-bold capitalize" data-month="${key}">${new Date(Date.UTC(y, m, 15)).toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" })}</p>
      <button type="button" data-month-next ${key >= o.to.slice(0, 7) ? "disabled" : ""} class="btn btn-light !px-3 !py-1 disabled:opacity-30">›</button></div>
      <div class="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-bold uppercase text-ink-soft">${weekdays.map((w) => `<span class="truncate">${w}</span>`).join("")}</div>
      <div class="mt-1 grid gap-1">${weeks.join("")}</div>${o.legend ? `<p class="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-soft">${o.legend}</p>` : ""}</div>`;
  }
  const shiftMonth = (mo, n) => ({ y: mo.y + Math.floor((mo.m + n) / 12), m: (((mo.m + n) % 12) + 12) % 12 });
  const monthOf = (d) => ({ y: +d.slice(0, 4), m: +d.slice(5, 7) - 1 });
  const wireMonth = (root, st, draw) => {
    root.querySelector("[data-month-prev]")?.addEventListener("click", () => { st.month = shiftMonth(st.month, -1); draw(); });
    root.querySelector("[data-month-next]")?.addEventListener("click", () => { st.month = shiftMonth(st.month, 1); draw(); });
  };
  const studentName = () => { try { return JSON.parse(localStorage.getItem("dcm-profile-v1") || "{}").name || t("previewStudent"); } catch { return t("previewStudent"); } };
  const CRED = "dcm-credits-v1", OFF = "dcm-timeoff-v1";
  const credits = () => Number(localStorage.getItem(CRED) || 0);
  const setCredits = (n) => localStorage.setItem(CRED, String(Math.max(0, n)));
  const loadOff = () => { try { return JSON.parse(localStorage.getItem(OFF) || "[]"); } catch { return []; } };
  const saveOff = (l) => localStorage.setItem(OFF, JSON.stringify(l));
  const PACKS = { pack5: { size: 5, price: 110, months: 6 }, pack10: { size: 10, price: 200, months: 12 } };
  const PICK = ["trial", "lesson", "pack5", "pack10", "native"];
  // Preise mit Rabatten aus Monicas Preis-Seite (scripts/preview-pricing.js)
  const DP = (x) => (window.DCMPrice ? window.DCMPrice.priceFor(x) : { base: PACKS[x]?.price ?? KIND[x].price, final: PACKS[x]?.price ?? KIND[x].price, percent: 0 });
  const fp = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
  const discLine = (x) => (DP(x).percent ? `<span class="mt-2 block text-xs font-bold text-coral" data-kind-discount><s class="text-ink-soft">${t("instead", { price: fp(DP(x).base) })}</s> · −${DP(x).percent} %</span>` : "");

  // ── Buchungsseite ──
  const picker = document.querySelector("[data-booking]");
  if (picker) {
    const st = { kind: new URLSearchParams(location.search).get("art") || "trial", day: null, picked: [], note: "", done: false, month: null,
      // Empfehlungscode: aus ?ref oder schon eingelöst (Vorschau: jeder gültig aussehende Code gilt)
      ref: localStorage.getItem("dcm-ref-preview") || (new URLSearchParams(location.search).get("ref") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12),
      refRes: localStorage.getItem("dcm-ref-preview") ? "ok" : null };
    try { const pl = JSON.parse(localStorage.getItem("dcm-placement-v1") || "null"); if (st.kind === "trial" && pl?.level) st.note = t("placementNote", { level: pl.level }); } catch {}
    if (!PICK.includes(st.kind)) st.kind = "trial";
    const COLORS = { trial: "bg-mint-soft", lesson: "bg-paper", pack5: "bg-sun-soft", pack10: "bg-sun-soft", native: "bg-sky-soft" };
    const draw = () => {
      const pack = PACKS[st.kind] || null, base = pack ? "lesson" : st.kind, k = KIND[base], max = pack ? pack.size : 1;
      const freeTrial = base === "trial" && st.refRes === "ok";
      const picked = [...st.picked].sort();
      if (st.done) {
        picker.outerHTML = `<div class="card bg-mint-soft p-8" data-booking-done><p class="font-display text-3xl font-bold">${t("doneTitle")}</p><p class="mt-2 max-w-xl text-ink-soft">${pack ? t("pack.doneText", { n: picked.length, rest: pack.size - picked.length }) : t(base === "native" ? "doneTextDominic" : "doneText")}</p>
          <div class="mt-6 flex flex-wrap gap-3"><a href="${B.links.mine}" class="btn btn-primary">${t("toMine")}</a>${base === "native" ? `<a href="${B.links.chat}?mit=dominic" class="btn btn-light" data-write-dominic>${t("ask.ctaDominic")}</a>` : ""}<a href="${B.links.book}" class="btn btn-light">${t("another")}</a></div></div>`;
        return;
      }
      const busy = [...load().filter((b) => b.teacher === k.teacher && active(b)),
        ...loadOff().filter((o) => o.teacher === k.teacher).map((o) => ({ startsAt: o.startsAt, minutes: (Date.parse(o.endsAt) - Date.parse(o.startsAt)) / 6e4 }))];
      const slots = freeSlots(B.avail[k.teacher], busy, k.minutes);
      const byDay = new Map();
      for (const s of slots) { const d = dayIn(new Date(s), tz); byDay.set(d, [...(byDay.get(d) || []), s]); }
      if (!st.day && slots[0]) st.day = dayIn(new Date(slots[0]), tz);
      if (!st.month) st.month = monthOf(st.day || dayIn(new Date(), tz));
      const times = byDay.get(st.day) || [];
      const pickedDays = new Map();
      picked.forEach((s) => { const d = dayIn(new Date(s), tz); pickedDays.set(d, (pickedDays.get(d) || 0) + 1); });
      const today = dayIn(new Date(), tz), last = slots.length ? dayIn(new Date(slots[slots.length - 1]), tz) : today;
      const cal = monthHtml(st.month, {
        from: today, to: last, selected: st.day, enabled: (d) => byDay.has(d), title: (d) => (byDay.has(d) ? t("cal.free", { n: byDay.get(d).length }) : ""),
        inner: (d) => (pickedDays.get(d) ? `<span class="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] text-white">${pickedDays.get(d)}</span>` : byDay.has(d) ? `<span class="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-mint"></span>` : ""),
        legend: `<span class="inline-flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-mint"></span>${t("cal.legendFree")}</span>${pack ? `<span class="inline-flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-coral"></span>${t("cal.legendPicked")}</span>` : ""}`,
      });
      const cr = credits();
      const dom = base === "native";
      picker.innerHTML = `<p class="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">${t("previewNote")}</p>
        <div class="card flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center ${dom ? "bg-mint-soft" : "bg-sky-soft"}" data-ask-monica="${dom ? "dominic" : "monica"}"><span class="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-paper"><img src="${dom ? "dominic" : "monica"}.webp" alt="" class="h-full w-full object-cover object-top"></span>
          <div class="flex-1"><p class="font-display text-lg font-bold">${t(dom ? "ask.titleDominic" : "ask.title")}</p><p class="text-sm text-ink-soft">${t(dom ? "ask.textDominic" : "ask.text")}</p></div>
          <a href="${B.links.chat}${dom ? "?mit=dominic" : ""}" class="btn btn-primary !py-2.5 text-sm">${t(dom ? "ask.ctaDominic" : "ask.cta")}</a></div>
        <section><h2 class="font-display text-2xl font-bold">${t("step1")}</h2><div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${PICK.map((x) => `
          <button type="button" data-kind="${x}" class="card p-5 text-left ${COLORS[x]} ${st.kind === x ? "ring-2 ring-ink" : "opacity-80"}"><span class="block font-display text-lg font-bold">${t(`kinds.${x}.name`)}</span>
          <span class="mt-1 block text-sm text-ink-soft">${t(`kinds.${x}.desc`, { per: PACKS[x] ? fp(Math.round((DP(x).final / PACKS[x].size) * 100) / 100) : "" })}</span><span class="mt-3 inline-block rounded-full border border-ink/10 bg-paper px-3 py-0.5 text-sm font-bold">${PACKS[x] ? t("pack.meta", { n: PACKS[x].size, price: fp(DP(x).final) }) : t("meta", { minutes: KIND[x].minutes, price: fp(DP(x).final) })}</span>${discLine(x)}</button>`).join("")}</div></section>
        <section class="min-w-0"><div class="flex flex-wrap items-baseline justify-between gap-2"><h2 class="font-display text-2xl font-bold">${pack ? t("pack.step2", { n: pack.size }) : t("step2")}</h2><p class="text-sm text-ink-soft">${t("timezone", { tz: tz.replace(/_/g, " ") })}</p></div>
          ${pack ? `<p class="mt-1 max-w-2xl text-ink-soft">${t("pack.hint", { months: pack.months })}</p>` : ""}
          ${slots.length ? `<div class="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">${cal}<div class="min-w-0">
            ${times.length ? `<p class="font-display text-xl font-bold">${fDay(times[0])}</p><div class="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4" data-times>${times.map((s) => {
              const on = st.picked.includes(s), full = !on && pack && st.picked.length >= max;
              return `<button type="button" data-slot="${s}" ${full ? "disabled" : ""} class="rounded-xl border border-ink/10 px-2 py-2 font-semibold ${on ? "bg-coral text-white" : "bg-paper"} disabled:opacity-40">${fTime(s)}</button>`; }).join("")}</div>` : `<p class="text-ink-soft">${t("cal.pickDay")}</p>`}
            ${pack ? `<div class="card mt-6 bg-sun-soft p-5" data-picked><p class="font-display text-lg font-bold">${t("pack.picked", { n: picked.length, size: pack.size })}</p>
              ${picked.length ? `<ul class="mt-3 grid gap-1.5 text-sm">${picked.map((s) => `<li class="flex items-center justify-between gap-2 rounded-xl bg-paper px-3 py-1.5"><span>${fDay(s)} · ${fTime(s)}</span><button type="button" data-unpick="${s}" class="px-1 font-bold text-ink-soft">✕</button></li>`).join("")}</ul>` : `<p class="mt-2 text-sm text-ink-soft">${t("pack.empty")}</p>`}
              ${picked.length && picked.length < pack.size ? `<button type="button" data-weekly class="btn btn-light mt-4 !py-2 text-sm">${t("pack.weekly")}</button>` : ""}</div>` : ""}
          </div></div>` : `<p class="card mt-4 p-5">${t("noSlots")}</p>`}</section>
        ${picked.length ? `<section class="card bg-paper p-6" data-confirm><h2 class="font-display text-2xl font-bold">${t("step4")}</h2>
          ${pack ? `<p class="mt-3 text-lg font-semibold">${t("pack.summary", { name: t(`kinds.${st.kind}.name`), n: picked.length, rest: pack.size - picked.length, price: fp(DP(st.kind).final) })}</p>`
            : `<p class="mt-3 text-lg font-semibold">${t("summary", { kind: t(`kinds.${base}.name`), date: fDay(picked[0]), time: fTime(picked[0]) })}</p>
          ${tz !== "America/Mexico_City" ? `<p class="text-sm text-ink-soft">${t("teacherTime", { time: fTime(picked[0], "America/Mexico_City") })}</p>` : ""}`}
          ${DP(st.kind).percent ? `<p class="mt-2 text-sm font-bold text-coral" data-confirm-discount>${t("discount", { percent: DP(st.kind).percent })} · ${fp(DP(st.kind).final)} USD <s class="text-ink-soft">${t("instead", { price: fp(DP(st.kind).base) })}</s></p>` : ""}
          ${freeTrial ? `<p class="mt-2 text-sm font-bold" data-confirm-free>🎁 ${t("referral.free")} <s class="font-normal text-ink-soft">${t("instead", { price: fp(DP(st.kind).final) })}</s></p>` : ""}
          ${base === "trial" ? `<div class="mt-5" data-referral><label for="ref-code" class="text-sm font-bold">${t("referral.label")}</label><div class="mt-1.5 flex flex-wrap gap-2">
            <input id="ref-code" data-ref-input value="${esc(st.ref)}" ${freeTrial ? "disabled" : ""} placeholder="LAURA25" class="w-40 rounded-2xl border border-ink/10 bg-cream px-4 py-2 font-mono uppercase disabled:opacity-70">
            ${freeTrial ? "" : `<button type="button" data-ref-apply class="btn btn-light !py-2 text-sm">${t("referral.apply")}</button>`}</div>
            ${st.refRes ? `<p class="mt-1.5 text-sm ${st.refRes === "ok" ? "font-bold" : "text-coral"}" data-ref-result="${st.refRes}">${t("referral.result." + st.refRes)}</p>` : ""}</div>` : ""}
          <label class="mt-5 grid gap-1.5 text-sm font-bold">${t(dom ? "noteDominic" : "note")}<textarea data-note rows="3" maxlength="500" placeholder="${esc(t(dom ? "notePlaceholderDominic" : "notePlaceholder"))}" class="rounded-2xl border border-ink/10 bg-cream px-4 py-3 font-normal">${esc(st.note)}</textarea></label>
          <p class="mt-4 text-sm text-ink-soft">${freeTrial ? t("referral.noPay") : !pack && base === "lesson" && cr > 0 ? t("credit", { n: cr }) : t(dom ? "payDominic" : "pay")}</p><button type="button" data-submit class="btn btn-primary mt-5">${pack ? t("pack.submit") : t("submit")}</button></section>` : ""}`;
      wireMonth(picker, st, draw);
      picker.querySelectorAll("[data-kind]").forEach((b) => (b.onclick = () => { st.kind = b.dataset.kind; st.day = null; st.month = null; st.picked = []; draw(); }));
      picker.querySelectorAll("[data-cal-day]").forEach((b) => (b.onclick = () => { st.day = b.dataset.calDay; draw(); }));
      picker.querySelectorAll("[data-slot]").forEach((b) => (b.onclick = () => {
        const s = b.dataset.slot;
        if (!pack) st.picked = [s];
        else st.picked = st.picked.includes(s) ? st.picked.filter((x) => x !== s) : st.picked.length < max ? [...st.picked, s] : st.picked;
        draw();
      }));
      picker.querySelectorAll("[data-unpick]").forEach((b) => (b.onclick = () => { st.picked = st.picked.filter((x) => x !== b.dataset.unpick); draw(); }));
      const wk = picker.querySelector("[data-weekly]");
      if (wk) wk.onclick = () => {
        const set = new Set(slots); let at = Date.parse(picked[picked.length - 1]);
        for (let i = 0; i < 26 && st.picked.length < max; i++) { at += 7 * 864e5; const iso = new Date(at).toISOString(); if (set.has(iso) && !st.picked.includes(iso)) st.picked.push(iso); }
        draw();
      };
      const n = picker.querySelector("[data-note]"); if (n) n.oninput = () => (st.note = n.value);
      const ri = picker.querySelector("[data-ref-input]");
      if (ri) ri.oninput = () => { ri.value = ri.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12); st.ref = ri.value; };
      const ra = picker.querySelector("[data-ref-apply]");
      if (ra) ra.onclick = () => {
        if (/^[A-Z0-9]{4,12}$/.test(st.ref)) { localStorage.setItem("dcm-ref-preview", st.ref); st.refRes = "ok"; } else st.refRes = "invalid";
        draw();
      };
      const sb = picker.querySelector("[data-submit]");
      if (sb) sb.onclick = () => {
        const useCredit = !pack && base === "lesson" && cr > 0, pid = "pk-" + Date.now();
        save([...load(), ...picked.map((s, i) => ({ id: `p-${Date.now()}-${i}`, teacher: k.teacher, kind: base, startsAt: s, minutes: k.minutes, status: "requested",
          price: freeTrial ? 0 : pack ? Math.round((DP(st.kind).final / pack.size) * 100) / 100 : DP(st.kind).final, paid: useCredit || freeTrial, paidWithCredit: useCredit, note: st.note || null, packageId: pack ? pid : null, packSize: pack ? pack.size : null, studentName: studentName() }))]);
        if (pack) setCredits(cr + pack.size - picked.length);
        if (useCredit) setCredits(cr - 1);
        st.done = true; draw();
      };
    };
    draw();
  }

  const paidLabel = (b) => (b.paidWithCredit ? t("mine.withCredit") : b.paid ? t("mine.paid") : t("mine.unpaid"));
  const COL = { requested: "bg-sun-soft", confirmed: "bg-mint-soft", declined: "bg-coral-soft", cancelled: "bg-paper", done: "bg-sky-soft", no_show: "bg-coral-soft" };

  // ── Meine Termine ──
  const mine = document.querySelector("[data-mine]");
  if (mine) {
    const draw = (msg) => {
      const now = Date.now(), all = load();
      const up = all.filter((b) => active(b) && Date.parse(b.startsAt) + b.minutes * 6e4 > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      const past = all.filter((b) => !up.includes(b)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));
      const row = (b, act) => `<li class="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center ${COL[b.status]}" data-booking-row="${b.status}"><div class="flex-1">
        <p class="font-display text-lg font-bold">${t(`kinds.${b.kind}.name`)}${b.packSize ? " · " + t("admin.pack", { n: b.packSize }) : ""}</p><p class="font-semibold">${fDay(b.startsAt)} · ${fTime(b.startsAt)}</p>
        <p class="mt-1 text-sm text-ink-soft"><span class="font-bold">${t(`status.${b.status}`)}</span> · ${b.price} USD · ${paidLabel(b)}</p>
        ${act && b.proposedStartsAt ? `<div class="mt-3 rounded-2xl border-2 border-ink bg-paper p-3" data-proposal><p class="text-sm font-bold">${t("mine.proposal", { teacher: b.teacher === "dominic" ? "Dominic" : "Monica" })}</p><p class="font-display text-lg font-bold text-coral">${fDay(b.proposedStartsAt)} · ${fTime(b.proposedStartsAt)}</p><div class="mt-2 flex flex-wrap gap-2"><button type="button" class="btn btn-primary !py-1.5 text-sm" data-proposal-accept="${b.id}">${t("mine.proposalAccept")}</button><button type="button" class="btn btn-light !py-1.5 text-sm" data-proposal-decline="${b.id}">${t("mine.proposalDecline")}</button></div></div>` : ""}</div>
        ${act && b.status === "confirmed" && !b.paid && !b.paidWithCredit && !b.packageId ? `<button type="button" data-pay="${b.id}" class="btn btn-primary !py-2 text-sm">${t("mine.pay")}</button>` : ""}
        ${act && b.teacher === "dominic" ? `<a href="${B.links.chat}?mit=dominic" class="btn btn-light !py-2 text-sm" data-write-dominic>${B.writeDominic}</a>` : ""}
        ${act ? (Date.parse(b.startsAt) - now >= 864e5 ? `<button type="button" data-cancel="${b.id}" class="btn btn-light !py-2 text-sm">${t("mine.cancel")}</button>` : `<span class="max-w-56 text-xs text-ink-soft">${t("mine.tooLate")}</span>`) : ""}</li>`;
      const cEl = document.querySelector("[data-credits]"); if (cEl) cEl.textContent = t("mine.creditsText", { n: credits() });
      // Offene Pakete (mindestens eine Stunde bestätigt, nicht bezahlt) – Zahlung in der Vorschau nur simuliert
      const packs = [...new Map(all.filter((b) => b.packageId && !b.paid).map((b) => [b.packageId, b])).values()].filter((b) => all.some((x) => x.packageId === b.packageId && x.status === "confirmed"));
      let pk = mine.querySelector("[data-open-packs]");
      if (!pk) { pk = document.createElement("div"); pk.dataset.openPacks = ""; pk.className = "grid gap-3"; mine.querySelector("[data-mine-msg]").before(pk); }
      pk.innerHTML = packs.map((b) => `<div class="card flex flex-wrap items-center justify-between gap-3 bg-coral-soft p-5"><p class="font-display text-lg font-bold">${t("mine.packOpen")} · ${t("admin.pack", { n: b.packSize || 5 })}</p><button type="button" data-pay-pack="${b.packageId}" class="btn btn-primary !py-2 text-sm">${t("mine.payPack", { price: Math.round(b.price * (b.packSize || 5) * 100) / 100 })}</button></div>`).join("");
      mine.querySelector("[data-mine-msg]").innerHTML = msg ? `<p class="rounded-xl border border-ink/10 bg-paper p-3 font-semibold">${msg}</p>` : "";
      mine.querySelector("[data-mine-up]").innerHTML = up.length ? `<ul class="mt-4 grid gap-3">${up.map((b) => row(b, true)).join("")}</ul>` : `<p class="mt-3 text-ink-soft">${t("mine.none")}</p>`;
      mine.querySelector("[data-mine-past]").innerHTML = past.length ? `<h2 class="font-display text-2xl font-bold">${t("mine.past")}</h2><ul class="mt-4 grid gap-3">${past.map((b) => row(b, false)).join("")}</ul>` : "";
      mine.querySelectorAll("[data-pay]").forEach((btn) => (btn.onclick = () => { save(load().map((b) => (b.id === btn.dataset.pay ? { ...b, paid: true } : b))); draw(t("mine.payPreview")); }));
      mine.querySelectorAll("[data-pay-pack]").forEach((btn) => (btn.onclick = () => { save(load().map((b) => (b.packageId === btn.dataset.payPack ? { ...b, paid: true } : b))); draw(t("mine.payPreview")); }));
      const answer = (id, accept) => {
        const b = load().find((x) => x.id === id); if (!b || !b.proposedStartsAt) return;
        const to = b.proposedStartsAt;
        save(load().map((x) => (x.id === id ? (accept ? { ...x, startsAt: to, proposedStartsAt: null, status: "confirmed" } : { ...x, proposedStartsAt: null }) : x)));
        chatPush(b.teacher, false, t(accept ? "mine.answerAccept" : "mine.answerDecline", { when: whenTxt(to) }));
        draw(t(accept ? "mine.proposalAccepted" : "mine.proposalDeclined"));
      };
      mine.querySelectorAll("[data-proposal-accept]").forEach((btn) => (btn.onclick = () => answer(btn.dataset.proposalAccept, true)));
      mine.querySelectorAll("[data-proposal-decline]").forEach((btn) => (btn.onclick = () => answer(btn.dataset.proposalDecline, false)));
      mine.querySelectorAll("[data-cancel]").forEach((btn) => (btn.onclick = () => {
        if (btn.dataset.ask) {
          const hit = load().find((b) => b.id === btn.dataset.cancel);
          if (hit && (hit.packageId || hit.paidWithCredit)) setCredits(credits() + 1);
          save(load().map((b) => (b.id === btn.dataset.cancel ? { ...b, status: "cancelled" } : b))); draw(t("mine.cancelled"));
        }
        else { btn.dataset.ask = "1"; btn.textContent = t("mine.cancelYes"); }
      }));
    };
    draw();
  }

  // ── Monicas Übersicht ──
  const adm = document.querySelector("[data-admin-list]");
  if (adm) {
    const NEXT = { confirm: "confirmed", decline: "declined", done: "done", no_show: "no_show" };
    const LABEL = { confirm: "confirm", decline: "decline", cancel: "cancel", done: "done", no_show: "noShow", paid: "markPaid", move: "move", propose: "propose" };
    const CHANGE = ["cancel", "move", "propose"];
    const st = { open: null, err: null, flash: null };
    const draw = () => {
      const now = Date.now(), all = load();
      const req = all.filter((b) => b.status === "requested" && Date.parse(b.startsAt) > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      const up = all.filter((b) => b.status === "confirmed" && Date.parse(b.startsAt) + b.minutes * 6e4 > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      const counted = (b) => ["confirmed", "done", "no_show"].includes(b.status) && !b.paidWithCredit, month = new Date().toISOString().slice(0, 7);
      const stats = [[t("admin.stats.open"), req.length], [t("admin.stats.week"), up.filter((b) => Date.parse(b.startsAt) < now + 7 * 864e5).length],
        [t("admin.stats.month"), all.filter((b) => counted(b) && b.paid && b.startsAt.startsWith(month)).reduce((s, b) => s + b.price, 0) + " USD"],
        [t("admin.stats.unpaid"), all.filter((b) => counted(b) && !b.paid).reduce((s, b) => s + b.price, 0) + " USD"]];
      const panel = (b) => {
        const o = st.open; if (!o || o.id !== b.id) return "";
        return `<div class="grid gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-4 lg:basis-full" data-change="${o.type}"><p class="font-display text-lg font-bold">${t("admin.changeTitle." + o.type)}</p>
          ${o.type !== "cancel" ? `<label class="grid max-w-xs gap-1 text-sm font-bold">${t("admin.newTime")}<input type="datetime-local" step="1800" value="${localInput(b.proposedStartsAt || b.startsAt)}" class="rounded-xl border border-ink/10 bg-paper px-3 py-2 font-normal" data-new-time></label>` : ""}
          <label class="grid gap-1 text-sm font-bold">${t("admin.noteLabel")}<textarea rows="2" maxlength="1500" class="rounded-xl border border-ink/10 bg-paper px-3 py-2 font-normal" data-change-note></textarea></label>
          <p class="text-sm text-ink-soft">${t("admin.autoHint")}</p>${st.err ? `<p class="font-semibold text-coral" role="alert">${st.err}</p>` : ""}
          <div class="flex flex-wrap gap-2"><button type="button" class="btn btn-primary !py-1.5 text-sm" data-change-send>${t("admin.send." + o.type)}</button><button type="button" class="btn btn-light !py-1.5 text-sm" data-change-abort>${t("admin.abort")}</button></div></div>`;
      };
      const row = (b, acts) => `<li class="card flex flex-col gap-3 bg-paper p-5 lg:flex-row lg:flex-wrap lg:items-center" data-admin-row="${b.status}"><div class="flex-1">
        <p class="font-display text-lg font-bold">${fDay(b.startsAt)} · ${fTime(b.startsAt)}${b.studentName ? `<span class="text-coral"> · ${esc(b.studentName)}</span>` : ""}</p><p class="text-sm">${t(`kinds.${b.kind}.name`)}${b.packSize ? ` (${t("admin.pack", { n: b.packSize })})` : ""} · ${b.minutes} min · ${b.price} USD · <b>${paidLabel(b)}</b> · ${t(`status.${b.status}`)}</p>
        ${b.note ? `<p class="mt-1 rounded-lg bg-cream p-2 text-sm">„${esc(b.note)}“</p>` : ""}
        ${b.proposedStartsAt && active(b) ? `<p class="mt-1 text-sm font-bold text-coral" data-proposal-open>${t("admin.proposalOpen", { when: `${fDay(b.proposedStartsAt)} · ${fTime(b.proposedStartsAt)}` })}</p>` : ""}</div><div class="flex flex-wrap gap-2">${acts.filter((a) => !(a === "paid" && (b.paid || b.paidWithCredit))).map((a) =>
        `<button type="button" data-id="${b.id}" data-action="${a}" class="btn !py-1.5 text-sm ${a === "confirm" ? "btn-primary" : "btn-light"}">${t("admin." + LABEL[a])}</button>`).join("")}</div>${panel(b)}</li>`;
      adm.innerHTML = `${st.flash ? `<p class="rounded-xl border border-ink/10 bg-mint-soft p-3 font-semibold" role="status" data-admin-flash>${st.flash}</p>` : ""}<div class="grid grid-cols-2 gap-4 md:grid-cols-4">${stats.map(([l, v], i) => `<div class="card p-5 ${["bg-sun-soft", "bg-mint-soft", "bg-sky-soft", "bg-coral-soft"][i]}"><p class="text-xs font-bold uppercase tracking-widest text-ink-soft">${l}</p><p class="mt-1 font-display text-3xl font-bold">${v}</p></div>`).join("")}</div>
        <section><h2 class="font-display text-2xl font-bold">${t("admin.requests")}</h2>${req.length ? `<ul class="mt-4 grid gap-3">${req.map((b) => row(b, ["confirm", "decline", "propose"])).join("")}</ul>` : `<p class="mt-3 text-ink-soft">${t("admin.noRequests")}</p>`}</section>
        <section><h2 class="font-display text-2xl font-bold">${t("admin.upcoming")}</h2>${up.length ? `<ul class="mt-4 grid gap-3">${up.map((b) => row(b, ["paid", "move", "propose", "cancel", "done", "no_show"])).join("")}</ul>` : `<p class="mt-3 text-ink-soft">${t("admin.noUpcoming")}</p>`}</section>`;
      adm.querySelectorAll("[data-action]").forEach((btn) => (btn.onclick = () => {
        const a = btn.dataset.action;
        if (CHANGE.includes(a)) { st.open = { id: btn.dataset.id, type: a }; st.err = null; st.flash = null; return draw(); }
        const patch = a === "paid" ? { paid: true } : { status: NEXT[a] };
        const hit = load().find((b) => b.id === btn.dataset.id);
        // Paketstunde bezahlt: ganzes Paket bezahlt
        save(load().map((b) => (b.id === btn.dataset.id || (a === "paid" && hit?.packageId && b.packageId === hit.packageId) ? { ...b, ...patch } : b))); draw();
      }));
      const abort = adm.querySelector("[data-change-abort]"); if (abort) abort.onclick = () => { st.open = null; draw(); };
      const send = adm.querySelector("[data-change-send]");
      if (send) send.onclick = () => {
        const o = st.open, b = load().find((x) => x.id === o.id); if (!b) return;
        const tv = adm.querySelector("[data-new-time]")?.value, note = adm.querySelector("[data-change-note]").value.trim();
        const at = o.type === "cancel" ? null : new Date(tv);
        if (at && (isNaN(at.getTime()) || at.getTime() < Date.now() || at.toISOString() === new Date(b.startsAt).toISOString())) { st.err = t("admin.errTime"); return draw(); }
        const iso = at ? at.toISOString() : null;
        const patch = o.type === "cancel" ? { status: "cancelled", proposedStartsAt: null } : o.type === "move" ? { startsAt: iso, proposedStartsAt: null } : { proposedStartsAt: iso };
        if (o.type === "cancel" && (b.packageId || b.paidWithCredit)) setCredits(credits() + 1);
        save(load().map((x) => (x.id === b.id ? { ...x, ...patch } : x)));
        const text = t("admin.changeMsg." + o.type, { kind: t(`kinds.${b.kind}.name`), from: whenTxt(b.startsAt), to: iso ? whenTxt(iso) : "" });
        chatPush(b.teacher, true, note ? `${text}\n\n${note}` : text);
        st.open = null; st.err = null; st.flash = t("admin.sentNote"); draw();
      };
    };
    draw();
  }


  // ── Feiertage in Mexiko (wie src/lib/booking/holidays.ts) ──
  function mxHolidays(y) {
    const p2 = (n) => String(n).padStart(2, "0"), iso = (m, d) => `${y}-${p2(m)}-${p2(d)}`;
    const mon = (m, n) => { const f = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); return iso(m, 1 + ((8 - f) % 7) + (n - 1) * 7); };
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const ea = Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1), sh = (n) => new Date(ea + n * 864e5).toISOString().slice(0, 10);
    const list = [[iso(1, 1), "newYear", 1], [mon(2, 1), "constitution", 1], [mon(3, 3), "juarez", 1], [sh(-3), "holyThursday", 0], [sh(-2), "goodFriday", 0], [iso(5, 1), "labour", 1],
      [iso(9, 16), "independence", 1], [iso(11, 2), "deadDay", 0], [mon(11, 3), "revolution", 1], [iso(12, 12), "guadalupe", 0], [iso(12, 25), "christmas", 1]];
    if (y >= 2024 && (y - 2024) % 6 === 0) list.push([iso(10, 1), "transmission", 1]);
    return list.map(([day, key, official]) => ({ day, key, official: !!official }));
  }
  const upcomingHolidays = (today) => { const y = +today.slice(0, 4), end = `${y + 1}${today.slice(4)}`; return [...mxHolidays(y), ...mxHolidays(y + 1)].filter((h) => h.day >= today && h.day < end).sort((a, b) => a.day.localeCompare(b.day)); };
  // ── Monicas Kalender mit Auszeiten (wie src/components/booking/AdminCalendar.tsx) ──
  const acal = document.querySelector("[data-admin-calendar]");
  if (acal) {
    const TZ = "America/Mexico_City", today = dayIn(new Date(), TZ);
    const CHIP = { requested: "bg-sun", confirmed: "bg-mint", done: "bg-sky-soft", no_show: "bg-coral-soft" };
    const st = { teacher: "monica", day: today, month: monthOf(today), msg: "", form: { from: today, to: today, whole: true, start: "09:00", end: "13:00", note: "" } };
    const mid = (iso) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)) === "00:00";
    const bounds = (d) => [toUtc(d, 0, TZ).getTime(), toUtc(addDays(d, 1), 0, TZ).getTime()];
    const dShort = (x) => new Date(`${x}T12:00:00Z`).toLocaleDateString(loc, { day: "numeric", month: "short", timeZone: "UTC" });
    const draw = () => {
      const mine = load().filter((b) => b.teacher === st.teacher && b.status !== "declined" && b.status !== "cancelled").sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      const off = loadOff().filter((o) => o.teacher === st.teacher);
      const byDay = new Map(); mine.forEach((b) => { const d = dayIn(new Date(b.startsAt), TZ); byDay.set(d, [...(byDay.get(d) || []), b]); });
      const offOn = (d) => { const [a, z] = bounds(d); return off.filter((o) => Date.parse(o.startsAt) < z && Date.parse(o.endsAt) > a); };
      const whole = (d) => { const [a, z] = bounds(d); return off.some((o) => Date.parse(o.startsAt) <= a && Date.parse(o.endsAt) >= z); };
      const range = (o) => {
        const a = dayIn(new Date(o.startsAt), TZ), z = dayIn(new Date(Date.parse(o.endsAt) - 1), TZ);
        if (mid(o.startsAt) && mid(o.endsAt)) return a === z ? `${dShort(a)} · ${t("cal.wholeDay")}` : `${dShort(a)} – ${dShort(z)}`;
        return `${dShort(a)} ${fTime(o.startsAt, TZ)} – ${a === z ? "" : dShort(z) + " "}${fTime(o.endsAt, TZ)}`;
      };
      const holidays = upcomingHolidays(today);
      const cal = monthHtml(st.month, {
        large: true, from: addDays(today, -62), to: addDays(today, 200), selected: st.day, enabled: () => true,
        cls: (d) => (whole(d) ? "!bg-[repeating-linear-gradient(135deg,var(--color-coral-soft)_0_6px,transparent_6px_12px)]" : ""),
        title: (d) => (byDay.get(d)?.length ? t("cal.lessons", { n: byDay.get(d).length }) : ""),
        inner: (d) => {
          const items = byDay.get(d) || [], part = !whole(d) && offOn(d).length > 0;
          const hol = holidays.find((x) => x.day === d);
          return `<span class="grid min-w-0 gap-0.5">${hol ? `<span class="hidden truncate text-[10px] font-semibold text-coral sm:block">${t("holidays." + hol.key)}</span>` : ""}${whole(d) ? `<span class="truncate rounded bg-coral px-1 text-[10px] font-bold text-white">${t("cal.off")}</span>` : ""}${part ? `<span class="truncate rounded bg-coral-soft px-1 text-[10px] font-bold">${t("cal.partOff")}</span>` : ""}
            ${items.slice(0, 3).map((b) => `<span class="hidden truncate rounded px-1 text-[10px] font-semibold sm:block ${CHIP[b.status] || "bg-cream"}">${fTime(b.startsAt, TZ)} ${esc((b.studentName || "").split(" ")[0])}</span>`).join("")}
            ${items.length ? `<span class="text-[10px] font-bold text-ink-soft ${items.length > 3 ? "" : "sm:hidden"}">${items.length > 3 ? "+" + (items.length - 3) : items.length + " ●"}</span>` : ""}</span>`;
        },
        legend: `<span class="inline-flex items-center gap-1.5"><span class="h-2 w-3 rounded bg-sun"></span>${t("status.requested")}</span><span class="inline-flex items-center gap-1.5"><span class="h-2 w-3 rounded bg-mint"></span>${t("status.confirmed")}</span><span class="inline-flex items-center gap-1.5"><span class="h-2 w-3 rounded bg-coral"></span>${t("cal.off")}</span>`,
      });
      const dayB = byDay.get(st.day) || [], dayO = offOn(st.day), f = st.form;
      const inp = "rounded-xl border border-ink/10 bg-cream px-3 py-2 font-normal";
      acal.innerHTML = `<p class="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">${t("admin.preview")}</p>
        <div class="flex flex-wrap items-center gap-2">${["monica", "dominic"].map((x) => `<button type="button" data-teacher="${x}" class="btn !py-1.5 text-sm ${st.teacher === x ? "btn-primary" : "btn-light"}">${t(x === "monica" ? "admin.teacherMonica" : "admin.teacherDominic")}</button>`).join("")}<span class="ml-auto text-sm text-ink-soft">${t("cal.mexicoTime")}</span></div>
        <div class="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">${cal}<div class="grid content-start gap-6">
          <section class="card bg-paper p-5" data-day-panel><h2 class="font-display text-xl font-bold">${new Date(`${st.day}T12:00:00Z`).toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</h2>
            ${!dayB.length && !dayO.length ? `<p class="mt-2 text-sm text-ink-soft">${t("cal.emptyDay")}</p>` : ""}
            <ul class="mt-3 grid gap-2">${dayO.map((o) => `<li class="flex items-center gap-2 rounded-xl bg-coral-soft px-3 py-2 text-sm" data-off-row><span class="flex-1"><span class="font-bold">${t("cal.off")}</span> · ${range(o)}${o.note ? " · " + esc(o.note) : ""}</span><button type="button" data-off-remove="${o.id}" class="text-xs font-bold underline">${t("cal.remove")}</button></li>`).join("")}
            ${dayB.map((b) => `<li class="rounded-xl px-3 py-2 text-sm ${CHIP[b.status] || "bg-cream"}"><span class="font-bold">${fTime(b.startsAt, TZ)}</span> · ${t(`kinds.${b.kind}.name`)}${b.packSize ? ` (${t("admin.pack", { n: b.packSize })})` : ""} · ${t(`status.${b.status}`)}${b.studentName ? `<span class="block font-bold">${t("cal.with")}: ${esc(b.studentName)}</span>` : ""}</li>`).join("")}</ul></section>
          <section class="card bg-sun-soft p-5" data-off-form><h2 class="font-display text-xl font-bold">${t("cal.addOff")}</h2><p class="mt-1 text-sm text-ink-soft">${t("cal.addOffText")}</p>
            <div class="mt-4 grid grid-cols-2 gap-3 text-sm font-bold">
              <label class="grid gap-1">${t("cal.from")}<input type="date" data-off-from value="${f.from}" min="${today}" class="${inp}"></label>
              <label class="grid gap-1">${t("cal.to")}<input type="date" data-off-to value="${f.to}" min="${f.from}" class="${inp}"></label>
              <label class="col-span-2 flex items-center gap-2"><input type="checkbox" data-off-whole ${f.whole ? "checked" : ""} class="h-5 w-5 accent-coral">${t("cal.wholeDay")}</label>
              ${f.whole ? "" : `<label class="grid gap-1">${t("cal.startTime")}<input type="time" data-off-start step="1800" value="${f.start}" class="${inp}"></label><label class="grid gap-1">${t("cal.endTime")}<input type="time" data-off-end step="1800" value="${f.end}" class="${inp}"></label>`}
              <label class="col-span-2 grid gap-1">${t("cal.reason")}<input type="text" data-off-note maxlength="200" value="${esc(f.note)}" placeholder="${esc(t("cal.reasonPlaceholder"))}" class="${inp}"></label></div>
            <button type="button" data-off-save class="btn btn-primary mt-4">${t("cal.saveOff")}</button>
            ${st.msg ? `<p class="mt-3 rounded-xl border border-ink/10 bg-paper p-2 text-sm font-semibold" data-off-msg>${st.msg}</p>` : ""}</section>
          <section class="card bg-paper p-5" data-holidays><h2 class="font-display text-xl font-bold">${t("cal.holidaysTitle")}</h2><p class="mt-1 text-sm text-ink-soft">${t("cal.holidaysText")}</p>
            <ul class="mt-3 grid gap-1.5 text-sm">${holidays.map((h) => `<li class="flex items-center gap-2 rounded-xl bg-cream px-3 py-1.5"><span class="w-16 shrink-0 tabular-nums text-ink-soft">${dShort(h.day)}</span>
              <span class="flex-1">${t("holidays." + h.key)}${h.official ? "" : ` <span class="ml-1 text-xs text-ink-soft">(${t("cal.custom")})</span>`}</span>
              ${whole(h.day) ? `<span class="text-xs font-bold text-mint">✓ ${t("cal.taken")}</span>` : `<button type="button" data-holiday="${h.day}" class="text-xs font-bold underline">${t("cal.takeOff")}</button>`}</li>`).join("")}</ul>
            <button type="button" data-holidays-all class="btn btn-light mt-4 !py-2 text-sm">${t("cal.takeAllOfficial")}</button></section></div></div>`;
      const take = (list) => {
        const todo = list.filter((h) => !whole(h.day)); if (!todo.length) return;
        saveOff([...loadOff(), ...todo.map((h, i) => ({ id: `o-${Date.now()}-${i}`, teacher: st.teacher, note: t("holidays." + h.key), startsAt: toUtc(h.day, 0, TZ).toISOString(), endsAt: toUtc(addDays(h.day, 1), 0, TZ).toISOString() }))]);
        st.msg = t("cal.holidaysSaved", { n: todo.length }); draw();
      };
      acal.querySelectorAll("[data-holiday]").forEach((b) => (b.onclick = () => take(holidays.filter((h) => h.day === b.dataset.holiday))));
      acal.querySelector("[data-holidays-all]").onclick = () => take(holidays.filter((h) => h.official));
      wireMonth(acal, st, draw);
      acal.querySelectorAll("[data-teacher]").forEach((b) => (b.onclick = () => { st.teacher = b.dataset.teacher; st.msg = ""; draw(); }));
      acal.querySelectorAll("[data-cal-day]").forEach((b) => (b.onclick = () => { st.day = b.dataset.calDay; st.form.from = st.form.to = st.day; st.msg = ""; draw(); }));
      const q = (s) => acal.querySelector(s);
      q("[data-off-from]").onchange = (e) => { f.from = e.target.value; if (f.to < f.from) f.to = f.from; draw(); };
      q("[data-off-to]").onchange = (e) => (f.to = e.target.value);
      q("[data-off-whole]").onchange = (e) => { f.whole = e.target.checked; draw(); };
      q("[data-off-start]") && (q("[data-off-start]").onchange = (e) => (f.start = e.target.value));
      q("[data-off-end]") && (q("[data-off-end]").onchange = (e) => (f.end = e.target.value));
      q("[data-off-note]").oninput = (e) => (f.note = e.target.value);
      acal.querySelectorAll("[data-off-remove]").forEach((b) => (b.onclick = () => { saveOff(loadOff().filter((o) => o.id !== b.dataset.offRemove)); st.msg = t("cal.offRemoved"); draw(); }));
      q("[data-off-save]").onclick = () => {
        const to = f.to < f.from ? f.from : f.to;
        const a = toUtc(f.from, f.whole ? 0 : mins(f.start), TZ).toISOString();
        const z = f.whole ? toUtc(addDays(to, 1), 0, TZ).toISOString() : toUtc(to, mins(f.end), TZ).toISOString();
        if (Date.parse(z) <= Date.parse(a)) { st.msg = t("cal.offInvalid"); return draw(); }
        saveOff([...loadOff(), { id: "o-" + Date.now(), teacher: st.teacher, startsAt: a, endsAt: z, note: f.note || null }]);
        const clash = mine.filter((b) => b.status !== "done" && Date.parse(b.startsAt) < Date.parse(z) && Date.parse(b.startsAt) + b.minutes * 6e4 > Date.parse(a)).length;
        st.msg = clash ? t("cal.offClash", { n: clash }) : t("cal.offSaved"); f.note = ""; draw();
      };
    };
    draw();
  }
  // ── Mein Profil (wie ProfileForm.tsx), gespeichert in diesem Browser ──
  const prof = document.querySelector("[data-profile]");
  if (prof) {
    const PK = "dcm-profile-v1";
    let p = {}; try { p = JSON.parse(localStorage.getItem(PK) || "{}"); } catch {}
    const f = { name: prof.querySelector("[data-p-name]"), level: prof.querySelector("[data-p-level]"), locale: prof.querySelector("[data-p-locale]") };
    if (p.name != null) f.name.value = p.name;
    if (p.level !== undefined) f.level.value = p.level || "";
    if (p.locale) f.locale.value = p.locale;
    const btn = prof.querySelector("[data-p-save]");
    btn.onclick = () => {
      localStorage.setItem(PK, JSON.stringify({ name: f.name.value, level: f.level.value || null, locale: f.locale.value }));
      let m = prof.querySelector("[data-p-msg]");
      if (!m) { m = document.createElement("span"); m.className = "font-semibold"; m.dataset.pMsg = ""; btn.after(m); }
      m.textContent = btn.dataset.saved;
    };
  }

  // ── Export als CSV ──
  const exp = document.querySelector("[data-export]");
  if (exp) exp.onclick = () => {
    const cell = (v) => `"${String(v).replace(/"/g, '""')}"`, TZ = "America/Mexico_City";
    const rows = [B.t.admin.csv, ...load().sort((a, b) => a.startsAt.localeCompare(b.startsAt)).map((b) => [
      new Date(b.startsAt).toLocaleDateString("en-CA", { timeZone: TZ }), fTime(b.startsAt, TZ), t(`kinds.${b.kind}.name`) + (b.packSize ? ` (${t("admin.pack", { n: b.packSize })})` : ""),
      b.teacher === "monica" ? "Monica" : "Dominic", b.studentName || "", "", "", t(`status.${b.status}`), String(b.price).replace(".", ","), paidLabel(b)])];
    const blob = new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `termine-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };

  // ── Meine Zeiten (wie HoursEditor in AdminBoard.tsx), gespeichert in diesem Browser ──
  document.querySelectorAll("[data-hours]").forEach((box) => {
    const teacher = box.dataset.hours, av = B.avail[teacher];
    const st = { rules: av.rules.map((r) => ({ ...r })), blocked: [...av.blocked], link: box.querySelector("input:not([type])")?.value || "", msg: "" };
    const order = [1, 2, 3, 4, 5, 6, 0];
    const dayName = (d) => new Intl.DateTimeFormat(loc, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 7 + d)));
    const draw = () => {
      box.innerHTML = `<h2 class="font-display text-2xl font-bold">${t("admin.availability")}: ${t(teacher === "monica" ? "admin.teacherMonica" : "admin.teacherDominic")}</h2>
        <p class="mt-1 text-sm text-ink-soft">${t("admin.availabilityText", { tz: av.timezone.replace(/_/g, " ") })}</p>
        <ul class="mt-4 grid gap-2">${order.map((d) => `<li class="flex flex-wrap items-center gap-2 border-b border-ink/10 pb-2"><span class="w-28 font-semibold capitalize">${dayName(d)}</span>
          ${st.rules.map((r, i) => (r.weekday !== d ? "" : `<span class="flex items-center gap-1 rounded-xl border border-ink/10 bg-cream px-2 py-1 text-sm">
            <input type="time" step="1800" value="${r.start}" data-rule="${i}" data-f="start" class="bg-transparent">–<input type="time" step="1800" value="${r.end}" data-rule="${i}" data-f="end" class="bg-transparent">
            <button type="button" data-del="${i}" class="px-1 font-bold text-coral">×</button></span>`)).join("")}
          <button type="button" data-add="${d}" class="text-sm font-semibold underline">${t("admin.addTime")}</button></li>`).join("")}</ul>
        <h3 class="mt-5 font-display text-lg font-bold">${t("admin.blocked")}</h3>
        <div class="mt-2 flex flex-wrap gap-2">${st.blocked.map((d) => `<span class="rounded-full border border-ink/10 bg-coral-soft px-3 py-0.5 text-sm">${d} <button type="button" data-unblock="${d}" class="font-bold">×</button></span>`).join("")}</div>
        <div class="mt-2 flex gap-2"><input type="date" data-newday class="rounded-xl border border-ink/10 bg-cream px-2 py-1"><button type="button" data-block class="btn btn-light !py-1 text-sm">${t("admin.addDay")}</button></div>
        <label class="mt-5 grid gap-1 text-sm font-bold">${t("admin.meetLink")}<input data-link value="${esc(st.link)}" placeholder="https://meet.google.com/abc-defg-hij" class="rounded-xl border border-ink/10 bg-cream px-3 py-2 font-normal"><span class="font-normal text-ink-soft">${t("admin.meetHint")}</span></label>
        <div class="mt-5 flex items-center gap-3"><button type="button" class="btn btn-primary" data-save>${t("admin.save")}</button>${st.msg ? `<span class="font-semibold" role="status">${st.msg}</span>` : ""}</div>`;
      box.querySelectorAll("[data-rule]").forEach((inp) => (inp.onchange = () => { st.rules[+inp.dataset.rule][inp.dataset.f] = inp.value; st.msg = ""; }));
      box.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => { st.rules.splice(+b.dataset.del, 1); st.msg = ""; draw(); }));
      box.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => { st.rules.push({ weekday: +b.dataset.add, start: "09:00", end: "12:00" }); st.msg = ""; draw(); }));
      box.querySelectorAll("[data-unblock]").forEach((b) => (b.onclick = () => { st.blocked = st.blocked.filter((x) => x !== b.dataset.unblock); draw(); }));
      box.querySelector("[data-block]").onclick = () => { const v = box.querySelector("[data-newday]").value; if (v && !st.blocked.includes(v)) st.blocked = [...st.blocked, v].sort(); draw(); };
      box.querySelector("[data-link]").oninput = (e) => (st.link = e.target.value);
      box.querySelector("[data-save]").onclick = () => {
        const all = loadAv(); all[teacher] = { rules: st.rules.filter((r) => r.end > r.start), blocked: st.blocked };
        localStorage.setItem(AV, JSON.stringify(all)); st.msg = t("admin.saved"); draw();
      };
    };
    draw();
  });
})();
