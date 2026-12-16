/**
 * Grammatikportal: feste, von Monica geprüfte Seiten (Entwürfe, bis sie freigegeben sind).
 * Markierungen in deutschen Beispielen:
 *   [m:..] maskulin (blau)  [f:..] feminin (koralle)  [n:..] neutral (mint)
 *   [p:..] Plural (lila)    [v:..] Verb oder Endung (gelb)
 */
export type L = { es: string; de: string; en: string };
export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type GrammarTopic = {
  slug: string;
  level: Level;
  title: L;
  summary: L;
  rule: L;
  table?: { head: string[]; rows: string[][] };
  examples: { de: string; note: L }[];
  tip: L;
};

export const grammarTopics: GrammarTopic[] = [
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
      { de: "[m:Der] Hund heißt Max.", note: { es: "Hund es masculino.", de: "Hund ist maskulin.", en: "Hund is masculine." } },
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
];

export function getTopic(slug: string) {
  return grammarTopics.find((t) => t.slug === slug);
}
