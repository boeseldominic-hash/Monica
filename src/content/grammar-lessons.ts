/**
 * Millys Lektionen zu den Grundthemen in grammar.ts:
 * Was ist das? → So bildest du es (Schritte) → typischer Fehler → Mini-Test.
 * Eigene Texte (keine Inhalte aus fremden PDFs). Entwurf, bis Monica prüft.
 */
import type { GrammarLesson, L } from "./grammar";

export const tx = (es: string, de: string, en: string): L => ({ es, de, en });

export const LESSONS: Record<string, GrammarLesson> = {
  artikel: {
    category: "nomen",
    what: tx(
      "El artículo es la palabrita delante del sustantivo. Te dice el género:\n1. der: masculino (der Tisch).\n2. die: femenino (die Lampe).\n3. das: neutro (das Buch).\nEn plural siempre die. Casi siempre lo necesitas, igual que «el» o «la».",
      "Der Artikel ist das kleine Wort vor dem Nomen. Er zeigt das Geschlecht:\n1. der: maskulin (der Tisch).\n2. die: feminin (die Lampe).\n3. das: neutral (das Buch).\nIm Plural immer die. Du brauchst ihn fast immer, so wie el oder la im Spanischen.",
      "The article is the little word in front of a noun. It shows the gender:\n1. der: masculine (der Tisch).\n2. die: feminine (die Lampe).\n3. das: neuter (das Buch).\nIn the plural always die. You almost always need it, just like el or la in Spanish.",
    ),
    steps: [
      tx("Busca el género en el diccionario: m = [m:der], f = [f:die], n = [n:das].", "Schau das Geschlecht im Wörterbuch nach: m = [m:der], f = [f:die], n = [n:das].", "Look up the gender in the dictionary: m = [m:der], f = [f:die], n = [n:das]."),
      tx("Mira la terminación: -ung, -heit, -keit → [f:die]; -chen → [n:das].", "Achte auf die Endung: -ung, -heit, -keit → [f:die]; -chen → [n:das].", "Check the ending: -ung, -heit, -keit → [f:die]; -chen → [n:das]."),
      tx("En plural usa siempre [p:die], sin importar el género.", "Im Plural nimmst du immer [p:die], egal welches Geschlecht.", "In the plural always use [p:die], whatever the gender."),
    ],
    mistake: {
      wrong: "Der Sonne ist heiß.",
      right: "[f:Die] Sonne ist heiß.",
      why: tx("En español es el sol, pero en alemán Sonne es femenino.", "Im Spanischen heißt es el sol, aber Sonne ist feminin.", "Spanish says el sol, but in German Sonne is feminine."),
    },
    quiz: [
      { q: "___ Mädchen spielt im Garten.", options: ["Der", "Die", "Das"], answer: "Das", why: tx("Palabras en -chen siempre son das.", "Wörter auf -chen sind immer das.", "Words ending in -chen are always das.") },
      { q: "___ Zeitung liegt auf dem Tisch.", options: ["Das", "Die", "Der"], answer: "Die", why: tx("-ung siempre es femenino.", "-ung ist immer feminin.", "-ung is always feminine.") },
      { q: "___ Bücher sind neu.", options: ["Die", "Das", "Der"], answer: "Die", why: tx("Plural: siempre die.", "Plural: immer die.", "Plural: always die.") },
    ],
  },

  praesens: {
    category: "verben",
    what: tx(
      "El presente (Präsens) tiene tres usos:\n1. Lo que pasa ahora: Ich lerne Deutsch.\n2. Lo que haces normalmente: Ich trinke jeden Morgen Kaffee.\n3. Muchas veces el futuro: Morgen fahre ich nach Berlin.",
      "Das Präsens hat drei Aufgaben:\n1. Was jetzt passiert: Ich lerne Deutsch.\n2. Was du normalerweise machst: Ich trinke jeden Morgen Kaffee.\n3. Oft auch die Zukunft: Morgen fahre ich nach Berlin.",
      "The present tense (Präsens) has three uses:\n1. What happens now: Ich lerne Deutsch.\n2. What you usually do: Ich trinke jeden Morgen Kaffee.\n3. Often the future too: Morgen fahre ich nach Berlin.",
    ),
    steps: [
      tx("Toma el infinitivo y quita -en: lernen → lern-.", "Nimm den Infinitiv und streiche -en: lernen → lern-.", "Take the infinitive and drop -en: lernen → lern-."),
      tx("Agrega la terminación: ich lern[v:e], du lern[v:st], er lern[v:t].", "Hänge die Endung an: ich lern[v:e], du lern[v:st], er lern[v:t].", "Add the ending: ich lern[v:e], du lern[v:st], er lern[v:t]."),
      tx("Pon siempre el pronombre delante y el verbo en la posición 2.", "Setz immer das Pronomen dazu und das Verb auf Position 2.", "Always add the pronoun and put the verb in position 2."),
    ],
    mistake: {
      wrong: "Lerne Deutsch jeden Tag.",
      right: "Ich [v:lerne] jeden Tag Deutsch.",
      why: tx("En alemán el pronombre no se puede omitir.", "Im Deutschen darf das Pronomen nicht fehlen.", "In German the pronoun can't be left out."),
    },
    quiz: [
      { q: "Du ___ in Mexiko. (wohnen)", options: ["wohnst", "wohnt", "wohne"], answer: "wohnst", why: tx("du → -st.", "du → -st.", "du → -st.") },
      { q: "Er ___ bei einer Bank. (arbeiten)", options: ["arbeitt", "arbeitet", "arbeiten"], answer: "arbeitet", why: tx("Raíz en -t: se agrega -et.", "Stamm auf -t: -et.", "Stem ending in -t: add -et.") },
      { q: "Wir ___ Kaffee. (trinken)", options: ["trinkt", "trinkst", "trinken"], answer: "trinken", why: tx("wir → -en, igual que el infinitivo.", "wir → -en, wie der Infinitiv.", "wir → -en, like the infinitive.") },
    ],
  },

  akkusativ: {
    category: "nomen",
    what: tx(
      "El acusativo es el caso del objeto directo: la persona o cosa que recibe la acción.\n1. Pregunta: Wen oder was? (¿a quién o qué?).\n2. Solo cambia el masculino: der → den, ein → einen: Ich kaufe den Tisch.\n3. Femenino, neutro y plural se quedan igual: die, das, die.",
      "Der Akkusativ ist der Fall für das direkte Objekt: die Person oder Sache, mit der etwas gemacht wird.\n1. Frage: Wen oder was?\n2. Nur maskulin ändert sich: der → den, ein → einen: Ich kaufe den Tisch.\n3. Feminin, neutral und Plural bleiben gleich: die, das, die.",
      "The accusative is the case of the direct object: the person or thing the action is done to.\n1. Ask: wen oder was? (whom or what?).\n2. Only the masculine changes: der → den, ein → einen: Ich kaufe den Tisch.\n3. Feminine, neuter and plural stay the same: die, das, die.",
    ),
    steps: [
      tx("Busca el verbo y pregunta: ¿wen oder was? Ich kaufe … → ¿qué? → el objeto.", "Finde das Verb und frag: Wen oder was? Ich kaufe … → was? → das Objekt.", "Find the verb and ask: wen oder was? Ich kaufe … → what? → the object."),
      tx("Si el objeto es masculino, cambia: der → [m:den], ein → [m:einen], kein → [m:keinen].", "Ist das Objekt maskulin, ändert es sich: der → [m:den], ein → [m:einen], kein → [m:keinen].", "If the object is masculine, it changes: der → [m:den], ein → [m:einen], kein → [m:keinen]."),
      tx("Femenino, neutro y plural se quedan igual: [f:die], [n:das], [p:die].", "Feminin, neutral und Plural bleiben gleich: [f:die], [n:das], [p:die].", "Feminine, neuter and plural stay the same: [f:die], [n:das], [p:die]."),
    ],
    mistake: {
      wrong: "Ich habe ein Bruder.",
      right: "Ich habe [m:einen] Bruder.",
      why: tx("haben lleva acusativo y Bruder es masculino: einen.", "haben braucht Akkusativ, und Bruder ist maskulin: einen.", "haben takes the accusative and Bruder is masculine: einen."),
    },
    quiz: [
      { q: "Ich sehe ___ Hund. (der Hund)", options: ["der", "den", "dem"], answer: "den", why: tx("Masculino en acusativo: den.", "Maskulin im Akkusativ: den.", "Masculine accusative: den.") },
      { q: "Sie kauft ___ Lampe. (die Lampe)", options: ["eine", "einen", "einer"], answer: "eine", why: tx("Femenino no cambia.", "Feminin bleibt gleich.", "Feminine doesn't change.") },
      { q: "Wir brauchen ___ Auto. (das Auto)", options: ["einen", "ein", "eine"], answer: "ein", why: tx("Neutro no cambia: ein.", "Neutral bleibt gleich: ein.", "Neuter doesn't change: ein.") },
    ],
  },

  dativ: {
    category: "nomen",
    what: tx(
      "El dativo es el caso del objeto indirecto: la persona que recibe algo.\n1. Pregunta: Wem? (¿a quién?): Ich gebe dem Kind ein Buch.\n2. Artículos: der/das → dem, die → der, plural → den (+ -n en el sustantivo).\n3. Algunas preposiciones van siempre con dativo: mit, bei, von, zu, aus, nach, seit.",
      "Der Dativ ist der Fall für das indirekte Objekt: die Person, die etwas bekommt.\n1. Frage: Wem? Ich gebe dem Kind ein Buch.\n2. Artikel: der/das → dem, die → der, Plural → den (+ -n am Nomen).\n3. Manche Präpositionen stehen immer mit Dativ: mit, bei, von, zu, aus, nach, seit.",
      "The dative is the case of the indirect object: the person who receives something.\n1. Ask: wem? (to whom?): Ich gebe dem Kind ein Buch.\n2. Articles: der/das → dem, die → der, plural → den (+ -n on the noun).\n3. Some prepositions always take the dative: mit, bei, von, zu, aus, nach, seit.",
    ),
    steps: [
      tx("Pregunta „¿wem?“: Ich gebe … das Buch → ¿a quién? → dativo.", "Frag „Wem?“: Ich gebe … das Buch → wem? → Dativ.", "Ask „wem?“: Ich gebe … das Buch → to whom? → dative."),
      tx("Cambia el artículo: der → [m:dem], das → [n:dem], die → [f:der], plural → [p:den].", "Ändere den Artikel: der → [m:dem], das → [n:dem], die → [f:der], Plural → [p:den].", "Change the article: der → [m:dem], das → [n:dem], die → [f:der], plural → [p:den]."),
      tx("En plural agrega -n al sustantivo: mit den Kinder[p:n].", "Im Plural bekommt das Nomen ein -n: mit den Kinder[p:n].", "In the plural add -n to the noun: mit den Kinder[p:n]."),
    ],
    mistake: {
      wrong: "Ich fahre mit der Bus.",
      right: "Ich fahre mit [m:dem] Bus.",
      why: tx("mit lleva dativo y Bus es masculino: dem.", "mit steht mit Dativ, und Bus ist maskulin: dem.", "mit takes the dative and Bus is masculine: dem."),
    },
    quiz: [
      { q: "Ich helfe ___ Frau. (die Frau)", options: ["die", "der", "den"], answer: "der", why: tx("helfen lleva dativo; femenino: der.", "helfen braucht Dativ; feminin: der.", "helfen takes the dative; feminine: der.") },
      { q: "Er wohnt bei ___ Eltern.", options: ["seinen", "seine", "seiner"], answer: "seinen", why: tx("bei + dativo plural: seinen.", "bei + Dativ Plural: seinen.", "bei + dative plural: seinen.") },
      { q: "Wir schenken ___ Kind ein Buch. (das Kind)", options: ["das", "dem", "den"], answer: "dem", why: tx("¿A quién? Al niño: dem Kind.", "Wem? Dem Kind.", "To whom? The child: dem Kind.") },
    ],
  },

  perfekt: {
    category: "verben",
    what: tx(
      "El Perfekt es el pasado que más se usa al hablar. Sirve para «he comido» y también para «comí».\n1. Forma: haben o sein en la posición 2 + participio al final: Ich habe Pizza gegessen.\n2. Con sein: verbos de movimiento o cambio: Ich bin nach Berlin gefahren.\n3. Con haben: casi todos los demás.",
      "Das Perfekt ist die Vergangenheit, die man beim Sprechen am meisten benutzt. Es steht für „he comido“ und auch für „comí“.\n1. Form: haben oder sein auf Position 2 + Partizip am Ende: Ich habe Pizza gegessen.\n2. Mit sein: Verben der Bewegung oder Veränderung: Ich bin nach Berlin gefahren.\n3. Mit haben: fast alle anderen.",
      "The Perfekt is the past tense used most in speech. It covers Spanish “he comido” and also “comí”.\n1. Form: haben or sein in position 2 + participle at the end: Ich habe Pizza gegessen.\n2. With sein: verbs of movement or change: Ich bin nach Berlin gefahren.\n3. With haben: almost all others.",
    ),
    steps: [
      tx("Elige el auxiliar: haben casi siempre; sein con movimiento o cambio de estado (gehen, fahren, werden).", "Wähle das Hilfsverb: meistens haben; sein bei Bewegung oder Veränderung (gehen, fahren, werden).", "Pick the helper verb: usually haben; sein for movement or change of state (gehen, fahren, werden)."),
      tx("Forma el participio: regular [v:ge]mach[v:t], irregular [v:ge]fahr[v:en].", "Bilde das Partizip II: regelmäßig [v:ge]mach[v:t], unregelmäßig [v:ge]fahr[v:en].", "Form the participle: regular [v:ge]mach[v:t], irregular [v:ge]fahr[v:en]."),
      tx("Auxiliar en posición 2, participio al final: Ich [v:habe] Pizza [v:gegessen].", "Hilfsverb auf Position 2, Partizip ans Ende: Ich [v:habe] Pizza [v:gegessen].", "Helper verb in position 2, participle at the end: Ich [v:habe] Pizza [v:gegessen]."),
    ],
    mistake: {
      wrong: "Ich habe nach Berlin gefahren.",
      right: "Ich [v:bin] nach Berlin [v:gefahren].",
      why: tx("fahren es movimiento: lleva sein.", "fahren ist eine Bewegung: Perfekt mit sein.", "fahren is movement: it takes sein."),
    },
    quiz: [
      { q: "Wir ___ gestern Fußball gespielt.", options: ["haben", "sind", "hat"], answer: "haben", why: tx("spielen lleva haben.", "spielen bildet das Perfekt mit haben.", "spielen takes haben.") },
      { q: "Sie ist um 7 Uhr ___. (aufstehen)", options: ["aufgestanden", "geaufstanden", "aufgesteht"], answer: "aufgestanden", why: tx("Verbo separable: ge va en medio.", "Trennbares Verb: ge steht in der Mitte.", "Separable verb: ge goes in the middle.") },
      { q: "Hast du das Buch ___? (lesen)", options: ["gelest", "gelesen", "lesen"], answer: "gelesen", why: tx("lesen es irregular: gelesen.", "lesen ist unregelmäßig: gelesen.", "lesen is irregular: gelesen.") },
    ],
  },

  modalverben: {
    category: "verben",
    what: tx(
      "Los verbos modales dicen si algo es posible, necesario, deseado o permitido:\n1. können: poder (capacidad, posibilidad).\n2. müssen: tener que.\n3. wollen: querer.\n4. dürfen: tener permiso.\n5. sollen: deber (alguien lo dice).\n6. mögen / möchten: gustar / quisiera.\nEl modal va en la posición 2 y el segundo verbo en infinitivo al final: Ich kann gut schwimmen.",
      "Modalverben sagen, ob etwas möglich, nötig, gewünscht oder erlaubt ist:\n1. können: Fähigkeit, Möglichkeit.\n2. müssen: Notwendigkeit.\n3. wollen: Wunsch, Plan.\n4. dürfen: Erlaubnis.\n5. sollen: jemand anderes sagt es.\n6. mögen / möchten: gern haben / höflicher Wunsch.\nDas Modalverb steht auf Position 2, das zweite Verb im Infinitiv am Ende: Ich kann gut schwimmen.",
      "Modal verbs say whether something is possible, necessary, wanted or allowed:\n1. können: can (ability, possibility).\n2. müssen: must, have to.\n3. wollen: want to.\n4. dürfen: may, be allowed to.\n5. sollen: should (someone else says so).\n6. mögen / möchten: like / would like.\nThe modal goes in position 2 and the second verb in the infinitive at the end: Ich kann gut schwimmen.",
    ),
    steps: [
      tx("Conjuga el modal en posición 2: ich [v:kann], du [v:kannst], er [v:kann] (ich y er sin terminación).", "Konjugiere das Modalverb auf Position 2: ich [v:kann], du [v:kannst], er [v:kann] (ich und er ohne Endung).", "Conjugate the modal in position 2: ich [v:kann], du [v:kannst], er [v:kann] (ich and er have no ending)."),
      tx("Pon el segundo verbo en infinitivo al final de la oración.", "Stell das zweite Verb im Infinitiv ans Satzende.", "Put the second verb in the infinitive at the end of the sentence."),
      tx("Resultado: Ich [v:muss] heute [v:arbeiten].", "Ergebnis: Ich [v:muss] heute [v:arbeiten].", "Result: Ich [v:muss] heute [v:arbeiten]."),
    ],
    mistake: {
      wrong: "Ich kann sprechen gut Deutsch.",
      right: "Ich [v:kann] gut Deutsch [v:sprechen].",
      why: tx("El infinitivo va al final.", "Der Infinitiv steht am Ende.", "The infinitive goes to the end."),
    },
    quiz: [
      { q: "Er ___ heute nicht kommen. (können)", options: ["kannt", "kann", "können"], answer: "kann", why: tx("er kann, sin -t.", "er kann, ohne -t.", "er kann, no -t.") },
      { q: "Hier ___ man nicht rauchen.", options: ["darf", "will", "mag"], answer: "darf", why: tx("dürfen = estar permitido.", "dürfen = erlaubt sein.", "dürfen = to be allowed.") },
      { q: "Du ___ mehr Wasser trinken, sagt der Arzt.", options: ["sollst", "willst", "magst"], answer: "sollst", why: tx("sollen = consejo u orden de otra persona.", "sollen = Rat oder Auftrag von jemand anderem.", "sollen = advice or an order from someone else.") },
    ],
  },

  wechselpraepositionen: {
    category: "praepositionen",
    what: tx(
      "in, an, auf, über, unter, vor, hinter, neben y zwischen van a veces con acusativo y a veces con dativo:\n1. ¿Wohin? (¿adónde?), hay movimiento hacia un lugar → acusativo: Ich lege das Buch auf den Tisch.\n2. ¿Wo? (¿dónde?), algo está en un lugar → dativo: Das Buch liegt auf dem Tisch.",
      "in, an, auf, über, unter, vor, hinter, neben und zwischen stehen mal mit Akkusativ, mal mit Dativ:\n1. Wohin? Bewegung zu einem Ziel → Akkusativ: Ich lege das Buch auf den Tisch.\n2. Wo? Etwas ist an einem Ort → Dativ: Das Buch liegt auf dem Tisch.",
      "in, an, auf, über, unter, vor, hinter, neben and zwischen take either the accusative or the dative:\n1. Wohin? (where to?), movement towards a place → accusative: Ich lege das Buch auf den Tisch.\n2. Wo? (where?), something is at a place → dative: Das Buch liegt auf dem Tisch.",
    ),
    steps: [
      tx("Pregunta: ¿wohin? (¿a dónde?) o ¿wo? (¿dónde?).", "Frag: Wohin? oder Wo?", "Ask: wohin? (where to?) or wo? (where?)."),
      tx("¿Wohin? → acusativo: Ich lege das Buch auf [m:den] Tisch.", "Wohin? → Akkusativ: Ich lege das Buch auf [m:den] Tisch.", "Wohin? → accusative: Ich lege das Buch auf [m:den] Tisch."),
      tx("¿Wo? → dativo: Das Buch liegt auf [m:dem] Tisch.", "Wo? → Dativ: Das Buch liegt auf [m:dem] Tisch.", "Wo? → dative: Das Buch liegt auf [m:dem] Tisch."),
    ],
    mistake: {
      wrong: "Ich gehe in dem Park.",
      right: "Ich gehe in [m:den] Park.",
      why: tx("Hay dirección (¿wohin?): acusativo.", "Es gibt ein Ziel (Wohin?): Akkusativ.", "There is a destination (wohin?): accusative."),
    },
    quiz: [
      { q: "Die Katze schläft auf ___ Sofa.", options: ["das", "dem", "den"], answer: "dem", why: tx("¿Wo? → dativo.", "Wo? → Dativ.", "Wo? → dative.") },
      { q: "Ich hänge das Bild an ___ Wand.", options: ["die", "der", "dem"], answer: "die", why: tx("¿Wohin? → acusativo, femenino: die.", "Wohin? → Akkusativ, feminin: die.", "Wohin? → accusative, feminine: die.") },
      { q: "Wir sitzen in ___ Küche.", options: ["die", "der", "den"], answer: "der", why: tx("¿Wo? → dativo, femenino: der.", "Wo? → Dativ, feminin: der.", "Wo? → dative, feminine: der.") },
    ],
  },

  nebensaetze: {
    category: "satz",
    what: tx(
      "Una oración subordinada depende de otra oración.\n1. Empieza con una conjunción: weil (porque), dass (que), wenn (si/cuando), obwohl (aunque).\n2. El verbo conjugado va al final: …, weil ich müde bin.\n3. Hay una coma entre las dos oraciones.",
      "Ein Nebensatz hängt von einem anderen Satz ab.\n1. Er beginnt mit einer Konjunktion: weil, dass, wenn, obwohl.\n2. Das konjugierte Verb steht am Ende: …, weil ich müde bin.\n3. Zwischen den Sätzen steht ein Komma.",
      "A subordinate clause depends on another clause.\n1. It starts with a conjunction: weil (because), dass (that), wenn (if/when), obwohl (although).\n2. The conjugated verb goes to the end: …, weil ich müde bin.\n3. A comma separates the two clauses.",
    ),
    steps: [
      tx("Empieza con la conjunción después de una coma: …, weil …", "Beginne nach einem Komma mit der Konjunktion: …, weil …", "Start with the conjunction after a comma: …, weil …"),
      tx("Pon el sujeto justo después: …, weil [v:ich] …", "Setz das Subjekt direkt danach: …, weil ich …", "Put the subject right after it: …, weil ich …"),
      tx("Manda el verbo conjugado al final: …, weil ich müde [v:bin].", "Schick das konjugierte Verb ans Ende: …, weil ich müde [v:bin].", "Send the conjugated verb to the end: …, weil ich müde [v:bin]."),
    ],
    mistake: {
      wrong: "Ich bleibe zu Hause, weil ich bin krank.",
      right: "Ich bleibe zu Hause, weil ich krank [v:bin].",
      why: tx("Después de weil, el verbo va al final.", "Nach weil steht das Verb am Ende.", "After weil the verb goes to the end."),
    },
    quiz: [
      { q: "Ich weiß, dass er morgen ___.", options: ["kommt", "kommen", "kommt er"], answer: "kommt", why: tx("Verbo conjugado al final.", "Konjugiertes Verb am Ende.", "Conjugated verb at the end.") },
      { q: "Wenn es regnet, ___ wir zu Hause.", options: ["bleiben", "wir bleiben", "bleibt"], answer: "bleiben", why: tx("Tras el Nebensatz viene el verbo principal: bleiben wir.", "Nach dem Nebensatz kommt das Verb zuerst: bleiben wir.", "After the clause, the main verb comes first: bleiben wir.") },
      { q: "Sie lernt Deutsch, ___ sie in Wien arbeiten will.", options: ["weil", "denn", "aber"], answer: "weil", why: tx("Verbo al final → weil (denn no cambia el orden).", "Verb am Ende → weil (denn ändert die Wortstellung nicht).", "Verb at the end → weil (denn doesn't change word order).") },
    ],
  },

  adjektivendungen: {
    category: "adjektive",
    what: tx(
      "Cuando un adjetivo va delante de un sustantivo, lleva una terminación: der rot[v:e] Ball. La terminación depende de:\n1. El artículo: der/die/das, ein/eine o ninguno.\n2. El género: masculino, femenino, neutro o plural.\n3. El caso: nominativo, acusativo, dativo o genitivo.\nDespués de sein no hay terminación: Der Ball ist rot.",
      "Steht ein Adjektiv vor dem Nomen, bekommt es eine Endung: der rot[v:e] Ball. Die Endung hängt ab von:\n1. dem Artikel: der/die/das, ein/eine oder keiner.\n2. dem Geschlecht: maskulin, feminin, neutral oder Plural.\n3. dem Fall: Nominativ, Akkusativ, Dativ oder Genitiv.\nNach sein gibt es keine Endung: Der Ball ist rot.",
      "When an adjective stands in front of a noun, it gets an ending: der rot[v:e] Ball. The ending depends on:\n1. The article: der/die/das, ein/eine or none.\n2. The gender: masculine, feminine, neuter or plural.\n3. The case: nominative, accusative, dative or genitive.\nAfter sein there's no ending: Der Ball ist rot.",
    ),
    steps: [
      tx("Con der/die/das: -e en nominativo singular (y acusativo f/n), en todo lo demás -en.", "Mit der/die/das: -e im Nominativ Singular (und Akkusativ f/n), sonst überall -en.", "With der/die/das: -e in nominative singular (and accusative f/n), -en everywhere else."),
      tx("Con ein: si el artículo no muestra el género, el adjetivo lo muestra: ein gut[m:er] Wein, ein klein[n:es] Haus.", "Mit ein: Zeigt der Artikel das Geschlecht nicht, zeigt es das Adjektiv: ein gut[m:er] Wein, ein klein[n:es] Haus.", "With ein: if the article doesn't show the gender, the adjective does: ein gut[m:er] Wein, ein klein[n:es] Haus."),
      tx("Sin artículo: el adjetivo lleva la terminación del artículo: kalt[m:er] Kaffee, frisch[f:e] Milch.", "Ohne Artikel: Das Adjektiv nimmt die Endung des Artikels: kalt[m:er] Kaffee, frisch[f:e] Milch.", "No article: the adjective takes the article's ending: kalt[m:er] Kaffee, frisch[f:e] Milch."),
    ],
    mistake: {
      wrong: "Ich habe einen neue Laptop.",
      right: "Ich habe einen neu[m:en] Laptop.",
      why: tx("Acusativo masculino: einen + -en.", "Akkusativ maskulin: einen + -en.", "Masculine accusative: einen + -en."),
    },
    quiz: [
      { q: "Das ist ein schön___ Kleid.", options: ["-e", "-es", "-en"], answer: "-es", why: tx("ein no muestra neutro → -es.", "ein zeigt neutral nicht → -es.", "ein doesn't show neuter → -es.") },
      { q: "Mit dem alt___ Auto fahren wir nicht mehr.", options: ["-e", "-em", "-en"], answer: "-en", why: tx("Dativo con der/die/das → -en.", "Dativ mit der/die/das → -en.", "Dative after der/die/das → -en.") },
      { q: "Ich trinke gern heiß___ Tee.", options: ["-en", "-er", "-e"], answer: "-en", why: tx("Sin artículo, acusativo masculino → -en (como den).", "Ohne Artikel, Akkusativ maskulin → -en (wie den).", "No article, masculine accusative → -en (like den).") },
    ],
  },

  "konjunktiv-ii": {
    category: "verben",
    what: tx(
      "El Konjunktiv II es como el condicional y el subjuntivo del español. Tiene tres usos:\n1. Deseos: Ich hätte gern einen Kaffee.\n2. Situaciones irreales: Wenn ich Zeit hätte, würde ich reisen.\n3. Peticiones amables: Könnten Sie mir helfen?",
      "Der Konjunktiv II hat drei Aufgaben:\n1. Wünsche: Ich hätte gern einen Kaffee.\n2. Irreale Situationen: Wenn ich Zeit hätte, würde ich reisen.\n3. Höfliche Bitten: Könnten Sie mir helfen?",
      "Konjunktiv II is like the Spanish conditional and subjunctive. It has three uses:\n1. Wishes: Ich hätte gern einen Kaffee.\n2. Unreal situations: Wenn ich Zeit hätte, würde ich reisen.\n3. Polite requests: Könnten Sie mir helfen?",
    ),
    steps: [
      tx("Con la mayoría de los verbos usa würde + infinitivo: Ich [v:würde] gern [v:reisen].", "Bei den meisten Verben nimmst du würde + Infinitiv: Ich [v:würde] gern [v:reisen].", "For most verbs use würde + infinitive: Ich [v:würde] gern [v:reisen]."),
      tx("sein, haben y los modales tienen forma propia con diéresis: [v:wäre], [v:hätte], [v:könnte], [v:müsste].", "sein, haben und Modalverben haben eigene Formen mit Umlaut: [v:wäre], [v:hätte], [v:könnte], [v:müsste].", "sein, haben and modals have their own forms with umlaut: [v:wäre], [v:hätte], [v:könnte], [v:müsste]."),
      tx("Para el pasado irreal: hätte/wäre + participio: Ich [v:wäre] gekommen.", "Für irreale Vergangenheit: hätte/wäre + Partizip II: Ich [v:wäre] gekommen.", "For the unreal past: hätte/wäre + participle: Ich [v:wäre] gekommen."),
    ],
    mistake: {
      wrong: "Wenn ich reich bin, würde ich reisen.",
      right: "Wenn ich reich [v:wäre], würde ich reisen.",
      why: tx("La condición irreal también va en Konjunktiv II.", "Auch die irreale Bedingung steht im Konjunktiv II.", "The unreal condition needs Konjunktiv II too."),
    },
    quiz: [
      { q: "___ Sie mir bitte helfen?", options: ["Könnten", "Können", "Konnten"], answer: "Könnten", why: tx("Petición amable: könnten.", "Höfliche Bitte: könnten.", "Polite request: könnten.") },
      { q: "Wenn ich mehr Zeit ___, würde ich Gitarre lernen.", options: ["habe", "hätte", "hatte"], answer: "hätte", why: tx("Situación irreal: hätte.", "Irreal: hätte.", "Unreal: hätte.") },
      { q: "An deiner Stelle ___ ich zum Arzt gehen.", options: ["würde", "werde", "wurde"], answer: "würde", why: tx("Consejo: würde + infinitivo.", "Ratschlag: würde + Infinitiv.", "Advice: würde + infinitive.") },
    ],
  },

  passiv: {
    category: "verben",
    what: tx(
      "La voz pasiva pone la acción en el centro, no a la persona que la hace.\n1. Forma: werden + participio: Das Haus wird gebaut (la casa se está construyendo).\n2. Quién lo hace (si importa): von + dativo: von den Arbeitern.\n3. Dónde aparece: noticias, instrucciones y textos técnicos.",
      "Das Passiv stellt die Handlung in den Mittelpunkt, nicht die Person.\n1. Form: werden + Partizip: Das Haus wird gebaut.\n2. Wer es macht (wenn wichtig): von + Dativ: von den Arbeitern.\n3. Wo man es findet: Nachrichten, Anleitungen und Fachtexte.",
      "The passive puts the action in focus, not the person doing it.\n1. Form: werden + participle: Das Haus wird gebaut (the house is being built).\n2. Who does it (if it matters): von + dative: von den Arbeitern.\n3. Where you find it: news, instructions and technical texts.",
    ),
    steps: [
      tx("Conjuga werden en posición 2: Das Auto [v:wird] …", "Konjugiere werden auf Position 2: Das Auto [v:wird] …", "Conjugate werden in position 2: Das Auto [v:wird] …"),
      tx("Pon el participio al final: Das Auto wird [v:repariert].", "Setz das Partizip II ans Ende: Das Auto wird [v:repariert].", "Put the participle at the end: Das Auto wird [v:repariert]."),
      tx("¿Quién lo hace? Con von + dativo, si es importante: … von [m:dem] Mechaniker.", "Wer macht es? Mit von + Dativ, wenn es wichtig ist: … von [m:dem] Mechaniker.", "Who does it? Use von + dative if it matters: … von [m:dem] Mechaniker."),
    ],
    mistake: {
      wrong: "Das Fenster ist von mir geöffnet worden gestern.",
      right: "Das Fenster [v:wurde] gestern [v:geöffnet].",
      why: tx("En pasado, lo más simple es wurde + participio, con el participio al final.", "In der Vergangenheit ist wurde + Partizip am einfachsten, und das Partizip steht am Ende.", "In the past, wurde + participle is simplest, with the participle at the end."),
    },
    quiz: [
      { q: "In Mexiko ___ viel Mais gegessen.", options: ["wird", "werden", "ist"], answer: "wird", why: tx("Sujeto singular (Mais): wird.", "Singular-Subjekt (Mais): wird.", "Singular subject (Mais): wird.") },
      { q: "Die Briefe ___ gestern geschickt.", options: ["wurde", "wurden", "werden"], answer: "wurden", why: tx("Plural y pasado: wurden.", "Plural und Vergangenheit: wurden.", "Plural and past: wurden.") },
      { q: "Das Museum wird ___. (renovieren)", options: ["renoviert", "renovieren", "gerenoviert"], answer: "renoviert", why: tx("Verbos en -ieren: sin ge-.", "Verben auf -ieren: ohne ge-.", "Verbs in -ieren: no ge-.") },
    ],
  },

  relativsaetze: {
    category: "satz",
    what: tx(
      "Una oración relativa da más información sobre un sustantivo, como «que» o «quien»: der Mann, der dort wohnt.\n1. El pronombre tiene el género del sustantivo: der Mann, der …; die Frau, die …\n2. El caso depende de su función en la relativa: der Mann, den ich kenne.\n3. El verbo va al final.",
      "Ein Relativsatz gibt mehr Informationen über ein Nomen: der Mann, der dort wohnt.\n1. Das Pronomen hat das Geschlecht des Nomens: der Mann, der …; die Frau, die …\n2. Der Fall hängt von seiner Rolle im Relativsatz ab: der Mann, den ich kenne.\n3. Das Verb steht am Ende.",
      "A relative clause gives more information about a noun, like “who” or “that”: der Mann, der dort wohnt.\n1. The pronoun takes the noun's gender: der Mann, der …; die Frau, die …\n2. Its case depends on its role in the relative clause: der Mann, den ich kenne.\n3. The verb goes to the end.",
    ),
    steps: [
      tx("Género y número vienen del sustantivo: die Frau → [f:die], das Kind → [n:das].", "Geschlecht und Zahl kommen vom Nomen: die Frau → [f:die], das Kind → [n:das].", "Gender and number come from the noun: die Frau → [f:die], das Kind → [n:das]."),
      tx("El caso viene del verbo de la oración relativa: der Mann, [m:dem] ich helfe (helfen + dativo).", "Der Fall kommt vom Verb im Relativsatz: der Mann, [m:dem] ich helfe (helfen + Dativ).", "The case comes from the verb in the relative clause: der Mann, [m:dem] ich helfe (helfen + dative)."),
      tx("El verbo va al final: das Buch, das ich [v:lese].", "Das Verb steht am Ende: das Buch, das ich [v:lese].", "The verb goes to the end: das Buch, das ich [v:lese]."),
    ],
    mistake: {
      wrong: "Das ist die Frau, die ich habe gestern gesehen.",
      right: "Das ist die Frau, die ich gestern gesehen [v:habe].",
      why: tx("En la oración relativa el verbo conjugado va al final.", "Im Relativsatz steht das konjugierte Verb am Ende.", "In the relative clause the conjugated verb goes to the end."),
    },
    quiz: [
      { q: "Der Film, ___ wir gesehen haben, war super.", options: ["der", "den", "dem"], answer: "den", why: tx("sehen + acusativo, masculino: den.", "sehen + Akkusativ, maskulin: den.", "sehen + accusative, masculine: den.") },
      { q: "Die Kollegin, mit ___ ich arbeite, ist nett.", options: ["die", "der", "denen"], answer: "der", why: tx("mit + dativo, femenino: der.", "mit + Dativ, feminin: der.", "mit + dative, feminine: der.") },
      { q: "Die Kinder, ___ dort spielen, sind laut.", options: ["die", "denen", "der"], answer: "die", why: tx("Sujeto en plural: die.", "Subjekt im Plural: die.", "Plural subject: die.") },
    ],
  },

  genitiv: {
    category: "nomen",
    what: tx(
      "El genitivo expresa posesión o pertenencia («de»).\n1. Artículos: der/das → des (+ -s en el sustantivo), die → der: das Auto des Vaters, die Tasche der Frau.\n2. Nombres propios: solo -s: Monicas Buch.\n3. Algunas preposiciones van con genitivo: wegen, trotz, während.",
      "Der Genitiv zeigt Besitz oder Zugehörigkeit.\n1. Artikel: der/das → des (+ -s am Nomen), die → der: das Auto des Vaters, die Tasche der Frau.\n2. Namen: nur -s: Monicas Buch.\n3. Manche Präpositionen stehen mit Genitiv: wegen, trotz, während.",
      "The genitive expresses possession or belonging (of, 's).\n1. Articles: der/das → des (+ -s on the noun), die → der: das Auto des Vaters, die Tasche der Frau.\n2. Names: just -s: Monicas Buch.\n3. Some prepositions take the genitive: wegen, trotz, während.",
    ),
    steps: [
      tx("Masculino y neutro: [m:des] y el sustantivo recibe -s o -es: des Vater[m:s].", "Maskulin und neutral: [m:des], und das Nomen bekommt -s oder -es: des Vater[m:s].", "Masculine and neuter: [m:des], and the noun gets -s or -es: des Vater[m:s]."),
      tx("Femenino y plural: [f:der], sin cambio en el sustantivo: der Stadt, der Kinder.", "Feminin und Plural: [f:der], das Nomen bleibt gleich: der Stadt, der Kinder.", "Feminine and plural: [f:der], the noun stays the same: der Stadt, der Kinder."),
      tx("Con nombres propios basta -s: Monica[v:s] Hund.", "Bei Namen reicht -s: Monica[v:s] Hund.", "With names, just add -s: Monica[v:s] Hund."),
    ],
    mistake: {
      wrong: "Das ist das Haus des Lehrer.",
      right: "Das ist das Haus des Lehrer[m:s].",
      why: tx("Masculino en genitivo: el sustantivo también lleva -s.", "Maskulin im Genitiv: auch das Nomen bekommt -s.", "Masculine genitive: the noun also gets -s."),
    },
    quiz: [
      { q: "Wegen ___ Regens bleiben wir hier.", options: ["des", "dem", "der"], answer: "des", why: tx("wegen + genitivo, masculino: des.", "wegen + Genitiv, maskulin: des.", "wegen + genitive, masculine: des.") },
      { q: "Das Ende ___ Geschichte ist traurig.", options: ["des", "der", "die"], answer: "der", why: tx("Femenino en genitivo: der.", "Feminin im Genitiv: der.", "Feminine genitive: der.") },
      { q: "Die Farbe des ___ gefällt mir.", options: ["Hauses", "Haus", "Hausen"], answer: "Hauses", why: tx("Neutro de una sílaba: -es.", "Einsilbig neutral: -es.", "One-syllable neuter: -es.") },
    ],
  },

  "zweiteilige-konnektoren": {
    category: "satz",
    what: tx(
      "Estos conectores tienen dos partes y unen dos ideas:\n1. sowohl … als auch: tanto … como.\n2. weder … noch: ni … ni.\n3. entweder … oder: o … o.\n4. nicht nur … sondern auch: no solo … sino también.\n5. zwar … aber: es cierto que … pero.",
      "Diese Konnektoren haben zwei Teile und verbinden zwei Ideen:\n1. sowohl … als auch: beides.\n2. weder … noch: keins von beiden.\n3. entweder … oder: eins von beiden.\n4. nicht nur … sondern auch: das eine und dazu das andere.\n5. zwar … aber: Einschränkung.",
      "These connectors have two parts and link two ideas:\n1. sowohl … als auch: both … and.\n2. weder … noch: neither … nor.\n3. entweder … oder: either … or.\n4. nicht nur … sondern auch: not only … but also.\n5. zwar … aber: admittedly … but.",
    ),
    steps: [
      tx("Elige el significado: suma (sowohl … als auch), negación doble (weder … noch) o alternativa (entweder … oder).", "Wähle die Bedeutung: beides (sowohl … als auch), keins von beiden (weder … noch) oder eins von beiden (entweder … oder).", "Pick the meaning: both (sowohl … als auch), neither (weder … noch) or one of two (entweder … oder)."),
      tx("Pon la primera parte delante del primer elemento: Ich spreche [v:sowohl] Spanisch …", "Setz den ersten Teil vor das erste Element: Ich spreche [v:sowohl] Spanisch …", "Put the first part before the first item: Ich spreche [v:sowohl] Spanisch …"),
      tx("Y la segunda delante del segundo: … [v:als auch] Deutsch.", "Und den zweiten vor das zweite: … [v:als auch] Deutsch.", "And the second before the second: … [v:als auch] Deutsch."),
    ],
    mistake: {
      wrong: "Ich habe weder Zeit noch kein Geld.",
      right: "Ich habe [v:weder] Zeit [v:noch] Geld.",
      why: tx("weder … noch ya es negativo: no se agrega kein.", "weder … noch ist schon negativ: kein fällt weg.", "weder … noch is already negative: drop kein."),
    },
    quiz: [
      { q: "Er trinkt weder Kaffee ___ Tee.", options: ["noch", "oder", "als auch"], answer: "noch", why: tx("weder va con noch.", "weder gehört zu noch.", "weder pairs with noch.") },
      { q: "Entweder kommst du mit, ___ du bleibst hier.", options: ["oder", "noch", "sondern"], answer: "oder", why: tx("entweder va con oder.", "entweder gehört zu oder.", "entweder pairs with oder.") },
      { q: "Sie ist nicht nur klug, ___ auch lustig.", options: ["sondern", "aber", "als"], answer: "sondern", why: tx("nicht nur … sondern auch.", "nicht nur … sondern auch.", "nicht nur … sondern auch.") },
    ],
  },

  "n-deklination": {
    category: "nomen",
    what: tx(
      "La n-Deklination es un grupo de sustantivos masculinos con una terminación especial:\n1. En todos los casos excepto el nominativo llevan -n o -en: der Student, den Student[m:en], dem Student[m:en].\n2. Son sobre todo personas y animales: der Junge, der Kollege, der Mensch, der Löwe.\n3. Muchos terminan en -e, -ent, -ist o -ant.",
      "Die n-Deklination ist eine Gruppe maskuliner Nomen mit einer besonderen Endung:\n1. In allen Fällen außer dem Nominativ bekommen sie -n oder -en: der Student, den Student[m:en], dem Student[m:en].\n2. Es sind vor allem Personen und Tiere: der Junge, der Kollege, der Mensch, der Löwe.\n3. Viele enden auf -e, -ent, -ist oder -ant.",
      "The n-declension is a group of masculine nouns with a special ending:\n1. In every case except the nominative they take -n or -en: der Student, den Student[m:en], dem Student[m:en].\n2. They're mostly people and animals: der Junge, der Kollege, der Mensch, der Löwe.\n3. Many end in -e, -ent, -ist or -ant.",
    ),
    steps: [
      tx("Reconócelos: masculinos en -e (der Junge, der Kollege), en -ent, -ant, -ist (der Student, der Polizist) y algunos más (der Mensch, der Herr).", "Erkenne sie: maskulin auf -e (der Junge, der Kollege), auf -ent, -ant, -ist (der Student, der Polizist) und einige mehr (der Mensch, der Herr).", "Spot them: masculine in -e (der Junge, der Kollege), in -ent, -ant, -ist (der Student, der Polizist) and a few more (der Mensch, der Herr)."),
      tx("En acusativo, dativo y genitivo agrega -(e)n: dem Kollege[m:n], den Mensch[m:en].", "Im Akkusativ, Dativ und Genitiv kommt -(e)n dazu: dem Kollege[m:n], den Mensch[m:en].", "In accusative, dative and genitive add -(e)n: dem Kollege[m:n], den Mensch[m:en]."),
      tx("En nominativo singular no hay terminación: Der Student lernt.", "Im Nominativ Singular gibt es keine Endung: Der Student lernt.", "No ending in the nominative singular: Der Student lernt."),
    ],
    mistake: {
      wrong: "Ich frage den Polizist.",
      right: "Ich frage den Polizist[m:en].",
      why: tx("Polizist es n-declinación: en acusativo, -en.", "Polizist gehört zur n-Deklination: im Akkusativ -en.", "Polizist is n-declension: -en in the accusative."),
    },
    quiz: [
      { q: "Ich helfe dem ___. (der Nachbar)", options: ["Nachbar", "Nachbarn", "Nachbars"], answer: "Nachbarn", why: tx("Dativo: -n.", "Dativ: -n.", "Dative: -n.") },
      { q: "Kennst du den ___? (der Junge)", options: ["Jungen", "Junge", "Junges"], answer: "Jungen", why: tx("Acusativo: -n.", "Akkusativ: -n.", "Accusative: -n.") },
      { q: "Der ___ wartet draußen. (der Kunde)", options: ["Kunde", "Kunden", "Kundes"], answer: "Kunde", why: tx("Nominativo: sin terminación.", "Nominativ: keine Endung.", "Nominative: no ending.") },
    ],
  },

  nominalstil: {
    category: "stil",
    what: tx(
      "En el estilo nominal los verbos se convierten en sustantivos.\n1. Ejemplo: Weil es regnet → wegen des Regens.\n2. Efecto: el texto suena más formal y más corto.\n3. Dónde aparece: textos académicos, informes y noticias.",
      "Im Nominalstil werden Verben zu Nomen.\n1. Beispiel: Weil es regnet → wegen des Regens.\n2. Wirkung: Der Text klingt formeller und kürzer.\n3. Wo man es findet: Fachtexte, Berichte und Nachrichten.",
      "Nominal style turns verbs into nouns.\n1. Example: Weil es regnet → wegen des Regens.\n2. Effect: the text sounds more formal and compact.\n3. Where you find it: academic texts, reports and news.",
    ),
    steps: [
      tx("Convierte el verbo en sustantivo: entscheiden → [f:die] Entscheidung, ankommen → [f:die] Ankunft.", "Mach aus dem Verb ein Nomen: entscheiden → [f:die] Entscheidung, ankommen → [f:die] Ankunft.", "Turn the verb into a noun: entscheiden → [f:die] Entscheidung, ankommen → [f:die] Ankunft."),
      tx("Cambia la conjunción por una preposición: weil → wegen, als → bei, nachdem → nach.", "Ersetze die Konjunktion durch eine Präposition: weil → wegen, als → bei, nachdem → nach.", "Swap the conjunction for a preposition: weil → wegen, als → bei, nachdem → nach."),
      tx("El sujeto pasa a genitivo: als der Zug ankam → bei der Ankunft [m:des] Zuges.", "Das Subjekt wird zum Genitiv: als der Zug ankam → bei der Ankunft [m:des] Zuges.", "The subject becomes a genitive: als der Zug ankam → bei der Ankunft [m:des] Zuges."),
    ],
    mistake: {
      wrong: "Nach dem Essen von uns gehen wir spazieren.",
      right: "Nach [n:unserem] Essen gehen wir spazieren.",
      why: tx("En vez de von + pronombre, usa el posesivo.", "Statt von + Pronomen nimmst du den Possessivartikel.", "Instead of von + pronoun, use the possessive."),
    },
    quiz: [
      { q: "Weil das Wetter schlecht war → ___ des schlechten Wetters", options: ["Wegen", "Bei", "Nach"], answer: "Wegen", why: tx("weil → wegen.", "weil → wegen.", "weil → wegen.") },
      { q: "Nachdem er das Studium beendet hatte → Nach ___ des Studiums", options: ["dem Beenden", "der Beendigung", "dem Beendung"], answer: "der Beendigung", why: tx("beenden → die Beendigung, dativo: der.", "beenden → die Beendigung, Dativ: der.", "beenden → die Beendigung, dative: der.") },
      { q: "Wenn man Fragen hat → Bei ___", options: ["Fragen", "fragen", "gefragt"], answer: "Fragen", why: tx("wenn → bei + sustantivo.", "wenn → bei + Nomen.", "wenn → bei + noun.") },
    ],
  },

  partizipialattribute: {
    category: "adjektive",
    what: tx(
      "Un atributo participial es un participio que funciona como adjetivo delante del sustantivo. Reemplaza una oración relativa:\n1. Participio I (activo, ahora): das Kind, das lacht → das lachend[v:e] Kind.\n2. Participio II (pasivo, terminado): das Haus, das renoviert wurde → das renoviert[v:e] Haus.\nLleva terminación de adjetivo.",
      "Ein Partizipialattribut ist ein Partizip, das wie ein Adjektiv vor dem Nomen steht. Es ersetzt einen Relativsatz:\n1. Partizip I (aktiv, gleichzeitig): das Kind, das lacht → das lachend[v:e] Kind.\n2. Partizip II (passiv, abgeschlossen): das Haus, das renoviert wurde → das renoviert[v:e] Haus.\nEs bekommt eine Adjektivendung.",
      "A participial attribute is a participle used as an adjective in front of a noun. It replaces a relative clause:\n1. Participle I (active, ongoing): das Kind, das lacht → das lachend[v:e] Kind.\n2. Participle II (passive, finished): das Haus, das renoviert wurde → das renoviert[v:e] Haus.\nIt takes an adjective ending.",
    ),
    steps: [
      tx("Acción activa y simultánea → Partizip I (infinitivo + d): lachen → lachen[v:d].", "Aktiv und gleichzeitig → Partizip I (Infinitiv + d): lachen → lachen[v:d].", "Active and simultaneous → Partizip I (infinitive + d): lachen → lachen[v:d]."),
      tx("Acción pasiva o terminada → Partizip II: reparieren → [v:repariert].", "Passiv oder abgeschlossen → Partizip II: reparieren → [v:repariert].", "Passive or completed → Partizip II: reparieren → [v:repariert]."),
      tx("Agrega la terminación de adjetivo y pon los complementos delante: das gestern reparierte Auto.", "Hänge die Adjektivendung an und stell die Ergänzungen davor: das gestern repariert[v:e] Auto.", "Add the adjective ending and put extra info in front: das gestern repariert[v:e] Auto."),
    ],
    mistake: {
      wrong: "die gestern geschrieben E-Mail",
      right: "die gestern geschrieben[v:e] E-Mail",
      why: tx("El participio delante del sustantivo necesita terminación de adjetivo.", "Vor dem Nomen braucht das Partizip eine Adjektivendung.", "Before the noun the participle needs an adjective ending."),
    },
    quiz: [
      { q: "die ___ Preise (Die Preise steigen.)", options: ["steigenden", "gestiegenen", "steigende"], answer: "steigenden", why: tx("Activo y ahora: Partizip I; con die en plural → -en.", "Aktiv und jetzt: Partizip I; nach die im Plural → -en.", "Active and now: Partizip I; after plural die → -en.") },
      { q: "das ___ Fenster (Jemand hat das Fenster geöffnet.)", options: ["öffnende", "geöffnete", "geöffnet"], answer: "geöffnete", why: tx("Pasivo/terminado: Partizip II + -e.", "Passiv/abgeschlossen: Partizip II + -e.", "Passive/completed: Partizip II + -e.") },
      { q: "ein laut ___ Hund (Der Hund bellt laut.)", options: ["bellender", "gebellter", "bellend"], answer: "bellender", why: tx("Partizip I; ein + masculino → -er.", "Partizip I; ein + maskulin → -er.", "Partizip I; ein + masculine → -er.") },
    ],
  },

  "konjunktiv-i": {
    category: "verben",
    what: tx(
      "El Konjunktiv I sirve para el estilo indirecto, sobre todo en las noticias.\n1. Uso: repites lo que dijo alguien sin decir si es verdad: Der Minister sagt, er sei zufrieden.\n2. Forma: raíz del verbo + -e: er habe, er komme; sein → er sei.\n3. Si es igual al indicativo, se usa el Konjunktiv II: sie hätten.",
      "Den Konjunktiv I benutzt man für die indirekte Rede, vor allem in Nachrichten.\n1. Zweck: Du gibst wieder, was jemand gesagt hat, ohne es zu bewerten: Der Minister sagt, er sei zufrieden.\n2. Form: Verbstamm + -e: er habe, er komme; sein → er sei.\n3. Ist die Form gleich wie der Indikativ, nimmt man den Konjunktiv II: sie hätten.",
      "Konjunktiv I is used for reported speech, especially in the news.\n1. Purpose: you pass on what someone said without vouching for it: Der Minister sagt, er sei zufrieden.\n2. Form: verb stem + -e: er habe, er komme; sein → er sei.\n3. If it looks like the indicative, use Konjunktiv II: sie hätten.",
    ),
    steps: [
      tx("Toma la raíz del infinitivo y agrega -e: haben → er hab[v:e], kommen → er komm[v:e].", "Nimm den Infinitivstamm und hänge -e an: haben → er hab[v:e], kommen → er komm[v:e].", "Take the infinitive stem and add -e: haben → er hab[v:e], kommen → er komm[v:e]."),
      tx("sein es especial: ich sei, du sei(e)st, er [v:sei], wir seien, sie seien.", "sein ist besonders: ich sei, du sei(e)st, er [v:sei], wir seien, sie seien.", "sein is special: ich sei, du sei(e)st, er [v:sei], wir seien, sie seien."),
      tx("Si la forma es igual al indicativo (sie haben), usa Konjunktiv II: sie [v:hätten].", "Ist die Form gleich wie der Indikativ (sie haben), nimm den Konjunktiv II: sie [v:hätten].", "If the form looks like the indicative (sie haben), use Konjunktiv II: sie [v:hätten]."),
    ],
    mistake: {
      wrong: "Sie sagt, sie ist krank gewesen.",
      right: "Sie sagt, sie [v:sei] krank gewesen.",
      why: tx("En discurso indirecto formal: Konjunktiv I.", "In formeller indirekter Rede: Konjunktiv I.", "In formal reported speech: Konjunktiv I."),
    },
    quiz: [
      { q: "Der Sprecher sagt, die Lage ___ stabil.", options: ["sei", "ist", "wäre"], answer: "sei", why: tx("sein → sei.", "sein → sei.", "sein → sei.") },
      { q: "Er behauptet, er ___ nichts davon gewusst.", options: ["habe", "hat", "haben"], answer: "habe", why: tx("haben → er habe.", "haben → er habe.", "haben → er habe.") },
      { q: "Die Firmen erklären, sie ___ keine Probleme.", options: ["haben", "hätten", "habe"], answer: "hätten", why: tx("sie haben = indicativo, por eso hätten.", "sie haben = Indikativ, deshalb hätten.", "sie haben looks indicative, so use hätten.") },
    ],
  },

  "passiv-ersatzformen": {
    category: "stil",
    what: tx(
      "Estas formas dicen lo mismo que una pasiva (a menudo con können o müssen), pero de otra manera:\n1. sein + zu + infinitivo: Das Problem ist zu lösen (= kann/muss gelöst werden).\n2. sich lassen + infinitivo: Das lässt sich ändern (= kann geändert werden).\n3. Adjetivo en -bar: Das ist machbar (= kann gemacht werden).",
      "Passiv-Ersatzformen sagen dasselbe wie ein Passiv (oft mit können oder müssen), nur anders:\n1. sein + zu + Infinitiv: Das Problem ist zu lösen (= kann/muss gelöst werden).\n2. sich lassen + Infinitiv: Das lässt sich ändern (= kann geändert werden).\n3. Adjektiv auf -bar: Das ist machbar (= kann gemacht werden).",
      "Passive alternatives say the same as a passive (often with können or müssen) in another way:\n1. sein + zu + infinitive: Das Problem ist zu lösen (= kann/muss gelöst werden).\n2. sich lassen + infinitive: Das lässt sich ändern (= kann geändert werden).\n3. Adjective in -bar: Das ist machbar (= kann gemacht werden).",
    ),
    steps: [
      tx("sein + zu + infinitivo = posibilidad o necesidad: Der Antrag [v:ist] bis Freitag [v:abzugeben].", "sein + zu + Infinitiv = Möglichkeit oder Pflicht: Der Antrag [v:ist] bis Freitag [v:abzugeben].", "sein + zu + infinitive = possibility or obligation: Der Antrag [v:ist] bis Freitag [v:abzugeben]."),
      tx("Adjetivo en -bar = se puede: Das Wasser ist trink[v:bar].", "Adjektiv auf -bar = man kann: Das Wasser ist trink[v:bar].", "Adjective in -bar = can be done: Das Wasser ist trink[v:bar]."),
      tx("sich lassen + infinitivo = se puede: Das Fenster [v:lässt sich] nicht [v:öffnen].", "sich lassen + Infinitiv = man kann: Das Fenster [v:lässt sich] nicht [v:öffnen].", "sich lassen + infinitive = can be done: Das Fenster [v:lässt sich] nicht [v:öffnen]."),
    ],
    mistake: {
      wrong: "Das Formular ist zu ausfüllen.",
      right: "Das Formular ist aus[v:zu]füllen.",
      why: tx("En verbos separables, zu va entre el prefijo y la raíz.", "Bei trennbaren Verben steht zu zwischen Vorsilbe und Stamm.", "With separable verbs, zu goes between prefix and stem."),
    },
    quiz: [
      { q: "Diese Frage ist leicht zu ___.", options: ["beantworten", "beantwortet", "beantwortbar"], answer: "beantworten", why: tx("sein + zu + infinitivo.", "sein + zu + Infinitiv.", "sein + zu + infinitive.") },
      { q: "Der Text lässt sich gut ___.", options: ["übersetzen", "übersetzt", "zu übersetzen"], answer: "übersetzen", why: tx("lassen + infinitivo sin zu.", "lassen + Infinitiv ohne zu.", "lassen + infinitive without zu.") },
      { q: "Man kann den Fehler nicht erkennen. → Der Fehler ist nicht ___.", options: ["erkennbar", "erkannt", "erkennend"], answer: "erkennbar", why: tx("-bar = se puede.", "-bar = man kann.", "-bar = can be done.") },
    ],
  },

  funktionsverbgefuege: {
    category: "stil",
    what: tx(
      "Un Funktionsverbgefüge es una combinación fija de sustantivo + verbo.\n1. Significa lo mismo que un verbo simple: eine Entscheidung treffen = entscheiden.\n2. Suena más formal: típico de textos oficiales y de trabajo.\n3. El verbo pierde casi todo su significado; el sentido está en el sustantivo.",
      "Ein Funktionsverbgefüge ist eine feste Verbindung aus Nomen + Verb.\n1. Es bedeutet dasselbe wie ein einfaches Verb: eine Entscheidung treffen = entscheiden.\n2. Es klingt formeller: typisch für Amts- und Berufstexte.\n3. Das Verb verliert fast seine Bedeutung; der Sinn steckt im Nomen.",
      "A Funktionsverbgefüge is a fixed noun + verb combination.\n1. It means the same as a simple verb: eine Entscheidung treffen = entscheiden.\n2. It sounds more formal: typical of official and work texts.\n3. The verb loses most of its meaning; the sense is in the noun.",
    ),
    steps: [
      tx("El significado está en el sustantivo: Kritik üben = kritisieren.", "Die Bedeutung steckt im Nomen: Kritik üben = kritisieren.", "The meaning sits in the noun: Kritik üben = kritisieren."),
      tx("El verbo es fijo: no se puede cambiar. Se dice eine Frage [v:stellen], no eine Frage machen.", "Das Verb ist fest und lässt sich nicht tauschen: eine Frage [v:stellen], nicht eine Frage machen.", "The verb is fixed and can't be swapped: eine Frage [v:stellen], not eine Frage machen."),
      tx("Apréndelos como bloque: in Frage kommen, zur Verfügung stehen, in Kraft treten.", "Lerne sie als Block: in Frage kommen, zur Verfügung stehen, in Kraft treten.", "Learn them as chunks: in Frage kommen, zur Verfügung stehen, in Kraft treten."),
    ],
    mistake: {
      wrong: "Wir müssen eine Entscheidung machen.",
      right: "Wir müssen eine Entscheidung [v:treffen].",
      why: tx("Entscheidung va con treffen (calco del español: tomar una decisión).", "Entscheidung gehört zu treffen.", "Entscheidung goes with treffen."),
    },
    quiz: [
      { q: "Das Gesetz tritt im Januar in ___.", options: ["Kraft", "Frage", "Ordnung"], answer: "Kraft", why: tx("in Kraft treten = entrar en vigor.", "in Kraft treten = gültig werden.", "in Kraft treten = come into force.") },
      { q: "Darf ich Ihnen eine Frage ___?", options: ["stellen", "machen", "geben"], answer: "stellen", why: tx("eine Frage stellen.", "eine Frage stellen.", "eine Frage stellen.") },
      { q: "Der Raum steht allen zur ___.", options: ["Verfügung", "Kraft", "Sprache"], answer: "Verfügung", why: tx("zur Verfügung stehen = estar disponible.", "zur Verfügung stehen = verfügbar sein.", "zur Verfügung stehen = be available.") },
    ],
  },

  modalpartikeln: {
    category: "stil",
    what: tx(
      "Las partículas modales no cambian el contenido, sino el tono. Son típicas del alemán hablado:\n1. mal: suaviza: Komm mal her!\n2. doch: insiste o reprocha: Komm doch mit!\n3. ja: algo que ambos ya saben: Das ist ja toll!\n4. denn: hace la pregunta más amable: Wie geht's denn?\n5. halt / eben: así es, no se puede cambiar.\n6. wohl: suposición.",
      "Modalpartikeln ändern nicht den Inhalt, sondern den Ton. Sie sind typisch für gesprochenes Deutsch:\n1. mal: macht freundlicher: Komm mal her!\n2. doch: drängt oder widerspricht: Komm doch mit!\n3. ja: etwas, das beide schon wissen: Das ist ja toll!\n4. denn: macht Fragen freundlicher: Wie geht's denn?\n5. halt / eben: Es ist so, man kann es nicht ändern.\n6. wohl: Vermutung.",
      "Modal particles don't change the content, only the tone. They're typical of spoken German:\n1. mal: softens: Komm mal her!\n2. doch: urges or contradicts: Komm doch mit!\n3. ja: something both people already know: Das ist ja toll!\n4. denn: makes questions friendlier: Wie geht's denn?\n5. halt / eben: that's how it is, can't be changed.\n6. wohl: a guess.",
    ),
    steps: [
      tx("Decide el tono: mal suaviza una petición, doch insiste, ja indica algo conocido, denn muestra interés en preguntas.", "Wähle den Ton: mal macht eine Bitte weicher, doch betont, ja zeigt Bekanntes, denn zeigt Interesse in Fragen.", "Choose the tone: mal softens a request, doch insists, ja marks something known, denn shows interest in questions."),
      tx("Ponlas en el centro de la oración, después del verbo y normalmente después de los pronombres: Komm [v:doch] mal her!", "Stell sie ins Mittelfeld, nach dem Verb und meist nach den Pronomen: Komm [v:doch] mal her!", "Put them in the middle of the sentence, after the verb and usually after pronouns: Komm [v:doch] mal her!"),
      tx("Nunca van en la posición 1 ni llevan acento.", "Sie stehen nie auf Position 1 und sind unbetont.", "They never stand in position 1 and are unstressed."),
    ],
    mistake: {
      wrong: "Doch komm her!",
      right: "Komm [v:doch] her!",
      why: tx("La partícula modal nunca va al principio.", "Die Modalpartikel steht nie am Anfang.", "A modal particle never comes first."),
    },
    quiz: [
      { q: "Kannst du ___ das Fenster zumachen?", options: ["mal", "denn", "ja"], answer: "mal", why: tx("Petición amable: mal.", "Freundliche Bitte: mal.", "Friendly request: mal.") },
      { q: "Was machst du ___ hier?", options: ["denn", "mal", "eben"], answer: "denn", why: tx("Pregunta con interés o sorpresa: denn.", "Frage mit Interesse oder Überraschung: denn.", "Question with interest or surprise: denn.") },
      { q: "Das weißt du ___, wir haben darüber gesprochen.", options: ["ja", "mal", "denn"], answer: "ja", why: tx("Algo ya conocido: ja.", "Bekanntes: ja.", "Something already known: ja.") },
    ],
  },
};
