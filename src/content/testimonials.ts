/**
 * Echte Bewertungen von Monicas Schülern auf Preply, wörtlich übernommen
 * (Stand 18.12.2026, Screenshots von Dominic). Nichts erfinden oder umschreiben.
 * translated = Preply zeigt eine Übersetzung ins Spanische an ("Mostrar original").
 * Neue Einträge einfach unten anfügen.
 */
export type Testimonial = { name: string; date: string; stars: number; text: string; translated?: boolean };

export const PREPLY_STATS = { lessons: 3127, reviews: 22, topPercent: 10 };

export const TESTIMONIALS: Testimonial[] = [
  { name: "Alejandro", date: "2026-11-24", stars: 5, text: "Excelente profesora de alemán. Sus clases son claras, dinámicas y están muy bien organizadas. Explica los temas de forma sencilla y crea un ambiente de aprendizaje…" },
  { name: "Esmeralda", date: "2026-07-10", stars: 5, text: "Monica es muy paciente, atenta y solidaria.", translated: true },
  { name: "Denisse", date: "2026-04-08", stars: 5, text: "Monica es muy amable, paciente y divertida con los niños." },
  { name: "Andrea", date: "2026-03-25", stars: 5, text: "Tiene muchísima paciencia para explicarte todo las veces que sean necesarias." },
  { name: "Laura Daniela", date: "2024-12-19", stars: 5, text: "Muy amable pero profesional. He aprendido mucho con ella en solo unas pocas clases, la recomiendo encarecidamente 💗.", translated: true },
  { name: "", date: "2024-03-20", stars: 5, text: "Muy Amable, simpática y divertida no sentirás que el tiempo pasa y aprenderás divirtiéndote. 100% Recomendable :)" },
];
