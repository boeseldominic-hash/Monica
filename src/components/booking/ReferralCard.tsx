"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export type ReferralStats = { invited: number; rewarded: number };

/** Schülerbereich: eigener Empfehlungscode mit Link zum Teilen. */
export function ReferralCard({
  locale,
  preview,
  code: serverCode,
  stats: serverStats,
}: {
  locale: string;
  preview: boolean;
  /** null = darf noch nicht werben (noch nichts bezahlt) */
  code: string | null;
  stats: ReferralStats;
}) {
  const t = useTranslations("referral");
  const code = serverCode;
  const stats = serverStats;
  const [origin, setOrigin] = useState(process.env.NEXT_PUBLIC_SITE_URL ?? "https://deutschconmonica.com");
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  useEffect(() => {
    if (!preview) setOrigin(window.location.origin);
  }, [preview]);

  const link = code ? `${origin}/${locale}?ref=${code}` : "";
  async function copy(what: "code" | "link") {
    await navigator.clipboard?.writeText(what === "code" ? code! : link).catch(() => {});
    setCopied(what);
    setTimeout(() => setCopied(null), 1800);
  }
  const share = `https://wa.me/?text=${encodeURIComponent(t("shareText", { link }))}`;

  return (
    <section className="card relative overflow-hidden bg-sun-soft p-6 sm:p-8" data-referral-card id="empfehlen">
      <span aria-hidden className="pointer-events-none absolute -right-6 -top-8 -z-0 text-7xl opacity-15 sm:text-8xl">🎁</span>
      <p className="relative pr-10 font-display text-sm font-bold uppercase tracking-wider text-ink-soft">{t("kicker")}</p>
      <h2 className="relative mt-1 pr-10 font-display text-2xl font-bold sm:pr-16 sm:text-3xl">{t("title")}</h2>
      <p className="mt-2 max-w-2xl text-ink-soft">{t("text")}</p>

      {code ? (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="rounded-2xl border-2 border-dashed border-ink/30 bg-paper px-5 py-2 font-mono text-2xl font-bold tracking-widest" data-referral-code>
              {code}
            </span>
            <button type="button" onClick={() => copy("code")} data-copy={code} data-copied={t("copied")} className="btn btn-light !py-2 text-sm">
              {copied === "code" ? t("copied") : t("copyCode")}
            </button>
          </div>
          <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2">
            <input readOnly value={link} aria-label={t("linkLabel")} className="min-w-0 flex-1 basis-64 rounded-2xl border border-ink/10 bg-paper px-4 py-2 text-sm" onFocus={(e) => e.target.select()} />
            <button type="button" onClick={() => copy("link")} className="btn btn-primary !py-2 text-sm" data-copy={link} data-copied={t("copied")}>
              {copied === "link" ? t("copied") : t("copyLink")}
            </button>
            <a href={share} target="_blank" rel="noopener noreferrer" className="btn btn-light !py-2 text-sm">
              WhatsApp
            </a>
          </div>
          <dl className="mt-5 grid max-w-md grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-paper p-3">
              <dt className="text-xs text-ink-soft">{t("invited")}</dt>
              <dd className="font-display text-2xl font-bold" data-ref-invited>{stats.invited}</dd>
            </div>
            <div className="rounded-2xl bg-paper p-3">
              <dt className="text-xs text-ink-soft">{t("rewarded")}</dt>
              <dd className="font-display text-2xl font-bold" data-ref-rewarded>{stats.rewarded}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-5 rounded-2xl bg-paper p-4 font-semibold" data-referral-locked>
          {t("locked")}{" "}
          <Link href="/buchen?art=lesson" className="underline">{t("lockedCta")}</Link>
        </p>
      )}
      <details className="mt-5 text-sm text-ink-soft">
        <summary className="cursor-pointer py-2 font-bold text-ink">{t("rulesTitle")}</summary>
        <ul className="mt-2 grid list-disc gap-1 pl-5">
          {(t.raw("rules") as string[]).map((r) => <li key={r}>{r}</li>)}
        </ul>
      </details>
    </section>
  );
}
