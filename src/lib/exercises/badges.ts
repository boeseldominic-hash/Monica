/** Abzeichen mit Milly: werden aus Statistik, Lernserie und Vokabeltrainer berechnet (keine eigene Tabelle). */
export type BadgeCtx = {
  answered: number;
  points: number;
  best: number;
  known: number;
  kinds: Partial<Record<string, number>>;
};
export type BadgeDef = {
  id: string;
  pose: "stand" | "sit" | "lie" | "beg";
  prop: "none" | "glasses" | "cap" | "headphones";
  tone: string;
  need: number;
  have: (c: BadgeCtx) => number;
};

const k = (c: BadgeCtx, ...names: string[]) => names.reduce((s, n) => s + (c.kinds[n] ?? 0), 0);

export const BADGES: BadgeDef[] = [
  { id: "first", pose: "stand", prop: "none", tone: "bg-mint-soft", need: 1, have: (c) => c.answered },
  { id: "streak3", pose: "sit", prop: "none", tone: "bg-coral-soft", need: 3, have: (c) => c.best },
  { id: "streak7", pose: "beg", prop: "none", tone: "bg-coral-soft", need: 7, have: (c) => c.best },
  { id: "streak14", pose: "stand", prop: "none", tone: "bg-coral-soft", need: 14, have: (c) => c.best },
  { id: "streak30", pose: "beg", prop: "cap", tone: "bg-coral-soft", need: 30, have: (c) => c.best },
  { id: "answered100", pose: "sit", prop: "cap", tone: "bg-sun-soft", need: 100, have: (c) => c.answered },
  { id: "answered500", pose: "stand", prop: "cap", tone: "bg-sun-soft", need: 500, have: (c) => c.answered },
  { id: "answered1000", pose: "beg", prop: "glasses", tone: "bg-sun-soft", need: 1000, have: (c) => c.answered },
  { id: "words25", pose: "lie", prop: "glasses", tone: "bg-sky-soft", need: 25, have: (c) => c.known },
  { id: "words100", pose: "sit", prop: "glasses", tone: "bg-sky-soft", need: 100, have: (c) => c.known },
  { id: "words250", pose: "beg", prop: "glasses", tone: "bg-sky-soft", need: 250, have: (c) => c.known },
  { id: "points1000", pose: "sit", prop: "headphones", tone: "bg-sun-soft", need: 1000, have: (c) => c.points },
  { id: "listener", pose: "lie", prop: "headphones", tone: "bg-mint-soft", need: 25, have: (c) => k(c, "listening", "dictation") },
  { id: "reader", pose: "lie", prop: "glasses", tone: "bg-mint-soft", need: 25, have: (c) => k(c, "reading") },
  { id: "detective", pose: "stand", prop: "glasses", tone: "bg-sky-soft", need: 25, have: (c) => k(c, "error") },
  { id: "allkinds", pose: "beg", prop: "headphones", tone: "bg-sun-soft", need: 13, have: (c) => Object.values(c.kinds).filter((n) => (n ?? 0) > 0).length },
];

export function badgeStatus(c: BadgeCtx) {
  return BADGES.map((b) => {
    const have = Math.min(b.need, b.have(c));
    return { ...b, have, done: have >= b.need };
  });
}
