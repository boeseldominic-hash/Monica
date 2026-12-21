// Preise und Rabatte für die statische Vorschau (wie src/lib/pricing.ts; Daten nur in diesem Browser).
// Stellt window.DCMPrice bereit, setzt Preise auf der Startseite und baut Monicas Preis-Seite nach (window.PRICING).
(() => {
  const KEY = "dcm-pricing-v1", ME = "preview-student";
  const PRODUCTS = ["trial", "lesson", "pack5", "pack10", "native", "portal", "portalYear", "med", "tech", "jur", "goetheA1", "goetheA2", "goetheB1", "goetheB2", "goetheC1", "goetheC2"];
  const DEF = { trial: 10, lesson: 25, pack5: 110, pack10: 200, native: 35, portal: 10, portalYear: 90, med: 5, tech: 5, jur: 5, goetheA1: 5, goetheA2: 5, goetheB1: 5, goetheB2: 5, goetheC1: 5, goetheC2: 5 };
  const load = () => { try { const r = JSON.parse(localStorage.getItem(KEY) || "null"); return { prices: { ...DEF, ...(r?.prices || {}) }, discounts: r?.discounts || [] }; } catch { return { prices: { ...DEF }, discounts: [] }; } };
  const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));
  const today = () => new Date().toISOString().slice(0, 10);
  const isActive = (d) => !d.validUntil || d.validUntil >= today();
  const r2 = (n) => Math.round(n * 100) / 100;
  const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
  const priceFor = (s, p, sid = null) => {
    let best = null;
    for (const d of s.discounts) if (isActive(d) && d.products.includes(p) && (!d.studentId || d.studentId === sid) && (!best || d.percent > best.percent)) best = d;
    const base = s.prices[p] ?? DEF[p], percent = best ? best.percent : 0;
    return { base, final: r2(base * (1 - percent / 100)), percent };
  };
  window.DCMPrice = { load, priceFor: (p, sid = ME) => priceFor(load(), p, sid), fmt, r2, ME };
  const fill = (tpl, v) => String(tpl || "").replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

  // Startseite und Modulseiten: Preiskarten (nur Rabatte für alle); verschachtelte Karten (Jahrespreis) zählen extra
  const S0 = load();
  document.querySelectorAll("[data-price-card]").forEach((card) => {
    const x = priceFor(S0, card.dataset.priceCard, null), d = card.dataset;
    const own = (sel) => [...card.querySelectorAll(sel)].filter((e) => e.closest("[data-price-card]") === card);
    own("[data-pc-final]").forEach((e) => (e.textContent = d.tplFinal ? fill(d.tplFinal, { price: fmt(x.final) }) : fmt(x.final)));
    own("[data-pc-was]").forEach((e) => (e.textContent = fill(d.tplWas, { price: fmt(x.base) })));
    own("[data-pc-off]").forEach((e) => (e.textContent = fill(d.tplOff, { percent: x.percent })));
    own("[data-pc-disc]").forEach((e) => e.classList.toggle("hidden", !x.percent));
    if (d.size) own("[data-pc-note]").forEach((e) => (e.textContent = fill(d.tplPer, { price: fmt(r2(x.final / Number(d.size))) })));
    if (d.plus) own("[data-pc-total]").forEach((e) => (e.textContent = fill(d.tplTotal, { total: fmt(r2(x.final + priceFor(S0, d.plus, null).final)) })));
  });

  // Abo-Seite (/abo): Plan und Module wählen, Summe mit Rabatten (Vorschau-Schüler); Zahlung nur simuliert
  const sub = document.querySelector("[data-sub]");
  if (sub && window.SUBT) {
    const ST = window.SUBT, tt = (k, v = {}) => fill(k.split(".").reduce((o, x) => o?.[x], ST) ?? k, v);
    const st = { plan: "month", mods: [] };
    const q = () => {
      const S = load(), k = st.plan === "year" ? 12 : 1;
      const lines = [priceFor(S, st.plan === "year" ? "portalYear" : "portal", ME), ...st.mods.map((m) => { const x = priceFor(S, m, ME); return { base: r2(x.base * k), final: r2(x.final * k), percent: x.percent }; })];
      return { total: r2(lines.reduce((a, l) => a + l.final, 0)), base: r2(lines.reduce((a, l) => a + l.base, 0)) };
    };
    const draw = () => {
      const per = st.plan === "year" ? tt("perYear") : tt("perMonth"), S = load(), k = st.plan === "year" ? 12 : 1;
      sub.querySelectorAll("[data-plan]").forEach((b) => { const on = b.dataset.plan === st.plan; b.classList.toggle("btn-primary", on); b.classList.toggle("btn-light", !on); b.setAttribute("aria-pressed", String(on)); });
      sub.querySelectorAll("[data-sub-module]").forEach((c) => {
        const m = c.dataset.subModule, x = priceFor(S, m, ME), lab = c.closest("label");
        c.checked = st.mods.includes(m);
        lab.classList.toggle("border-ink", c.checked); lab.classList.toggle("bg-sun-soft", c.checked); lab.classList.toggle("border-ink/10", !c.checked);
        lab.lastElementChild.innerHTML = `+${fmt(r2(x.final * k))} USD${per}${x.percent ? ` <s class="ml-1 text-ink-soft">${fmt(r2(x.base * k))}</s>` : ""}`;
      });
      const r = q(), tot = sub.querySelector("[data-sub-total]");
      tot.innerHTML = `${fmt(r.total)} <span class="text-lg">USD${per}</span>`;
      let was = tot.nextElementSibling;
      if (was && was.tagName === "P" && was.querySelector("s")) was.remove();
      if (r.base > r.total) tot.insertAdjacentHTML("afterend", `<p class="text-sm font-bold text-coral"><s class="text-ink-soft">${fmt(r.base)} USD</s></p>`);
    };
    sub.querySelectorAll("[data-plan]").forEach((b) => (b.onclick = () => { st.plan = b.dataset.plan; draw(); }));
    sub.querySelectorAll("[data-sub-module]").forEach((c) => (c.onchange = () => { const m = c.dataset.subModule; st.mods = st.mods.includes(m) ? st.mods.filter((x) => x !== m) : [...st.mods, m]; draw(); }));
    const startBtn = sub.querySelector("[data-sub-start]");
    if (startBtn) startBtn.onclick = () => {
      let m = sub.querySelector("[data-sub-msg]");
      if (!m) { m = document.createElement("p"); m.dataset.subMsg = ""; m.className = "rounded-xl border border-ink/10 bg-paper p-3 font-semibold"; sub.children[0].after(m); }
      m.textContent = tt("previewDone");
    };
    draw();
  }

  // Monicas Preis-Seite
  const P = window.PRICING, root = document.querySelector("[data-pricing]");
  if (!P || !root) return;
  const t = (k, v = {}) => fill(k.split(".").reduce((o, x) => o?.[x], P.t) ?? k, v);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const students = [{ id: ME, name: t("youPreview") }, ...P.students];
  const fDate = (d) => new Intl.DateTimeFormat(P.locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));
  const draw = () => {
    const s = load();
    root.querySelectorAll("[data-price]").forEach((i) => (i.value = s.prices[i.dataset.price]));
    root.querySelectorAll("[data-now]").forEach((box) => {
      const x = priceFor(s, box.dataset.now, null);
      box.innerHTML = `<p class="text-xs font-bold text-ink-soft">${t(`products.${box.dataset.now}`)}</p><p class="mt-1 font-display text-2xl font-bold">${fmt(x.final)} <span class="text-sm">USD</span></p>${x.percent ? `<p class="text-xs font-bold text-coral"><s class="text-ink-soft">${fmt(x.base)} USD</s> · −${x.percent} %</p>` : ""}`;
    });
    const sec = root.querySelector("[data-disc-list], [data-disc-none]");
    const html = s.discounts.length
      ? `<ul class="mt-4 grid gap-3" data-disc-list>${s.discounts.map((d) => `<li class="card flex flex-wrap items-center justify-between gap-3 bg-paper p-4 ${isActive(d) ? "" : "opacity-60"}" data-disc="${d.id}"><div class="min-w-0">
          <p class="font-display text-lg font-bold">−${d.percent} % · ${d.studentId ? esc(t("forStudent", { name: d.studentName || "?" })) : t("forAll")}</p>
          <p class="text-sm text-ink-soft">${d.products.map((p) => t(`products.${p}`)).join(", ")} · ${d.validUntil ? t("untilLabel", { date: fDate(d.validUntil) }) : t("forever")}${isActive(d) ? "" : ` <b class="text-coral">· ${t("expired")}</b>`}${d.note ? " · " + esc(d.note) : ""}</p></div>
          <button type="button" data-disc-delete="${d.id}" class="btn btn-light !py-1.5 text-sm">${t("delete")}</button></li>`).join("")}</ul>`
      : `<p class="mt-4 text-ink-soft" data-disc-none>${t("none")}</p>`;
    if (sec) sec.outerHTML = html;
    root.querySelectorAll("[data-disc-delete]").forEach((b) => (b.onclick = () => { const s2 = load(); s2.discounts = s2.discounts.filter((d) => d.id !== b.dataset.discDelete); save(s2); draw(); }));
  };
  const sel = root.querySelector("[data-disc-student]");
  if (sel) sel.innerHTML = `<option value="">${t("everyone")}</option>` + students.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("");
  const err = (on) => { let e = root.querySelector("[data-pricing-error]"); if (!e) { e = document.createElement("p"); e.dataset.pricingError = ""; e.className = "rounded-xl bg-coral-soft p-3 text-sm font-bold"; e.textContent = t("error"); root.prepend(e); } e.hidden = !on; };
  err(false);
  root.querySelector("[data-price-save]").onclick = (ev) => {
    const s = load();
    for (const i of root.querySelectorAll("[data-price]")) { const v = Number(String(i.value).replace(",", ".")); if (!Number.isFinite(v) || v < 0 || i.value === "") return err(true); s.prices[i.dataset.price] = r2(v); }
    err(false); save(s); draw();
    const b = ev.currentTarget; let ok = b.nextElementSibling;
    if (!ok) { ok = document.createElement("span"); ok.className = "text-sm font-bold text-mint"; ok.textContent = "✓ " + t("saved"); b.after(ok); }
    ok.hidden = false; setTimeout(() => (ok.hidden = true), 2500);
  };
  root.querySelector("[data-disc-add]").onclick = () => {
    const percent = Math.round(Number(root.querySelector("[data-disc-percent]").value));
    const products = PRODUCTS.filter((p) => root.querySelector(`[data-disc-product="${p}"]`)?.checked);
    if (!(percent >= 1 && percent <= 100) || !products.length) return err(true);
    const sid = sel.value || null, note = root.querySelector("[data-disc-note]").value.trim();
    const s = load();
    s.discounts.unshift({ id: "d-" + Date.now(), studentId: sid, studentName: students.find((x) => x.id === sid)?.name || null, percent, products, validUntil: root.querySelector("[data-disc-until]").value || null, note: note || null });
    err(false); save(s);
    root.querySelector("[data-disc-percent]").value = "10"; root.querySelector("[data-disc-until]").value = ""; root.querySelector("[data-disc-note]").value = "";
    draw();
  };
  draw();
})();
