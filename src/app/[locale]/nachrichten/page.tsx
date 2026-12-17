import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { StudentChat } from "@/components/chat/StudentChat";
import { checkAccess } from "@/lib/auth";
import { loadThread } from "@/lib/chat-server";

export const dynamic = "force-dynamic";

/** Nachrichten zwischen Schüler und Monica (nur angemeldet). */
export default async function MessagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("chat");
  const { access, viewer } = await checkAccess("account");
  const initial = access === "ok" && viewer ? await loadThread(viewer.id) : [];
  return (
    <AreaShell title={t("title")} subtitle={t("subtitle")} access={access} allowPreview learnNav>
      <StudentChat preview={access === "preview"} locale={locale} studentId={viewer?.id ?? null} initial={initial} />
    </AreaShell>
  );
}
