/**
 * Weitere Grammatikthemen (Lehrplan A1–C2 nach GER/Goethe), mit Millys Lektion.
 * Eigene Texte. Entwurf, bis Monica prüft.
 */
import type { GrammarTopic } from "./grammar";
import { tx } from "./grammar-lessons";

export const EXTRA_TOPICS: GrammarTopic[] = [
  // ───────────── A1 ─────────────
  {
    slug: "personalpronomen",
    level: "A1",
    category: "pronomen",
    title: tx("Pronombres personales", "Personalpronomen", "Personal pronouns"),
    summary: tx("ich, du, er, sie, es … y cuándo usar Sie.", "ich, du, er, sie, es … und wann man Sie sagt.", "ich, du, er, sie, es … and when to say Sie."),
    what: tx(
      "Los pronombres personales reemplazan a una persona o cosa: Monica → sie.\n1. ich, du, er/sie/es, wir, ihr, sie, Sie: son las formas básicas.\n2. Siempre van con el verbo: en español dices «trabajo», en alemán siempre «ich arbeite».\n3. Sie con mayúscula: es el «usted».",
      "Personalpronomen ersetzen eine Person oder Sache: Monica → sie.\n1. ich, du, er/sie/es, wir, ihr, sie, Sie: das sind die Grundformen.\n2. Sie stehen immer beim Verb: Im Spanischen sagt man „trabajo“, im Deutschen immer „ich arbeite“.\n3. Sie mit großem S: die höfliche Form.",
      "Personal pronouns replace a person or thing: Monica → sie.\n1. ich, du, er/sie/es, wir, ihr, sie, Sie: these are the basic forms.\n2. They always go with the verb: Spanish says “trabajo”, German always says “ich arbeite”.\n3. Sie with a capital S: the polite “you”.",
    ),
    steps: [
      tx("Elige la persona: ich, du, er/sie/es, wir, ihr, sie/Sie.", "Wähle die Person: ich, du, er/sie/es, wir, ihr, sie/Sie.", "Pick the person: ich, du, er/sie/es, wir, ihr, sie/Sie."),
      tx("Para cosas usa el género de la palabra: der Tisch → [m:er], die Lampe → [f:sie], das Buch → [n:es].", "Bei Sachen zählt das Geschlecht des Wortes: der Tisch → [m:er], die Lampe → [f:sie], das Buch → [n:es].", "For things, use the word's gender: der Tisch → [m:er], die Lampe → [f:sie], das Buch → [n:es]."),
      tx("Con desconocidos usa Sie (con mayúscula) y el verbo en -en: Wie heißen Sie?", "Bei Fremden sagst du Sie (groß) und das Verb endet auf -en: Wie heißen Sie?", "With strangers use Sie (capitalised) with the verb in -en: Wie heißen Sie?"),
    ],
    rule: tx(
      "Hay tres formas de sie: sie (ella), sie (ellos/ellas) y Sie (usted/ustedes). El verbo te ayuda: sie ist = ella es; sie sind = ellos son; Sie sind = usted es.",
      "Es gibt drei sie: sie (sie, eine Frau), sie (Plural) und Sie (höflich). Das Verb hilft: sie ist = eine Person; sie sind = mehrere; Sie sind = höflich.",
      "There are three sie: sie (she), sie (they) and Sie (polite you). The verb helps: sie ist = she is; sie sind = they are; Sie sind = you are (polite).",
    ),
    table: {
      head: ["", "Singular", "Plural"],
      rows: [
        ["1.", "ich", "wir"],
        ["2.", "du", "ihr"],
        ["3.", "[m:er] · [f:sie] · [n:es]", "[p:sie]"],
        ["höflich", "Sie", "Sie"],
      ],
    },
    examples: [
      { de: "Der Kaffee ist heiß. [m:Er] ist frisch.", note: tx("Kaffee es masculino → er.", "Kaffee ist maskulin → er.", "Kaffee is masculine → er.") },
      { de: "Die Tür ist offen. [f:Sie] ist alt.", note: tx("Tür es femenino → sie.", "Tür ist feminin → sie.", "Tür is feminine → sie.") },
      { de: "Woher kommen Sie?", note: tx("Forma de cortesía.", "Höflichkeitsform.", "Polite form.") },
    ],
    tip: tx("Es regnet, es ist kalt: para el clima y la hora siempre usas es.", "Es regnet, es ist kalt: Für Wetter und Uhrzeit nimmst du immer es.", "Es regnet, es ist kalt: weather and time always use es."),
    mistake: { wrong: "Ist sehr gut.", right: "[n:Es] ist sehr gut.", why: tx("El sujeto no puede faltar.", "Das Subjekt darf nicht fehlen.", "The subject can't be missing.") },
    quiz: [
      { q: "Das Auto ist neu. ___ ist rot.", options: ["Er", "Sie", "Es"], answer: "Es", why: tx("das Auto → es.", "das Auto → es.", "das Auto → es.") },
      { q: "Herr Müller, kommen ___ aus Wien?", options: ["du", "Sie", "ihr"], answer: "Sie", why: tx("Forma de cortesía.", "Höflich: Sie.", "Polite: Sie.") },
      { q: "Anna und ich lernen Deutsch. ___ lernen jeden Tag.", options: ["Sie", "Ihr", "Wir"], answer: "Wir", why: tx("Anna y yo = wir.", "Anna und ich = wir.", "Anna and I = wir.") },
    ],
  },
  {
    slug: "satzstellung",
    level: "A1",
    category: "satz",
    title: tx("Orden de la oración y preguntas", "Satzstellung und Fragen", "Word order and questions"),
    summary: tx("El verbo en la posición 2 y cómo hacer preguntas.", "Das Verb auf Position 2 und wie man Fragen stellt.", "The verb in position 2 and how to ask questions."),
    what: tx(
      "La regla de oro del alemán:\n1. El verbo conjugado va siempre en la posición 2.\n2. En la posición 1 puede ir el sujeto, un tiempo o un lugar: Heute arbeite ich.\n3. Si algo que no es el sujeto va primero, el sujeto pasa detrás del verbo.",
      "Die goldene Regel im Deutschen:\n1. Das konjugierte Verb steht immer auf Position 2.\n2. Auf Position 1 kann das Subjekt, eine Zeit oder ein Ort stehen: Heute arbeite ich.\n3. Steht etwas anderes als das Subjekt vorne, kommt das Subjekt hinter das Verb.",
      "The golden rule of German:\n1. The conjugated verb is always in position 2.\n2. Position 1 can be the subject, a time or a place: Heute arbeite ich.\n3. If something other than the subject comes first, the subject moves behind the verb.",
    ),
    steps: [
      tx("Oración normal: algo en posición 1, verbo en 2: Ich [v:lerne] heute. / Heute [v:lerne] ich.", "Aussagesatz: etwas auf Position 1, Verb auf 2: Ich [v:lerne] heute. / Heute [v:lerne] ich.", "Statement: something in position 1, verb in 2: Ich [v:lerne] heute. / Heute [v:lerne] ich."),
      tx("Pregunta con W (wer, was, wo, wann…): W-palabra + verbo: Wo [v:wohnst] du?", "W-Frage (wer, was, wo, wann …): W-Wort + Verb: Wo [v:wohnst] du?", "W-question (wer, was, wo, wann …): W-word + verb: Wo [v:wohnst] du?"),
      tx("Pregunta de sí/no: el verbo va primero: [v:Wohnst] du in Puebla?", "Ja/Nein-Frage: Das Verb steht vorne: [v:Wohnst] du in Puebla?", "Yes/no question: the verb comes first: [v:Wohnst] du in Puebla?"),
    ],
    rule: tx(
      "Si empiezas con tiempo o lugar (Heute, Morgen, In Berlin), el sujeto pasa detrás del verbo. Esto es diferente del español.",
      "Beginnst du mit Zeit oder Ort (Heute, Morgen, In Berlin), steht das Subjekt hinter dem Verb. Das ist anders als im Spanischen.",
      "If you start with time or place (Heute, Morgen, In Berlin), the subject moves behind the verb. That's different from Spanish.",
    ),
    examples: [
      { de: "Morgen [v:fahre] ich nach Hamburg.", note: tx("Tiempo en 1, verbo en 2.", "Zeit auf 1, Verb auf 2.", "Time in 1, verb in 2.") },
      { de: "Was [v:machst] du am Wochenende?", note: tx("Pregunta W.", "W-Frage.", "W-question.") },
      { de: "[v:Hast] du Zeit?", note: tx("Pregunta de sí/no.", "Ja/Nein-Frage.", "Yes/no question.") },
    ],
    tip: tx("Cuenta las posiciones, no las palabras: In der Schule es una sola posición.", "Zähl Positionen, nicht Wörter: In der Schule ist eine Position.", "Count positions, not words: In der Schule is a single position."),
    mistake: { wrong: "Heute ich gehe ins Kino.", right: "Heute [v:gehe] ich ins Kino.", why: tx("El verbo tiene que ir en la posición 2.", "Das Verb muss auf Position 2.", "The verb must be in position 2.") },
    quiz: [
      { q: "Am Montag ___ ich Deutsch.", options: ["lerne", "ich lerne", "lernen"], answer: "lerne", why: tx("Verbo en posición 2.", "Verb auf Position 2.", "Verb in position 2.") },
      { q: "___ du Kinder?", options: ["Hast", "Du hast", "Haben"], answer: "Hast", why: tx("Pregunta sí/no: verbo primero.", "Ja/Nein-Frage: Verb zuerst.", "Yes/no question: verb first.") },
      { q: "Woher ___ ihr?", options: ["kommt", "kommen", "kommst"], answer: "kommt", why: tx("ihr → -t.", "ihr → -t.", "ihr → -t.") },
    ],
  },
  {
    slug: "negation",
    level: "A1",
    category: "satz",
    title: tx("Negación: nicht y kein", "Negation: nicht und kein", "Negation: nicht and kein"),
    summary: tx("Cuándo se dice nicht y cuándo kein.", "Wann man nicht sagt und wann kein.", "When to say nicht and when kein."),
    what: tx(
      "En español solo tienes no. En alemán hay dos palabras:\n1. kein: niega un sustantivo (no un/ningún).\n2. nicht: niega todo lo demás: verbos, adjetivos y sustantivos con der/die/das.",
      "Im Spanischen gibt es nur no. Im Deutschen gibt es zwei Wörter:\n1. kein: verneint ein Nomen ohne bestimmten Artikel.\n2. nicht: verneint alles andere: Verben, Adjektive und Nomen mit der/die/das.",
      "Spanish has only no. German has two words:\n1. kein: negates a noun with ein or no article.\n2. nicht: negates everything else: verbs, adjectives and nouns with der/die/das.",
    ),
    steps: [
      tx("¿Hay ein o ningún artículo delante del sustantivo? → kein: ein Auto → [n:kein] Auto.", "Steht ein oder kein Artikel vor dem Nomen? → kein: ein Auto → [n:kein] Auto.", "Is there ein or no article before the noun? → kein: ein Auto → [n:kein] Auto."),
      tx("Kein lleva las mismas terminaciones que ein: [m:keinen] Hund, [f:keine] Zeit, [p:keine] Kinder.", "kein hat dieselben Endungen wie ein: [m:keinen] Hund, [f:keine] Zeit, [p:keine] Kinder.", "kein takes the same endings as ein: [m:keinen] Hund, [f:keine] Zeit, [p:keine] Kinder."),
      tx("En los demás casos → nicht, normalmente al final o antes de la palabra negada: Ich komme [v:nicht].", "Sonst → nicht, meist am Ende oder vor dem verneinten Wort: Ich komme [v:nicht].", "Otherwise → nicht, usually at the end or before the negated word: Ich komme [v:nicht]."),
    ],
    rule: tx(
      "nicht va antes de adjetivos (nicht teuer), antes de lugares (nicht in Berlin) y al final con verbos simples (Ich verstehe das nicht).",
      "nicht steht vor Adjektiven (nicht teuer), vor Ortsangaben (nicht in Berlin) und bei einfachen Verben am Ende (Ich verstehe das nicht).",
      "nicht goes before adjectives (nicht teuer), before places (nicht in Berlin) and at the end with simple verbs (Ich verstehe das nicht).",
    ),
    examples: [
      { de: "Ich habe [m:keinen] Hunger.", note: tx("Hunger sin artículo → kein.", "Hunger ohne Artikel → kein.", "Hunger without article → kein.") },
      { de: "Das Hotel ist [v:nicht] teuer.", note: tx("Adjetivo → nicht.", "Adjektiv → nicht.", "Adjective → nicht.") },
      { de: "Ich finde den Schlüssel [v:nicht].", note: tx("den Schlüssel (con der) → nicht.", "den Schlüssel (mit der) → nicht.", "den Schlüssel (with der) → nicht.") },
    ],
    tip: tx("Truco: si en la frase positiva hay ein, en la negativa hay kein.", "Trick: Steht im positiven Satz ein, steht im negativen kein.", "Trick: if the positive sentence has ein, the negative one has kein."),
    mistake: { wrong: "Ich habe nicht ein Auto.", right: "Ich habe [n:kein] Auto.", why: tx("ein + sustantivo se niega con kein.", "ein + Nomen verneint man mit kein.", "ein + noun is negated with kein.") },
    quiz: [
      { q: "Ich trinke ___ Kaffee.", options: ["keinen", "nicht", "kein"], answer: "keinen", why: tx("Sustantivo sin artículo, acusativo masculino: keinen.", "Nomen ohne Artikel, Akkusativ maskulin: keinen.", "Noun without article, masculine accusative: keinen.") },
      { q: "Das Wetter ist ___ gut.", options: ["kein", "nicht", "keine"], answer: "nicht", why: tx("Adjetivo → nicht.", "Adjektiv → nicht.", "Adjective → nicht.") },
      { q: "Wir haben ___ Zeit.", options: ["nicht", "keine", "keinen"], answer: "keine", why: tx("die Zeit → keine.", "die Zeit → keine.", "die Zeit → keine.") },
    ],
  },
  {
    slug: "possessivartikel",
    level: "A1",
    category: "pronomen",
    title: tx("Posesivos: mein, dein, sein…", "Possessivartikel: mein, dein, sein …", "Possessives: mein, dein, sein …"),
    summary: tx("Cómo decir mi, tu, su en alemán.", "So sagst du, wem etwas gehört.", "How to say my, your, his, her in German."),
    what: tx(
      "Los posesivos dicen de quién es algo: mein Hund (mi perro).\n1. mein, dein, sein, ihr, unser, euer, ihr, Ihr: una forma para cada persona.\n2. Llevan las mismas terminaciones que ein: meine Katze, meinen Hund.\n3. Cuidado: el «su» del español puede ser sein (de él), ihr (de ella / de ellos) o Ihr (de usted).",
      "Possessivartikel sagen, wem etwas gehört: mein Hund.\n1. mein, dein, sein, ihr, unser, euer, ihr, Ihr: eine Form für jede Person.\n2. Sie haben dieselben Endungen wie ein: meine Katze, meinen Hund.\n3. Achtung: Das spanische „su“ kann sein, ihr oder Ihr sein.",
      "Possessives say who something belongs to: mein Hund (my dog).\n1. mein, dein, sein, ihr, unser, euer, ihr, Ihr: one form for each person.\n2. They take the same endings as ein: meine Katze, meinen Hund.\n3. Careful: Spanish “su” can be sein (his), ihr (her / their) or Ihr (your, polite).",
    ),
    steps: [
      tx("Elige el posesivo según el dueño: ich → mein, du → dein, er → sein, sie → ihr, wir → unser, ihr → euer, Sie → Ihr.", "Wähle nach dem Besitzer: ich → mein, du → dein, er → sein, sie → ihr, wir → unser, ihr → euer, Sie → Ihr.", "Choose by owner: ich → mein, du → dein, er → sein, sie → ihr, wir → unser, ihr → euer, Sie → Ihr."),
      tx("La terminación depende de la cosa poseída, como con ein: mein Hund, mein[f:e] Katze.", "Die Endung richtet sich nach dem Besitz, wie bei ein: mein Hund, mein[f:e] Katze.", "The ending depends on the thing owned, like ein: mein Hund, mein[f:e] Katze."),
      tx("En acusativo masculino: mein[m:en] Bruder, sein[m:en] Vater.", "Akkusativ maskulin: mein[m:en] Bruder, sein[m:en] Vater.", "Masculine accusative: mein[m:en] Bruder, sein[m:en] Vater."),
    ],
    rule: tx(
      "sein = de él (o de algo masculino/neutro), ihr = de ella o de ellos, Ihr = de usted. Monica und ihr Mann = Monica y su esposo.",
      "sein = von ihm (oder von etwas Maskulinem/Neutralem), ihr = von ihr oder von ihnen, Ihr = höflich. Monica und ihr Mann.",
      "sein = his (or its for masculine/neuter), ihr = her or their, Ihr = your (polite). Monica und ihr Mann = Monica and her husband.",
    ),
    table: {
      head: ["", "maskulin", "feminin", "neutral", "Plural"],
      rows: [
        ["Nominativ", "mein", "mein[f:e]", "mein", "mein[p:e]"],
        ["Akkusativ", "mein[m:en]", "mein[f:e]", "mein", "mein[p:e]"],
      ],
    },
    examples: [
      { de: "Das ist [f:meine] Schwester.", note: tx("Schwester es femenino → meine.", "Schwester ist feminin → meine.", "Schwester is feminine → meine.") },
      { de: "Dominic sucht [m:seinen] Schlüssel.", note: tx("De él, acusativo masculino.", "Von ihm, Akkusativ maskulin.", "His, masculine accusative.") },
      { de: "Monica liebt [m:ihren] Hund.", note: tx("De ella → ihr + -en.", "Von ihr → ihr + -en.", "Hers → ihr + -en.") },
    ],
    tip: tx("euer pierde la e cuando lleva terminación: eure Kinder.", "euer verliert das e, wenn eine Endung kommt: eure Kinder.", "euer drops its e when an ending is added: eure Kinder."),
    mistake: { wrong: "Monica und sein Mann", right: "Monica und [m:ihr] Mann", why: tx("Monica es mujer → ihr, aunque Mann sea masculino.", "Monica ist eine Frau → ihr, auch wenn Mann maskulin ist.", "Monica is a woman → ihr, even though Mann is masculine.") },
    quiz: [
      { q: "Wie heißt ___ Mutter, Paul?", options: ["deine", "dein", "deinen"], answer: "deine", why: tx("du + Mutter (f) → deine.", "du + Mutter (f) → deine.", "du + Mutter (f) → deine.") },
      { q: "Wir besuchen ___ Großvater.", options: ["unser", "unseren", "unsere"], answer: "unseren", why: tx("Acusativo masculino → -en.", "Akkusativ maskulin → -en.", "Masculine accusative → -en.") },
      { q: "Lena ruft ___ Freundin an.", options: ["ihre", "seine", "ihr"], answer: "ihre", why: tx("De ella, Freundin femenino → ihre.", "Von ihr, Freundin feminin → ihre.", "Hers, feminine Freundin → ihre.") },
    ],
  },
  {
    slug: "plural",
    level: "A1",
    category: "nomen",
    title: tx("El plural", "Der Plural", "The plural"),
    summary: tx("Las cinco formas de hacer plurales.", "Die fünf Pluralformen.", "The five plural patterns."),
    what: tx(
      "En español casi siempre añades -s. En alemán hay varias terminaciones:\n1. -e: der Tag → die Tage (a veces con diéresis: der Stuhl → die Stühle).\n2. -er: das Kind → die Kinder (a menudo con diéresis: das Buch → die Bücher).\n3. -(e)n: die Frau → die Frauen.\n4. -s: das Auto → die Autos.\n5. Sin terminación: der Lehrer → die Lehrer.\nEl artículo en plural es siempre die. Lo mejor: aprende cada sustantivo con su plural.",
      "Im Spanischen hängt man fast immer -s an. Im Deutschen gibt es mehrere Endungen:\n1. -e: der Tag → die Tage (manchmal mit Umlaut: der Stuhl → die Stühle).\n2. -er: das Kind → die Kinder (oft mit Umlaut: das Buch → die Bücher).\n3. -(e)n: die Frau → die Frauen.\n4. -s: das Auto → die Autos.\n5. Keine Endung: der Lehrer → die Lehrer.\nDer Artikel im Plural ist immer die. Am besten lernst du jedes Nomen mit Plural.",
      "Spanish nearly always adds -s. German has several endings:\n1. -e: der Tag → die Tage (sometimes with an umlaut: der Stuhl → die Stühle).\n2. -er: das Kind → die Kinder (often with an umlaut: das Buch → die Bücher).\n3. -(e)n: die Frau → die Frauen.\n4. -s: das Auto → die Autos.\n5. No ending: der Lehrer → die Lehrer.\nThe plural article is always die. Best: learn every noun with its plural.",
    ),
    steps: [
      tx("Aprende el plural con la palabra: der Tisch, die Tisch[p:e].", "Lerne den Plural mit dem Wort: der Tisch, die Tisch[p:e].", "Learn the plural with the word: der Tisch, die Tisch[p:e]."),
      tx("Femeninos casi siempre -(e)n: die Lampe → die Lampe[p:n], die Zeitung → die Zeitung[p:en].", "Feminine Nomen fast immer -(e)n: die Lampe → die Lampe[p:n], die Zeitung → die Zeitung[p:en].", "Feminine nouns almost always take -(e)n: die Lampe → die Lampe[p:n], die Zeitung → die Zeitung[p:en]."),
      tx("Palabras extranjeras o en vocal: -s: das Auto → die Auto[p:s].", "Fremdwörter oder Wörter auf Vokal: -s: das Auto → die Auto[p:s].", "Foreign words or words ending in a vowel: -s: das Auto → die Auto[p:s]."),
    ],
    rule: tx(
      "Masculinos y neutros en -er, -el, -en no cambian o solo llevan diéresis: der Lehrer → die Lehrer, der Vater → die Väter. Muchos neutros cortos llevan -er: das Kind → die Kinder.",
      "Maskuline und neutrale Nomen auf -er, -el, -en bleiben gleich oder bekommen nur einen Umlaut: der Lehrer → die Lehrer, der Vater → die Väter. Viele kurze neutrale Nomen bekommen -er: das Kind → die Kinder.",
      "Masculine and neuter nouns in -er, -el, -en stay the same or just get an umlaut: der Lehrer → die Lehrer, der Vater → die Väter. Many short neuter nouns take -er: das Kind → die Kinder.",
    ),
    table: {
      head: ["Endung", "Singular", "Plural"],
      rows: [
        ["-e", "der Hund", "die Hund[p:e]"],
        ["-er", "das Buch", "die Büch[p:er]"],
        ["-(e)n", "die Frau", "die Frau[p:en]"],
        ["-s", "das Hotel", "die Hotel[p:s]"],
        ["–", "der Lehrer", "die Lehrer"],
      ],
    },
    examples: [
      { de: "[p:Die] Kinder spielen im Park.", note: tx("das Kind → die Kinder.", "das Kind → die Kinder.", "das Kind → die Kinder.") },
      { de: "Ich habe zwei Schwester[p:n].", note: tx("Femenino → -n.", "Feminin → -n.", "Feminine → -n.") },
      { de: "[p:Die] Äpfel sind rot.", note: tx("der Apfel → die Äpfel (diéresis).", "der Apfel → die Äpfel (Umlaut).", "der Apfel → die Äpfel (umlaut).") },
    ],
    tip: tx("En el diccionario: Hund, der, -e significa plural die Hunde.", "Im Wörterbuch bedeutet Hund, der, -e: Plural die Hunde.", "In the dictionary, Hund, der, -e means the plural is die Hunde."),
    mistake: { wrong: "die Kinds", right: "die Kind[p:er]", why: tx("No todos los plurales llevan -s.", "Nicht jeder Plural hat -s.", "Not every plural takes -s.") },
    quiz: [
      { q: "die Blume → zwei ___", options: ["Blumen", "Blumes", "Blume"], answer: "Blumen", why: tx("Femenino en -e → -n.", "Feminin auf -e → -n.", "Feminine in -e → -n.") },
      { q: "das Handy → viele ___", options: ["Handys", "Handyen", "Handyer"], answer: "Handys", why: tx("Palabra extranjera → -s.", "Fremdwort → -s.", "Foreign word → -s.") },
      { q: "der Lehrer → die ___", options: ["Lehrers", "Lehrer", "Lehrern"], answer: "Lehrer", why: tx("-er: sin cambio.", "-er: keine Änderung.", "-er: no change.") },
    ],
  },
  {
    slug: "trennbare-verben",
    level: "A1",
    category: "verben",
    title: tx("Verbos separables", "Trennbare Verben", "Separable verbs"),
    summary: tx("aufstehen, einkaufen, anrufen: el prefijo se va al final.", "aufstehen, einkaufen, anrufen: Die Vorsilbe geht ans Ende.", "aufstehen, einkaufen, anrufen: the prefix moves to the end."),
    what: tx(
      "Muchos verbos tienen un prefijo que se separa: aufstehen (levantarse).\n1. El verbo va en la posición 2: Ich stehe …\n2. El prefijo va al final de la oración: Ich stehe um 7 Uhr auf.\n3. El prefijo cambia el significado: kommen (venir), ankommen (llegar), mitkommen (acompañar).",
      "Viele Verben haben eine Vorsilbe, die sich abtrennt: aufstehen.\n1. Das Verb steht auf Position 2: Ich stehe …\n2. Die Vorsilbe geht ans Satzende: Ich stehe um 7 Uhr auf.\n3. Die Vorsilbe ändert die Bedeutung: kommen, ankommen, mitkommen.",
      "Many verbs have a prefix that splits off: aufstehen (get up).\n1. The verb goes in position 2: Ich stehe …\n2. The prefix goes to the end of the sentence: Ich stehe um 7 Uhr auf.\n3. The prefix changes the meaning: kommen (come), ankommen (arrive), mitkommen (come along).",
    ),
    steps: [
      tx("Reconoce el prefijo: an-, auf-, aus-, ein-, mit-, zu-, zurück- … (llevan el acento).", "Erkenne die Vorsilbe: an-, auf-, aus-, ein-, mit-, zu-, zurück- … (sie ist betont).", "Spot the prefix: an-, auf-, aus-, ein-, mit-, zu-, zurück- … (it's stressed)."),
      tx("Conjuga la raíz en posición 2: Ich [v:rufe] dich …", "Konjugiere den Stamm auf Position 2: Ich [v:rufe] dich …", "Conjugate the stem in position 2: Ich [v:rufe] dich …"),
      tx("Pon el prefijo al final: Ich rufe dich morgen [v:an].", "Stell die Vorsilbe ans Ende: Ich rufe dich morgen [v:an].", "Put the prefix at the end: Ich rufe dich morgen [v:an]."),
    ],
    rule: tx(
      "Con modales o en oraciones subordinadas el verbo queda junto: Ich muss früh aufstehen. …, weil ich früh aufstehe. Los prefijos be-, ge-, er-, ver-, zer-, ent- nunca se separan.",
      "Mit Modalverben oder im Nebensatz bleibt das Verb zusammen: Ich muss früh aufstehen. …, weil ich früh aufstehe. Die Vorsilben be-, ge-, er-, ver-, zer-, ent- trennt man nie.",
      "With modals or in subordinate clauses the verb stays together: Ich muss früh aufstehen. …, weil ich früh aufstehe. The prefixes be-, ge-, er-, ver-, zer-, ent- never split.",
    ),
    examples: [
      { de: "Wir [v:kaufen] am Samstag [v:ein].", note: tx("einkaufen = hacer las compras.", "einkaufen", "einkaufen = go shopping.") },
      { de: "Der Film [v:fängt] um acht [v:an].", note: tx("anfangen = empezar.", "anfangen", "anfangen = start.") },
      { de: "Ich möchte heute [v:fernsehen].", note: tx("Con modal: junto al final.", "Mit Modalverb: zusammen am Ende.", "With a modal: together at the end.") },
    ],
    tip: tx("Lee la oración hasta el final: el prefijo puede cambiar todo (Ich mache die Tür … zu / auf).", "Lies den Satz bis zum Ende: Die Vorsilbe kann alles ändern (Ich mache die Tür … zu / auf).", "Read to the end of the sentence: the prefix can change everything (Ich mache die Tür … zu / auf)."),
    mistake: { wrong: "Ich aufstehe um sieben.", right: "Ich [v:stehe] um sieben [v:auf].", why: tx("El prefijo va al final.", "Die Vorsilbe steht am Ende.", "The prefix goes to the end.") },
    quiz: [
      { q: "Der Zug ___ um zehn Uhr ___. (ankommen)", options: ["kommt … an", "ankommt … –", "an … kommt"], answer: "kommt … an", why: tx("Raíz en 2, prefijo al final.", "Stamm auf 2, Vorsilbe am Ende.", "Stem in 2, prefix at the end.") },
      { q: "Ich muss die Wohnung ___.", options: ["aufräumen", "räumen auf", "räume auf"], answer: "aufräumen", why: tx("Con modal: infinitivo junto.", "Mit Modalverb: Infinitiv zusammen.", "With a modal: infinitive together.") },
      { q: "Sie ___ ihre Freundin. (besuchen)", options: ["besucht", "sucht … be", "be sucht"], answer: "besucht", why: tx("be- no se separa.", "be- trennt man nicht.", "be- doesn't split.") },
    ],
  },
  {
    slug: "imperativ",
    level: "A1",
    category: "verben",
    title: tx("El imperativo", "Der Imperativ", "The imperative"),
    summary: tx("Dar órdenes, consejos e instrucciones.", "Aufforderungen, Tipps und Anleitungen.", "Giving orders, advice and instructions."),
    what: tx(
      "Con el imperativo pides o mandas algo. Hay tres formas:\n1. du (un amigo): Komm!\n2. ihr (varios amigos): Kommt!\n3. Sie (usted / ustedes): Kommen Sie!",
      "Mit dem Imperativ bittest oder forderst du jemanden auf. Es gibt drei Formen:\n1. du (eine Person, die du duzt): Komm!\n2. ihr (mehrere Personen, die du duzt): Kommt!\n3. Sie (höflich): Kommen Sie!",
      "The imperative is for asking or telling someone to do something. There are three forms:\n1. du (one friend): Komm!\n2. ihr (several friends): Kommt!\n3. Sie (polite): Kommen Sie!",
    ),
    steps: [
      tx("du: toma la forma de du y quita -st y du: du kommst → [v:Komm]!", "du: Nimm die du-Form und streich -st und du: du kommst → [v:Komm]!", "du: take the du form, drop -st and du: du kommst → [v:Komm]!"),
      tx("ihr: igual que la forma de ihr, sin ihr: ihr kommt → [v:Kommt]!", "ihr: wie die ihr-Form, ohne ihr: ihr kommt → [v:Kommt]!", "ihr: same as the ihr form, without ihr: ihr kommt → [v:Kommt]!"),
      tx("Sie: verbo primero + Sie: [v:Kommen] Sie bitte!", "Sie: Verb zuerst + Sie: [v:Kommen] Sie bitte!", "Sie: verb first + Sie: [v:Kommen] Sie bitte!"),
    ],
    rule: tx(
      "Los verbos con a → ä pierden la diéresis (fahren: du fährst → Fahr!). Los verbos con e → i la mantienen (nehmen: du nimmst → Nimm!). sein es especial: Sei! Seid! Seien Sie!",
      "Verben mit a → ä verlieren den Umlaut (fahren: du fährst → Fahr!). Verben mit e → i behalten ihn (nehmen: du nimmst → Nimm!). sein ist besonders: Sei! Seid! Seien Sie!",
      "Verbs with a → ä lose the umlaut (fahren: du fährst → Fahr!). Verbs with e → i keep it (nehmen: du nimmst → Nimm!). sein is special: Sei! Seid! Seien Sie!",
    ),
    examples: [
      { de: "[v:Nimm] das Buch mit!", note: tx("nehmen → nimm.", "nehmen → nimm.", "nehmen → nimm.") },
      { de: "[v:Sei] bitte leise!", note: tx("sein → sei.", "sein → sei.", "sein → sei.") },
      { de: "[v:Öffnen] Sie bitte das Fenster.", note: tx("Forma de cortesía.", "Höflich.", "Polite.") },
    ],
    tip: tx("Agrega bitte o mal para sonar más amable: Gib mir mal bitte das Salz.", "Mit bitte oder mal klingt es freundlicher: Gib mir mal bitte das Salz.", "Add bitte or mal to sound friendlier: Gib mir mal bitte das Salz."),
    mistake: { wrong: "Fährst langsam!", right: "[v:Fahr] langsam!", why: tx("Sin -st y sin diéresis.", "Ohne -st und ohne Umlaut.", "No -st and no umlaut.") },
    quiz: [
      { q: "___ mir bitte! (helfen, du)", options: ["Hilf", "Helf", "Hilfst"], answer: "Hilf", why: tx("e → i se mantiene.", "e → i bleibt.", "e → i stays.") },
      { q: "Kinder, ___ eure Hausaufgaben! (machen)", options: ["mach", "macht", "machen"], answer: "macht", why: tx("ihr → macht.", "ihr → macht.", "ihr → macht.") },
      { q: "___ Sie bitte Platz! (nehmen)", options: ["Nimm", "Nehmen", "Nehmt"], answer: "Nehmen", why: tx("Sie: infinitivo + Sie.", "Sie: Infinitiv + Sie.", "Sie: infinitive + Sie.") },
    ],
  },
  {
    slug: "zeitangaben",
    level: "A1",
    category: "praepositionen",
    title: tx("Hora y fechas: am, um, im", "Zeitangaben: am, um, im", "Time words: am, um, im"),
    summary: tx("¿am Montag o im Montag? Preposiciones de tiempo.", "am Montag oder im Montag? Präpositionen der Zeit.", "am Montag or im Montag? Prepositions of time."),
    what: tx(
      "Para decir cuándo pasa algo usas preposiciones de tiempo. Las tres más importantes:\n1. um: la hora.\n2. am: el día o la parte del día.\n3. im: el mes o la estación.",
      "Wenn du sagst, wann etwas passiert, brauchst du Zeitpräpositionen. Die drei wichtigsten:\n1. um: Uhrzeit.\n2. am: Tag oder Tageszeit.\n3. im: Monat oder Jahreszeit.",
      "To say when something happens you use time prepositions. The three key ones:\n1. um: clock time.\n2. am: day or part of the day.\n3. im: month or season.",
    ),
    steps: [
      tx("Hora exacta → [v:um]: um 8 Uhr, um Mitternacht.", "Uhrzeit → [v:um]: um 8 Uhr, um Mitternacht.", "Clock time → [v:um]: um 8 Uhr, um Mitternacht."),
      tx("Días y partes del día → [v:am]: am Montag, am Abend, am 3. Mai.", "Tage und Tageszeiten → [v:am]: am Montag, am Abend, am 3. Mai.", "Days and parts of the day → [v:am]: am Montag, am Abend, am 3. Mai."),
      tx("Meses, estaciones → [v:im]: im Juli, im Winter. Excepción: in der Nacht.", "Monate, Jahreszeiten → [v:im]: im Juli, im Winter. Ausnahme: in der Nacht.", "Months, seasons → [v:im]: im Juli, im Winter. Exception: in der Nacht."),
    ],
    rule: tx(
      "Los años van sin preposición: Ich bin 1990 geboren (o im Jahr 1990). Para periodos: von … bis, seit (desde), vor (hace): vor zwei Jahren.",
      "Jahreszahlen stehen ohne Präposition: Ich bin 1990 geboren (oder im Jahr 1990). Für Zeiträume: von … bis, seit, vor: vor zwei Jahren.",
      "Years take no preposition: Ich bin 1990 geboren (or im Jahr 1990). For periods: von … bis, seit (since), vor (ago): vor zwei Jahren.",
    ),
    examples: [
      { de: "Der Kurs beginnt [v:um] neun Uhr.", note: tx("Hora → um.", "Uhrzeit → um.", "Clock time → um.") },
      { de: "[v:Am] Wochenende besuche ich meine Eltern.", note: tx("Wochenende → am.", "Wochenende → am.", "Wochenende → am.") },
      { de: "[v:Im] Dezember ist es in Deutschland kalt.", note: tx("Mes → im.", "Monat → im.", "Month → im.") },
    ],
    tip: tx("Truco: um para el reloj, am para el calendario de la semana, im para el calendario del año.", "Merksatz: um für die Uhr, am für die Woche, im für das Jahr.", "Trick: um for the clock, am for the week, im for the year."),
    mistake: { wrong: "Im Montag habe ich frei.", right: "[v:Am] Montag habe ich frei.", why: tx("Días → am.", "Tage → am.", "Days → am.") },
    quiz: [
      { q: "Wir treffen uns ___ halb drei.", options: ["um", "am", "im"], answer: "um", why: tx("Hora → um.", "Uhrzeit → um.", "Clock time → um.") },
      { q: "___ Sommer fahren wir ans Meer.", options: ["Am", "Im", "Um"], answer: "Im", why: tx("Estación → im.", "Jahreszeit → im.", "Season → im.") },
      { q: "Ich lerne ___ Abend.", options: ["im", "um", "am"], answer: "am", why: tx("Parte del día → am.", "Tageszeit → am.", "Part of day → am.") },
    ],
  },

  // ───────────── A2 ─────────────
  {
    slug: "praeteritum-sein-haben",
    level: "A2",
    category: "verben",
    title: tx("war, hatte y los modales en pasado", "war, hatte und Modalverben im Präteritum", "war, hatte and modals in the past"),
    summary: tx("El pasado corto que también se usa al hablar.", "Die kurze Vergangenheit, die man auch beim Sprechen benutzt.", "The short past forms that are also used in speech."),
    what: tx(
      "Al hablar del pasado normalmente usas el Perfekt. Pero hay excepciones:\n1. sein: Ich war müde (estaba cansado).\n2. haben: Ich hatte Zeit (tenía tiempo).\n3. Verbos modales: Ich musste arbeiten (tenía que trabajar).\nCon estos verbos se prefiere el Präteritum porque es más corto.",
      "Beim Sprechen über die Vergangenheit nimmst du meistens das Perfekt. Es gibt aber Ausnahmen:\n1. sein: Ich war müde.\n2. haben: Ich hatte Zeit.\n3. Modalverben: Ich musste arbeiten.\nBei diesen Verben nimmt man lieber das Präteritum, weil es kürzer ist.",
      "When talking about the past you mostly use the Perfekt. But there are exceptions:\n1. sein: Ich war müde (I was tired).\n2. haben: Ich hatte Zeit (I had time).\n3. Modal verbs: Ich musste arbeiten (I had to work).\nWith these verbs people prefer the Präteritum because it's shorter.",
    ),
    steps: [
      tx("sein → [v:war], haben → [v:hatte].", "sein → [v:war], haben → [v:hatte].", "sein → [v:war], haben → [v:hatte]."),
      tx("Modales: quita la diéresis y agrega -te: können → [v:konnte], müssen → [v:musste], wollen → [v:wollte].", "Modalverben: Umlaut weg, -te dazu: können → [v:konnte], müssen → [v:musste], wollen → [v:wollte].", "Modals: drop the umlaut, add -te: können → [v:konnte], müssen → [v:musste], wollen → [v:wollte]."),
      tx("ich y er/sie/es tienen la misma forma, sin terminación extra: ich war, er war.", "ich und er/sie/es haben dieselbe Form ohne Endung: ich war, er war.", "ich and er/sie/es share the same form with no extra ending: ich war, er war."),
    ],
    rule: tx(
      "Terminaciones: ich war, du warst, er war, wir waren, ihr wart, sie waren. Igual con hatte: du hattest, wir hatten.",
      "Endungen: ich war, du warst, er war, wir waren, ihr wart, sie waren. Genauso bei hatte: du hattest, wir hatten.",
      "Endings: ich war, du warst, er war, wir waren, ihr wart, sie waren. Same with hatte: du hattest, wir hatten.",
    ),
    table: {
      head: ["", "sein", "haben", "können"],
      rows: [
        ["ich", "[v:war]", "[v:hatte]", "[v:konnte]"],
        ["du", "war[v:st]", "hatte[v:st]", "konnte[v:st]"],
        ["er / sie / es", "[v:war]", "[v:hatte]", "[v:konnte]"],
        ["wir / sie / Sie", "war[v:en]", "hatte[v:n]", "konnte[v:n]"],
      ],
    },
    examples: [
      { de: "Gestern [v:war] ich im Kino.", note: tx("sein → war.", "sein → war.", "sein → war.") },
      { de: "Wir [v:hatten] keine Zeit.", note: tx("haben → hatten.", "haben → hatten.", "haben → hatten.") },
      { de: "Sie [v:durfte] nicht mitkommen.", note: tx("dürfen → durfte.", "dürfen → durfte.", "dürfen → durfte.") },
    ],
    tip: tx("mögen → mochte, pero möchten no tiene pasado propio: usa wollte.", "mögen → mochte, aber möchten hat kein eigenes Präteritum: nimm wollte.", "mögen → mochte, but möchten has no past of its own: use wollte."),
    mistake: { wrong: "Ich habe nicht kommen gekonnt.", right: "Ich [v:konnte] nicht kommen.", why: tx("Con modales se usa el Präteritum.", "Bei Modalverben nimmt man das Präteritum.", "With modals use the Präteritum.") },
    quiz: [
      { q: "Wo ___ du gestern?", options: ["warst", "war", "wart"], answer: "warst", why: tx("du → warst.", "du → warst.", "du → warst.") },
      { q: "Wir ___ am Samstag arbeiten.", options: ["mussten", "müssten", "musste"], answer: "mussten", why: tx("wir → mussten (sin diéresis).", "wir → mussten (ohne Umlaut).", "wir → mussten (no umlaut).") },
      { q: "Als Kind ___ ich einen Hund.", options: ["hatte", "hattet", "hat"], answer: "hatte", why: tx("ich → hatte.", "ich → hatte.", "ich → hatte.") },
    ],
  },
  {
    slug: "reflexive-verben",
    level: "A2",
    category: "verben",
    title: tx("Verbos reflexivos", "Reflexive Verben", "Reflexive verbs"),
    summary: tx("sich freuen, sich waschen, sich treffen.", "sich freuen, sich waschen, sich treffen.", "sich freuen, sich waschen, sich treffen."),
    what: tx(
      "Los verbos reflexivos llevan un pronombre que se refiere al sujeto, como ducharse: Ich dusche mich.\n1. Los pronombres son mich, dich, sich, uns, euch, sich.\n2. No siempre coinciden con el español: sich freuen (alegrarse) sí, pero «quedarse» es bleiben, sin sich.",
      "Reflexive Verben haben ein Pronomen, das sich auf das Subjekt bezieht: Ich dusche mich.\n1. Die Pronomen sind mich, dich, sich, uns, euch, sich.\n2. Sie passen nicht immer zum Spanischen: sich freuen = alegrarse, aber „quedarse“ heißt bleiben, ohne sich.",
      "Reflexive verbs have a pronoun that refers back to the subject, like Spanish ducharse: Ich dusche mich.\n1. The pronouns are mich, dich, sich, uns, euch, sich.\n2. They don't always match Spanish: sich freuen = alegrarse, but “quedarse” is bleiben, without sich.",
    ),
    steps: [
      tx("Conjuga el verbo normal: ich freue, du freust …", "Konjugiere das Verb normal: ich freue, du freust …", "Conjugate the verb as usual: ich freue, du freust …"),
      tx("Agrega el pronombre reflexivo: mich, dich, [v:sich], uns, euch, [v:sich].", "Füge das Reflexivpronomen dazu: mich, dich, [v:sich], uns, euch, [v:sich].", "Add the reflexive pronoun: mich, dich, [v:sich], uns, euch, [v:sich]."),
      tx("Ponlo justo después del verbo: Ich freue [v:mich] auf den Urlaub.", "Stell es direkt hinter das Verb: Ich freue [v:mich] auf den Urlaub.", "Put it right after the verb: Ich freue [v:mich] auf den Urlaub."),
    ],
    rule: tx(
      "Si ya hay otro objeto en acusativo, el reflexivo va en dativo: Ich wasche mich, pero Ich wasche mir die Hände. Solo cambian ich (mir) y du (dir).",
      "Gibt es schon ein Akkusativobjekt, steht das Reflexivpronomen im Dativ: Ich wasche mich, aber Ich wasche mir die Hände. Nur ich (mir) und du (dir) ändern sich.",
      "If there's already an accusative object, the reflexive goes into the dative: Ich wasche mich, but Ich wasche mir die Hände. Only ich (mir) and du (dir) change.",
    ),
    table: {
      head: ["", "Akkusativ", "Dativ"],
      rows: [
        ["ich", "mich", "[v:mir]"],
        ["du", "dich", "[v:dir]"],
        ["er / sie / es", "sich", "sich"],
        ["wir", "uns", "uns"],
        ["ihr", "euch", "euch"],
        ["sie / Sie", "sich", "sich"],
      ],
    },
    examples: [
      { de: "Wir treffen [v:uns] um sechs.", note: tx("sich treffen = quedar, verse.", "sich treffen", "sich treffen = to meet up.") },
      { de: "Ich putze [v:mir] die Zähne.", note: tx("die Zähne es el objeto → mir.", "die Zähne ist das Objekt → mir.", "die Zähne is the object → mir.") },
      { de: "Interessierst du [v:dich] für Kunst?", note: tx("sich interessieren für.", "sich interessieren für.", "sich interessieren für.") },
    ],
    tip: tx("Aprende el verbo con sich y su preposición: sich freuen auf, sich ärgern über.", "Lerne das Verb mit sich und Präposition: sich freuen auf, sich ärgern über.", "Learn the verb with sich and its preposition: sich freuen auf, sich ärgern über."),
    mistake: { wrong: "Ich erinnere an dich.", right: "Ich erinnere [v:mich] an dich.", why: tx("sich erinnern es reflexivo.", "sich erinnern ist reflexiv.", "sich erinnern is reflexive.") },
    quiz: [
      { q: "Er rasiert ___ jeden Morgen.", options: ["sich", "ihn", "mich"], answer: "sich", why: tx("er → sich.", "er → sich.", "er → sich.") },
      { q: "Ich kaufe ___ ein neues Handy.", options: ["mich", "mir", "sich"], answer: "mir", why: tx("Hay otro objeto → dativo mir.", "Es gibt schon ein Objekt → Dativ mir.", "There's another object → dative mir.") },
      { q: "Freut ihr ___ auf die Ferien?", options: ["uns", "euch", "sich"], answer: "euch", why: tx("ihr → euch.", "ihr → euch.", "ihr → euch.") },
    ],
  },
  {
    slug: "komparativ",
    level: "A2",
    category: "adjektive",
    title: tx("Comparativo y superlativo", "Komparativ und Superlativ", "Comparative and superlative"),
    summary: tx("größer als, am größten: comparar cosas.", "größer als, am größten: vergleichen.", "größer als, am größten: comparing things."),
    what: tx(
      "Para comparar, el alemán no usa «más», sino una terminación:\n1. Comparativo (comparar dos cosas): adjetivo + -er + als: größer als (más grande que).\n2. Superlativo (lo máximo): am + adjetivo + -sten: am größten (el más grande).\n3. Algunos son irregulares: gut → besser → am besten.",
      "Zum Vergleichen nimmt man im Deutschen kein „mehr“, sondern eine Endung:\n1. Komparativ (zwei Dinge vergleichen): Adjektiv + -er + als: größer als.\n2. Superlativ (das Höchste): am + Adjektiv + -sten: am größten.\n3. Manche sind unregelmäßig: gut → besser → am besten.",
      "To compare, German doesn't use “more” but an ending:\n1. Comparative (compare two things): adjective + -er + als: größer als (bigger than).\n2. Superlative (the most): am + adjective + -sten: am größten (the biggest).\n3. Some are irregular: gut → besser → am besten.",
    ),
    steps: [
      tx("Comparativo: adjetivo + -er + als: schnell → schnell[v:er] als.", "Komparativ: Adjektiv + -er + als: schnell → schnell[v:er] als.", "Comparative: adjective + -er + als: schnell → schnell[v:er] als."),
      tx("Superlativo: am + adjetivo + -sten: am schnell[v:sten].", "Superlativ: am + Adjektiv + -sten: am schnell[v:sten].", "Superlative: am + adjective + -sten: am schnell[v:sten]."),
      tx("Igualdad: so … wie: Er ist so groß wie ich.", "Gleichheit: so … wie: Er ist so groß wie ich.", "Equality: so … wie: Er ist so groß wie ich."),
    ],
    rule: tx(
      "Muchos adjetivos cortos llevan diéresis: alt → älter, jung → jünger. Irregulares: gut → besser → am besten, viel → mehr → am meisten, gern → lieber → am liebsten.",
      "Viele kurze Adjektive bekommen einen Umlaut: alt → älter, jung → jünger. Unregelmäßig: gut → besser → am besten, viel → mehr → am meisten, gern → lieber → am liebsten.",
      "Many short adjectives take an umlaut: alt → älter, jung → jünger. Irregular: gut → besser → am besten, viel → mehr → am meisten, gern → lieber → am liebsten.",
    ),
    table: {
      head: ["", "Komparativ", "Superlativ"],
      rows: [
        ["klein", "klein[v:er]", "am klein[v:sten]"],
        ["alt", "ält[v:er]", "am ält[v:esten]"],
        ["gut", "[v:besser]", "am [v:besten]"],
        ["gern", "[v:lieber]", "am [v:liebsten]"],
      ],
    },
    examples: [
      { de: "Berlin ist größ[v:er] [v:als] München.", note: tx("Comparativo + als.", "Komparativ + als.", "Comparative + als.") },
      { de: "Ich trinke [v:lieber] Tee [v:als] Kaffee.", note: tx("gern → lieber.", "gern → lieber.", "gern → lieber.") },
      { de: "Milly schläft [v:am liebsten] auf dem Sofa.", note: tx("Superlativo.", "Superlativ.", "Superlative.") },
    ],
    tip: tx("Comparativo con als, igualdad con wie. ¡No digas größer wie!", "Komparativ mit als, Gleichheit mit wie. Nicht größer wie sagen!", "Comparative with als, equality with wie. Don't say größer wie!"),
    mistake: { wrong: "Mein Bruder ist mehr alt als ich.", right: "Mein Bruder ist ält[v:er] als ich.", why: tx("No se usa mehr: alt → älter.", "Kein mehr: alt → älter.", "No mehr: alt → älter.") },
    quiz: [
      { q: "Der Zug ist schneller ___ der Bus.", options: ["als", "wie", "dann"], answer: "als", why: tx("Comparativo + als.", "Komparativ + als.", "Comparative + als.") },
      { q: "Dieses Restaurant ist am ___.", options: ["besten", "gutesten", "bester"], answer: "besten", why: tx("gut → am besten.", "gut → am besten.", "gut → am besten.") },
      { q: "Meine Schwester ist ___ als ich. (jung)", options: ["junger", "jünger", "jüngste"], answer: "jünger", why: tx("Adjetivo corto con diéresis.", "Kurzes Adjektiv mit Umlaut.", "Short adjective with umlaut.") },
    ],
  },
  {
    slug: "verben-mit-praepositionen",
    level: "A2",
    category: "verben",
    title: tx("Verbos con preposición", "Verben mit Präpositionen", "Verbs with prepositions"),
    summary: tx("warten auf, denken an, sich freuen über.", "warten auf, denken an, sich freuen über.", "warten auf, denken an, sich freuen über."),
    what: tx(
      "Muchos verbos van con una preposición fija: warten auf (esperar), denken an (pensar en).\n1. La preposición suele ser distinta del español: hay que aprenderla junto con el verbo.\n2. La preposición decide el caso: warten auf + acusativo, träumen von + dativo.",
      "Viele Verben haben eine feste Präposition: warten auf, denken an.\n1. Die Präposition ist oft anders als im Spanischen: Lerne sie zusammen mit dem Verb.\n2. Die Präposition bestimmt den Fall: warten auf + Akkusativ, träumen von + Dativ.",
      "Many verbs come with a fixed preposition: warten auf (wait for), denken an (think of).\n1. The preposition often differs from Spanish: learn it together with the verb.\n2. The preposition decides the case: warten auf + accusative, träumen von + dative.",
    ),
    steps: [
      tx("Aprende el verbo con su preposición y caso: warten auf + Akk.", "Lerne Verb, Präposition und Fall zusammen: warten auf + Akk.", "Learn verb, preposition and case together: warten auf + Akk."),
      tx("Usa el caso correcto: Ich warte auf [m:den] Bus.", "Nimm den richtigen Fall: Ich warte auf [m:den] Bus.", "Use the right case: Ich warte auf [m:den] Bus."),
      tx("Pregunta: auf wen para personas, worauf para cosas: Auf wen wartest du? / Worauf wartest du?", "Frage: bei Personen auf wen, bei Sachen worauf: Auf wen wartest du? / Worauf wartest du?", "Question: auf wen for people, worauf for things: Auf wen wartest du? / Worauf wartest du?"),
    ],
    rule: tx(
      "auf y über con estos verbos casi siempre llevan acusativo. mit, von, nach, zu, bei siempre dativo: Ich spreche mit meiner Mutter.",
      "auf und über stehen bei diesen Verben fast immer mit Akkusativ. mit, von, nach, zu, bei immer mit Dativ: Ich spreche mit meiner Mutter.",
      "auf and über with these verbs almost always take the accusative. mit, von, nach, zu, bei always take the dative: Ich spreche mit meiner Mutter.",
    ),
    table: {
      head: ["Verb", "Präposition", "Fall"],
      rows: [
        ["warten", "auf", "Akkusativ"],
        ["denken", "an", "Akkusativ"],
        ["sich freuen", "auf / über", "Akkusativ"],
        ["sprechen", "mit / über", "Dativ / Akkusativ"],
        ["fragen", "nach", "Dativ"],
      ],
    },
    examples: [
      { de: "Ich denke oft an [f:meine] Oma.", note: tx("denken an + acusativo.", "denken an + Akkusativ.", "denken an + accusative.") },
      { de: "Wir freuen uns auf [n:das] Wochenende.", note: tx("auf = algo futuro.", "auf = etwas Kommendes.", "auf = something ahead.") },
      { de: "Er fragt nach [m:dem] Weg.", note: tx("fragen nach + dativo.", "fragen nach + Dativ.", "fragen nach + dative.") },
    ],
    tip: tx("sich freuen auf = algo que viene; sich freuen über = algo que ya pasó o tienes.", "sich freuen auf = auf etwas Kommendes; sich freuen über = über etwas, das schon da ist.", "sich freuen auf = something coming; sich freuen über = something already here."),
    mistake: { wrong: "Ich warte für dich.", right: "Ich warte [v:auf] dich.", why: tx("warten va con auf, no con für.", "warten gehört zu auf, nicht zu für.", "warten goes with auf, not für.") },
    quiz: [
      { q: "Sie interessiert sich ___ Musik.", options: ["für", "an", "auf"], answer: "für", why: tx("sich interessieren für.", "sich interessieren für.", "sich interessieren für.") },
      { q: "Ich träume ___ einem Haus am Meer.", options: ["von", "über", "an"], answer: "von", why: tx("träumen von + dativo.", "träumen von + Dativ.", "träumen von + dative.") },
      { q: "Wir sprechen ___ das Wetter.", options: ["über", "von", "an"], answer: "über", why: tx("sprechen über + acusativo (tema).", "sprechen über + Akkusativ (Thema).", "sprechen über + accusative (topic).") },
    ],
  },

  // ───────────── B1 ─────────────
  {
    slug: "praeteritum",
    level: "B1",
    category: "verben",
    title: tx("El Präteritum", "Das Präteritum", "The Präteritum (simple past)"),
    summary: tx("El pasado de los cuentos, libros y noticias.", "Die Vergangenheit in Geschichten, Büchern und Nachrichten.", "The past tense of stories, books and news."),
    what: tx(
      "El Präteritum es el pasado escrito.\n1. Dónde aparece: cuentos (Es war einmal …), novelas, periódicos y currículums.\n2. Al hablar: se usa más el Perfekt (excepto sein, haben y los modales).",
      "Das Präteritum ist die geschriebene Vergangenheit.\n1. Wo man es findet: Märchen (Es war einmal …), Romane, Zeitungen und Lebensläufe.\n2. Beim Sprechen: Man nimmt meistens das Perfekt (außer bei sein, haben und Modalverben).",
      "The Präteritum is the written past.\n1. Where you find it: fairy tales (Es war einmal …), novels, newspapers and CVs.\n2. In speech: the Perfekt is more common (except for sein, haben and modals).",
    ),
    steps: [
      tx("Verbos regulares: raíz + -te: machen → er mach[v:te], wir mach[v:ten].", "Regelmäßige Verben: Stamm + -te: machen → er mach[v:te], wir mach[v:ten].", "Regular verbs: stem + -te: machen → er mach[v:te], wir mach[v:ten]."),
      tx("Verbos irregulares cambian la vocal: gehen → [v:ging], sehen → [v:sah], finden → [v:fand].", "Unregelmäßige Verben ändern den Vokal: gehen → [v:ging], sehen → [v:sah], finden → [v:fand].", "Irregular verbs change their vowel: gehen → [v:ging], sehen → [v:sah], finden → [v:fand]."),
      tx("ich y er no llevan terminación extra: ich ging, er ging; du ging[v:st], wir ging[v:en].", "ich und er haben keine Extra-Endung: ich ging, er ging; du ging[v:st], wir ging[v:en].", "ich and er have no extra ending: ich ging, er ging; du ging[v:st], wir ging[v:en]."),
    ],
    rule: tx(
      "Aprende los verbos irregulares en tres formas: gehen – ging – gegangen, schreiben – schrieb – geschrieben. Raíz en -t/-d: arbeitete, redete.",
      "Lerne unregelmäßige Verben mit drei Formen: gehen – ging – gegangen, schreiben – schrieb – geschrieben. Stamm auf -t/-d: arbeitete, redete.",
      "Learn irregular verbs in three forms: gehen – ging – gegangen, schreiben – schrieb – geschrieben. Stems in -t/-d: arbeitete, redete.",
    ),
    table: {
      head: ["Infinitiv", "Präteritum", "Partizip II"],
      rows: [
        ["kommen", "[v:kam]", "gekommen"],
        ["nehmen", "[v:nahm]", "genommen"],
        ["bleiben", "[v:blieb]", "geblieben"],
        ["denken", "[v:dachte]", "gedacht"],
      ],
    },
    examples: [
      { de: "Es [v:war] einmal ein kleiner Hund.", note: tx("Inicio típico de cuento.", "Typischer Märchenanfang.", "Typical fairy-tale opening.") },
      { de: "1998 [v:zog] sie nach Tlaxcala.", note: tx("ziehen → zog (biografía).", "ziehen → zog (Lebenslauf).", "ziehen → zog (biography).") },
      { de: "Er [v:arbeitete] bei einer Bank.", note: tx("Raíz en -t: -ete.", "Stamm auf -t: -ete.", "Stem in -t: -ete.") },
    ],
    tip: tx("Lee cuentos cortos en alemán: es la forma más fácil de acostumbrarte al Präteritum.", "Lies kurze Geschichten auf Deutsch: So gewöhnst du dich am leichtesten an das Präteritum.", "Read short stories in German: it's the easiest way to get used to the Präteritum."),
    mistake: { wrong: "Gestern gehte ich nach Hause.", right: "Gestern [v:ging] ich nach Hause.", why: tx("gehen es irregular: ging.", "gehen ist unregelmäßig: ging.", "gehen is irregular: ging.") },
    quiz: [
      { q: "Er ___ das Buch in zwei Tagen. (lesen)", options: ["las", "leste", "lies"], answer: "las", why: tx("lesen → las.", "lesen → las.", "lesen → las.") },
      { q: "Wir ___ lange auf den Zug. (warten)", options: ["warteten", "warten", "wartet"], answer: "warteten", why: tx("Raíz en -t → -eten.", "Stamm auf -t → -eten.", "Stem in -t → -eten.") },
      { q: "Plötzlich ___ das Telefon. (klingeln)", options: ["klingelte", "klang", "klingelt"], answer: "klingelte", why: tx("Regular: -te.", "Regelmäßig: -te.", "Regular: -te.") },
    ],
  },
  {
    slug: "plusquamperfekt",
    level: "B1",
    category: "verben",
    title: tx("El pluscuamperfecto", "Das Plusquamperfekt", "The past perfect"),
    summary: tx("Lo que pasó antes de otra cosa en el pasado.", "Was vor etwas anderem in der Vergangenheit passiert ist.", "What happened before something else in the past."),
    what: tx(
      "El Plusquamperfekt es el pluscuamperfecto: algo que pasó antes de otro momento del pasado.\n1. Forma: hatte/war + participio: Ich hatte gegessen (había comido).\n2. Ejemplo: Als ich ankam, war der Zug schon abgefahren (el tren ya se había ido).",
      "Das Plusquamperfekt erzählt etwas, das vor einem anderen Moment in der Vergangenheit passiert ist.\n1. Form: hatte/war + Partizip: Ich hatte gegessen.\n2. Beispiel: Als ich ankam, war der Zug schon abgefahren.",
      "The Plusquamperfekt tells about something that happened before another past moment, like “had eaten”.\n1. Form: hatte/war + participle: Ich hatte gegessen.\n2. Example: Als ich ankam, war der Zug schon abgefahren (the train had already left).",
    ),
    steps: [
      tx("Elige haben o sein, como en el Perfekt.", "Wähle haben oder sein, wie im Perfekt.", "Pick haben or sein, as in the Perfekt."),
      tx("Pon el auxiliar en Präteritum: [v:hatte] o [v:war].", "Setz das Hilfsverb ins Präteritum: [v:hatte] oder [v:war].", "Put the helper verb in the Präteritum: [v:hatte] or [v:war]."),
      tx("Participio al final: Ich [v:hatte] schon [v:gegessen].", "Partizip ans Ende: Ich [v:hatte] schon [v:gegessen].", "Participle at the end: Ich [v:hatte] schon [v:gegessen]."),
    ],
    rule: tx(
      "Se combina a menudo con nachdem: Nachdem ich gegessen hatte, ging ich spazieren. La acción anterior va en Plusquamperfekt, la posterior en Präteritum o Perfekt.",
      "Oft steht es mit nachdem: Nachdem ich gegessen hatte, ging ich spazieren. Die frühere Handlung steht im Plusquamperfekt, die spätere im Präteritum oder Perfekt.",
      "It often comes with nachdem: Nachdem ich gegessen hatte, ging ich spazieren. The earlier action is in the Plusquamperfekt, the later one in Präteritum or Perfekt.",
    ),
    examples: [
      { de: "Sie [v:war] noch nie in Europa [v:gewesen].", note: tx("Antes de ese viaje.", "Vor dieser Reise.", "Before that trip.") },
      { de: "Nachdem er die Prüfung bestanden [v:hatte], feierte er.", note: tx("Primero la prueba, después la fiesta.", "Erst die Prüfung, dann die Feier.", "First the exam, then the party.") },
      { de: "Ich [v:hatte] den Schlüssel [v:vergessen].", note: tx("vergessen → vergessen (sin ge-).", "vergessen → vergessen (ohne ge-).", "vergessen → vergessen (no ge-).") },
    ],
    tip: tx("Si en español dirías había + participio, en alemán es Plusquamperfekt.", "Wo man im Spanischen había + Partizip sagt, steht im Deutschen Plusquamperfekt.", "Where English says had + participle, German uses the Plusquamperfekt."),
    mistake: { wrong: "Nachdem ich gegessen habe, ging ich los.", right: "Nachdem ich gegessen [v:hatte], ging ich los.", why: tx("Con ging en pasado, la acción anterior va en Plusquamperfekt.", "Steht ging in der Vergangenheit, braucht die frühere Handlung Plusquamperfekt.", "With past ging, the earlier action needs the Plusquamperfekt.") },
    quiz: [
      { q: "Als wir kamen, ___ der Film schon angefangen.", options: ["hatte", "war", "hat"], answer: "hatte", why: tx("anfangen lleva haben.", "anfangen bildet mit haben.", "anfangen takes haben.") },
      { q: "Er war müde, weil er schlecht ___ hatte.", options: ["geschlafen", "schlief", "schlafen"], answer: "geschlafen", why: tx("hatte + participio.", "hatte + Partizip II.", "hatte + participle.") },
      { q: "Sie ___ schon nach Hause gegangen.", options: ["war", "hatte", "ist"], answer: "war", why: tx("gehen lleva sein → war.", "gehen bildet mit sein → war.", "gehen takes sein → war.") },
    ],
  },
  {
    slug: "futur-i",
    level: "B1",
    category: "verben",
    title: tx("El futuro con werden", "Futur I mit werden", "The future with werden"),
    summary: tx("Planes, promesas y suposiciones.", "Pläne, Versprechen und Vermutungen.", "Plans, promises and guesses."),
    what: tx(
      "El Futur I se forma con werden + infinitivo: Ich werde lernen.\n1. A menudo basta el presente para el futuro: Morgen fahre ich nach Berlin.\n2. werden se usa sobre todo para promesas (Ich werde dich anrufen), predicciones (Es wird regnen) y suposiciones (Er wird krank sein).",
      "Das Futur I bildet man mit werden + Infinitiv: Ich werde lernen.\n1. Oft reicht das Präsens für die Zukunft: Morgen fahre ich nach Berlin.\n2. werden nimmt man vor allem für Versprechen (Ich werde dich anrufen), Vorhersagen (Es wird regnen) und Vermutungen (Er wird krank sein).",
      "The Futur I is werden + infinitive: Ich werde lernen.\n1. The present is often enough for the future: Morgen fahre ich nach Berlin.\n2. werden is used mainly for promises (Ich werde dich anrufen), predictions (Es wird regnen) and guesses (Er wird krank sein).",
    ),
    steps: [
      tx("Conjuga werden en posición 2: ich [v:werde], du [v:wirst], er [v:wird].", "Konjugiere werden auf Position 2: ich [v:werde], du [v:wirst], er [v:wird].", "Conjugate werden in position 2: ich [v:werde], du [v:wirst], er [v:wird]."),
      tx("Pon el infinitivo al final: Ich werde dich [v:anrufen].", "Stell den Infinitiv ans Ende: Ich werde dich [v:anrufen].", "Put the infinitive at the end: Ich werde dich [v:anrufen]."),
      tx("Con wohl o sicher expresa una suposición: Er [v:wird] wohl krank [v:sein].", "Mit wohl oder sicher wird es eine Vermutung: Er [v:wird] wohl krank [v:sein].", "With wohl or sicher it becomes a guess: Er [v:wird] wohl krank [v:sein]."),
    ],
    rule: tx(
      "Conjugación: ich werde, du wirst, er wird, wir werden, ihr werdet, sie werden. ¡Cuidado! werden solo (sin infinitivo) significa llegar a ser: Ich werde Ärztin.",
      "Konjugation: ich werde, du wirst, er wird, wir werden, ihr werdet, sie werden. Achtung: werden allein (ohne Infinitiv) heißt etwas werden: Ich werde Ärztin.",
      "Conjugation: ich werde, du wirst, er wird, wir werden, ihr werdet, sie werden. Careful: werden on its own means become: Ich werde Ärztin.",
    ),
    examples: [
      { de: "Ich [v:werde] mehr Sport [v:machen].", note: tx("Propósito.", "Vorsatz.", "Resolution.") },
      { de: "Morgen [v:wird] es [v:regnen].", note: tx("Predicción.", "Vorhersage.", "Prediction.") },
      { de: "Sie [v:wird] wohl im Büro [v:sein].", note: tx("Suposición sobre el presente.", "Vermutung über jetzt.", "Guess about the present.") },
    ],
    tip: tx("Si hay una palabra de tiempo (morgen, nächste Woche), basta con el presente.", "Steht eine Zeitangabe da (morgen, nächste Woche), reicht das Präsens.", "If there's a time word (morgen, nächste Woche), the present is enough."),
    mistake: { wrong: "Ich werde morgen kommen nicht.", right: "Ich werde morgen nicht [v:kommen].", why: tx("El infinitivo va al final; nicht antes.", "Der Infinitiv steht am Ende, nicht davor.", "The infinitive goes last; nicht goes before it.") },
    quiz: [
      { q: "Du ___ das schaffen!", options: ["wirst", "wird", "werdest"], answer: "wirst", why: tx("du → wirst.", "du → wirst.", "du → wirst.") },
      { q: "Wir werden im Sommer nach Mexiko ___.", options: ["fliegen", "fliegt", "geflogen"], answer: "fliegen", why: tx("werden + infinitivo.", "werden + Infinitiv.", "werden + infinitive.") },
      { q: "Das Paket ___ wohl morgen ankommen.", options: ["wird", "werden", "wirst"], answer: "wird", why: tx("Sujeto singular → wird.", "Singular → wird.", "Singular → wird.") },
    ],
  },
  {
    slug: "infinitiv-mit-zu",
    level: "B1",
    category: "satz",
    title: tx("Infinitivo con zu", "Infinitiv mit zu", "Infinitive with zu"),
    summary: tx("Es ist schön, dich zu sehen.", "Es ist schön, dich zu sehen.", "Es ist schön, dich zu sehen."),
    what: tx(
      "Después de muchos verbos y expresiones viene un infinitivo con zu: Ich versuche, mehr zu lesen.\n1. zu va justo antes del infinitivo, al final: … mehr zu lesen.\n2. Verbos separables: zu va en medio: anzurufen.\n3. Después de los verbos modales no hay zu: Ich kann lesen.",
      "Nach vielen Verben und Ausdrücken folgt ein Infinitiv mit zu: Ich versuche, mehr zu lesen.\n1. zu steht direkt vor dem Infinitiv am Ende: … mehr zu lesen.\n2. Trennbare Verben: zu steht in der Mitte: anzurufen.\n3. Nach Modalverben gibt es kein zu: Ich kann lesen.",
      "Many verbs and expressions are followed by an infinitive with zu: Ich versuche, mehr zu lesen (I try to read more).\n1. zu goes right before the infinitive at the end: … mehr zu lesen.\n2. Separable verbs: zu goes in the middle: anzurufen.\n3. After modal verbs there's no zu: Ich kann lesen.",
    ),
    steps: [
      tx("Usa zu después de verbos como versuchen, anfangen, vergessen, Lust haben, es ist wichtig …", "Nimm zu nach Verben wie versuchen, anfangen, vergessen, Lust haben, es ist wichtig …", "Use zu after verbs like versuchen, anfangen, vergessen, Lust haben, es ist wichtig …"),
      tx("Pon zu + infinitivo al final: …, Deutsch [v:zu lernen].", "Stell zu + Infinitiv ans Ende: …, Deutsch [v:zu lernen].", "Put zu + infinitive at the end: …, Deutsch [v:zu lernen]."),
      tx("Verbos separables: zu en medio: anrufen → an[v:zu]rufen.", "Trennbare Verben: zu in die Mitte: anrufen → an[v:zu]rufen.", "Separable verbs: zu goes in the middle: anrufen → an[v:zu]rufen."),
    ],
    rule: tx(
      "Sin zu: después de los modales, werden, lassen y verbos de percepción (sehen, hören). Ich kann schwimmen, no Ich kann zu schwimmen. Con um … zu expresas finalidad: Ich lerne, um in Wien zu arbeiten.",
      "Ohne zu: nach Modalverben, werden, lassen und Wahrnehmungsverben (sehen, hören). Ich kann schwimmen, nicht Ich kann zu schwimmen. Mit um … zu drückst du ein Ziel aus: Ich lerne, um in Wien zu arbeiten.",
      "No zu after modals, werden, lassen and perception verbs (sehen, hören). Ich kann schwimmen, not Ich kann zu schwimmen. um … zu expresses purpose: Ich lerne, um in Wien zu arbeiten.",
    ),
    examples: [
      { de: "Ich habe vergessen, dich [v:anzurufen].", note: tx("Separable: an-zu-rufen.", "Trennbar: an-zu-rufen.", "Separable: an-zu-rufen.") },
      { de: "Es ist wichtig, jeden Tag [v:zu üben].", note: tx("Es ist + adjetivo + zu.", "Es ist + Adjektiv + zu.", "Es ist + adjective + zu.") },
      { de: "Sie spart, um ein Auto [v:zu kaufen].", note: tx("Finalidad: um … zu.", "Ziel: um … zu.", "Purpose: um … zu.") },
    ],
    tip: tx("Si el sujeto de las dos partes es el mismo, puedes usar zu en vez de dass.", "Ist das Subjekt in beiden Teilen gleich, kannst du zu statt dass benutzen.", "If both parts share the same subject, you can use zu instead of dass."),
    mistake: { wrong: "Ich möchte zu schlafen.", right: "Ich möchte [v:schlafen].", why: tx("Después de un modal no va zu.", "Nach Modalverben kein zu.", "No zu after modals.") },
    quiz: [
      { q: "Hast du Lust, ins Kino ___?", options: ["zu gehen", "gehen", "gegangen"], answer: "zu gehen", why: tx("Lust haben + zu.", "Lust haben + zu.", "Lust haben + zu.") },
      { q: "Vergiss nicht, die Tür ___!", options: ["abzuschließen", "zu abschließen", "abschließen"], answer: "abzuschließen", why: tx("Separable: ab-zu-schließen.", "Trennbar: ab-zu-schließen.", "Separable: ab-zu-schließen.") },
      { q: "Er geht ins Fitnessstudio, ___ fit zu bleiben.", options: ["um", "damit", "dass"], answer: "um", why: tx("Finalidad con zu: um.", "Ziel mit zu: um.", "Purpose with zu: um.") },
    ],
  },
  {
    slug: "temporale-nebensaetze",
    level: "B1",
    category: "satz",
    title: tx("Oraciones temporales: als, wenn, nachdem", "Temporale Nebensätze: als, wenn, nachdem", "Time clauses: als, wenn, nachdem"),
    summary: tx("¿Cuándo pasó? als, wenn, während, bevor, nachdem.", "Wann ist es passiert? als, wenn, während, bevor, nachdem.", "When did it happen? als, wenn, während, bevor, nachdem."),
    what: tx(
      "Las oraciones temporales dicen cuándo pasa algo. La gran trampa: «cuando» puede ser als o wenn.\n1. als: una sola vez en el pasado: Als ich klein war, …\n2. wenn: algo que se repite (siempre que) o algo en el presente o futuro: Wenn ich Zeit habe, …\n3. Otras: während (mientras), bevor (antes de que), nachdem (después de que). El verbo va al final.",
      "Temporale Nebensätze sagen, wann etwas passiert. Die große Falle: „cuando“ kann als oder wenn sein.\n1. als: einmal in der Vergangenheit: Als ich klein war, …\n2. wenn: etwas Wiederholtes (immer wenn) oder Gegenwart und Zukunft: Wenn ich Zeit habe, …\n3. Weitere: während, bevor, nachdem. Das Verb steht am Ende.",
      "Time clauses say when something happens. The big trap: “when” can be als or wenn.\n1. als: a single time in the past: Als ich klein war, …\n2. wenn: something repeated (whenever) or in the present or future: Wenn ich Zeit habe, …\n3. Others: während (while), bevor (before), nachdem (after). The verb goes to the end.",
    ),
    steps: [
      tx("Una sola vez en el pasado → [v:als]: Als ich 18 war, …", "Einmal in der Vergangenheit → [v:als]: Als ich 18 war, …", "Once in the past → [v:als]: Als ich 18 war, …"),
      tx("Varias veces (siempre que) o en presente/futuro → [v:wenn]: Wenn ich Zeit habe, …", "Mehrmals (immer wenn) oder Gegenwart/Zukunft → [v:wenn]: Wenn ich Zeit habe, …", "Repeated (whenever) or present/future → [v:wenn]: Wenn ich Zeit habe, …"),
      tx("Orden: [v:bevor] (antes de que), [v:nachdem] (después de que), [v:während] (mientras).", "Reihenfolge: [v:bevor], [v:nachdem], [v:während].", "Sequence: [v:bevor] (before), [v:nachdem] (after), [v:während] (while)."),
    ],
    rule: tx(
      "Todas son conjunciones subordinantes: el verbo va al final. Si la oración temporal va primero, la principal empieza con el verbo: Als ich ankam, regnete es.",
      "Alle sind Nebensatz-Konjunktionen: Das Verb steht am Ende. Steht der Nebensatz vorne, beginnt der Hauptsatz mit dem Verb: Als ich ankam, regnete es.",
      "All are subordinating conjunctions: the verb goes to the end. If the time clause comes first, the main clause starts with the verb: Als ich ankam, regnete es.",
    ),
    examples: [
      { de: "[v:Als] ich ein Kind war, hatte ich eine Katze.", note: tx("Una época del pasado → als.", "Eine Zeit in der Vergangenheit → als.", "One period in the past → als.") },
      { de: "[v:Wenn] es regnet, bleibe ich zu Hause.", note: tx("Siempre que → wenn.", "Immer wenn → wenn.", "Whenever → wenn.") },
      { de: "[v:Bevor] du gehst, mach das Licht aus.", note: tx("Antes de que.", "Vorher.", "Before.") },
    ],
    tip: tx("Pregunta: ¿pasó una sola vez en el pasado? Entonces als. En todos los demás casos, wenn.", "Frag dich: Einmal in der Vergangenheit? Dann als. Sonst immer wenn.", "Ask: did it happen once in the past? Then als. Otherwise wenn."),
    mistake: { wrong: "Wenn ich gestern nach Hause kam, war niemand da.", right: "[v:Als] ich gestern nach Hause kam, war niemand da.", why: tx("Una vez en el pasado → als.", "Einmal in der Vergangenheit → als.", "Once in the past → als.") },
    quiz: [
      { q: "___ ich in Berlin wohnte, fuhr ich viel Fahrrad.", options: ["Als", "Wenn", "Wann"], answer: "Als", why: tx("Una época del pasado → als.", "Eine Zeit in der Vergangenheit → als.", "A past period → als.") },
      { q: "Immer ___ sie Musik hört, tanzt sie.", options: ["als", "wenn", "wann"], answer: "wenn", why: tx("Repetición → wenn.", "Wiederholung → wenn.", "Repetition → wenn.") },
      { q: "___ du isst, wasch dir die Hände.", options: ["Bevor", "Nachdem", "Während"], answer: "Bevor", why: tx("Antes de comer.", "Vor dem Essen.", "Before eating.") },
    ],
  },
  {
    slug: "da-woerter",
    level: "B1",
    category: "pronomen",
    title: tx("dafür, darauf, worüber…", "da- und wo-Wörter", "da- and wo- words"),
    summary: tx("Cómo referirte a cosas con verbos de preposición.", "So verweist du auf Sachen bei Verben mit Präposition.", "Referring to things with prepositional verbs."),
    what: tx(
      "Cuando un verbo lleva preposición (warten auf), depende de si hablas de una cosa o de una persona:\n1. Cosa: da(r) + preposición: Ich warte darauf (no «auf es»).\n2. Pregunta por una cosa: wo(r) + preposición: Worauf wartest du?\n3. Persona: preposición + pronombre: Ich warte auf ihn. Auf wen wartest du?",
      "Hat ein Verb eine Präposition (warten auf), kommt es darauf an, ob es um eine Sache oder eine Person geht:\n1. Sache: da(r) + Präposition: Ich warte darauf (nicht „auf es“).\n2. Frage nach einer Sache: wo(r) + Präposition: Worauf wartest du?\n3. Person: Präposition + Pronomen: Ich warte auf ihn. Auf wen wartest du?",
      "When a verb has a preposition (warten auf), it depends on whether you mean a thing or a person:\n1. Thing: da(r) + preposition: Ich warte darauf (not “auf es”).\n2. Asking about a thing: wo(r) + preposition: Worauf wartest du?\n3. Person: preposition + pronoun: Ich warte auf ihn. Auf wen wartest du?",
    ),
    steps: [
      tx("¿Es una cosa o una idea? Usa da + preposición: [v:dafür], [v:damit].", "Geht es um eine Sache oder Idee? Nimm da + Präposition: [v:dafür], [v:damit].", "Is it a thing or idea? Use da + preposition: [v:dafür], [v:damit]."),
      tx("Si la preposición empieza con vocal, agrega r: da[v:r]auf, da[v:r]über, wo[v:r]an.", "Beginnt die Präposition mit Vokal, kommt ein r dazu: da[v:r]auf, da[v:r]über, wo[v:r]an.", "If the preposition starts with a vowel, add r: da[v:r]auf, da[v:r]über, wo[v:r]an."),
      tx("¿Una persona? Preposición + pronombre: Ich warte auf [m:ihn]. Auf wen?", "Eine Person? Präposition + Pronomen: Ich warte auf [m:ihn]. Auf wen?", "A person? Preposition + pronoun: Ich warte auf [m:ihn]. Auf wen?"),
    ],
    rule: tx(
      "Con da-palabras también anuncias una oración: Ich freue mich darauf, dich zu sehen. Ich denke daran, dass …",
      "Mit da-Wörtern kündigst du auch einen Satz an: Ich freue mich darauf, dich zu sehen. Ich denke daran, dass …",
      "da-words can also announce a clause: Ich freue mich darauf, dich zu sehen. Ich denke daran, dass …",
    ),
    examples: [
      { de: "Der Urlaub? Ich freue mich schon [v:darauf].", note: tx("Cosa → darauf.", "Sache → darauf.", "Thing → darauf.") },
      { de: "[v:Worüber] sprecht ihr?", note: tx("Pregunta por un tema.", "Frage nach einem Thema.", "Asking about a topic.") },
      { de: "Über wen sprecht ihr? Über [f:sie].", note: tx("Persona → über + pronombre.", "Person → über + Pronomen.", "Person → über + pronoun.") },
    ],
    tip: tx("Pista: wo- y da- son para cosas; wen/wem y ihn/sie son para personas.", "Merke: wo- und da- für Sachen; wen/wem und ihn/sie für Personen.", "Remember: wo- and da- for things; wen/wem and ihn/sie for people."),
    mistake: { wrong: "Ich habe keine Lust auf es.", right: "Ich habe keine Lust [v:darauf].", why: tx("Para cosas: da(r) + preposición.", "Bei Sachen: da(r) + Präposition.", "For things: da(r) + preposition.") },
    quiz: [
      { q: "___ denkst du? – An meine Prüfung.", options: ["Woran", "An was", "An wen"], answer: "Woran", why: tx("Cosa → woran.", "Sache → woran.", "Thing → woran.") },
      { q: "Das Problem? Wir sprechen morgen ___.", options: ["darüber", "über es", "worüber"], answer: "darüber", why: tx("Cosa → darüber.", "Sache → darüber.", "Thing → darüber.") },
      { q: "Mit ___ fährst du? – Mit meinem Bruder.", options: ["wem", "womit", "wen"], answer: "wem", why: tx("Persona + dativo → wem.", "Person + Dativ → wem.", "Person + dative → wem.") },
    ],
  },

  // ───────────── B2 ─────────────
  {
    slug: "futur-ii",
    level: "B2",
    category: "verben",
    title: tx("Futur II: algo ya habrá pasado", "Futur II", "Future perfect (Futur II)"),
    summary: tx("habrá terminado, se habrá olvidado: futuro y suposiciones.", "wird fertig geworden sein: Zukunft und Vermutungen.", "will have finished: future and guesses about the past."),
    what: tx(
      "El Futur II se forma con werden + participio + haben/sein: Ich werde gegessen haben. Tiene dos usos:\n1. Algo terminado en un momento del futuro: Morgen werde ich das Buch gelesen haben (habré leído).\n2. Una suposición sobre el pasado: Er wird es vergessen haben (lo habrá olvidado).",
      "Das Futur II bildet man mit werden + Partizip + haben/sein. Es hat zwei Bedeutungen:\n1. Etwas ist zu einem Zeitpunkt in der Zukunft fertig: Morgen werde ich das Buch gelesen haben.\n2. Eine Vermutung über die Vergangenheit: Er wird es vergessen haben.",
      "The Futur II is werden + participle + haben/sein. It has two uses:\n1. Something will be finished at a future point: Morgen werde ich das Buch gelesen haben (will have read).\n2. A guess about the past: Er wird es vergessen haben (he must have forgotten).",
    ),
    steps: [
      tx("Conjuga werden en posición 2: Er [v:wird] …", "Konjugiere werden auf Position 2: Er [v:wird] …", "Conjugate werden in position 2: Er [v:wird] …"),
      tx("Agrega el participio: … es [v:vergessen] …", "Füg das Partizip II dazu: … es [v:vergessen] …", "Add the participle: … es [v:vergessen] …"),
      tx("Al final haben o sein en infinitivo: Er wird es vergessen [v:haben].", "Am Ende haben oder sein im Infinitiv: Er wird es vergessen [v:haben].", "End with haben or sein in the infinitive: Er wird es vergessen [v:haben]."),
    ],
    rule: tx(
      "Con wohl, sicher o bestimmt casi siempre es una suposición: Sie wird wohl schon gegangen sein. Con una fecha futura es un hecho terminado: Bis Freitag werde ich den Bericht geschrieben haben.",
      "Mit wohl, sicher oder bestimmt ist es fast immer eine Vermutung: Sie wird wohl schon gegangen sein. Mit Zeitpunkt in der Zukunft ist es ein Abschluss: Bis Freitag werde ich den Bericht geschrieben haben.",
      "With wohl, sicher or bestimmt it's nearly always a guess: Sie wird wohl schon gegangen sein. With a future deadline it's completion: Bis Freitag werde ich den Bericht geschrieben haben.",
    ),
    examples: [
      { de: "In einem Jahr [v:werde] ich das B2 [v:bestanden haben].", note: tx("Terminado en el futuro.", "Abgeschlossen in der Zukunft.", "Completed in the future.") },
      { de: "Er [v:wird] den Bus wohl [v:verpasst haben].", note: tx("Suposición sobre el pasado.", "Vermutung über die Vergangenheit.", "Guess about the past.") },
      { de: "Sie [v:werden] schon [v:angekommen sein].", note: tx("ankommen → sein.", "ankommen → sein.", "ankommen → sein.") },
    ],
    tip: tx("Al hablar se prefiere Perfekt + wohl: Er hat den Bus wohl verpasst. El Futur II suena más formal.", "Beim Sprechen nimmt man lieber Perfekt + wohl: Er hat den Bus wohl verpasst. Futur II klingt formeller.", "In speech Perfekt + wohl is more common: Er hat den Bus wohl verpasst. Futur II sounds more formal."),
    mistake: { wrong: "Sie wird schon nach Hause gegangen haben.", right: "Sie wird schon nach Hause gegangen [v:sein].", why: tx("gehen lleva sein.", "gehen bildet mit sein.", "gehen takes sein.") },
    quiz: [
      { q: "Bis Montag werde ich alles erledigt ___.", options: ["haben", "sein", "werden"], answer: "haben", why: tx("erledigen lleva haben.", "erledigen bildet mit haben.", "erledigen takes haben.") },
      { q: "Das Paket ___ wohl schon angekommen sein.", options: ["wird", "hat", "ist"], answer: "wird", why: tx("Futur II: werden + participio + sein.", "Futur II: werden + Partizip + sein.", "Futur II: werden + participle + sein.") },
      { q: "Er wird den Termin ___ haben.", options: ["vergessen", "vergaß", "vergisst"], answer: "vergessen", why: tx("Participio II.", "Partizip II.", "Participle.") },
    ],
  },

  // ───────────── C1 ─────────────
  {
    slug: "subjektive-modalverben",
    level: "C1",
    category: "verben",
    title: tx("Modales subjetivos", "Subjektiver Gebrauch der Modalverben", "Subjective use of modal verbs"),
    summary: tx("Er muss krank sein: suposiciones y rumores.", "Er muss krank sein: Vermutungen und Behauptungen.", "Er muss krank sein: guesses and claims."),
    what: tx(
      "Los modales también pueden mostrar qué tan seguro estás o qué dicen otros:\n1. muss: casi seguro: Er muss krank sein (debe de estar enfermo).\n2. dürfte / könnte: probable / posible: Sie könnte zu Hause sein.\n3. soll: lo dicen otros: Sie soll reich sein (dicen que es rica).\n4. will: lo dice él mismo, pero no lo crees: Er will alles wissen.",
      "Modalverben zeigen auch, wie sicher du bist oder was andere sagen:\n1. muss: fast sicher: Er muss krank sein.\n2. dürfte / könnte: wahrscheinlich / möglich: Sie könnte zu Hause sein.\n3. soll: andere sagen es: Sie soll reich sein.\n4. will: er sagt es selbst, du glaubst es nicht ganz: Er will alles wissen.",
      "Modals can also show how sure you are or what others say:\n1. muss: almost certain: Er muss krank sein (he must be ill).\n2. dürfte / könnte: probable / possible: Sie könnte zu Hause sein.\n3. soll: others say so: Sie soll reich sein (she is said to be rich).\n4. will: he claims it, you're not convinced: Er will alles wissen.",
    ),
    steps: [
      tx("Elige el grado de seguridad: [v:muss] (casi seguro) > [v:dürfte] (probable) > [v:kann/könnte] (posible).", "Wähle die Sicherheit: [v:muss] (fast sicher) > [v:dürfte] (wahrscheinlich) > [v:kann/könnte] (möglich).", "Choose the certainty: [v:muss] (almost certain) > [v:dürfte] (probable) > [v:kann/könnte] (possible)."),
      tx("Para lo que dicen otros: [v:soll] (se dice que); para lo que alguien afirma de sí: [v:will].", "Für Gerüchte: [v:soll] (man sagt); für eine Behauptung über sich selbst: [v:will].", "For rumours: [v:soll] (is said to); for someone's claim about themselves: [v:will]."),
      tx("Para el pasado: modal + participio + haben/sein: Er muss es [v:gewusst haben].", "Für die Vergangenheit: Modalverb + Partizip + haben/sein: Er muss es [v:gewusst haben].", "For the past: modal + participle + haben/sein: Er muss es [v:gewusst haben]."),
    ],
    rule: tx(
      "Er will ihn nicht gesehen haben = él afirma que no lo vio (pero quizá no es verdad). Sie soll sehr gut kochen = la gente dice que cocina muy bien.",
      "Er will ihn nicht gesehen haben = er behauptet, ihn nicht gesehen zu haben (vielleicht stimmt es nicht). Sie soll sehr gut kochen = man sagt, sie kocht sehr gut.",
      "Er will ihn nicht gesehen haben = he claims not to have seen him (maybe untrue). Sie soll sehr gut kochen = people say she cooks very well.",
    ),
    examples: [
      { de: "Das Licht ist an. Sie [v:muss] zu Hause sein.", note: tx("Casi seguro.", "Fast sicher.", "Almost certain.") },
      { de: "Der Film [v:soll] sehr spannend sein.", note: tx("Lo dicen otros.", "Andere sagen es.", "Others say so.") },
      { de: "Er [v:will] das allein [v:geschafft haben].", note: tx("Él lo afirma; dudamos.", "Er behauptet es; wir zweifeln.", "He claims it; we doubt it.") },
    ],
    tip: tx("En noticias verás mucho soll: Der Täter soll geflohen sein.", "In Nachrichten liest du oft soll: Der Täter soll geflohen sein.", "In the news you'll see soll a lot: Der Täter soll geflohen sein."),
    mistake: { wrong: "Er muss gestern krank gewesen.", right: "Er muss gestern krank gewesen [v:sein].", why: tx("Pasado: participio + sein/haben en infinitivo.", "Vergangenheit: Partizip + sein/haben im Infinitiv.", "Past: participle + sein/haben in the infinitive.") },
    quiz: [
      { q: "Die Firma ___ bald schließen, sagt man.", options: ["soll", "will", "muss"], answer: "soll", why: tx("Rumor → soll.", "Gerücht → soll.", "Rumour → soll.") },
      { q: "Sie ___ nichts davon gewusst haben, behauptet sie.", options: ["will", "soll", "dürfte"], answer: "will", why: tx("Afirmación sobre sí misma → will.", "Behauptung über sich selbst → will.", "Claim about herself → will.") },
      { q: "Es ___ etwa 20 Grad sein, schätze ich.", options: ["dürfte", "will", "soll"], answer: "dürfte", why: tx("Probable → dürfte.", "Wahrscheinlich → dürfte.", "Probable → dürfte.") },
    ],
  },
  {
    slug: "als-ob",
    level: "C1",
    category: "satz",
    title: tx("Comparaciones irreales: als ob", "Irreale Vergleichssätze: als ob", "Unreal comparisons: als ob"),
    summary: tx("Er tut so, als ob er alles wüsste.", "Er tut so, als ob er alles wüsste.", "Er tut so, als ob er alles wüsste."),
    what: tx(
      "Con als ob comparas con algo que no es real («como si»).\n1. Forma: als ob + … + verbo en Konjunktiv II al final: Er tut so, als ob er krank wäre.\n2. Variante corta: als + verbo justo después: Er tut so, als wäre er krank.",
      "Mit als ob vergleichst du mit etwas, das nicht real ist.\n1. Form: als ob + … + Verb im Konjunktiv II am Ende: Er tut so, als ob er krank wäre.\n2. Kurze Variante: als + Verb direkt danach: Er tut so, als wäre er krank.",
      "With als ob you compare with something unreal (“as if”).\n1. Form: als ob + … + verb in Konjunktiv II at the end: Er tut so, als ob er krank wäre.\n2. Short version: als + verb right after: Er tut so, als wäre er krank.",
    ),
    steps: [
      tx("Empieza con als ob después de una expresión como Es sieht so aus, Er tut so.", "Beginne mit als ob nach einem Ausdruck wie Es sieht so aus, Er tut so.", "Start with als ob after phrases like Es sieht so aus, Er tut so."),
      tx("Verbo en Konjunktiv II (o I en lenguaje formal) al final: …, als ob er alles [v:wüsste].", "Verb im Konjunktiv II (formell auch I) ans Ende: …, als ob er alles [v:wüsste].", "Verb in Konjunktiv II (or I in formal style) at the end: …, als ob er alles [v:wüsste]."),
      tx("Variante sin ob: als + verbo directamente: …, [v:als wüsste] er alles.", "Variante ohne ob: als + Verb direkt danach: …, [v:als wüsste] er alles.", "Variant without ob: als + verb right after: …, [v:als wüsste] er alles."),
    ],
    rule: tx(
      "Pasado irreal: hätte/wäre + participio: Sie sah aus, als ob sie nicht geschlafen hätte.",
      "Irreale Vergangenheit: hätte/wäre + Partizip II: Sie sah aus, als ob sie nicht geschlafen hätte.",
      "Unreal past: hätte/wäre + participle: Sie sah aus, als ob sie nicht geschlafen hätte.",
    ),
    examples: [
      { de: "Es sieht aus, [v:als ob] es gleich regnen [v:würde].", note: tx("würde + infinitivo.", "würde + Infinitiv.", "würde + infinitive.") },
      { de: "Er redet, [v:als wäre] er der Chef.", note: tx("Sin ob: verbo después de als.", "Ohne ob: Verb direkt nach als.", "Without ob: verb right after als.") },
      { de: "Sie tat so, als ob sie mich nicht gesehen [v:hätte].", note: tx("Pasado irreal.", "Irreale Vergangenheit.", "Unreal past.") },
    ],
    tip: tx("Er tut nur so = solo finge. Muy común en la conversación.", "Er tut nur so = er spielt es nur. Sehr häufig im Alltag.", "Er tut nur so = he's only pretending. Very common in speech."),
    mistake: { wrong: "Er tut so, als ob er ist müde.", right: "Er tut so, als ob er müde [v:wäre].", why: tx("Konjunktiv II y verbo al final.", "Konjunktiv II und Verb am Ende.", "Konjunktiv II with the verb at the end.") },
    quiz: [
      { q: "Du siehst aus, als ob du einen Geist gesehen ___.", options: ["hättest", "hast", "würdest"], answer: "hättest", why: tx("Pasado irreal: hättest + participio.", "Irreale Vergangenheit: hättest + Partizip.", "Unreal past: hättest + participle.") },
      { q: "Sie lacht, als ___ sie keine Sorgen.", options: ["hätte", "ob hätte", "hat"], answer: "hätte", why: tx("als + verbo directamente.", "als + Verb direkt.", "als + verb directly.") },
      { q: "Er spricht, als ob er Experte ___.", options: ["wäre", "ist", "sei gewesen"], answer: "wäre", why: tx("Presente irreal: wäre.", "Irreale Gegenwart: wäre.", "Unreal present: wäre.") },
    ],
  },

  // ───────────── C2 ─────────────
  {
    slug: "konditional-ohne-wenn",
    level: "C2",
    category: "stil",
    title: tx("Condicionales sin wenn", "Konditionalsätze ohne wenn", "Conditionals without wenn"),
    summary: tx("Hätte ich das gewusst, …: el verbo al principio.", "Hätte ich das gewusst, …: das Verb am Anfang.", "Hätte ich das gewusst, …: the verb up front."),
    what: tx(
      "En lenguaje culto puedes quitar wenn:\n1. El verbo pasa al principio: Hätte ich das gewusst, … (= Wenn ich das gewusst hätte, …).\n2. La segunda parte suele empezar con so o dann: …, (so) wäre ich gekommen.\nSuena elegante y es típico de textos escritos.",
      "In gehobener Sprache kannst du wenn weglassen:\n1. Das Verb kommt an den Anfang: Hätte ich das gewusst, … (= Wenn ich das gewusst hätte, …).\n2. Der zweite Teil beginnt oft mit so oder dann: …, (so) wäre ich gekommen.\nDas klingt elegant und ist typisch für Geschriebenes.",
      "In elevated style you can drop wenn:\n1. The verb moves to the front: Hätte ich das gewusst, … (= Wenn ich das gewusst hätte, …).\n2. The second part often starts with so or dann: …, (so) wäre ich gekommen.\nIt sounds elegant and is typical of writing.",
    ),
    steps: [
      tx("Quita wenn y pon el verbo conjugado en la posición 1: Wenn ich Zeit hätte → [v:Hätte] ich Zeit, …", "Streich wenn und stell das konjugierte Verb auf Position 1: Wenn ich Zeit hätte → [v:Hätte] ich Zeit, …", "Drop wenn and put the conjugated verb in position 1: Wenn ich Zeit hätte → [v:Hätte] ich Zeit, …"),
      tx("La oración principal puede empezar con so o dann: …, [v:so] würde ich helfen.", "Der Hauptsatz kann mit so oder dann beginnen: …, [v:so] würde ich helfen.", "The main clause can start with so or dann: …, [v:so] würde ich helfen."),
      tx("Con sollte = en caso de que: [v:Sollten] Sie Fragen haben, melden Sie sich.", "Mit sollte = falls: [v:Sollten] Sie Fragen haben, melden Sie sich.", "With sollte = should/in case: [v:Sollten] Sie Fragen haben, melden Sie sich."),
    ],
    rule: tx(
      "Funciona también en indicativo: Kommt er nicht, fangen wir ohne ihn an. En cartas formales es muy común: Sollten Sie Interesse haben, …",
      "Es geht auch im Indikativ: Kommt er nicht, fangen wir ohne ihn an. In formellen Briefen sehr häufig: Sollten Sie Interesse haben, …",
      "It works in the indicative too: Kommt er nicht, fangen wir ohne ihn an. Very common in formal letters: Sollten Sie Interesse haben, …",
    ),
    examples: [
      { de: "[v:Wäre] das Wetter besser gewesen, hätten wir gegrillt.", note: tx("Pasado irreal sin wenn.", "Irreale Vergangenheit ohne wenn.", "Unreal past without wenn.") },
      { de: "[v:Sollte] es Probleme geben, rufen Sie mich an.", note: tx("En caso de que.", "Falls.", "Should there be …") },
      { de: "[v:Regnet] es morgen, bleiben wir drinnen.", note: tx("Indicativo.", "Indikativ.", "Indicative.") },
    ],
    tip: tx("En correos formales, Sollten Sie … es la forma más elegante de decir si usted …", "In formellen E-Mails ist Sollten Sie … die eleganteste Form von Wenn Sie …", "In formal emails, Sollten Sie … is the most elegant way to say if you …"),
    mistake: { wrong: "Hätte ich Zeit, ich würde kommen.", right: "Hätte ich Zeit, [v:würde] ich kommen.", why: tx("Después de la condición, el verbo va primero en la principal.", "Nach dem Bedingungssatz steht im Hauptsatz das Verb zuerst.", "After the condition, the main clause starts with the verb.") },
    quiz: [
      { q: "___ Sie verhindert sein, sagen Sie bitte ab.", options: ["Sollten", "Wenn", "Falls"], answer: "Sollten", why: tx("Verbo primero + sein al final.", "Verb zuerst, sein am Ende.", "Verb first, sein at the end.") },
      { q: "Hätte er früher angefangen, ___ er jetzt fertig.", options: ["wäre", "er wäre", "ist"], answer: "wäre", why: tx("Principal: verbo primero.", "Hauptsatz: Verb zuerst.", "Main clause: verb first.") },
      { q: "___ ich das gewusst, hätte ich dich gewarnt.", options: ["Hätte", "Habe", "Wäre"], answer: "Hätte", why: tx("wissen lleva haben.", "wissen bildet mit haben.", "wissen takes haben.") },
    ],
  },
];
