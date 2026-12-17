// Nachbau von Buchung, "Meine Termine" und Monicas Übersicht für die statische Vorschau (ohne React und Server).
// Erwartet window.BOOK = { t, locale, page, links: { mine, book }, avail }. Buchungen liegen im Browser (localStorage).
(() => {
  const B = window.BOOK;
  if (!B) return;
  const t = (k, v = {}) => (k.split(".").reduce((o, p) => o?.[p], B.t) ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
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

  // ── Buchungsseite ──
  const picker = document.querySelector("[data-booking]");
  if (picker) {
    const st = { kind: new URLSearchParams(location.search).get("art") || "lesson", day: null, slot: null, note: "", done: false };
    if (!KIND[st.kind]) st.kind = "trial";
    const COLORS = { trial: "bg-mint-soft", lesson: "bg-sun-soft", native: "bg-sky-soft" };
    const draw = () => {
      const k = KIND[st.kind];
      if (st.done) {
        picker.outerHTML = `<div class="card bg-mint-soft p-8" data-booking-done><p class="font-display text-3xl font-bold">${t("doneTitle")}</p><p class="mt-2 max-w-xl text-ink-soft">${t("doneText")}</p>
          <div class="mt-6 flex flex-wrap gap-3"><a href="${B.links.mine}" class="btn btn-primary">${t("toMine")}</a><a href="${B.links.book}" class="btn btn-light">${t("another")}</a></div></div>`;
        return;
      }
      const slots = freeSlots(B.avail[k.teacher], load().filter((b) => b.teacher === k.teacher && active(b)), k.minutes);
      const days = [];
      for (const s of slots) { const d = dayIn(new Date(s), tz); const g = days.find((x) => x[0] === d); g ? g[1].push(s) : days.push([d, [s]]); }
      if (!st.day || !days.some((d) => d[0] === st.day)) st.day = days[0]?.[0] ?? null;
      const times = days.find((d) => d[0] === st.day)?.[1] ?? [];
      picker.innerHTML = `<p class="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">${t("previewNote")}</p>
        <section><h2 class="font-display text-2xl font-bold">${t("step1")}</h2><div class="mt-4 grid gap-4 md:grid-cols-3">${Object.keys(KIND).map((x) => `
          <button type="button" data-kind="${x}" class="card p-5 text-left ${COLORS[x]} ${st.kind === x ? "ring-4 ring-coral" : "opacity-80"}"><span class="block font-display text-lg font-bold">${t(`kinds.${x}.name`)}</span>
          <span class="mt-1 block text-sm text-ink-soft">${t(`kinds.${x}.desc`)}</span><span class="mt-3 inline-block rounded-full border-2 border-ink bg-paper px-3 py-0.5 text-sm font-bold">${t("meta", { minutes: KIND[x].minutes, price: KIND[x].price })}</span></button>`).join("")}</div></section>
        <section class="min-w-0"><div class="flex flex-wrap items-baseline justify-between gap-2"><h2 class="font-display text-2xl font-bold">${t("step2")}</h2><p class="text-sm text-ink-soft">${t("timezone", { tz: tz.replace(/_/g, " ") })}</p></div>
          ${days.length ? `<div class="mt-4 flex gap-3 overflow-x-auto pb-2">${days.map(([d, l]) => `<button type="button" data-day="${d}" class="shrink-0 rounded-2xl border-2 border-ink px-4 py-3 text-left ${st.day === d ? "bg-sun" : "bg-paper"}">
            <span class="block text-xs font-bold uppercase text-ink-soft">${f(l[0], { weekday: "short" }, tz)}</span><span class="block font-display text-xl font-bold">${f(l[0], { day: "numeric", month: "short" }, tz)}</span><span class="block text-xs text-ink-soft">${l.length} ×</span></button>`).join("")}</div>` : `<p class="card mt-4 p-5">${t("noSlots")}</p>`}</section>
        ${times.length ? `<section><h2 class="font-display text-2xl font-bold">${t("step3")}</h2><p class="mt-1 text-ink-soft">${fDay(times[0])}</p><div class="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">${times.map((s) => `<button type="button" data-slot="${s}" class="rounded-xl border-2 border-ink px-2 py-2 font-semibold ${st.slot === s ? "bg-coral text-white" : "bg-paper"}">${fTime(s)}</button>`).join("")}</div></section>` : ""}
        ${st.slot ? `<section class="card bg-paper p-6" data-confirm><h2 class="font-display text-2xl font-bold">${t("step4")}</h2>
          <p class="mt-3 text-lg font-semibold">${t("summary", { kind: t(`kinds.${st.kind}.name`), date: fDay(st.slot), time: fTime(st.slot) })}</p>
          ${tz !== "America/Mexico_City" ? `<p class="text-sm text-ink-soft">${t("teacherTime", { time: fTime(st.slot, "America/Mexico_City") })}</p>` : ""}
          <label class="mt-5 grid gap-1.5 text-sm font-bold">${t("note")}<textarea data-note rows="3" maxlength="500" placeholder="${esc(t("notePlaceholder"))}" class="rounded-2xl border-2 border-ink bg-cream px-4 py-3 font-normal">${esc(st.note)}</textarea></label>
          <p class="mt-4 text-sm text-ink-soft">${t("pay")}</p><button type="button" data-submit class="btn btn-primary mt-5">${t("submit")}</button></section>` : ""}`;
      picker.querySelectorAll("[data-kind]").forEach((b) => (b.onclick = () => { st.kind = b.dataset.kind; st.day = st.slot = null; draw(); }));
      picker.querySelectorAll("[data-day]").forEach((b) => (b.onclick = () => { st.day = b.dataset.day; st.slot = null; draw(); }));
      picker.querySelectorAll("[data-slot]").forEach((b) => (b.onclick = () => { st.slot = b.dataset.slot; draw(); picker.querySelector("[data-confirm]")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }));
      const n = picker.querySelector("[data-note]"); if (n) n.oninput = () => (st.note = n.value);
      const sb = picker.querySelector("[data-submit]");
      if (sb) sb.onclick = () => {
        save([...load(), { id: "p-" + Date.now(), teacher: k.teacher, kind: st.kind, startsAt: st.slot, minutes: k.minutes, status: "requested", price: k.price, paid: false, paidWithCredit: false, note: st.note || null }]);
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
        <p class="font-display text-lg font-bold">${t(`kinds.${b.kind}.name`)}</p><p class="font-semibold">${fDay(b.startsAt)} · ${fTime(b.startsAt)}</p>
        <p class="mt-1 text-sm text-ink-soft"><span class="font-bold">${t(`status.${b.status}`)}</span> · ${b.price} USD · ${paidLabel(b)}</p></div>
        ${act ? (Date.parse(b.startsAt) - now >= 864e5 ? `<button type="button" data-cancel="${b.id}" class="btn btn-light !py-2 text-sm">${t("mine.cancel")}</button>` : `<span class="max-w-56 text-xs text-ink-soft">${t("mine.tooLate")}</span>`) : ""}</li>`;
      mine.querySelector("[data-mine-msg]").innerHTML = msg ? `<p class="rounded-xl border-2 border-ink bg-paper p-3 font-semibold">${msg}</p>` : "";
      mine.querySelector("[data-mine-up]").innerHTML = up.length ? `<ul class="mt-4 grid gap-3">${up.map((b) => row(b, true)).join("")}</ul>` : `<p class="mt-3 text-ink-soft">${t("mine.none")}</p>`;
      mine.querySelector("[data-mine-past]").innerHTML = past.length ? `<h2 class="font-display text-2xl font-bold">${t("mine.past")}</h2><ul class="mt-4 grid gap-3">${past.map((b) => row(b, false)).join("")}</ul>` : "";
      mine.querySelectorAll("[data-cancel]").forEach((btn) => (btn.onclick = () => {
        if (btn.dataset.ask) { save(load().map((b) => (b.id === btn.dataset.cancel ? { ...b, status: "cancelled" } : b))); draw(t("mine.cancelled")); }
        else { btn.dataset.ask = "1"; btn.textContent = t("mine.cancelYes"); }
      }));
    };
    draw();
  }

  // ── Monicas Übersicht ──
  const adm = document.querySelector("[data-admin-list]");
  if (adm) {
    const NEXT = { confirm: "confirmed", decline: "declined", cancel: "cancelled", done: "done", no_show: "no_show" };
    const LABEL = { confirm: "confirm", decline: "decline", cancel: "cancel", done: "done", no_show: "noShow", paid: "markPaid" };
    const draw = () => {
      const now = Date.now(), all = load();
      const req = all.filter((b) => b.status === "requested" && Date.parse(b.startsAt) > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      const up = all.filter((b) => b.status === "confirmed" && Date.parse(b.startsAt) + b.minutes * 6e4 > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      const counted = (b) => ["confirmed", "done", "no_show"].includes(b.status) && !b.paidWithCredit, month = new Date().toISOString().slice(0, 7);
      const stats = [[t("admin.stats.open"), req.length], [t("admin.stats.week"), up.filter((b) => Date.parse(b.startsAt) < now + 7 * 864e5).length],
        [t("admin.stats.month"), all.filter((b) => counted(b) && b.paid && b.startsAt.startsWith(month)).reduce((s, b) => s + b.price, 0) + " USD"],
        [t("admin.stats.unpaid"), all.filter((b) => counted(b) && !b.paid).reduce((s, b) => s + b.price, 0) + " USD"]];
      const row = (b, acts) => `<li class="card flex flex-col gap-3 bg-paper p-5 lg:flex-row lg:items-center" data-admin-row="${b.status}"><div class="flex-1">
        <p class="font-display text-lg font-bold">${fDay(b.startsAt)} · ${fTime(b.startsAt)}</p><p class="text-sm">${t(`kinds.${b.kind}.name`)} · ${b.minutes} min · ${b.price} USD · <b>${paidLabel(b)}</b> · ${t(`status.${b.status}`)}</p>
        ${b.note ? `<p class="mt-1 rounded-lg bg-cream p-2 text-sm">„${esc(b.note)}“</p>` : ""}</div><div class="flex flex-wrap gap-2">${acts.filter((a) => !(a === "paid" && (b.paid || b.paidWithCredit))).map((a) =>
        `<button type="button" data-id="${b.id}" data-action="${a}" class="btn !py-1.5 text-sm ${a === "confirm" ? "btn-primary" : "btn-light"}">${t("admin." + LABEL[a])}</button>`).join("")}</div></li>`;
      adm.innerHTML = `<div class="grid grid-cols-2 gap-4 md:grid-cols-4">${stats.map(([l, v], i) => `<div class="card p-5 ${["bg-sun-soft", "bg-mint-soft", "bg-sky-soft", "bg-coral-soft"][i]}"><p class="text-xs font-bold uppercase tracking-widest text-ink-soft">${l}</p><p class="mt-1 font-display text-3xl font-bold">${v}</p></div>`).join("")}</div>
        <section><h2 class="font-display text-2xl font-bold">${t("admin.requests")}</h2>${req.length ? `<ul class="mt-4 grid gap-3">${req.map((b) => row(b, ["confirm", "decline"])).join("")}</ul>` : `<p class="mt-3 text-ink-soft">${t("admin.noRequests")}</p>`}</section>
        <section><h2 class="font-display text-2xl font-bold">${t("admin.upcoming")}</h2>${up.length ? `<ul class="mt-4 grid gap-3">${up.map((b) => row(b, ["paid", "cancel", "done", "no_show"])).join("")}</ul>` : `<p class="mt-3 text-ink-soft">${t("admin.noUpcoming")}</p>`}</section>`;
      adm.querySelectorAll("[data-action]").forEach((btn) => (btn.onclick = () => {
        const a = btn.dataset.action, patch = a === "paid" ? { paid: true } : { status: NEXT[a] };
        save(load().map((b) => (b.id === btn.dataset.id ? { ...b, ...patch } : b))); draw();
      }));
    };
    draw();
  }
  // Zeiten-Editor: in der Vorschau nur zum Ansehen
  document.querySelectorAll("[data-save]").forEach((b) => (b.onclick = () => (b.textContent = t("admin.saved"))));
})();
