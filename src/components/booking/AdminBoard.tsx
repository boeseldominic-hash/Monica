"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Availability, Rule, Teacher } from "@/lib/booking/slots";
import { PREVIEW_ME, previewSend } from "@/components/chat/store";
import { downloadCsv, fmtDay, fmtTime, loadPreview, loadPreviewAvail, loadPreviewCredits, savePreviewAvail, savePreviewCredits, updatePreview, type UiBooking } from "./store";

type Student = { id: string; full_name: string | null; email: string | null };
type Action = "confirm" | "decline" | "cancel" | "done" | "no_show" | "paid" | "move" | "propose";
type Change = "cancel" | "move" | "propose";
const NEXT_STATUS: Record<"confirm" | "decline" | "done" | "no_show", UiBooking["status"]> = { confirm: "confirmed", decline: "declined", done: "done", no_show: "no_show" };
const isChange = (a: Action): a is Change => a === "cancel" || a === "move" || a === "propose";
const LABEL: Record<Action, string> = { confirm: "confirm", decline: "decline", cancel: "cancel", done: "done", no_show: "noShow", paid: "markPaid", move: "move", propose: "propose" };

/** "YYYY-MM-DDTHH:mm" in der Zeitzone des Browsers (für datetime-local) */
const localInput = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export function AdminBoard({
  locale,
  preview,
  initial,
  availability,
  meet,
  students,
}: {
  locale: string;
  preview: boolean;
  initial: UiBooking[];
  availability: Record<Teacher, Availability>;
  meet: Record<string, string | null>;
  students: Student[];
}) {
  const t = useTranslations("booking");
  const tc = useTranslations("chat");
  const [list, setList] = useState<UiBooking[]>(initial);
  useEffect(() => {
    if (preview) setList(loadPreview());
  }, [preview]);

  // Absagen / Verschieben / Vorschlagen: kleines Formular unter der Buchung
  const [open, setOpen] = useState<{ id: string; type: Change } | null>(null);
  const [newTime, setNewTime] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function startChange(b: UiBooking, type: Change) {
    setOpen({ id: b.id, type });
    setNewTime(localInput(b.proposedStartsAt ?? b.startsAt));
    setNote("");
    setErr(null);
    setFlash(null);
  }

  async function sendChange(b: UiBooking, type: Change) {
    const at = type === "cancel" ? null : new Date(newTime);
    if (at && (Number.isNaN(at.getTime()) || at.getTime() < Date.now())) return setErr(t("admin.errTime"));
    const iso = at?.toISOString() ?? null;
    const patch: Partial<UiBooking> =
      type === "cancel" ? { status: "cancelled", proposedStartsAt: null } : type === "move" ? { startsAt: iso!, proposedStartsAt: null } : { proposedStartsAt: iso };
    if (preview) {
      updatePreview(b.id, patch);
      if (type === "cancel" && (b.packageId || b.paidWithCredit)) savePreviewCredits(loadPreviewCredits() + 1);
      const when = (x: string) => `${fmtDay(x, locale)}, ${fmtTime(x, locale)}`;
      const text = t(`admin.changeMsg.${type}`, { kind: t(`kinds.${b.kind}.name`), from: when(b.startsAt), to: iso ? when(iso) : "" });
      previewSend(PREVIEW_ME, true, note.trim() ? `${text}\n\n${note.trim()}` : text, "", b.teacher);
    } else {
      setBusy(true);
      const res = await fetch("/api/admin/buchung", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: b.id, action: type, startsAt: iso, note }) });
      setBusy(false);
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!data.ok) return setErr(data.error === "taken" ? t("admin.errTaken") : data.error === "time" || data.error === "same" ? t("admin.errTime") : t("admin.saveError"));
    }
    setList((l) => l.map((x) => (x.id === b.id ? { ...x, ...patch } : x)));
    setOpen(null);
    setFlash(t("admin.sentNote"));
  }

  async function act(b: UiBooking, action: Action) {
    if (isChange(action)) return startChange(b, action);
    const patch: Partial<UiBooking> = action === "paid" ? { paid: true } : { status: NEXT_STATUS[action] };
    if (preview) updatePreview(b.id, patch);
    else {
      const res = await fetch("/api/admin/buchung", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: b.id, action }) });
      if (!res.ok) return;
    }
    setList((l) => l.map((x) => (x.id === b.id ? { ...x, ...patch } : x)));
  }

  function exportCsv() {
    const h = t.raw("admin.csv") as string[];
    downloadCsv(
      list,
      h,
      (b) => [
        new Date(b.startsAt).toLocaleDateString("en-CA", { timeZone: "America/Mexico_City" }),
        fmtTime(b.startsAt, "de", "America/Mexico_City"),
        t(`kinds.${b.kind}.name`) + (b.packSize ? ` (${t("admin.pack", { n: b.packSize })})` : ""),
        b.teacher === "monica" ? "Monica" : "Dominic",
        b.studentName ?? "",
        b.studentEmail ?? "",
        b.studentLevel ?? "",
        t(`status.${b.status}`),
        String(b.price).replace(".", ","),
        b.paidWithCredit ? t("mine.withCredit") : b.paid ? t("mine.paid") : t("mine.unpaid"),
      ],
      `termine-${new Date().toISOString().slice(0, 10)}.csv`,
    );
  }

  const now = Date.now();
  const requests = list.filter((b) => b.status === "requested" && Date.parse(b.startsAt) > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const upcoming = list.filter((b) => b.status === "confirmed" && Date.parse(b.startsAt) + b.minutes * 60000 > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = list.filter((b) => !requests.includes(b) && !upcoming.includes(b)).sort((a, b) => b.startsAt.localeCompare(a.startsAt)).slice(0, 20);

  // Kennzahlen
  const weekEnd = now + 7 * 86400_000;
  const month = new Date().toISOString().slice(0, 7);
  const counted = (b: UiBooking) => (b.status === "confirmed" || b.status === "done" || b.status === "no_show") && !b.paidWithCredit;
  const stats = [
    { label: t("admin.stats.open"), value: String(requests.length) },
    { label: t("admin.stats.week"), value: String(upcoming.filter((b) => Date.parse(b.startsAt) < weekEnd).length) },
    { label: t("admin.stats.month"), value: `${list.filter((b) => counted(b) && b.paid && b.startsAt.startsWith(month)).reduce((s, b) => s + b.price, 0)} USD` },
    { label: t("admin.stats.unpaid"), value: `${list.filter((b) => counted(b) && !b.paid).reduce((s, b) => s + b.price, 0)} USD` },
  ];

  const row = (b: UiBooking, actions: Action[]) => (
    <li key={b.id} className="card flex flex-col gap-3 bg-paper p-5 lg:flex-row lg:flex-wrap lg:items-center" data-admin-row={b.status}>
      <div className="flex-1">
        <p className="font-display text-lg font-bold">
          {fmtDay(b.startsAt, locale)} · {fmtTime(b.startsAt, locale)}
          {(b.studentName || b.studentEmail) && <span className="text-coral"> · {b.studentName || b.studentEmail}</span>}
        </p>
        <p className="text-sm">
          {t(`kinds.${b.kind}.name`)}{b.packSize ? ` (${t("admin.pack", { n: b.packSize })})` : ""} · {b.minutes} min · {b.price} USD ·{" "}
          <span className="font-bold">{b.paidWithCredit ? t("mine.withCredit") : b.paid ? t("mine.paid") : t("mine.unpaid")}</span> · {t(`status.${b.status}`)}
        </p>
        {(b.studentName || b.studentEmail) && (
          <p className="text-sm text-ink-soft">
            {t("admin.student")}: {b.studentName ?? ""} {b.studentEmail ? `<${b.studentEmail}>` : ""}
            {b.studentLevel ? ` · ${b.studentLevel}` : ""}
            {!preview && b.studentId && (
              <>
                {" · "}
                <Link href={{ pathname: "/admin/nachrichten", query: b.teacher === "dominic" ? { s: b.studentId, t: "dominic" } : { s: b.studentId } }} className="font-bold text-ink underline">
                  {tc("message")}
                </Link>
              </>
            )}
          </p>
        )}
        {b.note && <p className="mt-1 rounded-lg bg-cream p-2 text-sm">„{b.note}“</p>}
        {b.proposedStartsAt && (b.status === "requested" || b.status === "confirmed") && (
          <p className="mt-1 text-sm font-bold text-coral" data-proposal-open>{t("admin.proposalOpen", { when: `${fmtDay(b.proposedStartsAt, locale)} · ${fmtTime(b.proposedStartsAt, locale)}` })}</p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map((a) =>
          a === "paid" && (b.paid || b.paidWithCredit) ? null : (
            <button key={a} type="button" data-action={a} onClick={() => act(b, a)} className={`btn !py-1.5 text-sm ${a === "confirm" ? "btn-primary" : "btn-light"}`}>
              {t(`admin.${LABEL[a]}`)}
            </button>
          ),
        )}
      </div>
      {open?.id === b.id && (
        <div className="grid gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-4 lg:basis-full" data-change={open.type}>
          <p className="font-display text-lg font-bold">{t(`admin.changeTitle.${open.type}`)}</p>
          {open.type !== "cancel" && (
            <label className="grid max-w-xs gap-1 text-sm font-bold">
              {t("admin.newTime")}
              <input type="datetime-local" step={1800} value={newTime} onChange={(e) => setNewTime(e.target.value)} className="rounded-xl border border-ink/10 bg-paper px-3 py-2 font-normal" data-new-time />
            </label>
          )}
          <label className="grid gap-1 text-sm font-bold">
            {t("admin.noteLabel")}
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={1500} className="rounded-xl border border-ink/10 bg-paper px-3 py-2 font-normal" data-change-note />
          </label>
          <p className="text-sm text-ink-soft">{t("admin.autoHint")}</p>
          {err && <p className="font-semibold text-coral" role="alert">{err}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => sendChange(b, open.type)} className="btn btn-primary !py-1.5 text-sm" data-change-send>{t(`admin.send.${open.type}`)}</button>
            <button type="button" onClick={() => setOpen(null)} className="btn btn-light !py-1.5 text-sm">{t("admin.abort")}</button>
          </div>
        </div>
      )}
    </li>
  );

  return (
    <div className="grid gap-10">
      {preview && <p className="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">{t("admin.preview")}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">{t("admin.exportText")}</p>
        <button type="button" data-export onClick={exportCsv} className="btn btn-light !py-2 text-sm">{t("admin.export")}</button>
      </div>
      {flash && <p className="rounded-xl border border-ink/10 bg-mint-soft p-3 font-semibold" role="status" data-admin-flash>{flash}</p>}
      <div className="grid gap-10" data-admin-list>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4" data-stats>
        {stats.map((s, i) => (
          <div key={s.label} className={`card p-5 ${["bg-sun-soft", "bg-mint-soft", "bg-sky-soft", "bg-coral-soft"][i]}`}>
            <p className="text-xs font-bold uppercase tracking-widest text-ink-soft">{s.label}</p>
            <p className="mt-1 font-display text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="font-display text-2xl font-bold">{t("admin.requests")}</h2>
        {requests.length ? <ul className="mt-4 grid gap-3">{requests.map((b) => row(b, ["confirm", "decline", "propose"]))}</ul> : <p className="mt-3 text-ink-soft">{t("admin.noRequests")}</p>}
      </section>
      <section>
        <h2 className="font-display text-2xl font-bold">{t("admin.upcoming")}</h2>
        {upcoming.length ? <ul className="mt-4 grid gap-3">{upcoming.map((b) => row(b, ["paid", "move", "propose", "cancel", "done", "no_show"]))}</ul> : <p className="mt-3 text-ink-soft">{t("admin.noUpcoming")}</p>}
      </section>
      {past.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold">{t("admin.past")}</h2>
          <ul className="mt-4 grid gap-3">{past.map((b) => row(b, b.status === "done" || b.status === "no_show" ? ["paid"] : []))}</ul>
        </section>
      )}
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        {(["monica", "dominic"] as Teacher[]).map((teacher) => (
          <HoursEditor key={teacher} teacher={teacher} locale={locale} preview={preview} initial={availability[teacher]} meet={meet[teacher] ?? ""} />
        ))}
      </section>

      {!preview && students.length > 0 && <CreditForm students={students} />}
    </div>
  );
}

function HoursEditor({ teacher, locale, preview, initial, meet }: { teacher: Teacher; locale: string; preview: boolean; initial: Availability; meet: string }) {
  const t = useTranslations("booking");
  const [rules, setRules] = useState<Rule[]>(initial.rules);
  const [blocked, setBlocked] = useState<string[]>(initial.blocked);
  const [link, setLink] = useState(meet);
  const [newDay, setNewDay] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  // Montag zuerst
  const order = [1, 2, 3, 4, 5, 6, 0];
  const dayName = (d: number) => new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 7 + d)));
  const setRule = (i: number, patch: Partial<Rule>) => setRules((r) => r.map((x, k) => (k === i ? { ...x, ...patch } : x)));

  // Vorschau: zuletzt gespeicherte Zeiten aus diesem Browser
  useEffect(() => {
    if (!preview) return;
    const a = loadPreviewAvail(initial);
    setRules(a.rules);
    setBlocked(a.blocked);
  }, [preview, initial]);

  async function save() {
    if (preview) {
      savePreviewAvail(teacher, { rules: rules.filter((r) => r.end > r.start), blocked });
      return setMsg(t("admin.saved"));
    }
    const res = await fetch("/api/admin/zeiten", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ teacher, rules, blocked, meetLink: link }) });
    setMsg(res.ok ? t("admin.saved") : t("admin.saveError"));
  }

  return (
    <div className="card bg-paper p-6" data-hours={teacher}>
      <h2 className="font-display text-2xl font-bold">
        {t("admin.availability")}: {t(teacher === "monica" ? "admin.teacherMonica" : "admin.teacherDominic")}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">{t("admin.availabilityText", { tz: initial.timezone.replace(/_/g, " ") })}</p>
      <ul className="mt-4 grid gap-2">
        {order.map((d) => (
          <li key={d} className="flex flex-wrap items-center gap-2 border-b border-ink/10 pb-2">
            <span className="w-28 font-semibold capitalize">{dayName(d)}</span>
            {rules.map((r, i) =>
              r.weekday !== d ? null : (
                <span key={i} className="flex items-center gap-1 rounded-xl border border-ink/10 bg-cream px-2 py-1 text-sm">
                  <input type="time" step={1800} value={r.start} onChange={(e) => setRule(i, { start: e.target.value })} className="min-h-9 bg-transparent" aria-label="start" />–
                  <input type="time" step={1800} value={r.end} onChange={(e) => setRule(i, { end: e.target.value })} className="min-h-9 bg-transparent" aria-label="end" />
                  <button type="button" onClick={() => setRules((x) => x.filter((_, k) => k !== i))} aria-label={t("admin.remove")} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-lg font-bold text-coral hover:bg-coral-soft">×</button>
                </span>
              ),
            )}
            <button type="button" onClick={() => setRules((x) => [...x, { weekday: d, start: "09:00", end: "12:00" }])} className="min-h-9 text-sm font-semibold underline">
              {t("admin.addTime")}
            </button>
          </li>
        ))}
      </ul>
      <h3 className="mt-5 font-display text-lg font-bold">{t("admin.blocked")}</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {blocked.map((d) => (
          <span key={d} className="inline-flex items-center rounded-full border border-ink/10 bg-coral-soft pl-3 text-sm">
            {d} <button type="button" onClick={() => setBlocked((b) => b.filter((x) => x !== d))} className="-mr-1 inline-flex h-8 w-8 items-center justify-center rounded-full font-bold hover:bg-ink/10" aria-label={t("admin.remove")}>×</button>
          </span>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input type="date" value={newDay} onChange={(e) => setNewDay(e.target.value)} className="rounded-xl border border-ink/10 bg-cream px-2 py-1" />
        <button type="button" className="btn btn-light !py-1 text-sm" onClick={() => { if (newDay && !blocked.includes(newDay)) setBlocked((b) => [...b, newDay].sort()); setNewDay(""); }}>
          {t("admin.addDay")}
        </button>
      </div>
      <label className="mt-5 grid gap-1 text-sm font-bold">
        {t("admin.meetLink")}
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://meet.google.com/abc-defg-hij" className="rounded-xl border border-ink/10 bg-cream px-3 py-2 font-normal" />
        <span className="font-normal text-ink-soft">{t("admin.meetHint")}</span>
      </label>
      <div className="mt-5 flex items-center gap-3">
        <button type="button" className="btn btn-primary" onClick={save} data-save>{t("admin.save")}</button>
        {msg && <span className="font-semibold" role="status">{msg}</span>}
      </div>
    </div>
  );
}

function CreditForm({ students }: { students: Student[] }) {
  const t = useTranslations("booking");
  const [student, setStudent] = useState("");
  const [hours, setHours] = useState(5);
  const [months, setMonths] = useState(6);
  const [msg, setMsg] = useState<string | null>(null);
  async function grant() {
    if (!student) return;
    const res = await fetch("/api/admin/guthaben", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ studentId: student, hours, months }) });
    setMsg(res.ok ? t("admin.granted") : t("admin.saveError"));
  }
  return (
    <section className="card bg-sun-soft p-6">
      <h2 className="font-display text-2xl font-bold">{t("admin.credits")}</h2>
      <p className="mt-1 text-sm text-ink-soft">{t("admin.creditsText")}</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <select value={student} onChange={(e) => setStudent(e.target.value)} className="rounded-xl border border-ink/10 bg-paper px-3 py-2">
          <option value="">{t("admin.chooseStudent")}</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>{s.full_name || s.email}</option>
          ))}
        </select>
        <label className="grid text-sm font-bold">{t("admin.hours")}<input type="number" min={-50} max={50} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-24 rounded-xl border border-ink/10 bg-paper px-3 py-2" /></label>
        <label className="grid text-sm font-bold">{t("admin.months")}<input type="number" min={1} max={24} value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-24 rounded-xl border border-ink/10 bg-paper px-3 py-2" /></label>
        <button type="button" className="btn btn-primary" onClick={grant}>{t("admin.grant")}</button>
        {msg && <span className="font-semibold">{msg}</span>}
      </div>
    </section>
  );
}
