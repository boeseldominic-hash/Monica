import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { StudentChat } from "@/components/chat/StudentChat";
import { checkAccess } from "@/lib/auth";
import { canWriteDominic, loadThread } from "@/lib/chat-server";

export const dynamic = "force-dynamic";

/** Nachrichten an Monica, und an Dominic für alle, die bei ihm gebucht haben (nur angemeldet). ?mit=dominic öffnet sein Gespräch. */
export default async function MessagesPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ mit?: string }> }) {
  const { locale } = await params;
  const { mit } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("chat");
  const { access, viewer } = await checkAccess("account");
  const ok = access === "ok" && viewer;
  // ?mit=dominic (z. B. von der Buchungsseite) öffnet das Gespräch mit Dominic auch vor der ersten Buchung
  const canDominic = ok ? mit === "dominic" || (await canWriteDominic(viewer.id)) : false;
  const teacher = canDominic && mit === "dominic" ? "dominic" : "monica";
  const initial = ok ? await loadThread(viewer.id, teacher) : [];
  return (
    <AreaShell title={t("title")} subtitle={canDominic ? t("subtitleBoth") : t("subtitle")} access={access} allowPreview learnNav>
      <StudentChat preview={access === "preview"} locale={locale} studentId={viewer?.id ?? null} initial={initial} canDominic={canDominic} initialTeacher={teacher} />
    </AreaShell>
  );
}
