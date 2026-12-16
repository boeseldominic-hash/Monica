/**
 * Erzeugt EINMALIG einen großen Übungsvorrat mit Claude (Batch-API, halber Preis).
 * Danach zieht die Plattform alle Runden aus src/content/pool/*.json, ohne laufende Kosten.
 *
 *   node scripts/generate-pool.mts plan                  # zeigt Umfang und geschätzte Kosten, ruft nichts auf
 *   node scripts/generate-pool.mts submit [--levels A1,B2] [--scenarios 12]
 *   node scripts/generate-pool.mts collect               # holt Ergebnisse (wenn fertig) und schreibt die JSON-Dateien
 *
 * Zugang: `ant auth login` oder ANTHROPIC_API_KEY setzen. Nur lokal ausführen, nicht auf Vercel.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod/v4";

const MODEL = "claude-opus-5-5";
const PER_REQUEST = 10;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const STATE = join(ROOT, "scripts", ".pool-batch.json");
const poolFile = (level: string) => join(ROOT, "src", "content", "pool", `${level.toLowerCase()}.json`);

type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const TOPICS: Record<Level, string[]> = {
  A1: ["Artikel der/die/das", "Präsens regelmäßiger Verben", "Präsens von sein, haben und unregelmäßigen Verben", "Akkusativ", "Personalpronomen", "W-Fragen", "Verneinung mit nicht und kein", "Possessivartikel", "Zahlen, Uhrzeit und Datum", "Wortstellung im Hauptsatz", "möchten und gern", "Plural der Nomen"],
  A2: ["Dativ", "Perfekt mit haben", "Perfekt mit sein", "Modalverben", "Wechselpräpositionen", "Trennbare Verben", "Komparativ und Superlativ", "Reflexive Verben", "Imperativ", "Präpositionen mit Dativ", "Präpositionen mit Akkusativ", "Konnektoren und, aber, denn, oder, deshalb"],
  B1: ["Nebensätze mit weil, dass, wenn, obwohl", "Adjektivendungen", "Präteritum", "Relativsätze im Nominativ und Akkusativ", "Infinitiv mit zu", "Indirekte Fragen", "Verben mit Präpositionen", "Konjunktiv II für Wünsche und Höflichkeit", "Plusquamperfekt", "Temporale Konnektoren als, wenn, bevor, nachdem", "Futur I", "Passiv Präsens"],
  B2: ["Konjunktiv II der Vergangenheit", "Passiv mit Modalverben", "Relativsätze mit Präposition", "Genitiv und Genitivpräpositionen", "Zweiteilige Konnektoren", "n-Deklination", "Partizip I und II als Adjektiv", "Nomen-Verb-Verbindungen", "Konnektoren während, indem, sodass, damit", "Subjektive Bedeutung der Modalverben", "Adjektive mit Präpositionen", "lassen und sich lassen"],
  C1: ["Nominalstil", "Erweiterte Partizipialattribute", "Konjunktiv I in der indirekten Rede", "Passiv-Ersatzformen", "Funktionsverbgefüge", "Gehobene Konnektoren wie sofern, zumal, insofern", "Präpositionen im gehobenen Stil wie angesichts, hinsichtlich", "Wortbildung mit Präfixen", "Kollokationen", "Verben mit festen Präpositionen", "Modalpartikeln", "Konditionalsätze ohne wenn"],
  C2: ["Funktionsverbgefüge", "Modalpartikeln und ihre Nuancen", "Redewendungen", "Stilebenen und Register", "Seltene Konnektoren wie gleichwohl, mithin, wenngleich", "Feine Bedeutungsunterschiede ähnlicher Wörter", "Komplexe Partizipialkonstruktionen", "Konjunktiv in gehobener Sprache", "Feste Wendungen aus der Presse", "Komplexe Wortbildung", "Präpositionen und Kasus in Fachsprache", "Ironie, Untertreibung und indirekte Kritik"],
};

const EVERYDAY = ["Alltag zu Hause", "Essen und Restaurant", "Reisen und Verkehr", "Arbeit und Büro", "Schule und Studium", "Gesundheit und Arztbesuch", "Einkaufen", "Freizeit und Sport", "Familie und Freunde", "Wohnen und Nachbarn", "Natur und Wetter", "Mexiko und Deutschland: Kultur und Feste"];
const ADVANCED = ["Politik und Gesellschaft", "Wirtschaft und Arbeitswelt", "Wissenschaft und Forschung", "Umwelt und Klima", "Medien und Digitalisierung", "Kunst und Literatur", "Bildung", "Gesundheitswesen", "Recht und Verwaltung", "Technik und Ingenieurwesen", "Geschichte", "Lateinamerika und Europa"];
const scenarios = (l: Level) => (l === "C1" || l === "C2" ? ADVANCED : l === "B2" ? [...EVERYDAY.slice(0, 6), ...ADVANCED.slice(0, 6)] : EVERYDAY);

const L3 = z.object({ es: z.string(), de: z.string(), en: z.string() });
const Item = z.object({
  kind: z.enum(["choice", "gap", "order"]),
  topic: z.string().describe("Kurzer Themenname auf Deutsch, höchstens 4 Wörter"),
  sentence: z.string().describe("Deutscher Satz mit genau einer Lücke ___ (choice, gap); bei order leer"),
  hint: z.string().describe("gap: Grundform in Klammern-Inhalt, z. B. 'fahren'; sonst leer"),
  options: z.array(z.string()).describe("choice: 3–4 Optionen; order: Wörter/Wortgruppen gemischt; gap: leer"),
  answer: z.string().describe("choice: richtige Option wörtlich; gap: fehlendes Wort; order: ganzer Satz mit Satzzeichen"),
  alternatives: z.array(z.string()).describe("Weitere wirklich gleichwertige Lösungen; meist leer"),
  explanation: L3.describe("1–2 kurze Sätze, warum die Lösung stimmt, je Sprache"),
  translation: z.object({ es: z.string(), en: z.string() }).describe("Übersetzung des vollständigen Satzes"),
});
const Batch = z.object({ exercises: z.array(Item) });
type ItemT = z.infer<typeof Item>;
const format = zodOutputFormat(Batch);

const SYSTEM = [
  'Du schreibst Übungen für die Lernplattform "Deutsch con Monica". Die Lernenden sprechen meist Spanisch (oft aus Mexiko).',
  "Regeln:",
  "- Jede Übung prüft genau eine Sache und hat genau eine eindeutige Lösung. Echte gleichwertige Alternativen kommen in 'alternatives'.",
  "- Das Deutsch ist fehlerfrei, natürlich und aktuell. Keine Sätze, die nur mit Kontext eindeutig wären.",
  "- choice: 3 oder 4 Optionen, genau eine passt. Falsche Optionen sind typische Fehler von Spanischsprechenden.",
  "- gap: Lösung ist ein Wort oder eine kurze Form. Schreib die Grundform in 'hint', wenn es eine gibt.",
  "- order: 4 bis 8 Wörter oder Wortgruppen in 'options', gemischt (nie schon richtig sortiert). 'answer' ist der ganze Satz.",
  "- Mische die drei Arten. Jede Übung hat einen anderen Satz und andere Wörter.",
  "- Erklärungen auf Spanisch (lateinamerikanisch, tú), Deutsch und Englisch; einfach und kurz.",
  "- Manchmal kommen Mexiko oder Milly vor (Monicas Schnauzerdame), aber nicht zu oft.",
].join("\n");

function requests(levels: Level[], nScen: number) {
  return levels.flatMap((level) =>
    TOPICS[level].flatMap((topic, ti) =>
      scenarios(level).slice(0, nScen).map((scenario, si) => ({
        custom_id: `${level}-${ti}-${si}`,
        params: {
          model: MODEL,
          max_tokens: 16000,
          output_config: { effort: "medium" as const, format: { type: format.type, schema: format.schema } },
          system: SYSTEM,
          messages: [
            {
              role: "user" as const,
              content: `Niveau: ${level} (GER).\nGrammatikthema: ${topic}.\nSituation für die Sätze: ${scenario}.\nErstelle genau ${PER_REQUEST} Übungen.`,
            },
          ],
        },
      })),
    ),
  );
}

const norm = (s: string) => s.normalize("NFC").replace(/[.,!?;:¿¡"„“”']/g, "").replace(/\s+/g, " ").trim().toLowerCase();
const fp = (level: string, e: { kind: string; sentence: string; answer: string }) =>
  createHash("sha256").update(`${level}|${e.kind}|${norm(e.sentence)}|${norm(e.answer)}`).digest("hex");

function valid(e: ItemT) {
  if (e.kind === "choice") return e.sentence.split("___").length === 2 && e.options.length >= 2 && e.options.includes(e.answer);
  if (e.kind === "gap") return e.sentence.split("___").length === 2 && e.answer.trim().length > 0 && !e.answer.includes(" ");
  const words = norm(e.options.join(" ")).split(" ").sort().join(" ");
  return e.options.length >= 3 && words === norm(e.answer).split(" ").sort().join(" ") && norm(e.options.join(" ")) !== norm(e.answer);
}

function arg(name: string) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

const cmd = process.argv[2];
const levels = (arg("--levels")?.split(",") ?? LEVELS) as Level[];
const nScen = Number(arg("--scenarios") ?? 12);

if (cmd === "plan") {
  const reqs = requests(levels, nScen);
  // grobe Schätzung: 1.200 Eingabe- und 5.000 Ausgabetoken pro Anfrage, Batch-Preis Opus 5.5 (2 / 10 USD pro Mio.)
  const usd = reqs.length * (1200 * 2 + 5000 * 10) / 1e6;
  console.log(`${reqs.length} Anfragen, bis zu ${reqs.length * PER_REQUEST} Übungen, geschätzt ${usd.toFixed(0)} USD einmalig.`);
} else if (cmd === "submit") {
  if (existsSync(STATE)) throw new Error(`Es läuft schon ein Batch (${STATE}). Erst 'collect' ausführen.`);
  const client = new Anthropic();
  const batch = await client.messages.batches.create({ requests: requests(levels, nScen) });
  writeFileSync(STATE, JSON.stringify({ id: batch.id, created: new Date().toISOString() }, null, 2));
  console.log(`Batch ${batch.id} gestartet. In 1 bis 24 Stunden 'collect' ausführen.`);
} else if (cmd === "collect") {
  const { id } = JSON.parse(readFileSync(STATE, "utf8"));
  const client = new Anthropic();
  const batch = await client.messages.batches.retrieve(id);
  if (batch.processing_status !== "ended") {
    console.log(`Noch nicht fertig: ${batch.request_counts.processing} in Arbeit, ${batch.request_counts.succeeded} fertig.`);
    process.exit(0);
  }
  const pools = Object.fromEntries(LEVELS.map((l) => [l, JSON.parse(readFileSync(poolFile(l), "utf8"))])) as Record<Level, (ItemT & { id: string; level: Level })[]>;
  const seen = new Set(Object.entries(pools).flatMap(([l, items]) => items.map((e) => fp(l, e))));
  const stats = { added: 0, invalid: 0, duplicate: 0, failed: 0 };
  for await (const r of await client.messages.batches.results(id)) {
    if (r.result.type !== "succeeded" || r.result.message.stop_reason !== "end_turn") {
      stats.failed++;
      continue;
    }
    const level = r.custom_id.split("-")[0] as Level;
    const text = r.result.message.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") {
      stats.failed++;
      continue;
    }
    let parsed: z.infer<typeof Batch>;
    try {
      parsed = format.parse(text.text);
    } catch {
      stats.failed++;
      continue;
    }
    for (const e of parsed.exercises) {
      if (!valid(e)) {
        stats.invalid++;
        continue;
      }
      const f = fp(level, e);
      if (seen.has(f)) {
        stats.duplicate++;
        continue;
      }
      seen.add(f);
      pools[level].push({ id: `${level.toLowerCase()}-${f.slice(0, 12)}`, level, ...e });
      stats.added++;
    }
  }
  for (const l of LEVELS) writeFileSync(poolFile(l), JSON.stringify(pools[l], null, 1) + "\n");
  renameSync(STATE, `${STATE}.${id}.done`);
  console.log(stats, Object.fromEntries(LEVELS.map((l) => [l, pools[l].length])));
} else {
  console.log("Befehle: plan | submit [--levels A1,B2] [--scenarios 12] | collect");
}
