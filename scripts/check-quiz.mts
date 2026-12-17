// Prüft die zusätzlichen Mini-Test-Versionen: 4 Versionen × 3 Fragen, Antwort unter den Optionen, keine doppelten Optionen.
import { grammarTopics } from "../src/content/grammar";
import { EXTRA_QUIZ } from "../src/content/grammar-quiz";
let bad = 0, total = 0;
const level = process.argv[2];
for (const t of grammarTopics) {
  if (level && t.level !== level) continue;
  const v = EXTRA_QUIZ[t.slug];
  if (!v) { console.log("FEHLT", t.slug); bad++; continue; }
  if (v.length !== 4) { console.log("Versionen", t.slug, v.length); bad++; }
  const seen = new Set((t.quiz ?? []).map((x) => x.q));
  v.forEach((set, i) => {
    if (set.length !== 3) { console.log("Fragen", t.slug, i, set.length); bad++; }
    for (const x of set) {
      total++;
      if (!x.options.includes(x.answer)) { console.log("Antwort fehlt", t.slug, x.q); bad++; }
      if (new Set(x.options).size !== x.options.length) { console.log("Doppelte Option", t.slug, x.q); bad++; }
      if (seen.has(x.q)) { console.log("Doppelte Frage", t.slug, x.q); bad++; }
      seen.add(x.q);
    }
  });
}
for (const k of Object.keys(EXTRA_QUIZ)) if (!grammarTopics.some((t) => t.slug === k)) { console.log("Unbekannter slug", k); bad++; }
console.log(`Fragen: ${total}, Fehler: ${bad}`);
