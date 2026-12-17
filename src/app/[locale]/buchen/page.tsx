import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { AskMonica } from "@/components/chat/AskMonica";
import { BookingPicker } from "@/components/booking/BookingPicker";
import { checkAccess } from "@/lib/auth";
import { loadStudentData } from "@/lib/booking/server";
import { loadPricing } from "@/lib/pricing-server";
import { PICK_KINDS, type PickKind } from "@/lib/booking/slots";

export const dynamic = "force-dynamic";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ art?: string }>;
}) {
  const { locale } = await params;
  const { art } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("booking");
  const { access, viewer } = await checkAccess("account");
  const kind: PickKind = PICK_KINDS.includes(art as PickKind) ? (art as PickKind) : "trial";
  const pricing = await loadPricing(viewer?.id ?? null);
  const credits = viewer ? (await loadStudentData(viewer.id)).credits : 0;
  return (
    // Die Buchungsseite ist für alle sichtbar; angemeldet wird erst beim Absenden.
    <AreaShell title={t("title")} subtitle={t("subtitle")} access={access === "login" ? "ok" : access} allowPreview>
      <AskMonica />
      <BookingPicker locale={locale} initialKind={kind} preview={access === "preview"} loggedIn={Boolean(viewer)} credits={credits} pricing={pricing} studentId={viewer?.id ?? null} />
    </AreaShell>
  );
}
