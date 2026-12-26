/** Lernstatistik für Schüler; läuft im Browser und auf dem Server. */
export const STAT_KINDS = ["choice", "gap", "order", "match", "reading", "listening", "dictation", "error", "article", "sort", "dialog", "transform", "build", "picture", "conjugate", "scramble", "halves", "numbers", "cases", "opposites"] as const;
export type StatKind = (typeof STAT_KINDS)[number];
export type StatEntry = { level: string; kind: StatKind; correct: boolean; points: number; at: string };

export type LearnStats = {
  points: number;
  answered: number;
  accuracy: number | null;
  /** Tage am Stück mit mindestens einer Übung (heute oder gestern endend). */
  streak: number;
  daysActive30: number;
  /** Übungen je Tag, die letzten 14 Tage, ältester zuerst (lokales Datum JJJJ-MM-TT). */
  days: { day: string; count: number }[];
  levels: { level: string; answered: number; accuracy: number }[];
  kinds: { kind: StatKind; answered: number; accuracy: number }[];
  /** Übungsart mit der niedrigsten Trefferquote (mind. 5 Antworten, unter 80 %). */
  weakest: StatKind | null;
};

const localDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function computeStats(entries: StatEntry[], totals?: { points: number; answered: number; correct: number }, now = new Date()): LearnStats {
  const answered = totals?.answered ?? entries.length;
  const correct = totals?.correct ?? entries.filter((e) => e.correct).length;
  const points = totals?.points ?? entries.reduce((s, e) => s + e.points, 0);

  const perDay = new Map<string, number>();
  for (const e of entries) {
    const k = localDay(new Date(e.at));
    perDay.set(k, (perDay.get(k) ?? 0) + 1);
  }
  const back = (n: number) => localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  const days = Array.from({ length: 14 }, (_, i) => ({ day: back(13 - i), count: perDay.get(back(13 - i)) ?? 0 }));
  let streak = 0;
  for (let i = perDay.has(back(0)) ? 0 : 1; perDay.has(back(i)); i++) streak++;
  const daysActive30 = Array.from({ length: 30 }, (_, i) => back(i)).filter((d) => perDay.has(d)).length;

  const group = <K extends string>(key: (e: StatEntry) => K) => {
    const m = new Map<K, { answered: number; right: number }>();
    for (const e of entries) {
      const g = m.get(key(e)) ?? { answered: 0, right: 0 };
      g.answered++;
      if (e.correct) g.right++;
      m.set(key(e), g);
    }
    return m;
  };
  const byLevel = group((e) => e.level);
  const levels = [...byLevel].map(([level, g]) => ({ level, answered: g.answered, accuracy: g.right / g.answered }));
  const order = ["A1", "A2", "B1", "B2", "C1", "C2", "G-A1", "G-A2", "G-B1", "G-B2", "G-C1", "G-C2", "MED", "TECH", "JUR"];
  levels.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
  const byKind = group((e) => e.kind);
  const kinds = STAT_KINDS.flatMap((kind) => {
    const g = byKind.get(kind);
    return g ? [{ kind, answered: g.answered, accuracy: g.right / g.answered }] : [];
  });
  const weak = kinds.filter((k) => k.answered >= 5 && k.accuracy < 0.8).sort((a, b) => a.accuracy - b.accuracy)[0];

  return { points, answered, accuracy: answered ? correct / answered : null, streak, daysActive30, days, levels, kinds, weakest: weak?.kind ?? null };
}
