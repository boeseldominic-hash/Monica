import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** Umschalter zwischen Terminen und Insights in Monicas Übersicht. */
export async function AdminTabs({ active }: { active: "bookings" | "insights" }) {
  const t = await getTranslations("insights");
  const tabs = [
    { key: "bookings", href: "/admin", label: t("tabs.bookings") },
    { key: "insights", href: "/admin/insights", label: t("tabs.insights") },
  ] as const;
  return (
    <nav className="mb-8 flex flex-wrap gap-2" data-admin-tabs>
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={tab.key === active ? "page" : undefined}
          className={`btn !py-2 text-sm ${tab.key === active ? "btn-primary" : "btn-light"}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
