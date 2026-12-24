import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { LearnNav } from "./LearnNav";
import { PixelSchnauzer } from "./PixelSchnauzer";
import { Link } from "@/i18n/navigation";
import { getViewer, type Access } from "@/lib/auth";
import { LogoutButton } from "./LogoutButton";

/** Rahmen für Konto-Bereiche; zeigt Hinweise statt Inhalt, wenn der Zugang fehlt. */
export async function AreaShell({
  title,
  subtitle,
  access,
  allowPreview = false,
  learnNav = false,
  children,
}: {
  title: string;
  subtitle?: string;
  access: Access;
  /** Im Vorschau-Modus (ohne Supabase) trotzdem den Inhalt zeigen. */
  allowPreview?: boolean;
  /** Unternavigation der Lernplattform anzeigen. */
  learnNav?: boolean;
  children?: ReactNode;
}) {
  const t = await getTranslations("area");
  // Falsches Konto? Zeigen, wer angemeldet ist, und Abmelden anbieten
  const signedInAs = access === "forbidden" ? (await getViewer())?.email ?? null : null;
  const notice =
    access === "preview" ? (allowPreview ? null : t("preview"))
    : access === "login" ? t("needLogin")
    : access === "forbidden" ? t("forbidden")
    : access === "subscribe" ? t("subscribe")
    : null;

  return (
    <>
      <Header />
      {learnNav && <LearnNav />}
      <main className="dotted-bg min-h-[70vh]">
        <div className="mx-auto max-w-5xl px-5 py-16">
          <h1 className="break-words font-display text-4xl font-bold sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-3 max-w-2xl text-lg text-ink-soft">{subtitle}</p>}
          {notice ? (
            <div className="card mt-10 flex flex-col items-center gap-6 p-10 text-center sm:flex-row sm:text-left">
              <PixelSchnauzer size={140} mood={access === "preview" ? "sleep" : "idle"} />
              <div>
                <p className="text-lg font-semibold">{notice}</p>
                {signedInAs && <p className="mt-2 text-ink-soft" data-signed-in-as>{t("signedInAs", { email: signedInAs })}</p>}
                <div className="mt-5 flex flex-wrap gap-3">
                  {access === "login" && (
                    <Link href="/login" className="btn btn-primary">Login</Link>
                  )}
                  {access === "subscribe" && (
                    <Link href="/abo" className="btn btn-primary">{t("subscribeCta")}</Link>
                  )}
                  {access === "forbidden" && <LogoutButton className="btn btn-primary">{t("switchAccount")}</LogoutButton>}
                  <Link href="/" className="btn btn-light">{t("back")}</Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-10">{children}</div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export function PlaceholderCards({ labels }: { labels: string[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      {labels.map((l, i) => (
        <div key={l} className={`card p-6 ${["bg-mint-soft", "bg-sun-soft", "bg-sky-soft"][i % 3]}`}>
          <p className="text-sm font-bold text-ink-soft">{l}</p>
          <p className="mt-3 font-display text-4xl font-bold">–</p>
        </div>
      ))}
    </div>
  );
}
