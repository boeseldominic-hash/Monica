// Statische Vorschau: Filter im Grammatikportal und Mini-Test ohne React.
(() => {
  const b = document.querySelector("[data-grammar-browser]");
  if (b) {
    let level = "all", cat = "all";
    const on = "bg-ink text-cream", off = ["bg-paper", "hover:bg-sun-soft"];
    const mark = (sel, v) => b.querySelectorAll(sel).forEach((x) => {
      const a = x.getAttribute(sel.slice(1, -1)) === v;
      x.setAttribute("aria-pressed", a);
      on.split(" ").forEach((c) => x.classList.toggle(c, a));
      off.forEach((c) => x.classList.toggle(c, !a));
    });
    const apply = () => {
      let n = 0;
      b.querySelectorAll("[data-topic-level]").forEach((c) => {
        const show = (level === "all" || c.dataset.topicLevel === level) && (cat === "all" || c.dataset.topicCat === cat);
        c.hidden = !show; if (show) n++;
      });
      b.querySelectorAll("[data-level-section]").forEach((s) => (s.hidden = !s.querySelector("[data-topic-level]:not([hidden])")));
      const cnt = b.querySelector("[data-count]"); cnt.textContent = cnt.dataset.countTemplate.replace("{n}", n);
      b.querySelector("[data-empty]").hidden = n > 0;
      mark("[data-filter-level]", level); mark("[data-filter-cat]", cat);
    };
    b.querySelectorAll("[data-filter-level]").forEach((x) => x.addEventListener("click", () => { level = x.dataset.filterLevel; apply(); }));
    b.querySelectorAll("[data-filter-cat]").forEach((x) => x.addEventListener("click", () => { cat = x.dataset.filterCat; apply(); }));
  }

  // Mini-Test-Versionen: bei jedem Besuch die nächste (wie GrammarQuiz.tsx, gleicher localStorage-Schlüssel)
  const vw = document.querySelector("[data-quiz-versions]");
  if (vw) {
    const vs = [...vw.querySelectorAll("[data-quiz-version]")];
    let next = 0;
    try {
      const store = JSON.parse(localStorage.getItem("dcm-quiz-v1") || "{}");
      next = typeof store[vw.dataset.slug] === "number" ? (store[vw.dataset.slug] + 1) % vs.length : 0;
      store[vw.dataset.slug] = next; localStorage.setItem("dcm-quiz-v1", JSON.stringify(store));
    } catch {}
    vs.forEach((x, i) => (x.hidden = i !== next));
  }

  document.querySelectorAll("[data-quiz]").forEach((q) => {
    const items = [...q.querySelectorAll("[data-quiz-item]")];
    const res = q.querySelector("[data-quiz-result]");
    const base = new Map();
    items.forEach((it) => it.querySelectorAll("[data-opt]").forEach((o) => base.set(o, o.className)));
    const verdictBase = new Map(items.map((it) => [it, it.querySelector("[data-verdict]").className]));
    const update = () => {
      const done = items.filter((it) => it.dataset.picked !== undefined);
      res.hidden = done.length < items.length;
      if (!res.hidden) {
        const right = items.filter((it) => it.dataset.picked === it.dataset.answer).length;
        res.querySelector("[data-score]").textContent = right === items.length ? res.dataset.perfect
          : res.dataset.scoreTemplate.replace("{n}", right).replace("{total}", items.length);
        const dog = res.querySelector("svg");
        if (dog && right === items.length) dog.classList.add("dog-happy");
      }
    };
    items.forEach((it) => {
      const fb = it.querySelector("[data-feedback]"), v = it.querySelector("[data-verdict]");
      // Texte für richtig/falsch aus dem gerenderten Zustand lesen geht nicht, daher aus dem Ergebnisblock ableiten
      it.querySelectorAll("[data-opt]").forEach((o) => o.addEventListener("click", () => {
        if (it.dataset.picked !== undefined) return;
        const p = o.dataset.opt, ok = p === it.dataset.answer;
        it.dataset.picked = p;
        it.querySelectorAll("[data-opt]").forEach((x) => {
          x.disabled = true;
          x.classList.remove("bg-paper");
          if (x.dataset.opt === it.dataset.answer) x.classList.add("bg-mint");
          else if (x === o) x.classList.add("bg-coral-soft", "line-through");
          else x.classList.add("bg-paper", "opacity-50");
        });
        v.textContent = ok ? q.dataset.correct : q.dataset.incorrect;
        v.className = ok ? "text-[#137a62]" : "text-[#c23a1a]";
        fb.hidden = false;
        update();
      }));
    });
    res.querySelector("[data-retry]").addEventListener("click", () => {
      items.forEach((it) => {
        delete it.dataset.picked;
        it.querySelectorAll("[data-opt]").forEach((x) => { x.disabled = false; x.className = base.get(x); });
        it.querySelector("[data-verdict]").className = verdictBase.get(it);
        it.querySelector("[data-feedback]").hidden = true;
      });
      res.hidden = true;
      const dog = res.querySelector("svg"); if (dog) dog.classList.remove("dog-happy");
    });
  });
})();
