import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { StudentChat } from "@/components/chat/StudentChat";
import { checkAccess } from "@/lib/auth";
import { canWriteDominic, loadThread } from "@/lib/chat-server";
import { Link } from "@/i18n/navigation";

export const dynamic = "force-dynamic";

/** Nachrichten an Monica, und an Dominic für alle, die bei ihm gebucht haben (nur angemeldet). ?mit=dominic öffnet sein Gespräch. */
export default async function MessagesPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ mit?: string }> }) {
  const { locale } = await params;
  const { mit } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("chat");
  const { access, viewer } = await checkAccess("account");
  const ok = access === "ok" && viewer;
  // Admins (Monica/Dominic) haben hier kein eigenes Gespräch: sie antworten im Panel
  if (ok && viewer.role === "admin") {
    return (
      <AreaShell title={t("title")} access={access} learnNav>
        <div className="card p-8" data-admin-hint>
          <p className="text-lg font-semibold">{t("adminHint")}</p>
          <Link href="/admin/nachrichten" className="btn btn-primary mt-5">{t("adminCta")}</Link>
        </div>
      </AreaShell>
    );
  }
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
