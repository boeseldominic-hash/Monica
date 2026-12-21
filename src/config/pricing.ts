// Von Dominic bestätigt am 2026-12-16.
// Dominics ursprüngliche Preise: Stunde 20 USD, Lernportal 10 USD/Monat.
export const pricing = {
  currency: "USD",
  trial: 10, // Probestunde 30 Min., wird beim ersten Paket angerechnet
  single: 25, // Einzelstunde 60 Min.
  pack5: 110,
  pack10: 200,
  native: 35, // Sprechpraxis mit Dominic (Muttersprachler, kein Lehrer, keine Grammatik), 60 Min. (Dominic 2026-12-16)
  portalMonthly: 10,
  portalYearly: 90,
  // Zusatzmodule pro Monat, zusätzlich zum Plattform-Abo (von Dominic bestätigt 2026-12-16)
  moduleMonthly: 5, // Medizin, Technik, Recht
  goetheMonthly: 10, // alt: Goethe alle Stufen (wird nicht mehr verkauft)
  goetheLevelMonthly: 5, // Goethe-Training pro Stufe A1–C2 (Dominic 2026-12-21: pro Stufe buchbar)
} as const;
