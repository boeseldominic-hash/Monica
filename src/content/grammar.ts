/**
 * Grammatikportal: feste, von Monica geprüfte Seiten (Entwürfe, bis sie freigegeben sind).
 * Markierungen in deutschen Beispielen:
 *   [m:..] maskulin (blau)  [f:..] feminin (koralle)  [n:..] neutral (mint)
 *   [p:..] Plural (lila)    [v:..] Verb oder Endung (gelb)
 */
import { LESSONS } from "./grammar-lessons";
import { EXTRA_TOPICS } from "./grammar-extra";
import { MORE_TOPICS } from "./grammar-more";

export type L = { es: string; de: string; en: string };
export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type GrammarCategory = "nomen" | "verben" | "satz" | "adjektive" | "praepositionen" | "pronomen" | "stil";
export const CATEGORIES: GrammarCategory[] = ["nomen", "verben", "pronomen", "adjektive", "praepositionen", "satz", "stil"];

/** Milly erklärt: Was ist das? Wie bildet man es? Typischer Fehler, Mini-Test. */
export type GrammarLesson = {
  category: GrammarCategory;
  what: L;
  steps: L[];
  mistake?: { wrong: string; right: string; why: L };
  quiz: { q: string; options: string[]; answer: string; why: L }[];
};

export type GrammarTopic = Partial<GrammarLesson> & {
  slug: string;
  level: Level;
  title: L;
  summary: L;
  rule: L;
  table?: { head: string[]; rows: string[][] };
  examples: { de: string; note: L }[];
  tip: L;
};

