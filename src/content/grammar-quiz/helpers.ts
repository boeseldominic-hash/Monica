import type { L } from "../grammar";

export type QuizQ = { q: string; options: string[]; answer: string; why: L };
export const q = (question: string, options: string[], answer: string, es: string, de: string, en: string): QuizQ => ({
  q: question,
  options,
  answer,
  why: { es, de, en },
});
