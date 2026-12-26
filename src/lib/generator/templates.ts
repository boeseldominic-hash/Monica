/**
 * Regel-Generator: baut aus der Wortdatenbank laufend neue Übungen für A1 bis B2. Keine KI, keine Kosten.
 * Jede Übung hat eine ID aus den gewählten Positionen (z. B. g-defacc-3.12.5); daraus lässt sie sich
 * jederzeit exakt wiederherstellen (für Punkte und Archiv).
 * WICHTIG: Bestehende Muster nicht umbauen, nur neue anhängen (sonst ändern sich alte IDs).
 */
import type { PoolItem } from "@/content/exercise-bank";
import type { Level } from "@/content/grammar";
import { ADJECTIVES, MOTION, NOUNS, PREPS, SUBJECTS, VERBS, type Cat, type Gender, type Noun } from "./lexicon";

type Case = "nom" | "acc" | "dat" | "gen";
type L = { es: string; de: string; en: string };

export const DEF: Record<Case, Record<Gender, string>> = {
  nom: { m: "der", f: "die", n: "das" },
  acc: { m: "den", f: "die", n: "das" },
  dat: { m: "dem", f: "der", n: "dem" },
  gen: { m: "des", f: "der", n: "des" },
};
export const INDEF: Record<Case, Record<Gender, string>> = {
  nom: { m: "ein", f: "eine", n: "ein" },
  acc: { m: "einen", f: "eine", n: "ein" },
  dat: { m: "einem", f: "einer", n: "einem" },
  gen: { m: "eines", f: "einer", n: "eines" },
};
const GENDER: Record<Gender, L> = {
  m: { es: "masculino", de: "maskulin", en: "masculine" },
  f: { es: "femenino", de: "feminin", en: "feminine" },
  n: { es: "neutro", de: "neutral", en: "neuter" },
};
const CASE: Record<Case, L> = {
  nom: { es: "nominativo", de: "Nominativ", en: "nominative" },
  acc: { es: "acusativo", de: "Akkusativ", en: "accusative" },
  dat: { es: "dativo", de: "Dativ", en: "dative" },
  gen: { es: "genitivo", de: "Genitiv", en: "genitive" },
};
const HABEN = ["habe", "hast", "hat", "haben", "habt", "haben"];
const SEIN = ["bin", "bist", "ist", "sind", "seid", "sind"];
const WAR = ["war", "warst", "war", "waren", "wart", "waren"];
const HAETTE = ["hätte", "hättest", "hätte", "hätten", "hättet", "hätten"];
const WUERDE = ["würde", "würdest", "würde", "würden", "würdet", "würden"];
const LEGEN = ["lege", "legst", "legt", "legen", "legt", "legen"];
const FAHREN = ["fahre", "fährst", "fährt", "fahren", "fahrt", "fahren"];
const MODALS: { inf: string; f: string[] }[] = [
  { inf: "können", f: ["kann", "kannst", "kann", "können", "könnt", "können"] },
  { inf: "müssen", f: ["muss", "musst", "muss", "müssen", "müsst", "müssen"] },
  { inf: "wollen", f: ["will", "willst", "will", "wollen", "wollt", "wollen"] },
  { inf: "sollen", f: ["soll", "sollst", "soll", "sollen", "sollt", "sollen"] },
  { inf: "dürfen", f: ["darf", "darfst", "darf", "dürfen", "dürft", "dürfen"] },
  { inf: "möchten", f: ["möchte", "möchtest", "möchte", "möchten", "möchtet", "möchten"] },
];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const has = (n: Noun, cats?: Cat[]) => !!cats && n.cats.some((c) => cats.includes(c));

/** Nomenform im Fall (n-Deklination, Genitiv-s) */
export function form(n: Noun, c: Case) {
  if (c === "nom") return n.s;
  if (n.weak) return n.weakForm ?? n.pl;
  if (c === "gen" && n.g !== "f") return n.gen ?? `${n.s}s`;
  return n.s;
}

