// Monicas Seite "Zugang freischalten" für die statische Vorschau (ohne Speichern).
(() => {
  const root = document.querySelector("[data-grant-admin]");
  if (!root) return;
  const loc = root.dataset.locale || "es";
  const S = root.querySelector("[data-grant-strings]").dataset;
  const fmt = (d) => d.toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" });
  const search = root.querySelector("[data-grant-search]");
  search.oninput = () => {
    const q = search.value.trim().toLowerCase();
    root.querySelectorAll("[data-grant-row]").forEach((li) => (li.hidden = q && !li.dataset.grantText.includes(q)));
  };
  const ends = {}; // Zeile → Bereich → Datum
  function bindRevoke(li, chip) {
    const b = chip.querySelector("[data-grant-revoke]");
    if (!b) return;
    b.onclick = () => {
      delete (ends[li.dataset.grantRow] || {})[b.dataset.grantRevoke];
      chip.remove();
      empty(li);
    };
  }
  function empty(li) {
    const box = li.querySelector("[data-grant-chips]");
    const has = box.querySelector("[data-grant-chip]");
    let e = box.querySelector("[data-grant-empty]");
    if (!has && !e) box.insertAdjacentHTML("beforeend", `<span class="text-xs text-ink-soft" data-grant-empty>${box.dataset.none}</span>`);
    if (has && e) e.remove();
  }
  root.querySelectorAll("[data-grant-row]").forEach((li) => {
    const form = li.querySelector("[data-grant-form]");
    li.querySelectorAll("[data-grant-chip]").forEach((c) => bindRevoke(li, c));
    li.querySelector("[data-grant-open]").onclick = () => {
      const willOpen = form.hidden;
      root.querySelectorAll("[data-grant-form]").forEach((f) => (f.hidden = true));
      form.hidden = !willOpen;
    };
    li.querySelector("[data-grant-cancel]").onclick = () => (form.hidden = true);
    form.onsubmit = (e) => {
      e.preventDefault();
      const items = [...form.querySelectorAll("[data-grant-item]:checked")];
      if (!items.length) return;
      const months = Number(form.querySelector("[data-grant-months]").value);
      const box = li.querySelector("[data-grant-chips]");
      const mine = (ends[li.dataset.grantRow] ||= {});
      items.forEach((inp) => {
        const it = inp.dataset.grantItem;
        const now = new Date();
        const base = mine[it] && mine[it] > now ? new Date(mine[it]) : now;
        base.setMonth(base.getMonth() + months);
        mine[it] = base;
        box.querySelector(`[data-grant-chip="${it}"]`)?.remove();
        box.insertAdjacentHTML(
          "beforeend",
          `<span data-grant-chip="${it}" class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold bg-mint-soft">${inp.dataset.label} · ${S.until.replace("{date}", fmt(base))}<button type="button" data-grant-revoke="${it}" title="${S.revoke}" class="-mr-1 rounded-full px-1 leading-none hover:bg-ink/10">×</button></span>`,
        );
        bindRevoke(li, box.lastElementChild);
      });
      empty(li);
      form.hidden = true;
      li.querySelector("[data-grant-flash]")?.remove();
      li.insertAdjacentHTML("beforeend", `<p class="mt-3 text-sm font-semibold" data-grant-flash>${S.saved}</p>`);
    };
  });
})();
