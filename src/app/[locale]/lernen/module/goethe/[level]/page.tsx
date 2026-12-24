import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { ExerciseRound } from "@/components/learn/ExerciseRound";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { Link } from "@/i18n/navigation";
import { checkAccess } from "@/lib/auth";
import { goetheFor } from "@/content/goethe";
import type { L } from "@/content/grammar";
import type { GoetheTrack } from "@/lib/exercises/types";
import { goetheProduct } from "@/lib/pricing";

export const dynamic = "force-dynamic";

/** Goethe-Training für ein Niveau: Prüfungsaufbau, Übungsrunde, Schreiben und Sprechen. */
export default async function GoetheLevelPage({ params }: { params: Promise<{ locale: string; level: string }> }) {
  const { locale, level } = await params;
  setRequestLocale(locale);
  const g = goetheFor(level);
  if (!g) notFound();
  const l = locale as keyof L;
  const t = await getTranslations("goethe");
  const { access } = await checkAccess(goetheProduct(g.level));

  return (
    <AreaShell title={g.exam} subtitle={t("trainingText")} access={access} allowPreview learnNav>
      <div className="-mt-4 flex flex-wrap items-center gap-3">
        <Link href="/lernen/module/goethe" className="inline-flex min-h-10 items-center font-semibold text-ink-soft hover:text-coral">← {t("choose")}</Link>
        <span className="text-sm text-ink-soft">{t("own")}</span>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-bold">{t("exam")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {g.parts.map((p) => (
            <div key={p.name} className="card p-5">
              <p className="font-display text-xl font-bold">{p.name}</p>
              <p className="font-pixel text-sm text-coral">{p.minutes} {t("minutes")}</p>
              <p className="mt-2 text-ink-soft">{p.what[l]}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-ink-soft">{t("timesNote")} {t("listening")}</p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">{t("training")}</h2>
        <div className="mt-5">
          <ExerciseRound level={`G-${g.level}` as GoetheTrack} />
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">{t("writing")}</h2>
        <p className="mt-1 text-ink-soft">{t("writingText")}</p>
        <div className="mt-5 grid gap-5">
          {g.writing.map((w, i) => (
            <article key={i} className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold">{w.title[l]}</h3>
                <span className="font-pixel text-sm text-ink-soft">{w.words}</span>
              </div>
              <p className="mt-3 text-lg" lang="de">{w.prompt}</p>
              <p className="mt-4 font-semibold">{t("points")}:</p>
              <ul className="mt-1 list-disc pl-6" lang="de">
                {w.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
              <details className="mt-4 rounded-2xl border border-ink/10 bg-mint-soft p-4">
                <summary className="cursor-pointer py-2 font-display font-bold">{t("model")}</summary>
                <p className="mt-3 whitespace-pre-line leading-relaxed" lang="de">{w.model}</p>
              </details>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">{t("speaking")}</h2>
        <p className="mt-1 text-ink-soft">{t("speakingText")}</p>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {g.speaking.map((s, i) => (
            <article key={i} className="card p-5 sm:p-6">
              <h3 className="font-display text-xl font-bold">{s.title[l]}</h3>
              <p className="mt-3" lang="de">{s.prompt}</p>
              <p className="mt-4 font-semibold">{t("phrases")}:</p>
              <ul className="mt-2 flex flex-wrap gap-2" lang="de">
                {s.phrases.map((p) => <li key={p} className="rounded-full border border-ink/10 bg-sun-soft px-3 py-0.5 text-sm">{p}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-8 flex justify-center"><PixelSchnauzer size={110} pose="sit" prop="cap" bubbles={["Viel Erfolg!", "¡Mucho éxito!"]} /></div>
      </section>
    </AreaShell>
  );
}