function adjEnding(kind: "def" | "indef", c: Case, g: Gender) {
  if (c === "dat" || c === "gen") return "en";
  if (kind === "def") return c === "acc" && g === "m" ? "en" : "e";
  if (c === "nom") return g === "m" ? "er" : g === "f" ? "e" : "es";
  return g === "m" ? "en" : g === "f" ? "e" : "es";
}

/** Zufall mit Protokoll: dieselben Picks ergeben dieselbe Übung. */
class Picker {
  i = 0;
  constructor(public picks: number[] = [], private replay = false) {}
  pick(n: number) {
    if (n <= 0) throw new Error("leere Auswahl");
    if (this.replay) {
      const v = this.picks[this.i++];
      if (v === undefined || v >= n) throw new Error("ungültige ID");
      return v;
    }
    const v = Math.floor(Math.random() * n);
    this.picks.push(v);
    return v;
  }
  of<T>(arr: T[]) {
    return arr[this.pick(arr.length)];
  }
}

type Out = Omit<PoolItem, "id" | "level" | "translation"> & { translation?: PoolItem["translation"] };
type Template = { key: string; level: Level; make: (p: Picker) => Out };

const ex = (es: string, de: string, en: string): L => ({ es, de, en });
const objVerbs = VERBS.filter((v) => v.obj && !v.dat);
const datVerbs = VERBS.filter((v) => v.dat);
const nounsFor = (cats?: Cat[], countable = false) => NOUNS.filter((n) => has(n, cats) && (!countable || !n.mass));
const persons = NOUNS.filter((n) => n.cats.includes("person"));
const weakNouns = NOUNS.filter((n) => n.weak);
const furniture = NOUNS.filter((n) => n.cats.includes("furniture"));
const smallThings = NOUNS.filter((n) => has(n, ["thing", "device", "text"]) && !n.cats.includes("msg") && !["Computer", "Radio"].includes(n.s));
const withAdj = NOUNS.filter((n) => ADJECTIVES.some((a) => has(n, a.cats)));
const adjsFor = (n: Noun) => ADJECTIVES.filter((a) => has(n, a.cats));

function artOptions(c: Case, kind: "def" | "indef") {
  const t = kind === "def" ? DEF : INDEF;
  return [...new Set([t.nom.m, t.nom.f, t.nom.n, t[c].m, t[c].f, t[c].n])];
}

