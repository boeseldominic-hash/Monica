import data from "./placement.json";

/**
 * Einstufungstest: je Niveau 10 Fragen, im Test kommen 4 davon (ab 3 richtig geht es ein Niveau höher).
 * Die erste Option ist die richtige; die Seite mischt die Reihenfolge.
 * Eigene Fragen nach GER-Kannbeschreibungen (Entwurf, bis Monica prüft).
 */
export type PlacementQ = { id: string; level: Level; q: string; options: [string, string, string, string] };
export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export const PLACEMENT_LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const PER_LEVEL = 4;
export const PASS = 3;

// Fragen in placement.json (auch die statische Vorschau liest sie): [Satz, richtige Antwort, 3 falsche]
const raw = data as Record<Level, string[][]>;

export const PLACEMENT: PlacementQ[] = PLACEMENT_LEVELS.flatMap((level) =>
  raw[level].map(([q, a, b, c, d], i) => ({ id: `${level}-${i + 1}`, level, q, options: [a, b, c, d] as [string, string, string, string] })),
);
