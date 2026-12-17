/**
 * Zusätzliche Mini-Test-Versionen für das Grammatikportal (Dominic 2026-12-17: 5 Versionen pro Thema,
 * Wechsel bei jedem Besuch). Version 1 steht in der Lektion selbst (quiz), hier stehen je 4 weitere
 * mit je 3 Fragen. Eigene Texte, Entwurf bis Monica prüft.
 */
import type { QuizQ } from "./helpers";

import { QUIZ_A1 } from "./a1";
import { QUIZ_A2 } from "./a2";
import { QUIZ_B1 } from "./b1";
import { QUIZ_B2 } from "./b2";
import { QUIZ_C1 } from "./c1";
import { QUIZ_C2 } from "./c2";

export const EXTRA_QUIZ: Record<string, QuizQ[][]> = { ...QUIZ_A1, ...QUIZ_A2, ...QUIZ_B1, ...QUIZ_B2, ...QUIZ_C1, ...QUIZ_C2 };
export type { QuizQ };
