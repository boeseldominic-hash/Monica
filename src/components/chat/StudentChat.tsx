"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { ChatMessage, ChatTeacher } from "@/lib/chat";
import { ChatThread } from "./ChatThread";
import { PREVIEW_ME, previewBookedDominic } from "./store";

/** Schülerseite "Nachrichten": Gespräch mit Monica, und mit Dominic, sobald man bei ihm gebucht hat. */
export function StudentChat({
  preview,
  locale,
  studentId,
  initial,
  canDominic: serverDominic = false,
  initialTeacher = "monica",
}: {
  preview: boolean;
  locale: string;
  studentId: string | null;
  initial: ChatMessage[];
  canDominic?: boolean;
  initialTeacher?: ChatTeacher;
}) {
  const t = useTranslations("chat");
  const [canDominic, setCanDominic] = useState(serverDominic);
  const [teacher, setTeacher] = useState<ChatTeacher>(serverDominic ? initialTeacher : "monica");
  useEffect(() => {
    if (!preview) return;
    const want = new URLSearchParams(location.search).get("mit") === "dominic";
    if (!want && !previewBookedDominic()) return;
    setCanDominic(true);
    if (want) setTeacher("dominic");
  }, [preview]);

  const pick = (x: ChatTeacher) => {
    setTeacher(x);
    const url = new URL(location.href);
    if (x === "dominic") url.searchParams.set("mit", "dominic");
    else url.searchParams.delete("mit");
    history.replaceState(null, "", url);
  };

  return (
    <div className="grid gap-4" data-chat="student">
      {preview && <p className="rounded-xl bg-sky-soft px-4 py-2 text-sm">{t("previewNote")}</p>}
      {canDominic && (
        <div className="flex flex-wrap gap-2" role="tablist" data-chat-teachers>
          {(["monica", "dominic"] as const).map((x) => (
            <button
              key={x}
              type="button"
              role="tab"
              aria-selected={teacher === x}
              onClick={() => pick(x)}
              data-chat-teacher={x}
              className={`btn !py-2 text-sm ${teacher === x ? "btn-primary" : "btn-light"}`}
            >
              {x === "monica" ? t("with") : t("withDominic")}
            </button>
          ))}
        </div>
      )}
      <ChatThread
        key={teacher}
        mode="student"
        student={studentId ?? PREVIEW_ME}
        teacher={teacher}
        preview={preview}
        locale={locale}
        initial={teacher === initialTeacher ? initial : []}
        title={teacher === "dominic" ? t("withDominic") : t("with")}
        subtitle={teacher === "dominic" ? t("replyTimeDominic") : t("replyTime")}
      />
    </div>
  );
}
