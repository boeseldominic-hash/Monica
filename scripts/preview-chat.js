// Nachbau des Chats (Schüler ↔ Monica) für die statische Vorschau, ohne React und Server.
// Erwartet window.CHAT = { t, locale, page, me, demo, links: { admin, student } }. Gespräche liegen im localStorage (wie src/components/chat/store.ts).
(() => {
  const C = window.CHAT;
  if (!C) return;
  const KEY = "dcm-chat-v1", ME = "you";
  const t = (k, v = {}) => String(C.t[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const seed = () => {
    const now = Date.now(), s = {};
    for (const d of C.demo) s[d.id] = { name: d.name, level: d.level, booked: d.booked, messages: d.messages.map((m, i) => {
      const at = new Date(now - m.minutesAgo * 60000).toISOString();
      return { id: `${d.id}-${i}`, fromAdmin: m.fromAdmin, body: m.body, createdAt: at, readAt: m.read ? at : null };
    }) };
    return s;
  };
  const load = () => { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} const s = seed(); save(s); return s; };
  const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));
  const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch { return JSON.parse(d); } };

  // Abzeichen in der Lernplattform-Navigation
  const badge = () => {
    const a = document.querySelector("[data-nav-messages]");
    if (!a) return;
    const s = load(), asAdmin = false;
    const n = (s[ME]?.messages || []).filter((m) => m.fromAdmin !== asAdmin && !m.readAt).length;
    a.querySelector("[data-unread]")?.remove();
    if (n > 0) a.insertAdjacentHTML("beforeend", `<span class="rounded-full bg-coral px-1.5 text-xs text-white" data-unread>${n}</span>`);
  };

  const fmt = (iso) => {
    const d = new Date(iso), now = new Date(), day = (x) => x.toDateString();
    const time = new Intl.DateTimeFormat(C.locale, { hour: "2-digit", minute: "2-digit" }).format(d);
    if (day(d) === day(now)) return `${t("today")}, ${time}`;
    if (day(d) === day(new Date(now - 864e5))) return `${t("yesterday")}, ${time}`;
    return `${new Intl.DateTimeFormat(C.locale, { day: "numeric", month: "short" }).format(d)}, ${time}`;
  };
  const markRead = (student, asAdmin) => {
    const s = load(), th = s[student]; if (!th) return [];
    const now = new Date().toISOString();
    th.messages = th.messages.map((m) => (m.fromAdmin !== asAdmin && !m.readAt ? { ...m, readAt: now } : m));
    save(s); return th.messages;
  };
  const send = (student, asAdmin, body) => {
    const s = load(), th = (s[student] ??= { name: null, level: null, booked: false, messages: [] });
    if (student === ME) { th.name = jget("dcm-profile-v1", "{}").name || C.me; th.booked = jget("dcm-bookings-v1", "[]").length > 0; }
    th.messages.push({ id: `p-${Date.now()}`, fromAdmin: asAdmin, body, createdAt: new Date().toISOString(), readAt: null });
    save(s);
  };

  // Ein Gespräch (gleiches Aussehen wie ChatThread.tsx)
  function thread(el, { student, asAdmin, title, subtitle, onSent }) {
    const draw = (keep = "") => {
      const list = markRead(student, asAdmin);
      const lastMine = [...list].reverse().find((m) => m.fromAdmin === asAdmin);
      const head = `<header class="flex items-center gap-3 border-b border-ink/10 bg-sun-soft px-5 py-3">
        ${asAdmin ? "" : `<span class="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-paper"><img src="monica.webp" alt="" class="h-full w-full object-cover object-top"></span>`}
        <div class="min-w-0"><p class="truncate font-display text-lg font-bold">${esc(title)}</p>${subtitle ? `<p class="truncate text-xs text-ink-soft">${esc(subtitle)}</p>` : ""}</div></header>`;
      const body = list.length === 0
        ? `<div class="mx-auto flex max-w-sm flex-col items-center gap-4 py-6 text-center"><p class="text-sm text-ink-soft">${esc(asAdmin ? t("noMessagesYet") : t("empty"))}</p>
           ${asAdmin ? "" : `<div class="flex flex-wrap justify-center gap-2">${C.t.suggestions.map((s) => `<button type="button" class="rounded-full border border-ink/15 bg-paper px-3 py-1.5 text-sm font-semibold hover:bg-sun" data-suggest>${esc(s)}</button>`).join("")}</div>`}</div>`
        : list.map((m) => { const mine = m.fromAdmin === asAdmin; return `<div class="flex ${mine ? "justify-end" : "justify-start"}"><div class="max-w-[80%] rounded-2xl px-4 py-2.5 ${mine ? "rounded-br-md bg-ink text-cream" : "rounded-bl-md border border-ink/10 bg-paper"}">
            <p class="whitespace-pre-wrap break-words text-[0.95rem] leading-relaxed">${esc(m.body)}</p>
            <p class="mt-1 text-right text-[11px] ${mine ? "text-cream/70" : "text-ink-soft"}">${fmt(m.createdAt)}${mine && m.id === lastMine?.id ? ` · ${m.readAt ? t("read") : t("sent")}` : ""}</p></div></div>`; }).join("");
      el.innerHTML = `<section class="card flex h-[min(70vh,620px)] flex-col overflow-hidden !p-0" data-chat-thread>${head}
        <div class="flex-1 space-y-3 overflow-y-auto bg-cream/60 px-4 py-5" data-scroll>${body}</div>
        <form class="flex items-end gap-2 border-t border-ink/10 bg-paper p-3"><textarea rows="2" maxlength="2000" placeholder="${esc(t("placeholder"))}" aria-label="${esc(t("placeholder"))}" class="min-h-[2.75rem] flex-1 resize-none rounded-xl border border-ink/15 bg-cream/50 px-3 py-2 text-[0.95rem] outline-none focus:border-ink"></textarea>
        <button type="submit" class="btn btn-primary !py-2.5 text-sm">${esc(t("send"))}</button></form></section>`;
      const sc = el.querySelector("[data-scroll]"); sc.scrollTop = sc.scrollHeight;
      const ta = el.querySelector("textarea"), form = el.querySelector("form");
      ta.value = keep;
      const go = () => { const v = ta.value.trim(); if (!v) return; send(student, asAdmin, v); draw(); onSent?.(); el.querySelector("textarea").focus(); };
      form.addEventListener("submit", (e) => { e.preventDefault(); go(); });
      ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(); } });
      el.querySelectorAll("[data-suggest]").forEach((b) => b.addEventListener("click", () => { ta.value = b.textContent; ta.focus(); }));
    };
    draw();
  }

  const root = document.querySelector("[data-chat]");
  if (root && C.page === "nachrichten") {
    root.innerHTML = `<p class="rounded-xl bg-sky-soft px-4 py-2 text-sm">${esc(t("previewNote")).replace(/„[^“]*“|«[^»]*»|“[^”]*”/, (m) => `<a class="font-bold underline" href="${C.links.admin}">${m}</a>`)}</p><div data-t></div>`;
    thread(root.querySelector("[data-t]"), { student: ME, asAdmin: false, title: t("with"), subtitle: t("replyTime") });
  }
  if (root && C.page === "admin/nachrichten") {
    let selected = new URLSearchParams(location.search).get("s");
    const inbox = () => Object.entries(load()).map(([id, th]) => { const last = th.messages[th.messages.length - 1];
      return { id, name: th.name || "–", level: th.level, booked: th.booked, last, unread: th.messages.filter((m) => !m.fromAdmin && !m.readAt).length }; })
      .sort((a, b) => (b.last?.createdAt ?? "").localeCompare(a.last?.createdAt ?? ""));
    const draw = () => {
      const all = inbox(), talks = all.filter((e) => e.last), toStart = all.filter((e) => !e.last && e.booked), cur = all.find((e) => e.id === selected);
      const entry = (e) => { const on = e.id === selected; return `<li><button type="button" data-pick="${esc(e.id)}" class="flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left ${on ? "bg-ink text-cream" : "hover:bg-sun-soft"}">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full font-display font-bold ${on ? "bg-sun text-ink" : "bg-sky-soft"}">${esc(e.name.slice(0, 1).toUpperCase())}</span>
        <span class="min-w-0 flex-1"><span class="flex items-center gap-2"><span class="truncate font-bold">${esc(e.name)}</span>${e.unread > 0 && !on ? `<span class="shrink-0 rounded-full bg-coral px-2 text-xs font-bold text-white">${esc(t("unread", { n: e.unread }))}</span>` : ""}</span>
        <span class="block truncate text-sm ${on ? "text-cream/75" : "text-ink-soft"}">${e.last ? esc((e.last.fromAdmin ? t("you") + ": " : "") + e.last.body) : esc(`${e.level || t("noLevel")} · ${t("booked")}`)}</span>
        ${e.last ? `<span class="block text-[11px] ${on ? "text-cream/60" : "text-ink-soft"}">${fmt(e.last.createdAt)}</span>` : ""}</span></button></li>`; };
      root.innerHTML = `<p class="rounded-xl bg-sky-soft px-4 py-2 text-sm">${esc(t("previewNoteAdmin")).replace(/„[^“]*“|«[^»]*»|“[^”]*”/, (m) => `<a class="font-bold underline" href="${C.links.student}">${m}</a>`)}</p>
        <div class="mt-4 grid gap-5 md:grid-cols-[300px_1fr]">
        <aside class="card min-w-0 self-start p-3 ${cur ? "hidden md:block" : ""}"><p class="px-2 pb-2 font-display text-lg font-bold">${esc(t("inbox"))}</p>
          ${talks.length ? `<ul class="grid grid-cols-[minmax(0,1fr)] gap-1">${talks.map(entry).join("")}</ul>` : `<p class="px-2 pb-2 text-sm text-ink-soft">${esc(t("inboxEmpty"))}</p>`}
          ${toStart.length ? `<p class="mt-4 px-2 font-display font-bold">${esc(t("start"))}</p><p class="px-2 pb-2 text-xs text-ink-soft">${esc(t("startHint"))}</p><ul class="grid grid-cols-[minmax(0,1fr)] gap-1">${toStart.map(entry).join("")}</ul>` : ""}</aside>
        <div class="${cur ? "" : "hidden md:block"}">${cur ? `<button type="button" class="mb-3 text-sm font-bold underline md:hidden" data-back>← ${esc(t("back"))}</button><div data-t></div>` : `<div class="card grid h-full min-h-60 place-items-center p-8 text-center text-ink-soft">${esc(t("pick"))}</div>`}</div></div>`;
      root.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { selected = b.dataset.pick; draw(); }));
      root.querySelector("[data-back]")?.addEventListener("click", () => { selected = null; draw(); });
      if (cur) thread(root.querySelector("[data-t]"), { student: cur.id, asAdmin: true, title: cur.name,
        subtitle: [cur.level || t("noLevel"), cur.booked ? t("booked") : null].filter(Boolean).join(" · "), onSent: draw });
    };
    draw();
  }
  badge();
})();
