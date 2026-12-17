"use client";

import { useTranslations } from "next-intl";
import type { ChatMessage } from "@/lib/chat";
import { ChatThread } from "./ChatThread";
import { PREVIEW_ME } from "./store";

/** Schülerseite "Nachrichten": ein Gespräch mit Monica. */
export function StudentChat({ preview, locale, studentId, initial }: { preview: boolean; locale: string; studentId: string | null; initial: ChatMessage[] }) {
  const t = useTranslations("chat");
  return (
    <div className="grid gap-4" data-chat="student">
      {preview && <p className="rounded-xl bg-sky-soft px-4 py-2 text-sm">{t("previewNote")}</p>}
      <ChatThread mode="student" student={studentId ?? PREVIEW_ME} preview={preview} locale={locale} initial={initial} title={t("with")} subtitle={t("replyTime")} />
    </div>
  );
}
