import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { AdminInbox } from "@/components/chat/AdminInbox";
import { checkAccess } from "@/lib/auth";
import { loadInbox, loadThread } from "@/lib/chat-server";
import { threadKey } from "@/lib/chat";

export const dynamic = "force-dynamic";

/** Monicas Postfach. ?s=<Schüler-ID> öffnet direkt ein Gespräch (z. B. aus einer Buchung), &t=dominic das Gespräch mit Dominic. */
export default async function AdminMessagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ s?: string; t?: string }>;
}) {
  const { locale } = await params;
  const { s, t: who } = await searchParams;
  const teacher = who === "dominic" ? "dominic" : "monica";
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const { access } = await checkAccess("admin");
  const ok = access === "ok";
  const inbox = ok ? await loadInbox() : [];
  const found = s && (!ok || inbox.some((e) => e.studentId === s && e.teacher === teacher));
  const selected = found ? threadKey(s, teacher) : null;
  const thread = ok && found ? await loadThread(s, teacher) : [];
  return (
    <AreaShell title={t("adminTitle")} access={access} allowPreview>
      <AdminTabs active="messages" />
      <AdminInbox preview={access === "preview"} locale={locale} initial={inbox} selected={selected} initialThread={thread} />
    </AreaShell>
  );
}
