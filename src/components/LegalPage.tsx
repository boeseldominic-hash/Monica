import { Header } from "./Header";
import { Footer } from "./Footer";
import { bookingUrl } from "@/config/site";
import type { LegalDoc } from "@/content/legal";

/** Zeigt [Platzhalter] gelb markiert, damit offene Angaben auffallen. */
function WithBlanks({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/g).map((p, i) =>
        p.startsWith("[") ? <mark key={i} className="rounded bg-sun-soft px-1">{p}</mark> : p,
      )}
    </>
  );
}

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <Header bookingUrl={bookingUrl} />
      <main className="bg-paper">
        <article className="mx-auto max-w-3xl px-5 py-16">
          <h1 className="font-display text-5xl font-semibold">{doc.title}</h1>
          <p className="mt-2 text-sm text-ink-soft"><WithBlanks text={doc.updated} /></p>
          <p className="mt-6 text-lg"><WithBlanks text={doc.intro} /></p>
          {doc.sections.map((s) => (
            <section key={s.h} className="mt-10">
              <h2 className="font-display text-2xl font-bold">{s.h}</h2>
              {s.p.map((p, i) => (
                <p key={i} className="mt-3 leading-relaxed text-ink-soft"><WithBlanks text={p} /></p>
              ))}
            </section>
          ))}
        </article>
      </main>
      <Footer />
    </>
  );
}
