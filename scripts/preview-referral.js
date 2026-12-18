// Empfehlungskarte (Kopieren) und Monicas Empfehlungsliste (Zurücknehmen) für die statische Vorschau.
(() => {
  document.querySelectorAll("[data-copy]").forEach((b) => {
    const label = b.textContent;
    b.onclick = () => {
      navigator.clipboard?.writeText(b.dataset.copy).catch(() => {});
      b.textContent = b.dataset.copied;
      setTimeout(() => (b.textContent = label), 1800);
    };
  });
  document.querySelectorAll("[data-ref-void]").forEach((b) => {
    b.onclick = () => {
      const row = b.closest("tr"), badge = row.querySelector("[data-ref-badge]");
      row.dataset.refRow = "void";
      badge.className = "rounded-full px-2.5 py-0.5 text-xs font-bold bg-coral-soft";
      badge.textContent = badge.dataset.voidLabel;
      badge.parentElement.querySelectorAll("span:not([data-ref-badge])").forEach((s) => s.remove());
      badge.insertAdjacentHTML("afterend", `<span class="ml-2 text-xs text-ink-soft">${badge.dataset.voidReason}</span>`);
      b.remove();
    };
  });
})();
