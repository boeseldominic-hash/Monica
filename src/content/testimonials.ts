/**
 * Echte Bewertungen von Monicas Schülern auf Preply, wörtlich übernommen
 * (Stand 18.12.2026, Screenshots von Dominic; alle 22 Bewertungen haben 5 Sterne, alle 22; anonyme als "Estudiante" (keine erfundenen Namen), Preply wird auf der Seite nicht genannt (Dominic 2026-12-18)). Nichts erfinden oder umschreiben; Akzente und Tippfehler korrigiert (Dominic 2026-12-18).
 * translated = Preply zeigt eine Übersetzung ins Spanische an ("Mostrar original").
 * Neue Einträge einfach unten anfügen.
 */
export type Testimonial = { name: string; date: string; stars: number; text: string; translated?: boolean };

export const PREPLY_STATS = { lessons: 3127, reviews: 22, rating: 5, topPercent: 10 };

export const TESTIMONIALS: Testimonial[] = [
  { name: "Alejandro", date: "2026-11-24", stars: 5, text: "Excelente profesora de alemán. Sus clases son claras, dinámicas y están muy bien organizadas. Explica los temas de forma sencilla y crea un ambiente de aprendizaje agradable y motivador. Muy recomendable." },
  { name: "Mafer", date: "2025-01-20", stars: 5, text: "Me encantó su forma de explicar, muy dinámica la clase y feliz de seguir aprendiendo, es muy paciente. Que las clases sean personalizadas, me gusta ya que tienes toda la atención para un idioma como lo es alemán, te resuelve todas las dudas. La recomiendo 100%." },
  { name: "Alberto", date: "2023-12-01", stars: 5, text: "Muy buena profesora con vocación y voluntad de mostrar el lenguaje alemán, deja ejercicios y te reta a practicar, usa lenguaje claro y te muestra muchos ejemplos." },
  { name: "Marisol", date: "2025-02-20", stars: 5, text: "Hace que la clase sea entretenida y explica palabras y frases muy claramente con la pizarra." },
  { name: "Emanuel", date: "2024-02-14", stars: 5, text: "Monica es una gran maestra, es paciente, se asegura de que entiendas el trabajo y los temas. También es una gran maestra para los estudiantes que buscan comenzar a aprender el idioma alemán." },
  { name: "Laura Daniela", date: "2024-12-19", stars: 5, text: "Muy amable pero profesional. He aprendido mucho con ella en solo unas pocas clases, la recomiendo encarecidamente 💗.", translated: true },
  { name: "Denisse", date: "2026-04-08", stars: 5, text: "Monica es muy amable, paciente y divertida con los niños." },
  { name: "Andrea", date: "2026-03-25", stars: 5, text: "Tiene muchísima paciencia para explicarte todas las veces que sean necesarias." },
  { name: "Julia", date: "2026-02-18", stars: 5, text: "Monica es increíble, definitivamente paciente.", translated: true },
  { name: "Jorge Iskander", date: "2025-10-20", stars: 5, text: "Muy buena actitud, paciente y concisa." },
  { name: "Veronica", date: "2025-07-22", stars: 5, text: "Está preparada con los diferentes temas, en mi caso para mejor." },
  { name: "Esmeralda", date: "2026-07-10", stars: 5, text: "Monica es muy paciente, atenta y solidaria.", translated: true },
  { name: "Carmen", date: "2025-11-10", stars: 5, text: "¡Muy paciente y amable!", translated: true },
  { name: "Mateo", date: "2023-04-11", stars: 5, text: "Clase dinámica y súper divertida :))" },
  { name: "Andrea", date: "2025-02-11", stars: 5, text: "Súper bien." },
  { name: "", date: "2024-02-01", stars: 5, text: "¡Excelente profesora! Explica todo muy claro, muy amable, me siento muy cómoda y sin miedo a equivocarme, está siempre al pendiente de todas las dudas :)" },
  { name: "", date: "2024-03-20", stars: 5, text: "Muy amable, simpática y divertida, no sentirás que el tiempo pasa y aprenderás divirtiéndote. 100 % recomendable :)" },
  { name: "", date: "2024-01-07", stars: 5, text: "Tranquilo, muy paciente y muy amable con mi abuelo.", translated: true },
  { name: "", date: "2023-08-21", stars: 5, text: "¡Está padre la clase!", translated: true },
  { name: "", date: "2023-07-19", stars: 5, text: "Realmente buen maestro." },
  { name: "", date: "2023-03-15", stars: 5, text: "Perfecta y divertida." },
  { name: "", date: "2023-03-10", stars: 5, text: "¡Excelente!", translated: true },
];
