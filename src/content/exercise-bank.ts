/**
 * Feste Beispielübungen. Sie werden genutzt, solange kein Claude-API-Schlüssel eingerichtet ist
 * (Vorschau), und als Notfallreserve, falls die Erzeugung scheitert.
 * Entwurf: Monica sollte die Sätze prüfen.
 */
import type { Level, L } from "./grammar";
import type { Exercise } from "@/lib/exercises/types";

type BankItem = {
  id: string;
  level: Level;
  kind: "choice" | "gap" | "order";
  topic: string;
  sentence: string;
  hint?: string;
  options?: string[];
  answer: string;
  alternatives?: string[];
  explanation: L;
  translation: { es: string; en: string };
};

const BANK: BankItem[] = [
  // A1
  {
    id: "a1-1", level: "A1", kind: "choice", topic: "Artikel",
    sentence: "___ Hund heißt Milly.", options: ["Der", "Die", "Das"], answer: "Der",
    explanation: { es: "Hund es masculino: der Hund.", de: "Hund ist maskulin: der Hund.", en: "Hund is masculine: der Hund." },
    translation: { es: "El perro se llama Milly.", en: "The dog is called Milly." },
  },
  {
    id: "a1-2", level: "A1", kind: "gap", topic: "Präsens",
    sentence: "Ich ___ aus Mexiko.", hint: "kommen", answer: "komme",
    explanation: { es: "Con ich el verbo termina en -e: ich komme.", de: "Bei ich endet das Verb auf -e: ich komme.", en: "With ich the verb ends in -e: ich komme." },
    translation: { es: "Soy de México.", en: "I come from Mexico." },
  },
  {
    id: "a1-3", level: "A1", kind: "order", topic: "Wortstellung",
    sentence: "", options: ["Tacos", "gern", "esse", "Ich"], answer: "Ich esse gern Tacos.",
    alternatives: ["Tacos esse ich gern."],
    explanation: { es: "El verbo va en la posición 2: Ich esse gern Tacos.", de: "Das Verb steht auf Position 2: Ich esse gern Tacos.", en: "The verb goes in position 2: Ich esse gern Tacos." },
    translation: { es: "Me gusta comer tacos.", en: "I like eating tacos." },
  },
  {
    id: "a1-4", level: "A1", kind: "choice", topic: "Akkusativ",
    sentence: "Ich habe ___ Bruder.", options: ["ein", "einen", "einem"], answer: "einen",
    explanation: { es: "Haben pide acusativo; masculino: einen Bruder.", de: "Haben braucht den Akkusativ; maskulin: einen Bruder.", en: "Haben takes the accusative; masculine: einen Bruder." },
    translation: { es: "Tengo un hermano.", en: "I have a brother." },
  },
  {
    id: "a1-5", level: "A1", kind: "gap", topic: "sein",
    sentence: "Milly ___ sehr süß.", hint: "sein", answer: "ist",
    explanation: { es: "sein con er/sie/es: ist.", de: "sein mit er/sie/es: ist.", en: "sein with er/sie/es: ist." },
    translation: { es: "Milly es muy linda.", en: "Milly is very cute." },
  },
  {
    id: "a1-6", level: "A1", kind: "choice", topic: "W-Fragen",
    sentence: "___ wohnst du? – In Puebla.", options: ["Wer", "Wo", "Was", "Wie"], answer: "Wo",
    explanation: { es: "Wo pregunta por el lugar (¿dónde?).", de: "Wo fragt nach dem Ort.", en: "Wo asks about a place (where?)." },
    translation: { es: "¿Dónde vives? – En Puebla.", en: "Where do you live? – In Puebla." },
  },
  // A2
  {
    id: "a2-1", level: "A2", kind: "choice", topic: "Dativ",
    sentence: "Ich gebe ___ Hund einen Knochen.", options: ["den", "dem", "der"], answer: "dem",
    explanation: { es: "Quien recibe algo va en dativo: dem Hund.", de: "Wer etwas bekommt, steht im Dativ: dem Hund.", en: "The receiver goes in the dative: dem Hund." },
    translation: { es: "Le doy un hueso al perro.", en: "I give the dog a bone." },
  },
  {
    id: "a2-2", level: "A2", kind: "gap", topic: "Perfekt",
    sentence: "Gestern sind wir nach Oaxaca ___.", hint: "fahren", answer: "gefahren",
    explanation: { es: "Participio de fahren: gefahren (con sein porque es movimiento).", de: "Partizip von fahren: gefahren (mit sein, weil Bewegung).", en: "Past participle of fahren: gefahren (with sein, it's movement)." },
    translation: { es: "Ayer fuimos a Oaxaca.", en: "Yesterday we went to Oaxaca." },
  },
  {
    id: "a2-3", level: "A2", kind: "choice", topic: "Modalverben",
    sentence: "Hier ___ man nicht rauchen.", options: ["darf", "muss", "will"], answer: "darf",
    explanation: { es: "nicht dürfen = estar prohibido.", de: "nicht dürfen = es ist verboten.", en: "nicht dürfen = it is not allowed." },
    translation: { es: "Aquí no se puede fumar.", en: "You're not allowed to smoke here." },
  },
  {
    id: "a2-4", level: "A2", kind: "order", topic: "Trennbare Verben",
    sentence: "", options: ["um sieben", "Ich", "auf", "stehe"], answer: "Ich stehe um sieben auf.",
    alternatives: ["Um sieben stehe ich auf."],
    explanation: { es: "El prefijo auf- va al final de la frase.", de: "Die Vorsilbe auf- steht am Satzende.", en: "The prefix auf- goes to the end." },
    translation: { es: "Me levanto a las siete.", en: "I get up at seven." },
  },
  {
    id: "a2-5", level: "A2", kind: "choice", topic: "Wechselpräpositionen",
    sentence: "Milly liegt unter ___ Tisch.", options: ["den", "dem", "der"], answer: "dem",
    explanation: { es: "¿Dónde? (sin movimiento) → dativo: unter dem Tisch.", de: "Wo? (keine Bewegung) → Dativ: unter dem Tisch.", en: "Where? (no movement) → dative: unter dem Tisch." },
    translation: { es: "Milly está acostada debajo de la mesa.", en: "Milly is lying under the table." },
  },
  {
    id: "a2-6", level: "A2", kind: "gap", topic: "Perfekt",
    sentence: "Hast du schon ___?", hint: "essen", answer: "gegessen",
    explanation: { es: "Participio irregular de essen: gegessen.", de: "Unregelmäßiges Partizip von essen: gegessen.", en: "Irregular participle of essen: gegessen." },
    translation: { es: "¿Ya comiste?", en: "Have you eaten yet?" },
  },
  // B1
  {
    id: "b1-1", level: "B1", kind: "order", topic: "Nebensätze",
    sentence: "", options: ["arbeiten will.", "weil ich", "Ich lerne Deutsch,", "in Berlin"],
    answer: "Ich lerne Deutsch, weil ich in Berlin arbeiten will.",
    explanation: { es: "Con weil, el verbo conjugado va al final.", de: "Mit weil steht das konjugierte Verb am Ende.", en: "With weil, the conjugated verb goes to the end." },
    translation: { es: "Aprendo alemán porque quiero trabajar en Berlín.", en: "I'm learning German because I want to work in Berlin." },
  },
  {
    id: "b1-2", level: "B1", kind: "choice", topic: "Adjektivendungen",
    sentence: "Ich trinke gern einen ___ Kaffee.", options: ["starke", "starken", "starker"], answer: "starken",
    explanation: { es: "Acusativo masculino después de einen: -en.", de: "Akkusativ maskulin nach einen: -en.", en: "Accusative masculine after einen: -en." },
    translation: { es: "Me gusta tomar un café fuerte.", en: "I like drinking a strong coffee." },
  },
  {
    id: "b1-3", level: "B1", kind: "choice", topic: "Konnektoren",
    sentence: "___ es regnet, gehe ich mit Milly spazieren.", options: ["Obwohl", "Weil", "Damit"], answer: "Obwohl",
    explanation: { es: "Obwohl = aunque (contraste).", de: "Obwohl drückt einen Gegensatz aus.", en: "Obwohl = although (contrast)." },
    translation: { es: "Aunque llueve, salgo a pasear con Milly.", en: "Although it's raining, I'm walking Milly." },
  },
  {
    id: "b1-4", level: "B1", kind: "gap", topic: "Präteritum",
    sentence: "Als Kind ___ ich in Guadalajara.", hint: "wohnen", answer: "wohnte",
    explanation: { es: "Pretérito de wohnen: ich wohnte.", de: "Präteritum von wohnen: ich wohnte.", en: "Simple past of wohnen: ich wohnte." },
    translation: { es: "De niña/niño vivía en Guadalajara.", en: "As a child I lived in Guadalajara." },
  },
  {
    id: "b1-5", level: "B1", kind: "choice", topic: "Reflexivverben",
    sentence: "Ich freue ___ auf die Ferien.", options: ["mich", "mir", "sich"], answer: "mich",
    explanation: { es: "sich freuen auf: con ich → mich.", de: "sich freuen auf: bei ich → mich.", en: "sich freuen auf: with ich → mich." },
    translation: { es: "Tengo muchas ganas de las vacaciones.", en: "I'm looking forward to the holidays." },
  },
  {
    id: "b1-6", level: "B1", kind: "gap", topic: "dass-Sätze",
    sentence: "Ich glaube, ___ Monica heute Zeit hat.", answer: "dass",
    explanation: { es: "dass introduce una oración subordinada (que).", de: "dass leitet einen Nebensatz ein.", en: "dass introduces a subordinate clause (that)." },
    translation: { es: "Creo que Monica tiene tiempo hoy.", en: "I think Monica has time today." },
  },
  // B2
  {
    id: "b2-1", level: "B2", kind: "choice", topic: "Konjunktiv II",
    sentence: "Wenn ich mehr Zeit hätte, ___ ich öfter reisen.", options: ["werde", "würde", "wurde"], answer: "würde",
    explanation: { es: "Condicional irreal: würde + infinitivo.", de: "Irreale Bedingung: würde + Infinitiv.", en: "Unreal condition: würde + infinitive." },
    translation: { es: "Si tuviera más tiempo, viajaría más seguido.", en: "If I had more time, I would travel more often." },
  },
  {
    id: "b2-2", level: "B2", kind: "gap", topic: "Passiv",
    sentence: "Das Museum wurde 1964 ___.", hint: "eröffnen", answer: "eröffnet",
    explanation: { es: "Pasiva en pasado: wurde + participio.", de: "Passiv Präteritum: wurde + Partizip II.", en: "Past passive: wurde + past participle." },
    translation: { es: "El museo fue inaugurado en 1964.", en: "The museum was opened in 1964." },
  },
  {
    id: "b2-3", level: "B2", kind: "choice", topic: "Relativsätze",
    sentence: "Das ist die Lehrerin, ___ ich viel verdanke.", options: ["die", "der", "denen"], answer: "der",
    explanation: { es: "verdanken pide dativo; femenino → der.", de: "verdanken braucht den Dativ; feminin → der.", en: "verdanken takes the dative; feminine → der." },
    translation: { es: "Esa es la maestra a quien le debo mucho.", en: "That's the teacher I owe a lot to." },
  },
  {
    id: "b2-4", level: "B2", kind: "choice", topic: "Genitiv",
    sentence: "Wegen ___ Regens blieben wir zu Hause.", options: ["des", "dem", "den"], answer: "des",
    explanation: { es: "wegen pide genitivo: wegen des Regens.", de: "wegen steht mit Genitiv: wegen des Regens.", en: "wegen takes the genitive: wegen des Regens." },
    translation: { es: "Por la lluvia nos quedamos en casa.", en: "Because of the rain we stayed at home." },
  },
  {
    id: "b2-5", level: "B2", kind: "choice", topic: "Zweiteilige Konnektoren",
    sentence: "Sie spricht ___ Spanisch als auch Deutsch.", options: ["entweder", "sowohl", "weder"], answer: "sowohl",
    explanation: { es: "sowohl … als auch = tanto … como.", de: "sowohl … als auch verbindet zwei Dinge, die beide gelten.", en: "sowohl … als auch = both … and." },
    translation: { es: "Habla tanto español como alemán.", en: "She speaks both Spanish and German." },
  },
  {
    id: "b2-6", level: "B2", kind: "gap", topic: "n-Deklination",
    sentence: "Ich habe gestern mit dem ___ gesprochen.", hint: "der Kollege", answer: "Kollegen",
    explanation: { es: "Kollege es de la declinación n: dem Kollegen.", de: "Kollege gehört zur n-Deklination: dem Kollegen.", en: "Kollege is a weak noun: dem Kollegen." },
    translation: { es: "Ayer hablé con el colega.", en: "Yesterday I spoke with the colleague." },
  },
  // C1
  {
    id: "c1-1", level: "C1", kind: "choice", topic: "Nominalstil",
    sentence: "Nach ___ der Ergebnisse wurde das Projekt gestoppt.", options: ["Prüfen", "der Prüfung", "geprüft"], answer: "der Prüfung",
    explanation: { es: "Estilo nominal: prüfen → die Prüfung (nach + dativo).", de: "Nominalstil: prüfen → die Prüfung (nach + Dativ).", en: "Nominal style: prüfen → die Prüfung (nach + dative)." },
    translation: { es: "Tras revisar los resultados, se detuvo el proyecto.", en: "After the results were reviewed, the project was stopped." },
  },
  {
    id: "c1-2", level: "C1", kind: "gap", topic: "Konjunktiv I",
    sentence: "Der Minister sagte, er ___ von nichts gewusst.", hint: "haben", answer: "habe",
    explanation: { es: "Discurso indirecto: Konjunktiv I, er habe.", de: "Indirekte Rede: Konjunktiv I, er habe.", en: "Reported speech: Konjunktiv I, er habe." },
    translation: { es: "El ministro dijo que no sabía nada.", en: "The minister said he had known nothing." },
  },
  {
    id: "c1-3", level: "C1", kind: "choice", topic: "Partizipialattribute",
    sentence: "Die ___ Preise belasten viele Familien.", options: ["steigenden", "gestiegene", "steigend"], answer: "steigenden",
    explanation: { es: "Participio I como adjetivo, plural con artículo: -en.", de: "Partizip I als Adjektiv, Plural mit Artikel: -en.", en: "Present participle as adjective, plural with article: -en." },
    translation: { es: "Los precios en aumento afectan a muchas familias.", en: "Rising prices weigh on many families." },
  },
  {
    id: "c1-4", level: "C1", kind: "choice", topic: "Passiv-Ersatzformen",
    sentence: "Das Problem ist leicht zu ___.", options: ["lösen", "gelöst", "lösbar"], answer: "lösen",
    explanation: { es: "sein + zu + infinitivo = se puede/debe hacer.", de: "sein + zu + Infinitiv = man kann/muss es tun.", en: "sein + zu + infinitive = can/must be done." },
    translation: { es: "El problema es fácil de resolver.", en: "The problem is easy to solve." },
  },
  {
    id: "c1-5", level: "C1", kind: "gap", topic: "Konnektoren",
    sentence: "___ der hohen Kosten wurde das Festival nicht abgesagt.", answer: "Trotz", alternatives: ["Ungeachtet"],
    explanation: { es: "trotz + genitivo = a pesar de.", de: "trotz + Genitiv drückt einen Gegensatz aus.", en: "trotz + genitive = despite." },
    translation: { es: "A pesar de los altos costos, el festival no se canceló.", en: "Despite the high costs, the festival wasn't cancelled." },
  },
  {
    id: "c1-6", level: "C1", kind: "order", topic: "Nominalstil",
    sentence: "", options: ["Verbesserung", "zur", "Die Stadt", "der Luftqualität", "ergreift", "Maßnahmen"],
    answer: "Die Stadt ergreift Maßnahmen zur Verbesserung der Luftqualität.",
    explanation: { es: "Maßnahmen ergreifen + zur + sustantivo + genitivo.", de: "Maßnahmen ergreifen + zur + Nomen + Genitiv.", en: "Maßnahmen ergreifen + zur + noun + genitive." },
    translation: { es: "La ciudad toma medidas para mejorar la calidad del aire.", en: "The city is taking measures to improve air quality." },
  },
  // C2
  {
    id: "c2-1", level: "C2", kind: "choice", topic: "Funktionsverbgefüge",
    sentence: "Der Vorschlag wurde von allen in ___ gestellt.", options: ["Frage", "Kritik", "Rede"], answer: "Frage",
    explanation: { es: "in Frage stellen = cuestionar.", de: "in Frage stellen = bezweifeln.", en: "in Frage stellen = to call into question." },
    translation: { es: "Todos cuestionaron la propuesta.", en: "Everyone called the proposal into question." },
  },
  {
    id: "c2-2", level: "C2", kind: "choice", topic: "Modalpartikeln",
    sentence: "Komm ___ mal her, Milly!", options: ["doch", "eben", "etwa"], answer: "doch",
    explanation: { es: "doch suaviza una invitación o la hace más insistente.", de: "doch macht eine Aufforderung freundlich-drängend.", en: "doch makes a request friendly but insistent." },
    translation: { es: "¡Ven acá, Milly!", en: "Come on over here, Milly!" },
  },
  {
    id: "c2-3", level: "C2", kind: "gap", topic: "Redewendungen",
    sentence: "Er hat mir einen Bären ___.", hint: "aufbinden", answer: "aufgebunden",
    explanation: { es: "jemandem einen Bären aufbinden = engañar a alguien con una mentira.", de: "jemandem einen Bären aufbinden = jemanden anlügen.", en: "jemandem einen Bären aufbinden = to pull someone's leg." },
    translation: { es: "Me tomó el pelo.", en: "He pulled my leg." },
  },
  {
    id: "c2-4", level: "C2", kind: "choice", topic: "Funktionsverbgefüge",
    sentence: "Die neuen Regeln treten im Januar in ___.", options: ["Kraft", "Wirkung", "Geltung"], answer: "Kraft",
    explanation: { es: "in Kraft treten = entrar en vigor.", de: "in Kraft treten = gültig werden.", en: "in Kraft treten = to come into force." },
    translation: { es: "Las nuevas reglas entran en vigor en enero.", en: "The new rules come into force in January." },
  },
  {
    id: "c2-5", level: "C2", kind: "choice", topic: "Redewendungen",
    sentence: "Ach, da liegt also der Hund ___!", options: ["begraben", "versteckt", "verborgen"], answer: "begraben",
    explanation: { es: "Da liegt der Hund begraben = ahí está el meollo del asunto.", de: "Da liegt der Hund begraben = das ist der eigentliche Grund.", en: "Da liegt der Hund begraben = that's the crux of the matter." },
    translation: { es: "¡Ah, así que ahí está el problema!", en: "Ah, so that's the crux of it!" },
  },
  {
    id: "c2-6", level: "C2", kind: "gap", topic: "Konnektoren",
    sentence: "Er ist reich, ___ nicht glücklich.", answer: "gleichwohl",
    alternatives: ["aber", "jedoch", "dennoch", "doch", "trotzdem"],
    explanation: { es: "gleichwohl (culto) = sin embargo; también vale aber o jedoch.", de: "gleichwohl ist gehoben für trotzdem; aber oder jedoch gehen auch.", en: "gleichwohl (formal) = nevertheless; aber or jedoch also work." },
    translation: { es: "Es rico, pero no es feliz.", en: "He's rich, yet not happy." },
  },
];

/** Beispielübungen eines Niveaus in der Sprache des Lernenden. */
export function bankExercises(level: Level, locale: "es" | "de" | "en", instructions: Record<Exercise["kind"], string>): Exercise[] {
  return BANK.filter((b) => b.level === level).map((b) => ({
    id: `bank-${b.id}`,
    level: b.level,
    kind: b.kind,
    topic: b.topic,
    instruction: instructions[b.kind],
    sentence: b.sentence,
    hint: b.hint ?? "",
    options: b.options ?? [],
    answer: b.answer,
    alternatives: b.alternatives ?? [],
    explanation: b.explanation[locale],
    translation: locale === "de" ? "" : b.translation[locale],
  }));
}

export function bankExercise(id: string) {
  return BANK.find((b) => `bank-${b.id}` === id) ?? null;
}