const TEMPLATES: Template[] = [
  // ---------- A1 ----------
  {
    key: "artnom", level: "A1", make: (p) => {
      const n = p.of(withAdj); const a = p.of(adjsFor(n));
      const ans = cap(DEF.nom[n.g]);
      return { kind: "choice", topic: "Artikel", sentence: `___ ${n.s} ist ${a.base}.`, options: ["Der", "Die", "Das"], answer: ans,
        explanation: ex(`${n.s} es ${GENDER[n.g].es}: ${DEF.nom[n.g]} ${n.s}.`, `${n.s} ist ${GENDER[n.g].de}: ${DEF.nom[n.g]} ${n.s}.`, `${n.s} is ${GENDER[n.g].en}: ${DEF.nom[n.g]} ${n.s}.`) };
    },
  },
  {
    key: "defacc", level: "A1", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj));
      const ans = DEF.acc[n.g];
      return { kind: "choice", topic: "Akkusativ", sentence: `${s.de} ${v.pres[s.p]} ___ ${form(n, "acc")}.`, options: ["der", "die", "das", "den"], answer: ans,
        explanation: ex(`${v.inf} pide acusativo; ${n.s} es ${GENDER[n.g].es}: ${ans}.`, `${v.inf} braucht den Akkusativ; ${n.s} ist ${GENDER[n.g].de}: ${ans}.`, `${v.inf} takes the accusative; ${n.s} is ${GENDER[n.g].en}: ${ans}.`) };
    },
  },
  {
    key: "indefacc", level: "A1", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj, true));
      const ans = INDEF.acc[n.g];
      return { kind: "choice", topic: "Akkusativ", sentence: `${s.de} ${v.pres[s.p]} ___ ${form(n, "acc")}.`, options: ["ein", "eine", "einen"], answer: ans,
        explanation: ex(`Objeto en acusativo; ${n.s} es ${GENDER[n.g].es}: ${ans}.`, `Akkusativobjekt; ${n.s} ist ${GENDER[n.g].de}: ${ans}.`, `Accusative object; ${n.s} is ${GENDER[n.g].en}: ${ans}.`) };
    },
  },
  {
    key: "kein", level: "A1", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj));
      const ans = `k${INDEF.acc[n.g]}`;
      return { kind: "choice", topic: "Verneinung", sentence: `${s.de} ${v.pres[s.p]} heute ___ ${form(n, "acc")}.`, options: ["kein", "keine", "keinen", "nicht"], answer: ans,
        explanation: ex(`Sustantivo sin artículo definido se niega con kein; acusativo ${GENDER[n.g].es}: ${ans}.`, `Nomen ohne bestimmten Artikel verneint man mit kein; Akkusativ ${GENDER[n.g].de}: ${ans}.`, `A noun without definite article is negated with kein; accusative ${GENDER[n.g].en}: ${ans}.`) };
    },
  },
  {
    key: "praes", level: "A1", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj));
      const ans = v.pres[s.p];
      return { kind: "gap", topic: "Präsens", sentence: `${s.de} ___ ${DEF.acc[n.g]} ${form(n, "acc")}.`, hint: v.inf, answer: ans,
        explanation: ex(`${v.inf} con «${s.lower}»: ${ans}.`, `${v.inf} mit „${s.lower}“: ${ans}.`, `${v.inf} with “${s.lower}”: ${ans}.`) };
    },
  },
  {
    key: "plural", level: "A1", make: (p) => {
      const n = p.of(NOUNS.filter((x) => !x.mass));
      const num = p.of(["zwei", "drei", "vier", "fünf", "viele"]);
      return { kind: "gap", topic: "Plural", sentence: `${cap(INDEF.nom[n.g])} ${n.s}, ${num} ___`, hint: `${DEF.nom[n.g]} ${n.s}`, answer: n.pl,
        explanation: ex(`Plural de ${n.s}: die ${n.pl}.`, `Plural von ${n.s}: die ${n.pl}.`, `Plural of ${n.s}: die ${n.pl}.`) };
    },
  },
  // ---------- A2 ----------
  {
    key: "datgeben", level: "A2", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(datVerbs); const r = p.of(nounsFor(v.dat)); const o = p.of(nounsFor(v.obj, true));
      const ans = DEF.dat[r.g];
      const weak = r.weak ? ex(` (${r.s} → ${form(r, "dat")})`, ` (${r.s} → ${form(r, "dat")})`, ` (${r.s} → ${form(r, "dat")})`) : ex("", "", "");
      return { kind: "choice", topic: "Dativ", sentence: `${s.de} ${v.pres[s.p]} ___ ${form(r, "dat")} ${INDEF.acc[o.g]} ${o.s}.`, options: ["dem", "den", "der", "die"], answer: ans,
        explanation: ex(`Quien recibe va en dativo; ${r.s} es ${GENDER[r.g].es}: ${ans}${weak.es}.`, `Der Empfänger steht im Dativ; ${r.s} ist ${GENDER[r.g].de}: ${ans}${weak.de}.`, `The receiver is in the dative; ${r.s} is ${GENDER[r.g].en}: ${ans}${weak.en}.`) };
    },
  },
  {
    key: "perfpart", level: "A2", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj));
      return { kind: "gap", topic: "Perfekt", sentence: `${s.de} ${HABEN[s.p]} gestern ${DEF.acc[n.g]} ${form(n, "acc")} ___.`, hint: v.inf, answer: v.part,
        explanation: ex(`Participio de ${v.inf}: ${v.part}. Va al final de la frase.`, `Partizip II von ${v.inf}: ${v.part}. Es steht am Satzende.`, `Past participle of ${v.inf}: ${v.part}. It goes at the end.`) };
    },
  },
  {
    key: "perfaux", level: "A2", make: (p) => {
      const s = p.of(SUBJECTS);
      const motion = p.pick(2) === 0;
      if (motion) {
        const m = p.of(MOTION); const goal = p.of(m.goals);
        const ans = SEIN[s.p];
        return { kind: "choice", topic: "Perfekt mit sein", sentence: `${s.de} ___ gestern ${goal} ${m.v.part}.`, options: [HABEN[s.p], SEIN[s.p]], answer: ans,
          explanation: ex(`${m.v.inf} es un verbo de movimiento: Perfekt con sein.`, `${m.v.inf} ist ein Bewegungsverb: Perfekt mit sein.`, `${m.v.inf} is a verb of motion: perfect with sein.`) };
      }
      const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj));
      return { kind: "choice", topic: "Perfekt mit haben", sentence: `${s.de} ___ gestern ${DEF.acc[n.g]} ${form(n, "acc")} ${v.part}.`, options: [HABEN[s.p], SEIN[s.p]], answer: HABEN[s.p],
        explanation: ex(`${v.inf} tiene objeto en acusativo: Perfekt con haben.`, `${v.inf} hat ein Akkusativobjekt: Perfekt mit haben.`, `${v.inf} has an accusative object: perfect with haben.`) };
    },
  },
  {
    key: "wechseldat", level: "A2", make: (p) => {
      const t = p.of(smallThings); const prep = p.of([...PREPS]); const f = p.of(furniture.filter((x) => x.s !== "Teppich" || prep === "auf" || prep === "unter"));
      const ans = DEF.dat[f.g];
      return { kind: "choice", topic: "Wechselpräpositionen", sentence: `${cap(DEF.nom[t.g])} ${t.s} liegt ${prep} ___ ${f.s}.`, options: ["dem", "den", "der", "das"], answer: ans,
        explanation: ex(`¿Dónde? (sin movimiento) → dativo; ${f.s} es ${GENDER[f.g].es}: ${ans}.`, `Wo? (keine Bewegung) → Dativ; ${f.s} ist ${GENDER[f.g].de}: ${ans}.`, `Where? (no movement) → dative; ${f.s} is ${GENDER[f.g].en}: ${ans}.`) };
    },
  },
  {
    key: "wechselakk", level: "A2", make: (p) => {
      const s = p.of(SUBJECTS); const t = p.of(smallThings); const prep = p.of([...PREPS]); const f = p.of(furniture.filter((x) => x.s !== "Teppich" || prep === "auf" || prep === "unter"));
      const ans = DEF.acc[f.g];
      const opts = { m: ["dem", "den", "der", "das"], f: ["die", "der", "den", "dem"], n: ["das", "dem", "den", "der"] }[f.g];
      return { kind: "choice", topic: "Wechselpräpositionen", sentence: `${s.de} ${LEGEN[s.p]} ${DEF.acc[t.g]} ${t.s} ${prep} ___ ${f.s}.`, options: opts, answer: ans,
        explanation: ex(`¿A dónde? (movimiento) → acusativo; ${f.s} es ${GENDER[f.g].es}: ${ans}.`, `Wohin? (Bewegung) → Akkusativ; ${f.s} ist ${GENDER[f.g].de}: ${ans}.`, `Where to? (movement) → accusative; ${f.s} is ${GENDER[f.g].en}: ${ans}.`) };
    },
  },
  {
    key: "modal", level: "A2", make: (p) => {
      const s = p.of(SUBJECTS); const m = p.of(MODALS); const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj));
      const ans = m.f[s.p];
      return { kind: "gap", topic: "Modalverben", sentence: `${s.de} ___ heute ${DEF.acc[n.g]} ${form(n, "acc")} ${v.inf}.`, hint: m.inf, answer: ans,
        explanation: ex(`${m.inf} con «${s.lower}»: ${ans}. El otro verbo va al final en infinitivo.`, `${m.inf} mit „${s.lower}“: ${ans}. Das zweite Verb steht im Infinitiv am Ende.`, `${m.inf} with “${s.lower}”: ${ans}. The second verb goes to the end in the infinitive.`) };
    },
  },
  // ---------- B1 ----------
  {
    key: "adjdef", level: "B1", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(objVerbs.filter((x) => nounsFor(x.obj).some((y) => adjsFor(y).length))); const n = p.of(nounsFor(v.obj).filter((x) => adjsFor(x).length)); const a = p.of(adjsFor(n));
      const e = adjEnding("def", "acc", n.g); const ans = a.stem + e;
      return { kind: "gap", topic: "Adjektivendungen", sentence: `${s.de} ${v.pres[s.p]} ${DEF.acc[n.g]} ___ ${form(n, "acc")}.`, hint: a.base, answer: ans,
        explanation: ex(`Después de artículo definido, acusativo ${GENDER[n.g].es}: -${e}.`, `Nach bestimmtem Artikel, Akkusativ ${GENDER[n.g].de}: -${e}.`, `After the definite article, accusative ${GENDER[n.g].en}: -${e}.`) };
    },
  },
  {
    key: "adjindef", level: "B1", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(objVerbs.filter((x) => nounsFor(x.obj, true).some((y) => adjsFor(y).length))); const n = p.of(nounsFor(v.obj, true).filter((x) => adjsFor(x).length)); const a = p.of(adjsFor(n));
      const e = adjEnding("indef", "acc", n.g); const ans = a.stem + e;
      return { kind: "gap", topic: "Adjektivendungen", sentence: `${s.de} ${v.pres[s.p]} ${INDEF.acc[n.g]} ___ ${form(n, "acc")}.`, hint: a.base, answer: ans,
        explanation: ex(`Después de ein/eine, acusativo ${GENDER[n.g].es}: -${e}.`, `Nach ein/eine, Akkusativ ${GENDER[n.g].de}: -${e}.`, `After ein/eine, accusative ${GENDER[n.g].en}: -${e}.`) };
    },
  },
  {
    key: "adjdat", level: "B1", make: (p) => {
      const s = p.of(SUBJECTS); const n = p.of(NOUNS.filter((x) => has(x, ["vehicle", "transit"]))); const a = p.of(adjsFor(n)); const kind = p.of(["def", "indef"] as const);
      const art = (kind === "def" ? DEF : INDEF).dat[n.g]; const ans = a.stem + "en";
      return { kind: "gap", topic: "Adjektivendungen", sentence: `${s.de} ${FAHREN[s.p]} mit ${art} ___ ${n.s}.`, hint: a.base, answer: ans,
        explanation: ex(`mit pide dativo, y en dativo el adjetivo termina en -en.`, `mit steht mit Dativ; im Dativ endet das Adjektiv auf -en.`, `mit takes the dative; in the dative the adjective ends in -en.`) };
    },
  },
  {
    key: "praet", level: "B1", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj));
      const ans = v.prat[s.p];
      return { kind: "gap", topic: "Präteritum", sentence: `${s.de} ___ gestern ${DEF.acc[n.g]} ${form(n, "acc")}.`, hint: v.inf, answer: ans,
        explanation: ex(`Pretérito (Präteritum) de ${v.inf} con «${s.lower}»: ${ans}.`, `Präteritum von ${v.inf} mit „${s.lower}“: ${ans}.`, `Simple past of ${v.inf} with “${s.lower}”: ${ans}.`) };
    },
  },
  {
    key: "praetsein", level: "B1", make: (p) => {
      const s = p.of(SUBJECTS); const adj = p.of(["müde", "krank", "glücklich", "nervös", "zu Hause", "im Büro", "sehr beschäftigt"]);
      const ans = WAR[s.p];
      return { kind: "gap", topic: "Präteritum", sentence: `${s.de} ___ gestern ${adj}.`, hint: "sein", answer: ans,
        explanation: ex(`Pretérito de sein con «${s.lower}»: ${ans}.`, `Präteritum von sein mit „${s.lower}“: ${ans}.`, `Simple past of sein with “${s.lower}”: ${ans}.`) };
    },
  },
  {
    key: "nebensatz", level: "B1", make: (p) => {
      const conj = p.of([
        { c: "weil", mains: ["Ich bin froh,", "Monica lacht,", "Das ist super,"] },
        { c: "dass", mains: ["Ich glaube,", "Monica sagt,", "Es ist schön,"] },
      ]);
      const main = p.of(conj.mains); const s = p.of(SUBJECTS); const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj));
      const parts = [main, conj.c, s.lower, `${DEF.acc[n.g]} ${form(n, "acc")}`, `${v.pres[s.p]}.`];
      const order = [3, 1, 4, 0, 2].map((i) => parts[i]);
      return { kind: "order", topic: "Nebensätze", sentence: "", options: order, answer: parts.join(" "),
        explanation: ex(`En la oración con ${conj.c}, el verbo conjugado va al final.`, `Im Nebensatz mit ${conj.c} steht das konjugierte Verb am Ende.`, `In a ${conj.c} clause, the conjugated verb goes to the end.`) };
    },
  },
  // ---------- B2 ----------
  {
    key: "relakk", level: "B2", make: (p) => {
      const v = p.of(objVerbs); const n = p.of(nounsFor(v.obj)); const s = p.of(SUBJECTS);
      const ans = DEF.acc[n.g];
      return { kind: "choice", topic: "Relativsätze", sentence: `Das ist ${DEF.nom[n.g]} ${n.s}, ___ ${s.lower} gestern ${v.part} ${HABEN[s.p]}.`, options: ["der", "den", "dem", "die", "das"], answer: ans,
        explanation: ex(`En la relativa, ${v.inf} pide acusativo; ${n.s} es ${GENDER[n.g].es}: ${ans}.`, `Im Relativsatz braucht ${v.inf} den Akkusativ; ${n.s} ist ${GENDER[n.g].de}: ${ans}.`, `In the relative clause, ${v.inf} takes the accusative; ${n.s} is ${GENDER[n.g].en}: ${ans}.`) };
    },
  },
  {
    key: "reldat", level: "B2", make: (p) => {
      const v = p.of(datVerbs); const r = p.of(nounsFor(v.dat).filter((x) => x.cats.includes("person"))); const s = p.of(SUBJECTS); const o = p.of(nounsFor(v.obj, true));
      const ans = DEF.dat[r.g];
      return { kind: "choice", topic: "Relativsätze", sentence: `Das ist ${DEF.nom[r.g]} ${r.s}, ___ ${s.lower} ${INDEF.acc[o.g]} ${o.s} ${v.part} ${HABEN[s.p]}.`, options: ["der", "den", "dem", "die", "das"], answer: ans,
        explanation: ex(`Quien recibe va en dativo; ${r.s} es ${GENDER[r.g].es}: ${ans}.`, `Der Empfänger steht im Dativ; ${r.s} ist ${GENDER[r.g].de}: ${ans}.`, `The receiver is in the dative; ${r.s} is ${GENDER[r.g].en}: ${ans}.`) };
    },
  },
  {
    key: "relnom", level: "B2", make: (p) => {
      const r = p.of(persons); const rest = p.of(["neben uns wohnt", "hier arbeitet", "jeden Tag joggt", "sehr gut kocht", "Spanisch spricht", "immer pünktlich ist"]);
      const ans = DEF.nom[r.g];
      return { kind: "choice", topic: "Relativsätze", sentence: `Das ist ${DEF.nom[r.g]} ${r.s}, ___ ${rest}.`, options: ["der", "den", "dem", "die", "das"], answer: ans,
        explanation: ex(`El pronombre es sujeto de la relativa → nominativo; ${r.s} es ${GENDER[r.g].es}: ${ans}.`, `Das Pronomen ist Subjekt im Relativsatz → Nominativ: ${ans}.`, `The pronoun is the subject of the relative clause → nominative: ${ans}.`) };
    },
  },
  {
    key: "genitiv", level: "B2", make: (p) => {
      const t = p.of(NOUNS.filter((x) => has(x, ["vehicle", "animal", "clothing", "device", "thing"]))); const r = p.of(persons);
      const ans = DEF.gen[r.g];
      return { kind: "choice", topic: "Genitiv", sentence: `Das ist ${DEF.nom[t.g]} ${t.s} ___ ${form(r, "gen")}.`, options: ["des", "der", "dem", "den"], answer: ans,
        explanation: ex(`Posesión con genitivo; ${r.s} es ${GENDER[r.g].es}: ${ans} ${form(r, "gen")}.`, `Besitz im Genitiv; ${r.s} ist ${GENDER[r.g].de}: ${ans} ${form(r, "gen")}.`, `Possession with the genitive; ${r.s} is ${GENDER[r.g].en}: ${ans} ${form(r, "gen")}.`) };
    },
  },
  {
    key: "passiv", level: "B2", make: (p) => {
      const v = p.of(VERBS.filter((x) => x.passive)); const n = p.of(nounsFor(v.obj));
      const when = p.of(["heute", "morgen", "jetzt", "gerade"]);
      return { kind: "gap", topic: "Passiv", sentence: `${cap(DEF.nom[n.g])} ${n.s} wird ${when} ___.`, hint: v.inf, answer: v.part,
        explanation: ex(`Voz pasiva: werden + participio (${v.part}).`, `Passiv: werden + Partizip II (${v.part}).`, `Passive: werden + past participle (${v.part}).`) };
    },
  },
  {
    key: "ndekl", level: "B2", make: (p) => {
      const s = p.of(SUBJECTS); const v = p.of(objVerbs.filter((x) => x.obj!.includes("person"))); const n = p.of(weakNouns);
      const ans = form(n, "acc");
      return { kind: "gap", topic: "n-Deklination", sentence: `${s.de} ${v.pres[s.p]} ${DEF.acc[n.g]} ___.`, hint: `der ${n.s}`, answer: ans,
        explanation: ex(`${n.s} es de la declinación n: fuera del nominativo lleva -n/-en: ${ans}.`, `${n.s} gehört zur n-Deklination: außer im Nominativ mit -(e)n: ${ans}.`, `${n.s} is a weak noun: outside the nominative it takes -(e)n: ${ans}.`) };
    },
  },
  {
    key: "konj2", level: "B2", make: (p) => {
      const s = p.of(SUBJECTS); const n = p.of(NOUNS.filter((x) => has(x, ["vehicle", "device", "furniture"]))); const what = p.of(["mehr Geld", "mehr Zeit", "einen Job in Berlin"]);
      const gapWuerde = p.pick(2) === 0;
      const ans = gapWuerde ? WUERDE[s.p] : HAETTE[s.p];
      const sentence = gapWuerde
        ? `Wenn ${s.lower} ${what} ${HAETTE[s.p]}, ___ ${s.pron} ${INDEF.acc[n.g]} ${n.s} kaufen.`
        : `Wenn ${s.lower} ${what} ___, ${WUERDE[s.p]} ${s.pron} ${INDEF.acc[n.g]} ${n.s} kaufen.`;
      return { kind: "gap", topic: "Konjunktiv II", sentence, hint: gapWuerde ? "werden" : "haben", answer: ans,
        explanation: ex(`Condición irreal: hätte + würde … + infinitivo. Con «${s.lower}»: ${ans}.`, `Irreale Bedingung: hätte … würde + Infinitiv. Mit „${s.lower}“: ${ans}.`, `Unreal condition: hätte … würde + infinitive. With “${s.lower}”: ${ans}.`) };
    },
  },
];

const BY_KEY = new Map(TEMPLATES.map((t) => [t.key, t]));

/** Muster eines Niveaus (C1 und C2 haben keine; dort gibt es nur handgeschriebene Übungen). */
export function templatesFor(level: Level) {
  return TEMPLATES.filter((t) => t.level === level);
}

function finish(t: Template, picks: number[], o: Out): PoolItem {
  return { ...o, translation: o.translation ?? { es: "", en: "" }, id: `g-${t.key}-${picks.join(".")}`, level: t.level };
}

/** Neue zufällige Übung aus einem Muster. */
export function generate(t: Template): PoolItem {
  const p = new Picker();
  const o = t.make(p);
  return finish(t, p.picks, o);
}

/** Stellt eine Übung aus ihrer ID wieder her (oder null). */
export function fromId(id: string): PoolItem | null {
  const m = /^g-([a-z0-9]+)-([\d.]+)$/.exec(id);
  const t = m && BY_KEY.get(m[1]);
  if (!m || !t) return null;
  const picks = m[2].split(".").map(Number);
  try {
    const p = new Picker(picks, true);
    const o = t.make(p);
    return p.i === picks.length ? finish(t, picks, o) : null;
  } catch {
    return null;
  }
}

export { TEMPLATES };