const BASE_TOPICS: GrammarTopic[] = [
  {
    slug: "artikel",
    level: "A1",
    title: { es: "Artículos: der, die, das", de: "Artikel: der, die, das", en: "Articles: der, die, das" },
    summary: {
      es: "En alemán hay tres géneros. Cada sustantivo tiene su artículo.",
      de: "Im Deutschen gibt es drei Geschlechter. Jedes Nomen hat seinen Artikel.",
      en: "German has three genders. Every noun has its own article.",
    },
    rule: {
      es: "Masculino lleva der, femenino lleva die y neutro lleva das. En plural siempre es die. El género no siempre coincide con el español: el sol es die Sonne y la luna es der Mond. Por eso aprende cada palabra junto con su artículo.",
      de: "Maskulin hat der, feminin hat die und neutral hat das. Im Plural steht immer die. Das Geschlecht passt oft nicht zum Spanischen: el sol ist die Sonne, la luna ist der Mond. Lerne deshalb jedes Wort zusammen mit seinem Artikel.",
      en: "Masculine takes der, feminine takes die and neuter takes das. The plural is always die. Gender often differs from Spanish: el sol is die Sonne and la luna is der Mond. So learn every word together with its article.",
    },
    table: {
      head: ["", "der", "die", "das", "Plural"],
      rows: [
        ["Nominativ", "[m:der] Hund", "[f:die] Katze", "[n:das] Buch", "[p:die] Bücher"],
        ["ein / eine", "[m:ein] Hund", "[f:eine] Katze", "[n:ein] Buch", "– Bücher"],
      ],
    },
    examples: [
      { de: "[m:Der] Hund heißt Milly.", note: { es: "Hund es masculino.", de: "Hund ist maskulin.", en: "Hund is masculine." } },
      { de: "[f:Die] Sonne scheint.", note: { es: "Sonne es femenino (en español: el sol).", de: "Sonne ist feminin (spanisch: el sol).", en: "Sonne is feminine (Spanish: el sol)." } },
      { de: "[n:Das] Mädchen lacht.", note: { es: "Las palabras en -chen siempre son das.", de: "Wörter auf -chen sind immer das.", en: "Words ending in -chen are always das." } },
      { de: "[p:Die] Kinder spielen.", note: { es: "En plural siempre die.", de: "Im Plural immer die.", en: "Plural is always die." } },
    ],
    tip: {
      es: "Terminaciones que ayudan: -ung, -heit, -keit, -schaft y -tion son die. -chen y -lein son das. Días, meses y estaciones son der.",
      de: "Hilfreiche Endungen: -ung, -heit, -keit, -schaft und -tion sind die. -chen und -lein sind das. Tage, Monate und Jahreszeiten sind der.",
      en: "Helpful endings: -ung, -heit, -keit, -schaft and -tion are die. -chen and -lein are das. Days, months and seasons are der.",
    },
  },
  {
    slug: "praesens",
    level: "A1",
    title: { es: "Verbos en presente", de: "Verben im Präsens", en: "Verbs in the present tense" },
    summary: {
      es: "Cómo conjugar verbos regulares en presente.",
      de: "So konjugierst du regelmäßige Verben im Präsens.",
      en: "How to conjugate regular verbs in the present tense.",
    },
    rule: {
      es: "Quita -en del infinitivo (lernen → lern-) y agrega la terminación de cada persona. A diferencia del español, siempre necesitas el pronombre: no se dice „lerne Deutsch“, sino „ich lerne Deutsch“.",
      de: "Nimm -en vom Infinitiv weg (lernen → lern-) und hänge die Endung der Person an. Anders als im Spanischen brauchst du immer das Pronomen: nicht „lerne Deutsch“, sondern „ich lerne Deutsch“.",
      en: "Drop -en from the infinitive (lernen → lern-) and add the ending for each person. Unlike Spanish, you always need the pronoun: not “lerne Deutsch” but “ich lerne Deutsch”.",
    },
    table: {
      head: ["", "lernen", "wohnen", "arbeiten"],
      rows: [
        ["ich", "lern[v:e]", "wohn[v:e]", "arbeit[v:e]"],
        ["du", "lern[v:st]", "wohn[v:st]", "arbeit[v:est]"],
        ["er / sie / es", "lern[v:t]", "wohn[v:t]", "arbeit[v:et]"],
        ["wir", "lern[v:en]", "wohn[v:en]", "arbeit[v:en]"],
        ["ihr", "lern[v:t]", "wohn[v:t]", "arbeit[v:et]"],
        ["sie / Sie", "lern[v:en]", "wohn[v:en]", "arbeit[v:en]"],
      ],
    },
    examples: [
      { de: "Ich [v:lerne] Deutsch.", note: { es: "ich → -e", de: "ich → -e", en: "ich → -e" } },
      { de: "Du [v:wohnst] in Mexiko.", note: { es: "du → -st", de: "du → -st", en: "du → -st" } },
      { de: "Sie [v:arbeitet] in Berlin.", note: { es: "Raíz en -t: se agrega una e.", de: "Stamm auf -t: ein e kommt dazu.", en: "Stem ending in -t: add an extra e." } },
      { de: "Du [v:fährst] nach Hause.", note: { es: "Algunos verbos cambian la vocal: fahren → du fährst.", de: "Manche Verben ändern den Vokal: fahren → du fährst.", en: "Some verbs change their vowel: fahren → du fährst." } },
    ],
    tip: {
      es: "sein y haben son irregulares: ich bin, du bist, er ist / ich habe, du hast, er hat. Apréndelos primero.",
      de: "sein und haben sind unregelmäßig: ich bin, du bist, er ist / ich habe, du hast, er hat. Lerne sie zuerst.",
      en: "sein and haben are irregular: ich bin, du bist, er ist / ich habe, du hast, er hat. Learn them first.",
    },
  },
  {
    slug: "akkusativ",
    level: "A1",
    title: { es: "El acusativo", de: "Der Akkusativ", en: "The accusative" },
    summary: {
      es: "El objeto directo: ¿a quién o qué?",
      de: "Das direkte Objekt: wen oder was?",
      en: "The direct object: whom or what?",
    },
    rule: {
      es: "El objeto directo va en acusativo. Pregunta: ¿wen oder was? La buena noticia: solo cambia el masculino. der se vuelve den y ein se vuelve einen. Femenino, neutro y plural no cambian.",
      de: "Das direkte Objekt steht im Akkusativ. Frage: Wen oder was? Die gute Nachricht: Nur maskulin ändert sich. der wird zu den, ein wird zu einen. Feminin, neutral und Plural bleiben gleich.",
      en: "The direct object takes the accusative. Ask: wen oder was? The good news: only masculine changes. der becomes den and ein becomes einen. Feminine, neuter and plural stay the same.",
    },
    table: {
      head: ["", "maskulin", "feminin", "neutral", "Plural"],
      rows: [
        ["Nominativ", "[m:der] / [m:ein]", "[f:die] / [f:eine]", "[n:das] / [n:ein]", "[p:die]"],
        ["Akkusativ", "[m:den] / [m:einen]", "[f:die] / [f:eine]", "[n:das] / [n:ein]", "[p:die]"],
      ],
    },
    examples: [
      { de: "Ich habe [m:einen] Hund.", note: { es: "haben siempre lleva acusativo.", de: "haben steht immer mit Akkusativ.", en: "haben always takes the accusative." } },
      { de: "Wir sehen [m:den] Mann.", note: { es: "¿A quién vemos? Al hombre: den Mann.", de: "Wen sehen wir? Den Mann.", en: "Whom do we see? The man: den Mann." } },
      { de: "Sie kauft [f:die] Tasche.", note: { es: "Femenino: no cambia.", de: "Feminin: keine Änderung.", en: "Feminine: no change." } },
      { de: "Es gibt [m:einen] Park hier.", note: { es: "es gibt (hay) siempre lleva acusativo.", de: "es gibt steht immer mit Akkusativ.", en: "es gibt (there is) always takes the accusative." } },
    ],
    tip: {
      es: "En español decimos „veo a Juan“. En alemán no hay „a“: el artículo den hace ese trabajo.",
      de: "Im Spanischen sagt man „veo a Juan“. Im Deutschen gibt es kein „a“: Der Artikel den übernimmt diese Aufgabe.",
      en: "In Spanish you say “veo a Juan”. German has no “a”: the article den does that job.",
    },
  },
  {
    slug: "dativ",
    level: "A2",
    title: { es: "El dativo", de: "Der Dativ", en: "The dative" },
    summary: {
      es: "El objeto indirecto: ¿a quién?",
      de: "Das indirekte Objekt: wem?",
      en: "The indirect object: to whom?",
    },
    rule: {
      es: "El objeto indirecto (la persona que recibe algo) va en dativo. Pregunta: ¿wem? También algunas preposiciones y verbos piden siempre dativo. En plural, el sustantivo recibe además una -n.",
      de: "Das indirekte Objekt (die Person, die etwas bekommt) steht im Dativ. Frage: Wem? Auch manche Präpositionen und Verben verlangen immer den Dativ. Im Plural bekommt das Nomen zusätzlich ein -n.",
      en: "The indirect object (the person receiving something) takes the dative. Ask: wem? Some prepositions and verbs always take the dative too. In the plural the noun also gets an extra -n.",
    },
    table: {
      head: ["", "maskulin", "feminin", "neutral", "Plural"],
      rows: [
        ["Dativ", "[m:dem] / [m:einem]", "[f:der] / [f:einer]", "[n:dem] / [n:einem]", "[p:den] …[p:n]"],
      ],
    },
    examples: [
      { de: "Ich gebe [m:dem] Hund einen Knochen.", note: { es: "¿A quién le doy? Al perro: dativo.", de: "Wem gebe ich? Dem Hund: Dativ.", en: "To whom? The dog: dative." } },
      { de: "Ich helfe [f:der] Frau.", note: { es: "helfen siempre lleva dativo.", de: "helfen steht immer mit Dativ.", en: "helfen always takes the dative." } },
      { de: "Wir fahren mit [n:dem] Auto.", note: { es: "mit siempre lleva dativo.", de: "mit steht immer mit Dativ.", en: "mit always takes the dative." } },
      { de: "Sie spielt mit [p:den] Kinder[p:n].", note: { es: "Plural: den + sustantivo con -n.", de: "Plural: den + Nomen mit -n.", en: "Plural: den + noun with -n." } },
    ],
    tip: {
      es: "Preposiciones con dativo: aus, bei, mit, nach, seit, von, zu. Verbos con dativo: helfen, danken, gefallen, gehören, antworten.",
      de: "Präpositionen mit Dativ: aus, bei, mit, nach, seit, von, zu. Verben mit Dativ: helfen, danken, gefallen, gehören, antworten.",
      en: "Dative prepositions: aus, bei, mit, nach, seit, von, zu. Dative verbs: helfen, danken, gefallen, gehören, antworten.",
    },
  },
  {
    slug: "perfekt",
    level: "A2",
    title: { es: "El Perfekt", de: "Das Perfekt", en: "The Perfekt" },
    summary: {
      es: "El pasado que más se usa al hablar.",
      de: "Die Vergangenheit, die man beim Sprechen am meisten benutzt.",
      en: "The past tense used most in speech.",
    },
    rule: {
      es: "haben o sein en la posición 2, y el participio (Partizip II) al final de la oración. Casi todos los verbos usan haben. Los verbos de movimiento o cambio de estado (gehen, fahren, kommen, aufstehen) usan sein.",
      de: "haben oder sein an Position 2, das Partizip II am Satzende. Fast alle Verben benutzen haben. Verben der Bewegung oder Zustandsänderung (gehen, fahren, kommen, aufstehen) benutzen sein.",
      en: "haben or sein in position 2, and the past participle (Partizip II) at the end. Almost all verbs use haben. Verbs of movement or change of state (gehen, fahren, kommen, aufstehen) use sein.",
    },
    table: {
      head: ["Infinitiv", "Partizip II", "Hilfsverb"],
      rows: [
        ["lernen", "[v:ge]lern[v:t]", "haben"],
        ["lesen", "[v:ge]les[v:en]", "haben"],
        ["fahren", "[v:ge]fahr[v:en]", "sein"],
        ["aufstehen", "auf[v:ge]stand[v:en]", "sein"],
        ["studieren", "studier[v:t]", "haben"],
      ],
    },
    examples: [
      { de: "Ich [v:habe] Deutsch [v:gelernt].", note: { es: "Verbo regular: ge- + raíz + -t.", de: "Regelmäßig: ge- + Stamm + -t.", en: "Regular: ge- + stem + -t." } },
      { de: "Sie [v:hat] ein Buch [v:gelesen].", note: { es: "Verbo irregular: termina en -en.", de: "Unregelmäßig: endet auf -en.", en: "Irregular: ends in -en." } },
      { de: "Wir [v:sind] nach Berlin [v:gefahren].", note: { es: "Movimiento: sein.", de: "Bewegung: sein.", en: "Movement: sein." } },
      { de: "Er [v:hat] Medizin [v:studiert].", note: { es: "Verbos en -ieren: sin ge-.", de: "Verben auf -ieren: ohne ge-.", en: "Verbs ending in -ieren: no ge-." } },
    ],
    tip: {
      es: "Piensa en el Perfekt como un sándwich: el verbo auxiliar y el participio son el pan, todo lo demás va en medio.",
      de: "Stell dir das Perfekt wie ein Sandwich vor: Hilfsverb und Partizip sind das Brot, alles andere liegt dazwischen.",
      en: "Think of the Perfekt as a sandwich: the helper verb and the participle are the bread, everything else goes in between.",
    },
  },
  {
    slug: "modalverben",
    level: "A2",
    title: { es: "Verbos modales", de: "Modalverben", en: "Modal verbs" },
    summary: {
      es: "Poder, deber, querer: können, müssen, wollen y más.",
      de: "Können, müssen, wollen und ihre Freunde.",
      en: "Can, must, want: können, müssen, wollen and friends.",
    },
    rule: {
      es: "El verbo modal va en la posición 2 y se conjuga. El segundo verbo va al final, en infinitivo. Ojo: ich y er/sie/es tienen la misma forma y no llevan terminación.",
      de: "Das Modalverb steht an Position 2 und wird konjugiert. Das zweite Verb steht im Infinitiv am Satzende. Achtung: ich und er/sie/es haben dieselbe Form ohne Endung.",
      en: "The modal verb goes in position 2 and is conjugated. The second verb goes to the end in the infinitive. Note: ich and er/sie/es share the same form, with no ending.",
    },
    table: {
      head: ["", "können", "müssen", "wollen", "dürfen", "möchten"],
      rows: [
        ["ich", "kann", "muss", "will", "darf", "möchte"],
        ["du", "kannst", "musst", "willst", "darfst", "möchtest"],
        ["er / sie / es", "kann", "muss", "will", "darf", "möchte"],
        ["wir", "können", "müssen", "wollen", "dürfen", "möchten"],
      ],
    },
    examples: [
      { de: "Ich [v:kann] gut [v:schwimmen].", note: { es: "können = poder, saber hacer algo.", de: "können = Fähigkeit oder Möglichkeit.", en: "können = ability or possibility." } },
      { de: "Du [v:musst] heute [v:arbeiten].", note: { es: "müssen = tener que.", de: "müssen = Pflicht.", en: "müssen = have to." } },
      { de: "Hier [v:darf] man nicht [v:rauchen].", note: { es: "dürfen = tener permiso.", de: "dürfen = Erlaubnis.", en: "dürfen = be allowed to." } },
      { de: "Wir [v:möchten] einen Kaffee [v:bestellen].", note: { es: "möchten = quisiera (cortés).", de: "möchten = höflicher Wunsch.", en: "möchten = would like (polite)." } },
    ],
    tip: {
      es: "Cuidado: „ich will“ significa „quiero“, no „voy a“. Y „du musst nicht“ significa „no tienes que“, no „no debes“.",
      de: "Vorsicht: „ich will“ heißt „quiero“, nicht „voy a“. Und „du musst nicht“ heißt „no tienes que“, nicht „no debes“.",
      en: "Careful: “ich will” means “I want”, not “I will”. And “du musst nicht” means “you don't have to”, not “you must not”.",
    },
  },
  {
    slug: "wechselpraepositionen",
    level: "A2",
    title: { es: "Preposiciones de dos vías", de: "Wechselpräpositionen", en: "Two-way prepositions" },
    summary: {
      es: "¿Dónde? o ¿a dónde? Dativo o acusativo.",
      de: "Wo? oder wohin? Dativ oder Akkusativ.",
      en: "Where? or where to? Dative or accusative.",
    },
    rule: {
      es: "Nueve preposiciones pueden llevar dativo o acusativo: an, auf, hinter, in, neben, über, unter, vor, zwischen. Si hay posición (¿wo?), usa dativo. Si hay movimiento hacia un lugar (¿wohin?), usa acusativo.",
      de: "Neun Präpositionen können Dativ oder Akkusativ haben: an, auf, hinter, in, neben, über, unter, vor, zwischen. Bei einer Position (Wo?) steht Dativ. Bei einer Bewegung zu einem Ziel (Wohin?) steht Akkusativ.",
      en: "Nine prepositions can take either dative or accusative: an, auf, hinter, in, neben, über, unter, vor, zwischen. For a position (wo?) use the dative. For movement to a place (wohin?) use the accusative.",
    },
    table: {
      head: ["", "Wo? → Dativ", "Wohin? → Akkusativ"],
      rows: [
        ["auf", "auf [m:dem] Tisch", "auf [m:den] Tisch"],
        ["in", "in [f:der] Küche", "in [f:die] Küche"],
        ["in + das", "[n:im] Kino", "[n:ins] Kino"],
      ],
    },
    examples: [
      { de: "Das Buch liegt auf [m:dem] Tisch.", note: { es: "¿Dónde está? Posición: dativo.", de: "Wo liegt es? Position: Dativ.", en: "Where is it? Position: dative." } },
      { de: "Ich lege das Buch auf [m:den] Tisch.", note: { es: "¿A dónde lo pongo? Movimiento: acusativo.", de: "Wohin lege ich es? Bewegung: Akkusativ.", en: "Where to? Movement: accusative." } },
      { de: "Wir sind [n:im] Kino.", note: { es: "in + dem = im.", de: "in + dem = im.", en: "in + dem = im." } },
      { de: "Wir gehen [n:ins] Kino.", note: { es: "in + das = ins.", de: "in + das = ins.", en: "in + das = ins." } },
    ],
    tip: {
      es: "Verbos de posición (liegen, stehen, sitzen, hängen) van con dativo. Sus parejas de movimiento (legen, stellen, setzen, hängen) van con acusativo.",
      de: "Positionsverben (liegen, stehen, sitzen, hängen) stehen mit Dativ. Ihre Bewegungspartner (legen, stellen, setzen, hängen) mit Akkusativ.",
      en: "Position verbs (liegen, stehen, sitzen, hängen) take the dative. Their movement partners (legen, stellen, setzen, hängen) take the accusative.",
    },
  },
  {
    slug: "nebensaetze",
    level: "B1",
    title: { es: "Oraciones subordinadas", de: "Nebensätze", en: "Subordinate clauses" },
    summary: {
      es: "Con weil, dass, wenn y ob, el verbo se va al final.",
      de: "Mit weil, dass, wenn und ob geht das Verb ans Ende.",
      en: "With weil, dass, wenn and ob, the verb goes to the end.",
    },
    rule: {
      es: "Después de conjunciones como weil (porque), dass (que), wenn (cuando, si) y ob (si), el verbo conjugado va al final de la oración subordinada. Si la oración empieza con la subordinada, la principal empieza con el verbo.",
      de: "Nach Konjunktionen wie weil, dass, wenn und ob steht das konjugierte Verb am Ende des Nebensatzes. Beginnt der Satz mit dem Nebensatz, beginnt der Hauptsatz mit dem Verb.",
      en: "After conjunctions like weil (because), dass (that), wenn (when, if) and ob (whether), the conjugated verb goes to the end of the clause. If the sentence starts with the subordinate clause, the main clause starts with its verb.",
    },
    examples: [
      { de: "Ich lerne Deutsch, weil ich in Berlin arbeiten [v:möchte].", note: { es: "weil: el verbo conjugado al final.", de: "weil: konjugiertes Verb am Ende.", en: "weil: conjugated verb at the end." } },
      { de: "Ich glaube, dass das Wetter morgen schön [v:ist].", note: { es: "dass = que.", de: "dass leitet einen Inhalt ein.", en: "dass = that." } },
      { de: "Wenn ich Zeit [v:habe], [v:lese] ich viel.", note: { es: "Subordinada primero: verbo, verbo.", de: "Nebensatz zuerst: Verb, Verb.", en: "Subordinate clause first: verb, verb." } },
      { de: "Weißt du, ob Monica heute Unterricht [v:hat]?", note: { es: "ob = si (pregunta indirecta).", de: "ob leitet eine indirekte Frage ein.", en: "ob = whether (indirect question)." } },
    ],
    tip: {
      es: "„denn“ también significa „porque“, pero no mueve el verbo: „Ich lerne Deutsch, denn ich möchte in Berlin arbeiten.“",
      de: "„denn“ heißt auch „porque“, verschiebt das Verb aber nicht: „Ich lerne Deutsch, denn ich möchte in Berlin arbeiten.“",
      en: "“denn” also means “because” but doesn't move the verb: “Ich lerne Deutsch, denn ich möchte in Berlin arbeiten.”",
    },
  },
  {
    slug: "adjektivendungen",
    level: "B1",
    title: { es: "Terminaciones de adjetivos", de: "Adjektivendungen", en: "Adjective endings" },
    summary: {
      es: "Después del artículo definido: -e o -en.",
      de: "Nach dem bestimmten Artikel: -e oder -en.",
      en: "After the definite article: -e or -en.",
    },
    rule: {
      es: "Si el adjetivo va antes del sustantivo, necesita terminación. Después de der/die/das, la terminación es -e en cinco casos (nominativo singular, y acusativo femenino y neutro). En todos los demás casos es -en.",
      de: "Steht das Adjektiv vor dem Nomen, braucht es eine Endung. Nach der/die/das ist die Endung in fünf Fällen -e (Nominativ Singular sowie Akkusativ feminin und neutral). In allen anderen Fällen ist sie -en.",
      en: "An adjective before a noun needs an ending. After der/die/das the ending is -e in five spots (nominative singular, plus accusative feminine and neuter). Everywhere else it is -en.",
    },
    table: {
      head: ["", "maskulin", "feminin", "neutral", "Plural"],
      rows: [
        ["Nominativ", "der gut[v:e] Mann", "die gut[v:e] Frau", "das gut[v:e] Kind", "die gut[v:en] Kinder"],
        ["Akkusativ", "den gut[v:en] Mann", "die gut[v:e] Frau", "das gut[v:e] Kind", "die gut[v:en] Kinder"],
        ["Dativ", "dem gut[v:en] Mann", "der gut[v:en] Frau", "dem gut[v:en] Kind", "den gut[v:en] Kindern"],
      ],
    },
    examples: [
      { de: "[m:Der] neu[v:e] Lehrer ist nett.", note: { es: "Nominativo singular: -e.", de: "Nominativ Singular: -e.", en: "Nominative singular: -e." } },
      { de: "Ich trinke [m:den] heiß[v:en] Kaffee.", note: { es: "Acusativo masculino: -en.", de: "Akkusativ maskulin: -en.", en: "Accusative masculine: -en." } },
      { de: "Ich spreche mit [f:der] nett[v:en] Lehrerin.", note: { es: "Dativo: siempre -en.", de: "Dativ: immer -en.", en: "Dative: always -en." } },
      { de: "[p:Die] klein[v:en] Hunde spielen.", note: { es: "Plural: siempre -en.", de: "Plural: immer -en.", en: "Plural: always -en." } },
    ],
    tip: {
      es: "Dibuja la tabla y marca las cinco -e: forman una „L“ en la esquina superior izquierda. Todo lo demás es -en.",
      de: "Zeichne die Tabelle und markiere die fünf -e: Sie bilden ein „L“ oben links. Alles andere ist -en.",
      en: "Draw the table and mark the five -e endings: they form an “L” in the top left. Everything else is -en.",
    },
  },
  {
    slug: "konjunktiv-ii",
    level: "B2",
    title: { es: "Konjunktiv II", de: "Konjunktiv II", en: "Konjunktiv II" },
    summary: {
      es: "Deseos, consejos, cortesía e hipótesis.",
      de: "Wünsche, Ratschläge, Höflichkeit und Irreales.",
      en: "Wishes, advice, politeness and hypotheticals.",
    },
    rule: {
      es: "Para la mayoría de los verbos usa würde + infinitivo al final. Con sein, haben y los verbos modales se usa su forma propia: wäre, hätte, könnte, müsste, dürfte, sollte.",
      de: "Für die meisten Verben nimmst du würde + Infinitiv am Satzende. Bei sein, haben und den Modalverben benutzt man die eigene Form: wäre, hätte, könnte, müsste, dürfte, sollte.",
      en: "For most verbs use würde + infinitive at the end. sein, haben and the modal verbs have their own forms: wäre, hätte, könnte, müsste, dürfte, sollte.",
    },
    table: {
      head: ["", "werden", "sein", "haben", "können"],
      rows: [
        ["ich", "würde", "wäre", "hätte", "könnte"],
        ["du", "würdest", "wärst", "hättest", "könntest"],
        ["er / sie / es", "würde", "wäre", "hätte", "könnte"],
        ["wir", "würden", "wären", "hätten", "könnten"],
      ],
    },
    examples: [
      { de: "Ich [v:würde] gern nach Wien [v:reisen].", note: { es: "Deseo: würde + infinitivo.", de: "Wunsch: würde + Infinitiv.", en: "Wish: würde + infinitive." } },
      { de: "Wenn ich Zeit [v:hätte], [v:würde] ich mehr [v:lesen].", note: { es: "Hipótesis: si tuviera tiempo…", de: "Irreale Bedingung.", en: "Hypothetical: if I had time…" } },
      { de: "[v:Könnten] Sie mir bitte helfen?", note: { es: "Cortesía: ¿podría…?", de: "Höfliche Bitte.", en: "Polite request: could you…?" } },
      { de: "An deiner Stelle [v:würde] ich mehr [v:üben].", note: { es: "Consejo: yo en tu lugar…", de: "Ratschlag.", en: "Advice: if I were you…" } },
    ],
    tip: {
      es: "Es el equivalente del condicional y del subjuntivo imperfecto: „Wenn ich Zeit hätte“ = „si tuviera tiempo“.",
      de: "Er entspricht dem spanischen condicional und subjuntivo imperfecto: „Wenn ich Zeit hätte“ = „si tuviera tiempo“.",
      en: "It matches the Spanish conditional and imperfect subjunctive: “Wenn ich Zeit hätte” = “si tuviera tiempo”.",
    },
  },
  {
    slug: "passiv",
    level: "B2",
    title: { es: "La voz pasiva", de: "Das Passiv", en: "The passive voice" },
    summary: {
      es: "Cuando lo importante es la acción, no quién la hace.",
      de: "Wenn die Handlung wichtig ist, nicht wer sie macht.",
      en: "When the action matters, not who does it.",
    },
    rule: {
      es: "Se forma con werden + Partizip II al final. El objeto en acusativo de la oración activa se vuelve sujeto. Quien hace la acción se puede añadir con von + dativo, pero muchas veces se omite. En pasado se usa wurde; en Perfekt, ist … worden (¡no geworden!).",
      de: "Gebildet mit werden + Partizip II am Satzende. Das Akkusativobjekt des Aktivsatzes wird zum Subjekt. Wer handelt, kann mit von + Dativ genannt werden, fällt aber oft weg. Im Präteritum steht wurde, im Perfekt ist … worden (nicht geworden!).",
      en: "Formed with werden + Partizip II at the end. The accusative object of the active sentence becomes the subject. The doer can be added with von + dative but is often left out. Past: wurde; Perfekt: ist … worden (not geworden!).",
    },
    table: {
      head: ["Zeit", "Passiv"],
      rows: [
        ["Präsens", "Das Haus [v:wird] [v:gebaut]."],
        ["Präteritum", "Das Haus [v:wurde] [v:gebaut]."],
        ["Perfekt", "Das Haus [v:ist] [v:gebaut worden]."],
        ["mit Modalverb", "Das Haus [v:muss] [v:gebaut werden]."],
      ],
    },
    examples: [
      { de: "Hier [v:wird] Deutsch [v:gesprochen].", note: { es: "Aquí se habla alemán.", de: "Wer spricht, ist egal.", en: "German is spoken here." } },
      { de: "Der Brief [v:wurde] gestern [v:geschickt].", note: { es: "Pasado: wurde + participio.", de: "Präteritum: wurde + Partizip.", en: "Past: wurde + participle." } },
      { de: "Die Kirche [v:ist] 1890 [v:renoviert worden].", note: { es: "Perfekt: worden, sin ge-.", de: "Perfekt: worden ohne ge-.", en: "Perfekt: worden without ge-." } },
      { de: "Das Fenster [v:wurde] von Milly [v:kaputt gemacht].", note: { es: "von + dativo = por quién.", de: "von + Dativ = wer es getan hat.", en: "von + dative = by whom." } },
    ],
    tip: {
      es: "El español prefiere „se“ (se construyó la casa). Cuando en español usarías „se“ impersonal, en alemán piensa en el pasivo.",
      de: "Spanisch nimmt lieber „se“ (se construyó la casa). Wo du auf Spanisch ein unpersönliches „se“ sagen würdest, denk im Deutschen ans Passiv.",
      en: "Spanish prefers “se” (se construyó la casa). Where Spanish uses an impersonal “se”, think passive in German.",
    },
  },
  {
    slug: "relativsaetze",
    level: "B2",
    title: { es: "Oraciones de relativo", de: "Relativsätze", en: "Relative clauses" },
    summary: {
      es: "der, die, das como „que“, también con preposición.",
      de: "der, die, das als Relativpronomen, auch mit Präposition.",
      en: "der, die, das as relative pronouns, also with prepositions.",
    },
    rule: {
      es: "El pronombre relativo toma el género y número del sustantivo al que se refiere, pero el caso lo decide su función dentro de la oración de relativo. El verbo va al final. Si hay preposición, va delante del pronombre: der Freund, mit dem ich …",
      de: "Das Relativpronomen richtet sich in Genus und Numerus nach dem Bezugswort, den Kasus bestimmt aber seine Rolle im Relativsatz. Das Verb steht am Ende. Eine Präposition steht vor dem Pronomen: der Freund, mit dem ich …",
      en: "The relative pronoun takes the gender and number of the noun it refers to, but its case comes from its role inside the relative clause. The verb goes last. A preposition goes before the pronoun: der Freund, mit dem ich …",
    },
    table: {
      head: ["", "maskulin", "feminin", "neutral", "Plural"],
      rows: [
        ["Nominativ", "[m:der]", "[f:die]", "[n:das]", "[p:die]"],
        ["Akkusativ", "[m:den]", "[f:die]", "[n:das]", "[p:die]"],
        ["Dativ", "[m:dem]", "[f:der]", "[n:dem]", "[p:denen]"],
        ["Genitiv", "[m:dessen]", "[f:deren]", "[n:dessen]", "[p:deren]"],
      ],
    },
    examples: [
      { de: "Das ist der Mann, [m:den] ich gestern [v:gesehen habe].", note: { es: "den: objeto directo en la relativa.", de: "den: Akkusativobjekt im Relativsatz.", en: "den: direct object in the clause." } },
      { de: "Die Freundin, mit [f:der] ich [v:reise], kommt aus Puebla.", note: { es: "mit + dativo → der.", de: "mit + Dativ → der.", en: "mit + dative → der." } },
      { de: "Die Kinder, [p:denen] ich [v:helfe], sind sehr nett.", note: { es: "Plural dativo: denen.", de: "Dativ Plural: denen.", en: "Dative plural: denen." } },
      { de: "Alles, [v:was] du [v:sagst], stimmt.", note: { es: "Después de alles, etwas, nichts: was.", de: "Nach alles, etwas, nichts: was.", en: "After alles, etwas, nichts: was." } },
    ],
    tip: {
      es: "En español „que“ sirve para todo. En alemán pregúntate dos cosas: ¿a qué palabra se refiere? (género) y ¿qué papel tiene en la relativa? (caso).",
      de: "Im Spanischen passt „que“ immer. Im Deutschen frag dich zweimal: Worauf bezieht es sich (Genus)? Welche Rolle hat es im Relativsatz (Kasus)?",
      en: "In Spanish “que” fits everything. In German ask twice: what noun does it refer to (gender)? What role does it play in the clause (case)?",
    },
  },
  {
    slug: "genitiv",
    level: "B2",
    title: { es: "El genitivo", de: "Der Genitiv", en: "The genitive" },
    summary: {
      es: "Posesión y preposiciones como wegen, trotz y während.",
      de: "Besitz und Präpositionen wie wegen, trotz und während.",
      en: "Possession and prepositions like wegen, trotz and während.",
    },
    rule: {
      es: "El genitivo expresa pertenencia (el coche de mi padre = das Auto meines Vaters). Masculino y neutro llevan des y el sustantivo recibe -s o -es; femenino y plural llevan der. También lo piden preposiciones del lenguaje escrito: wegen, trotz, während, innerhalb, außerhalb, statt.",
      de: "Der Genitiv zeigt Zugehörigkeit (das Auto meines Vaters). Maskulin und neutral haben des, das Nomen bekommt -s oder -es; feminin und Plural haben der. Auch Präpositionen der Schriftsprache verlangen ihn: wegen, trotz, während, innerhalb, außerhalb, statt.",
      en: "The genitive shows belonging (my father's car = das Auto meines Vaters). Masculine and neuter take des and the noun adds -s or -es; feminine and plural take der. Written-language prepositions require it too: wegen, trotz, während, innerhalb, außerhalb, statt.",
    },
    table: {
      head: ["", "maskulin", "feminin", "neutral", "Plural"],
      rows: [
        ["Genitiv", "[m:des] Mann[v:es]", "[f:der] Frau", "[n:des] Kind[v:es]", "[p:der] Kinder"],
        ["ein / mein", "[m:eines] Mann[v:es]", "[f:einer] Frau", "[n:meines] Kind[v:es]", "[p:meiner] Kinder"],
      ],
    },
    examples: [
      { de: "Das ist das Auto [m:meines] Vater[v:s].", note: { es: "el coche de mi padre.", de: "Wem gehört das Auto?", en: "my father's car." } },
      { de: "Die Farbe [f:der] Tür gefällt mir.", note: { es: "Femenino: der, sin -s.", de: "Feminin: der, ohne -s.", en: "Feminine: der, no -s." } },
      { de: "Wegen [m:des] Regen[v:s] bleiben wir zu Hause.", note: { es: "wegen + genitivo (escrito).", de: "wegen + Genitiv (Schriftsprache).", en: "wegen + genitive (written)." } },
      { de: "Während [f:der] Reise habe ich viel gelernt.", note: { es: "während = durante.", de: "während + Genitiv.", en: "während = during." } },
    ],
    tip: {
      es: "Al hablar, muchos alemanes usan von + dativo (das Auto von meinem Vater) o wegen + dativo. En textos formales y exámenes, usa el genitivo.",
      de: "In der gesprochenen Sprache sagen viele von + Dativ (das Auto von meinem Vater) oder wegen + Dativ. In formellen Texten und Prüfungen nimm den Genitiv.",
      en: "In speech many Germans use von + dative (das Auto von meinem Vater) or wegen + dative. In formal texts and exams, use the genitive.",
    },
  },
  {
    slug: "zweiteilige-konnektoren",
    level: "B2",
    title: { es: "Conectores de dos partes", de: "Zweiteilige Konnektoren", en: "Two-part connectors" },
    summary: {
      es: "sowohl … als auch, weder … noch, je … desto y más.",
      de: "sowohl … als auch, weder … noch, je … desto und mehr.",
      en: "sowohl … als auch, weder … noch, je … desto and more.",
    },
    rule: {
      es: "Estos conectores unen dos ideas con dos piezas fijas. La mayoría no cambia el orden de las palabras. Excepción: je + comparativo abre una oración subordinada (verbo al final) y desto + comparativo va seguido del verbo.",
      de: "Diese Konnektoren verbinden zwei Gedanken mit zwei festen Teilen. Die meisten ändern die Wortstellung nicht. Ausnahme: je + Komparativ leitet einen Nebensatz ein (Verb am Ende), nach desto + Komparativ folgt direkt das Verb.",
      en: "These connectors join two ideas with two fixed parts. Most don't change word order. Exception: je + comparative starts a subordinate clause (verb last), and desto + comparative is followed directly by the verb.",
    },
    table: {
      head: ["Konnektor", "Bedeutung"],
      rows: [
        ["sowohl … als auch", "tanto … como / both … and"],
        ["weder … noch", "ni … ni / neither … nor"],
        ["entweder … oder", "o … o / either … or"],
        ["nicht nur … sondern auch", "no solo … sino también / not only … but also"],
        ["zwar … aber", "si bien … pero / admittedly … but"],
        ["je … desto", "cuanto más … más / the more … the more"],
      ],
    },
    examples: [
      { de: "Sie spricht [v:sowohl] Spanisch [v:als auch] Deutsch.", note: { es: "tanto español como alemán.", de: "beides.", en: "both Spanish and German." } },
      { de: "Ich habe [v:weder] Zeit [v:noch] Geld.", note: { es: "ni tiempo ni dinero.", de: "beides nicht.", en: "neither time nor money." } },
      { de: "Das Hotel ist [v:zwar] teuer, [v:aber] sehr schön.", note: { es: "Admite algo y lo contrasta.", de: "Einräumung und Gegensatz.", en: "Concedes, then contrasts." } },
      { de: "[v:Je] mehr du übst, [v:desto] besser sprichst du.", note: { es: "je … übst (al final), desto besser sprichst.", de: "je … Verb am Ende, desto … Verb direkt.", en: "je … verb last, desto … verb next." } },
    ],
    tip: {
      es: "„je … desto“ es el favorito de los exámenes B2. Practícalo con frases sobre tu vida: Je länger ich in Deutschland lebe, desto …",
      de: "„je … desto“ ist ein Liebling in B2-Prüfungen. Übe es mit Sätzen über dein Leben: Je länger ich Deutsch lerne, desto …",
      en: "“je … desto” is a B2 exam favourite. Practise with sentences about your life: Je länger ich Deutsch lerne, desto …",
    },
  },
  {
    slug: "n-deklination",
    level: "B2",
    title: { es: "Declinación n", de: "N-Deklination", en: "Weak nouns (n-declension)" },
    summary: {
      es: "Sustantivos masculinos que reciben -n o -en fuera del nominativo.",
      de: "Maskuline Nomen, die außer im Nominativ -n oder -en bekommen.",
      en: "Masculine nouns that add -n or -en outside the nominative.",
    },
    rule: {
      es: "Algunos sustantivos masculinos reciben -n o -en en acusativo, dativo y genitivo. Suelen ser personas o animales que terminan en -e (der Junge, der Kunde), palabras extranjeras en -ent, -ant, -ist, -at (der Student, der Polizist) y algunos más (der Mensch, der Herr, der Nachbar).",
      de: "Einige maskuline Nomen bekommen im Akkusativ, Dativ und Genitiv -n oder -en. Meist sind es Personen oder Tiere auf -e (der Junge, der Kunde), Fremdwörter auf -ent, -ant, -ist, -at (der Student, der Polizist) und einige mehr (der Mensch, der Herr, der Nachbar).",
      en: "Some masculine nouns add -n or -en in the accusative, dative and genitive. Usually people or animals ending in -e (der Junge, der Kunde), foreign words in -ent, -ant, -ist, -at (der Student, der Polizist) and a few others (der Mensch, der Herr, der Nachbar).",
    },
    table: {
      head: ["", "der Junge", "der Student", "der Herr"],
      rows: [
        ["Nominativ", "[m:der] Junge", "[m:der] Student", "[m:der] Herr"],
        ["Akkusativ", "[m:den] Junge[v:n]", "[m:den] Student[v:en]", "[m:den] Herr[v:n]"],
        ["Dativ", "[m:dem] Junge[v:n]", "[m:dem] Student[v:en]", "[m:dem] Herr[v:n]"],
        ["Genitiv", "[m:des] Junge[v:n]", "[m:des] Student[v:en]", "[m:des] Herr[v:n]"],
      ],
    },
    examples: [
      { de: "Ich frage [m:den] Kollege[v:n].", note: { es: "Acusativo: Kollegen.", de: "Akkusativ: Kollegen.", en: "Accusative: Kollegen." } },
      { de: "Sie hilft [m:dem] Student[v:en].", note: { es: "Dativo: Studenten.", de: "Dativ: Studenten.", en: "Dative: Studenten." } },
      { de: "Sehr geehrter [m:Herr] Müller, …", note: { es: "Nominativo en el saludo: Herr.", de: "Anrede im Nominativ: Herr.", en: "Nominative in a greeting: Herr." } },
      { de: "Das ist das Auto [m:des] Nachbar[v:n].", note: { es: "Genitivo: -n, no -s.", de: "Genitiv: -n, nicht -s.", en: "Genitive: -n, not -s." } },
    ],
    tip: {
      es: "En las cartas: „Sehr geehrter Herr …“ (nominativo), pero „Ich schreibe Herrn Müller“ (dativo). Ese -n delata a quien sabe alemán de verdad.",
      de: "In Briefen: „Sehr geehrter Herr …“ (Nominativ), aber „Ich schreibe Herrn Müller“ (Dativ). An diesem -n erkennt man gutes Deutsch.",
      en: "In letters: “Sehr geehrter Herr …” (nominative), but “Ich schreibe Herrn Müller” (dative). That -n marks really good German.",
    },
  },
  {
    slug: "nominalstil",
    level: "C1",
    title: { es: "Estilo nominal", de: "Nominalstil", en: "Nominal style" },
    summary: {
      es: "Cómo convertir oraciones en sustantivos, como en periódicos y textos académicos.",
      de: "Aus Sätzen werden Nomen: typisch für Zeitungen und Fachtexte.",
      en: "Turning clauses into nouns, as newspapers and academic texts do.",
    },
    rule: {
      es: "En textos formales, los verbos se convierten en sustantivos (einführen → die Einführung) y las conjunciones en preposiciones: weil → wegen, wenn → bei, nachdem → nach, obwohl → trotz, um … zu → zu. El sujeto pasa a genitivo o a von.",
      de: "In formellen Texten werden Verben zu Nomen (einführen → die Einführung) und Konjunktionen zu Präpositionen: weil → wegen, wenn → bei, nachdem → nach, obwohl → trotz, um … zu → zu. Das Subjekt wird zum Genitiv oder zu von.",
      en: "In formal texts verbs become nouns (einführen → die Einführung) and conjunctions become prepositions: weil → wegen, wenn → bei, nachdem → nach, obwohl → trotz, um … zu → zu. The subject turns into a genitive or a von phrase.",
    },
    table: {
      head: ["Verbalstil", "Nominalstil"],
      rows: [
        ["weil es [v:regnet]", "[v:wegen] [m:des] Regens"],
        ["wenn man Sport [v:treibt]", "[v:beim] Sporttreiben"],
        ["nachdem er [v:angekommen] war", "[v:nach] seiner Ankunft"],
        ["obwohl es kalt [v:war]", "[v:trotz] [f:der] Kälte"],
        ["um Geld zu [v:sparen]", "[v:zum] Geldsparen"],
      ],
    },
    examples: [
      { de: "Die [v:Einführung] der neuen Regeln dauerte zwei Jahre.", note: { es: "einführen → die Einführung (+ genitivo).", de: "einführen → die Einführung (+ Genitiv).", en: "einführen → die Einführung (+ genitive)." } },
      { de: "[v:Nach] Abschluss des Studiums zog sie nach Wien.", note: { es: "= Nachdem sie das Studium abgeschlossen hatte, …", de: "= Nachdem sie das Studium abgeschlossen hatte, …", en: "= Nachdem sie das Studium abgeschlossen hatte, …" } },
      { de: "[v:Wegen] der hohen Kosten wurde das Projekt gestoppt.", note: { es: "= Weil die Kosten hoch waren, …", de: "= Weil die Kosten hoch waren, …", en: "= Weil die Kosten hoch waren, …" } },
      { de: "[v:Zur] Verbesserung der Aussprache übt er täglich.", note: { es: "= Um die Aussprache zu verbessern, …", de: "= Um die Aussprache zu verbessern, …", en: "= Um die Aussprache zu verbessern, …" } },
    ],
    tip: {
      es: "El español también lo hace („la implementación de…“), pero el alemán mucho más. Al leer, vuelve a convertir el sustantivo en verbo y la frase se entiende de inmediato.",
      de: "Auch das Spanische kennt das („la implementación de…“), aber das Deutsche viel häufiger. Beim Lesen hilft es, das Nomen zurück in ein Verb zu verwandeln.",
      en: "Spanish does this too (“la implementación de…”), but German far more often. When reading, turn the noun back into a verb and the sentence becomes clear.",
    },
  },
  {
    slug: "partizipialattribute",
    level: "C1",
    title: { es: "Atributos con participio", de: "Partizipialattribute", en: "Participial attributes" },
    summary: {
      es: "Oraciones de relativo comprimidas delante del sustantivo.",
      de: "Relativsätze, verdichtet vor dem Nomen.",
      en: "Relative clauses compressed in front of the noun.",
    },
    rule: {
      es: "En vez de una oración de relativo, el alemán formal pone un participio con sus complementos entre el artículo y el sustantivo. El Partizip I (-end) es activo y simultáneo; el Partizip II es pasivo o terminado. El participio lleva terminación de adjetivo.",
      de: "Statt eines Relativsatzes setzt formelles Deutsch ein Partizip mit seinen Ergänzungen zwischen Artikel und Nomen. Partizip I (-end) ist aktiv und gleichzeitig, Partizip II passiv oder abgeschlossen. Das Partizip bekommt eine Adjektivendung.",
      en: "Instead of a relative clause, formal German puts a participle and its additions between the article and the noun. Partizip I (-end) is active and simultaneous; Partizip II is passive or completed. The participle takes an adjective ending.",
    },
    table: {
      head: ["Relativsatz", "Partizipialattribut"],
      rows: [
        ["das Kind, das [v:schläft]", "das [v:schlafende] Kind"],
        ["der Brief, der gestern [v:geschrieben] wurde", "der gestern [v:geschriebene] Brief"],
        ["die Preise, die ständig [v:steigen]", "die ständig [v:steigenden] Preise"],
      ],
    },
    examples: [
      { de: "Die [v:wachsende] Zahl der Studierenden ist ein Problem.", note: { es: "Partizip I: la cifra que crece.", de: "Partizip I: die Zahl, die wächst.", en: "Partizip I: the number that is growing." } },
      { de: "Der von Monica [v:korrigierte] Text hat keine Fehler mehr.", note: { es: "Partizip II pasivo: el texto que Monica corrigió.", de: "Partizip II passiv: der Text, den Monica korrigiert hat.", en: "Passive Partizip II: the text Monica corrected." } },
      { de: "Die im letzten Jahr [v:eröffnete] Bibliothek ist sehr beliebt.", note: { es: "Los complementos van antes del participio.", de: "Ergänzungen stehen vor dem Partizip.", en: "Additions go before the participle." } },
      { de: "Das ist eine nicht zu [v:unterschätzende] Gefahr.", note: { es: "zu + Partizip I = que no se debe subestimar.", de: "zu + Partizip I = die man nicht unterschätzen darf.", en: "zu + Partizip I = that must not be underestimated." } },
    ],
    tip: {
      es: "Lee del artículo directo al sustantivo („die … Bibliothek“) y luego lee el centro de atrás hacia adelante.",
      de: "Lies vom Artikel direkt zum Nomen („die … Bibliothek“) und dann die Mitte von hinten nach vorn.",
      en: "Read from the article straight to the noun (“die … Bibliothek”), then read the middle from back to front.",
    },
  },
  {
    slug: "konjunktiv-i",
    level: "C1",
    title: { es: "Konjunktiv I: estilo indirecto", de: "Konjunktiv I: indirekte Rede", en: "Konjunktiv I: reported speech" },
    summary: {
      es: "Así citan las noticias lo que alguien dijo.",
      de: "So geben Nachrichten wieder, was jemand gesagt hat.",
      en: "How the news reports what someone said.",
    },
    rule: {
      es: "Se forma con la raíz del infinitivo + -e: er sage, er habe, er könne. sein es irregular: er sei. Si la forma es igual al indicativo (ich habe, wir haben, sie haben), se usa el Konjunktiv II (hätten) o würde + infinitivo.",
      de: "Gebildet aus dem Infinitivstamm + -e: er sage, er habe, er könne. sein ist unregelmäßig: er sei. Ist die Form gleich wie der Indikativ (ich habe, wir haben, sie haben), nimmt man Konjunktiv II (hätten) oder würde + Infinitiv.",
      en: "Formed from the infinitive stem + -e: er sage, er habe, er könne. sein is irregular: er sei. If the form matches the indicative (ich habe, wir haben, sie haben), use Konjunktiv II (hätten) or würde + infinitive.",
    },
    table: {
      head: ["", "sein", "haben", "können", "sagen"],
      rows: [
        ["ich", "sei", "hätte", "könne", "würde sagen"],
        ["er / sie / es", "[v:sei]", "[v:habe]", "[v:könne]", "[v:sage]"],
        ["sie (Plural)", "seien", "hätten", "könnten", "würden sagen"],
      ],
    },
    examples: [
      { de: "Der Minister sagte, er [v:sei] mit dem Ergebnis zufrieden.", note: { es: "Dijo que estaba contento.", de: "Er sagte: „Ich bin zufrieden.“", en: "He said he was satisfied." } },
      { de: "Laut Polizei [v:habe] es keine Verletzten gegeben.", note: { es: "La periodista no lo afirma: lo cita.", de: "Die Zeitung behauptet es nicht selbst, sie zitiert.", en: "The paper doesn't claim it; it quotes." } },
      { de: "Sie erklärte, sie [v:könne] morgen nicht kommen.", note: { es: "können → sie könne.", de: "können → sie könne.", en: "können → sie könne." } },
      { de: "Experten meinen, die Preise [v:würden] weiter [v:steigen].", note: { es: "„sie steigen“ es igual al indicativo: würde.", de: "„sie steigen“ wäre gleich wie Indikativ: würde.", en: "“sie steigen” matches the indicative: use würde." } },
    ],
    tip: {
      es: "El Konjunktiv I marca distancia: no es un hecho, es lo que alguien dijo. Por eso lo verás sobre todo en la tercera persona y en las noticias.",
      de: "Der Konjunktiv I zeigt Distanz: Es ist keine Tatsache, sondern eine Aussage. Deshalb siehst du ihn vor allem in der 3. Person und in Nachrichten.",
      en: "Konjunktiv I signals distance: it's not a fact, it's what someone said. That's why you mainly see it in the third person and in the news.",
    },
  },
  {
    slug: "passiv-ersatzformen",
    level: "C1",
    title: { es: "Alternativas a la voz pasiva", de: "Passiv-Ersatzformen", en: "Alternatives to the passive" },
    summary: {
      es: "sich lassen, sein + zu, -bar y man.",
      de: "sich lassen, sein + zu, -bar und man.",
      en: "sich lassen, sein + zu, -bar and man.",
    },
    rule: {
      es: "Un pasivo con verbo modal (kann gelöst werden) se puede decir de forma más elegante: sich lassen + infinitivo (se puede), sein + zu + infinitivo (se puede o se debe), adjetivos en -bar o -lich (posible), o simplemente man.",
      de: "Ein Passiv mit Modalverb (kann gelöst werden) lässt sich eleganter ausdrücken: sich lassen + Infinitiv (Möglichkeit), sein + zu + Infinitiv (Möglichkeit oder Pflicht), Adjektive auf -bar oder -lich (Möglichkeit) oder einfach man.",
      en: "A passive with a modal (kann gelöst werden) can be said more elegantly: sich lassen + infinitive (can be), sein + zu + infinitive (can or must be), adjectives in -bar or -lich (possible), or simply man.",
    },
    table: {
      head: ["Passiv mit Modalverb", "Ersatzform"],
      rows: [
        ["Das Problem [v:kann gelöst werden].", "Das Problem [v:lässt sich lösen]."],
        ["Das Problem [v:kann gelöst werden].", "Das Problem [v:ist lösbar]."],
        ["Der Antrag [v:muss] bis Freitag [v:abgegeben werden].", "Der Antrag [v:ist] bis Freitag [v:abzugeben]."],
      ],
    },
    examples: [
      { de: "Die Tür [v:lässt sich] nicht [v:öffnen].", note: { es: "La puerta no se puede abrir.", de: "= Die Tür kann nicht geöffnet werden.", en: "The door can't be opened." } },
      { de: "Die Hausaufgaben [v:sind] bis Montag [v:zu erledigen].", note: { es: "Obligación: se tienen que hacer.", de: "Pflicht: müssen erledigt werden.", en: "Obligation: must be done." } },
      { de: "Seine Schrift ist kaum [v:lesbar].", note: { es: "-bar = que se puede (legible).", de: "-bar = kann man (lesen).", en: "-bar = can be (legible)." } },
      { de: "Hier [v:spricht man] Spanisch.", note: { es: "Aquí se habla español.", de: "man ersetzt das Passiv.", en: "Spanish is spoken here." } },
    ],
    tip: {
      es: "Piensa en el „se“ del español: „se puede resolver“ = lässt sich lösen, „se habla“ = man spricht.",
      de: "Denk an das spanische „se“: „se puede resolver“ = lässt sich lösen, „se habla“ = man spricht.",
      en: "Think of the Spanish “se”: “se puede resolver” = lässt sich lösen, “se habla” = man spricht.",
    },
  },
  {
    slug: "funktionsverbgefuege",
    level: "C2",
    title: { es: "Verbos funcionales", de: "Funktionsverbgefüge", en: "Light verb constructions" },
    summary: {
      es: "Combinaciones fijas como „eine Entscheidung treffen“.",
      de: "Feste Verbindungen wie „eine Entscheidung treffen“.",
      en: "Fixed combinations like “eine Entscheidung treffen”.",
    },
    rule: {
      es: "Un sustantivo y un verbo „vacío“ (bringen, kommen, stellen, treffen, üben) forman una unidad fija que reemplaza a un verbo simple. El significado está en el sustantivo. Son típicos del lenguaje oficial, periodístico y académico.",
      de: "Ein Nomen und ein bedeutungsarmes Verb (bringen, kommen, stellen, treffen, üben) bilden eine feste Einheit, die ein einfaches Verb ersetzt. Die Bedeutung steckt im Nomen. Typisch für Amts-, Zeitungs- und Fachsprache.",
      en: "A noun plus a “light” verb (bringen, kommen, stellen, treffen, üben) form a fixed unit that replaces a simple verb. The meaning sits in the noun. Typical of official, journalistic and academic language.",
    },
    table: {
      head: ["Funktionsverbgefüge", "einfaches Verb"],
      rows: [
        ["eine Entscheidung [v:treffen]", "entscheiden"],
        ["zur Verfügung [v:stellen]", "bereitstellen"],
        ["Kritik [v:üben]", "kritisieren"],
        ["zum Ausdruck [v:bringen]", "ausdrücken"],
        ["in Kraft [v:treten]", "gültig werden"],
        ["in Frage [v:kommen]", "möglich sein"],
      ],
    },
    examples: [
      { de: "Die Regierung [v:hat] eine Entscheidung [v:getroffen].", note: { es: "tomar una decisión: ¡treffen, no nehmen!", de: "= Die Regierung hat entschieden.", en: "make a decision: treffen, not machen!" } },
      { de: "Das Gesetz [v:tritt] im Januar in Kraft.", note: { es: "entrar en vigor.", de: "= wird im Januar gültig.", en: "comes into force." } },
      { de: "Die Firma [v:stellt] den Mitarbeitern Laptops zur Verfügung.", note: { es: "poner a disposición.", de: "= gibt den Mitarbeitern Laptops.", en: "provides laptops to staff." } },
      { de: "Diese Lösung [v:kommt] für uns nicht in Frage.", note: { es: "no es una opción para nosotros.", de: "= ist für uns nicht möglich.", en: "is out of the question for us." } },
    ],
    tip: {
      es: "Apréndelos como bloques, igual que en español: „tomar una decisión“ es „eine Entscheidung treffen“, nunca „nehmen“.",
      de: "Lerne sie als Block, wie im Spanischen: „tomar una decisión“ heißt „eine Entscheidung treffen“, nie „nehmen“.",
      en: "Learn them as blocks: “make a decision” is “eine Entscheidung treffen”, never “machen” or “nehmen”.",
    },
  },
  {
    slug: "modalpartikeln",
    level: "C2",
    title: { es: "Partículas modales", de: "Modalpartikeln", en: "Modal particles" },
    summary: {
      es: "doch, ja, mal, denn, halt: las palabras pequeñas que dan el tono.",
      de: "doch, ja, mal, denn, halt: kleine Wörter, die den Ton machen.",
      en: "doch, ja, mal, denn, halt: small words that set the tone.",
    },
    rule: {
      es: "Las partículas modales no cambian el contenido, sino la actitud: sorpresa, amabilidad, impaciencia o resignación. Van en el medio de la oración, sin acento, y casi nunca se traducen palabra por palabra. Hacen que tu alemán suene natural.",
      de: "Modalpartikeln ändern nicht den Inhalt, sondern die Haltung: Überraschung, Freundlichkeit, Ungeduld oder Resignation. Sie stehen unbetont im Mittelfeld und lassen sich fast nie wörtlich übersetzen. Mit ihnen klingt dein Deutsch natürlich.",
      en: "Modal particles don't change the content, only the attitude: surprise, friendliness, impatience or resignation. They sit unstressed in the middle of the sentence and almost never translate word for word. They make your German sound natural.",
    },
    table: {
      head: ["Partikel", "Wirkung", "Beispiel"],
      rows: [
        ["doch", "Aufforderung, Widerspruch", "Komm [v:doch] mit!"],
        ["mal", "macht Bitten weicher", "Kannst du [v:mal] helfen?"],
        ["ja", "Bekanntes, Überraschung", "Das ist [v:ja] toll!"],
        ["denn", "Interesse in Fragen", "Wo wohnst du [v:denn]?"],
        ["halt / eben", "es ist nun mal so", "Das ist [v:halt] so."],
        ["wohl", "Vermutung", "Er ist [v:wohl] krank."],
      ],
    },
    examples: [
      { de: "Setz dich [v:doch]!", note: { es: "¡Siéntate, anda! (invitación amable).", de: "Freundliche Einladung.", en: "Do sit down! (friendly)." } },
      { de: "Das habe ich dir [v:ja] gesagt.", note: { es: "Ya te lo había dicho (lo sabes).", de: "Das weißt du eigentlich schon.", en: "I did tell you (you know that)." } },
      { de: "Was ist [v:denn] los?", note: { es: "¿Pues qué pasa? (interés).", de: "Interesse, Anteilnahme.", en: "What's up, then? (interest)." } },
      { de: "Dann nehmen wir [v:eben] den Bus.", note: { es: "Pues tomamos el autobús, ni modo.", de: "Resignation: Es geht nicht anders.", en: "Then we'll just take the bus." } },
    ],
    tip: {
      es: "En México usamos „pues“, „ándale“ o „ni modo“ para lo mismo. „Ni modo“ es casi exactamente „halt“: „Ist halt so.“",
      de: "Im mexikanischen Spanisch übernehmen „pues“, „ándale“ oder „ni modo“ diese Rolle. „Ni modo“ ist fast genau „halt“: „Ist halt so.“",
      en: "Mexican Spanish uses “pues”, “ándale” or “ni modo” for this. “Ni modo” is almost exactly “halt”: “Ist halt so.”",
    },
  },
];

const LEVEL_ORDER: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** Alle Themen, nach Niveau sortiert, mit Millys Lektion (falls vorhanden). */
export const grammarTopics: GrammarTopic[] = [...BASE_TOPICS, ...EXTRA_TOPICS, ...MORE_TOPICS]
  .map((t) => ({ ...LESSONS[t.slug], ...t }))
  .sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level));

export function getTopic(slug: string) {
  return grammarTopics.find((t) => t.slug === slug);
}
