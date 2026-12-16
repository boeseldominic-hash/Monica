// VORSCHLAG, noch nicht von Dominic und Monica bestätigt.
// Dominics ursprüngliche Preise: Stunde 20 USD, Lernportal 10 USD/Monat.
export const pricing = {
  currency: "USD",
  trial: 10, // Probestunde 30 Min., wird beim ersten Paket angerechnet
  single: 25, // Einzelstunde 60 Min.
  pack5: 110,
  pack10: 200,
  portalMonthly: 10,
  portalYearly: 90,
} as const;
