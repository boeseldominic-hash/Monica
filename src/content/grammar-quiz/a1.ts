import { q, type QuizQ } from "./helpers";

export const QUIZ_A1: Record<string, QuizQ[][]> = {
  artikel: [
    [
      q("___ Hund bellt laut.", ["Der", "Die", "Das"], "Der", "Hund es masculino: der Hund.", "Hund ist maskulin: der Hund.", "Hund is masculine: der Hund."),
      q("___ Wohnung ist sehr hell.", ["Der", "Das", "Die"], "Die", "-ung siempre es femenino.", "-ung ist immer feminin.", "-ung is always feminine."),
      q("___ Brötchen ist frisch.", ["Das", "Der", "Die"], "Das", "-chen siempre es neutro.", "-chen ist immer neutral.", "-chen is always neuter."),
    ],
    [
      q("___ Freiheit ist wichtig.", ["Das", "Die", "Der"], "Die", "-heit siempre es femenino.", "-heit ist immer feminin.", "-heit is always feminine."),
      q("___ Kinder spielen draußen.", ["Die", "Das", "Der"], "Die", "Plural: siempre die.", "Plural: immer die.", "Plural: always die."),
      q("___ Tisch ist aus Holz.", ["Die", "Der", "Das"], "Der", "Tisch es masculino.", "Tisch ist maskulin.", "Tisch is masculine."),
    ],
    [
      q("___ Mannschaft hat gewonnen.", ["Die", "Der", "Das"], "Die", "-schaft es femenino.", "-schaft ist feminin.", "-schaft is feminine."),
      q("___ Kätzchen schläft.", ["Der", "Die", "Das"], "Das", "-chen siempre es neutro, aunque Katze sea femenino.", "-chen ist immer neutral, auch wenn Katze feminin ist.", "-chen is always neuter, even though Katze is feminine."),
      q("___ Mond scheint hell.", ["Der", "Die", "Das"], "Der", "En alemán der Mond es masculino (en español la luna).", "Mond ist maskulin, anders als la luna.", "Mond is masculine (unlike Spanish la luna)."),
    ],
    [
      q("___ Möglichkeit ist gut.", ["Das", "Der", "Die"], "Die", "-keit siempre es femenino.", "-keit ist immer feminin.", "-keit is always feminine."),
      q("___ Büchlein liegt hier.", ["Das", "Die", "Der"], "Das", "-lein es neutro, como -chen.", "-lein ist neutral, wie -chen.", "-lein is neuter, like -chen."),
      q("___ Autos sind teuer.", ["Das", "Die", "Der"], "Die", "Plural: siempre die.", "Plural: immer die.", "Plural: always die."),
    ],
  ],
  praesens: [
    [
      q("Ich ___ gern Musik. (hören)", ["hörst", "höre", "hört"], "höre", "ich → -e.", "ich → -e.", "ich → -e."),
      q("Sie ___ in Berlin. (wohnen, ella)", ["wohnt", "wohnst", "wohnen"], "wohnt", "sie (ella) → -t.", "sie (Singular) → -t.", "sie (she) → -t."),
      q("Ihr ___ sehr gut. (tanzen)", ["tanzen", "tanzt", "tanzst"], "tanzt", "ihr → -t.", "ihr → -t.", "ihr → -t."),
    ],
    [
      q("Du ___ schnell. (fahren)", ["fahrst", "fährst", "fahrt"], "fährst", "fahren cambia a → ä con du y er.", "fahren: a → ä bei du und er.", "fahren: a → ä with du and er."),
      q("Er ___ ein Buch. (lesen)", ["lest", "liest", "lesen"], "liest", "lesen cambia e → ie: er liest.", "lesen: e → ie, er liest.", "lesen: e → ie, er liest."),
      q("Wir ___ Deutsch. (lernen)", ["lernen", "lernt", "lerne"], "lernen", "wir → -en.", "wir → -en.", "wir → -en."),
    ],
    [
      q("Du ___ viel. (arbeiten)", ["arbeitst", "arbeitest", "arbeitet"], "arbeitest", "Raíz en -t: du → -est.", "Stamm auf -t: du → -est.", "Stem in -t: du → -est."),
      q("Sie ___ aus Mexiko. (kommen, ellos)", ["kommt", "kommen", "kommst"], "kommen", "sie (ellos) → -en.", "sie (Plural) → -en.", "sie (they) → -en."),
      q("Er ___ Fußball. (spielen)", ["spielt", "spielst", "spiele"], "spielt", "er → -t.", "er → -t.", "er → -t."),
    ],
    [
      q("Ich ___ müde. (sein)", ["bist", "ist", "bin"], "bin", "sein es irregular: ich bin.", "sein ist unregelmäßig: ich bin.", "sein is irregular: ich bin."),
      q("Du ___ einen Bruder. (haben)", ["hast", "habst", "hat"], "hast", "haben: du hast.", "haben: du hast.", "haben: du hast."),
      q("Sie ___ Pizza. (essen, ella)", ["esst", "isst", "essen"], "isst", "essen cambia e → i: sie isst.", "essen: e → i, sie isst.", "essen: e → i, sie isst."),
    ],
  ],
  akkusativ: [
    [
      q("Ich habe ___ Bruder. (ein Bruder)", ["ein", "einen", "einem"], "einen", "Masculino en acusativo: ein → einen.", "Maskulin im Akkusativ: ein → einen.", "Masculine accusative: ein → einen."),
      q("Er trinkt ___ Milch. (die Milch)", ["den", "die", "der"], "die", "Femenino no cambia: die.", "Feminin bleibt: die.", "Feminine stays: die."),
      q("Wir sehen ___ Film. (der Film)", ["der", "dem", "den"], "den", "Masculino: der → den.", "Maskulin: der → den.", "Masculine: der → den."),
    ],
    [
      q("Sie liest ___ Buch. (das Buch)", ["das", "den", "dem"], "das", "Neutro no cambia: das.", "Neutral bleibt: das.", "Neuter stays: das."),
      q("Ich suche ___ Schlüssel. (mein Schlüssel)", ["mein", "meinen", "meinem"], "meinen", "Masculino: mein → meinen.", "Maskulin: mein → meinen.", "Masculine: mein → meinen."),
      q("Hast du ___ Stift? (ein Stift)", ["ein", "einen", "eine"], "einen", "Masculino en acusativo: einen.", "Maskulin im Akkusativ: einen.", "Masculine accusative: einen."),
    ],
    [
      q("Er kauft ___ Tomaten. (die Tomaten)", ["die", "den", "der"], "die", "Plural no cambia: die.", "Plural bleibt: die.", "Plural stays: die."),
      q("Ich esse ___ Apfel. (der Apfel)", ["den", "der", "dem"], "den", "Masculino: der → den.", "Maskulin: der → den.", "Masculine: der → den."),
      q("Kennst du ___ Mann? (der Mann)", ["der", "den", "dem"], "den", "kennen + acusativo: den Mann.", "kennen + Akkusativ: den Mann.", "kennen + accusative: den Mann."),
    ],
    [
      q("Wir besuchen ___ Onkel. (unser Onkel)", ["unser", "unseren", "unserem"], "unseren", "Masculino: unser → unseren.", "Maskulin: unser → unseren.", "Masculine: unser → unseren."),
      q("Sie braucht ___ Tasche. (eine Tasche)", ["einen", "eine", "ein"], "eine", "Femenino no cambia: eine.", "Feminin bleibt: eine.", "Feminine stays: eine."),
      q("Ich nehme ___ Kaffee. (ein Kaffee)", ["einen", "ein", "einem"], "einen", "Kaffee es masculino: einen.", "Kaffee ist maskulin: einen.", "Kaffee is masculine: einen."),
    ],
  ],
  personalpronomen: [
    [
      q("Die Lampe ist kaputt. ___ funktioniert nicht.", ["Er", "Sie", "Es"], "Sie", "die Lampe → sie.", "die Lampe → sie.", "die Lampe → sie."),
      q("Peter und Maria, woher kommt ___?", ["ihr", "sie", "du"], "ihr", "Dos personas tuteadas: ihr.", "Zwei Personen, die man duzt: ihr.", "Two people you address informally: ihr."),
      q("Der Tisch ist groß. ___ ist aus Holz.", ["Es", "Er", "Sie"], "Er", "der Tisch → er.", "der Tisch → er.", "der Tisch → er."),
    ],
    [
      q("Frau Weber, haben ___ Zeit?", ["du", "Sie", "ihr"], "Sie", "Forma de cortesía: Sie, con mayúscula.", "Höflichkeitsform: Sie, großgeschrieben.", "Formal you: Sie, capitalised."),
      q("Das Kind ist müde. ___ schläft.", ["Es", "Er", "Sie"], "Es", "das Kind → es.", "das Kind → es.", "das Kind → es."),
      q("Meine Eltern wohnen in Puebla. ___ sind nett.", ["Wir", "Ihr", "Sie"], "Sie", "Plural de tercera persona: sie.", "Dritte Person Plural: sie.", "Third person plural: sie."),
    ],
    [
      q("Ich heiße Ana. Und wie heißt ___?", ["du", "Sie", "er"], "du", "Pregunta informal a una persona: du.", "Informelle Frage an eine Person: du.", "Informal question to one person: du."),
      q("Mein Bruder und ich spielen Tennis. ___ spielen oft.", ["Sie", "Ihr", "Wir"], "Wir", "yo + otra persona = wir.", "ich + andere Person = wir.", "I + someone = wir."),
      q("Die Suppe ist heiß. Vorsicht, ___ ist sehr heiß!", ["sie", "er", "es"], "sie", "die Suppe → sie.", "die Suppe → sie.", "die Suppe → sie."),
    ],
    [
      q("Wo ist das Handy? – ___ liegt auf dem Tisch.", ["Er", "Es", "Sie"], "Es", "das Handy → es.", "das Handy → es.", "das Handy → es."),
      q("Herr und Frau Klein, kommen ___ morgen?", ["ihr", "sie", "Sie"], "Sie", "Cortesía también en plural: Sie.", "Höflich auch im Plural: Sie.", "Formal also in the plural: Sie."),
      q("Der Kaffee ist kalt. ___ schmeckt nicht.", ["Er", "Es", "Sie"], "Er", "der Kaffee → er.", "der Kaffee → er.", "der Kaffee → er."),
    ],
  ],
  satzstellung: [
    [
      q("Heute ___ wir ins Kino.", ["gehen", "wir gehen", "geht"], "gehen", "El verbo va en la posición 2: Heute gehen wir.", "Das Verb steht auf Position 2: Heute gehen wir.", "Verb in position 2: Heute gehen wir."),
      q("___ du Spanisch?", ["Sprichst", "Du sprichst", "Spricht"], "Sprichst", "Pregunta de sí/no: el verbo va primero.", "Ja/Nein-Frage: Verb zuerst.", "Yes/no question: verb first."),
      q("Wo ___ du?", ["wohnst", "du wohnst", "wohnt"], "wohnst", "W-pregunta: W-palabra + verbo.", "W-Frage: W-Wort + Verb.", "W-question: W-word + verb."),
    ],
    [
      q("Morgen ___ ich nach Hause.", ["fahre", "ich fahre", "fährt"], "fahre", "Morgen en posición 1, el verbo en 2.", "Morgen auf Position 1, Verb auf 2.", "Morgen in position 1, verb in 2."),
      q("Was ___ Sie von Beruf?", ["sind", "Sie sind", "ist"], "sind", "W-palabra + verbo + sujeto.", "W-Wort + Verb + Subjekt.", "W-word + verb + subject."),
      q("___ ihr heute Zeit?", ["Habt", "Ihr habt", "Hat"], "Habt", "Pregunta de sí/no: verbo primero.", "Ja/Nein-Frage: Verb zuerst.", "Yes/no question: verb first."),
    ],
    [
      q("Am Wochenende ___ er Fußball.", ["spielt", "er spielt", "spielen"], "spielt", "Verbo en posición 2, sujeto después.", "Verb auf Position 2, Subjekt danach.", "Verb in 2nd place, subject after it."),
      q("Wann ___ der Kurs?", ["beginnt", "der Kurs beginnt", "beginnen"], "beginnt", "W-pregunta: verbo en posición 2.", "W-Frage: Verb auf Position 2.", "W-question: verb in position 2."),
      q("___ Sie Kaffee oder Tee?", ["Möchten", "Sie möchten", "Möchte"], "Möchten", "Pregunta de sí/no: verbo primero.", "Ja/Nein-Frage: Verb zuerst.", "Yes/no question: verb first."),
    ],
    [
      q("Jetzt ___ ich keine Zeit.", ["habe", "ich habe", "hat"], "habe", "Jetzt ocupa la posición 1.", "Jetzt steht auf Position 1.", "Jetzt takes position 1."),
      q("Wie alt ___ deine Schwester?", ["ist", "deine Schwester ist", "bist"], "ist", "W-palabra + verbo + sujeto.", "W-Wort + Verb + Subjekt.", "W-word + verb + subject."),
      q("Im Sommer ___ wir nach Cancún.", ["fliegen", "wir fliegen", "fliegt"], "fliegen", "Verbo en posición 2.", "Verb auf Position 2.", "Verb in position 2."),
    ],
  ],
  negation: [
    [
      q("Das ist ___ Hund, das ist eine Katze.", ["nicht", "kein", "keine"], "kein", "Sustantivo con ein → kein.", "Nomen mit ein → kein.", "Noun with ein → kein."),
      q("Ich komme heute ___.", ["kein", "nicht", "keine"], "nicht", "Se niega el verbo: nicht.", "Das Verb wird verneint: nicht.", "Negating the verb: nicht."),
      q("Er hat ___ Geschwister.", ["keine", "kein", "nicht"], "keine", "Plural: keine.", "Plural: keine.", "Plural: keine."),
    ],
    [
      q("Sie spricht ___ Englisch.", ["nicht", "kein", "keinen"], "kein", "Idiomas sin artículo se niegan con kein.", "Sprachen ohne Artikel: kein.", "Languages without article: kein."),
      q("Der Film ist ___ interessant.", ["kein", "nicht", "keine"], "nicht", "Se niega un adjetivo: nicht.", "Adjektiv verneinen: nicht.", "Negating an adjective: nicht."),
      q("Wir haben ___ Auto.", ["keinen", "kein", "keine"], "kein", "das Auto, acusativo neutro: kein.", "das Auto, Akkusativ neutral: kein.", "das Auto, neuter accusative: kein."),
    ],
    [
      q("Ich habe ___ Hunger.", ["keinen", "nicht", "kein"], "keinen", "der Hunger, acusativo: keinen.", "der Hunger, Akkusativ: keinen.", "der Hunger, accusative: keinen."),
      q("Das ist ___ mein Buch.", ["kein", "nicht", "keine"], "nicht", "Con posesivo se usa nicht.", "Mit Possessivartikel: nicht.", "With a possessive: nicht."),
      q("Sie trinkt ___ Milch.", ["keinen", "keine", "kein"], "keine", "die Milch: keine.", "die Milch: keine.", "die Milch: keine."),
    ],
    [
      q("Er arbeitet am Sonntag ___.", ["nicht", "kein", "keinen"], "nicht", "Se niega la acción: nicht al final.", "Die Handlung wird verneint: nicht am Ende.", "Negating the action: nicht at the end."),
      q("Wir brauchen ___ Hilfe.", ["keinen", "keine", "nicht"], "keine", "die Hilfe: keine.", "die Hilfe: keine.", "die Hilfe: keine."),
      q("Das ist ___ Problem.", ["keine", "nicht", "kein"], "kein", "das Problem: kein.", "das Problem: kein.", "das Problem: kein."),
    ],
  ],
  possessivartikel: [
    [
      q("Ich liebe ___ Hund. (yo)", ["mein", "meinen", "meine"], "meinen", "der Hund, acusativo: meinen.", "der Hund, Akkusativ: meinen.", "der Hund, accusative: meinen."),
      q("Tom sucht ___ Brille.", ["seine", "ihre", "sein"], "seine", "De él: sein; die Brille → seine.", "Von ihm: sein; die Brille → seine.", "His: sein; die Brille → seine."),
      q("Kinder, wo sind ___ Jacken?", ["eure", "ihre", "deine"], "eure", "De vosotros (ihr): euer → eure.", "Von ihr (Plural): euer → eure.", "Belonging to ihr: euer → eure."),
    ],
    [
      q("Frau Lopez, ist das ___ Tasche?", ["deine", "Ihre", "ihre"], "Ihre", "Cortesía: Ihr, con mayúscula.", "Höflich: Ihr, großgeschrieben.", "Formal: Ihr, capitalised."),
      q("Maria telefoniert mit ___ Bruder.", ["seinem", "ihrem", "ihren"], "ihrem", "De ella: ihr; mit + dativo masculino → ihrem.", "Von ihr: ihr; mit + Dativ maskulin → ihrem.", "Her: ihr; mit + masculine dative → ihrem."),
      q("Das ist ___ Haus. (nosotros)", ["unser", "unsere", "unseren"], "unser", "das Haus, nominativo: unser.", "das Haus, Nominativ: unser.", "das Haus, nominative: unser."),
    ],
    [
      q("Hast du ___ Handy?", ["dein", "deinen", "deine"], "dein", "das Handy, acusativo neutro: dein.", "das Handy, Akkusativ neutral: dein.", "das Handy, neuter accusative: dein."),
      q("Die Kinder spielen mit ___ Hund.", ["ihrem", "ihren", "seinem"], "ihrem", "De ellos: ihr; dativo masculino → ihrem.", "Von ihnen: ihr; Dativ maskulin → ihrem.", "Their: ihr; masculine dative → ihrem."),
      q("___ Vater ist Arzt. (yo)", ["Meine", "Mein", "Meinen"], "Mein", "der Vater, nominativo: mein.", "der Vater, Nominativ: mein.", "der Vater, nominative: mein."),
    ],
    [
      q("Paul, wo ist ___ Schwester?", ["dein", "deine", "deinen"], "deine", "die Schwester: deine.", "die Schwester: deine.", "die Schwester: deine."),
      q("Er wäscht ___ Auto.", ["sein", "seinen", "ihr"], "sein", "De él, das Auto: sein.", "Von ihm, das Auto: sein.", "His, das Auto: sein."),
      q("Wir besuchen ___ Großeltern.", ["unsere", "unser", "unseren"], "unsere", "Plural en acusativo: unsere.", "Plural im Akkusativ: unsere.", "Plural accusative: unsere."),
    ],
  ],
  plural: [
    [
      q("das Buch → zwei ___", ["Buchs", "Bücher", "Buche"], "Bücher", "das Buch → die Bücher (-er + Umlaut).", "das Buch → die Bücher (-er + Umlaut).", "das Buch → die Bücher (-er + umlaut)."),
      q("die Tür → zwei ___", ["Türen", "Türe", "Türs"], "Türen", "Femeninos: muchas veces -en.", "Feminine Nomen: oft -en.", "Feminine nouns: often -en."),
      q("das Auto → drei ___", ["Auten", "Autos", "Autoe"], "Autos", "Palabras en -o: -s.", "Wörter auf -o: -s.", "Words ending in -o: -s."),
    ],
    [
      q("der Tisch → zwei ___", ["Tische", "Tischen", "Tischs"], "Tische", "der Tisch → die Tische (-e).", "der Tisch → die Tische (-e).", "der Tisch → die Tische (-e)."),
      q("die Zeitung → viele ___", ["Zeitungs", "Zeitunge", "Zeitungen"], "Zeitungen", "-ung → -ungen.", "-ung → -ungen.", "-ung → -ungen."),
      q("das Kind → drei ___", ["Kinds", "Kinder", "Kinden"], "Kinder", "das Kind → die Kinder.", "das Kind → die Kinder.", "das Kind → die Kinder."),
    ],
    [
      q("der Apfel → fünf ___", ["Apfeln", "Äpfel", "Apfels"], "Äpfel", "Solo Umlaut: die Äpfel.", "Nur Umlaut: die Äpfel.", "Umlaut only: die Äpfel."),
      q("die Lehrerin → zwei ___", ["Lehrerins", "Lehrerinnen", "Lehrerine"], "Lehrerinnen", "-in → -innen.", "-in → -innen.", "-in → -innen."),
      q("das Hotel → zwei ___", ["Hotels", "Hotele", "Hoteln"], "Hotels", "Palabra extranjera: -s.", "Fremdwort: -s.", "Loanword: -s."),
    ],
    [
      q("die Stadt → viele ___", ["Stadte", "Städte", "Städten"], "Städte", "die Stadt → die Städte.", "die Stadt → die Städte.", "die Stadt → die Städte."),
      q("der Fehler → drei ___", ["Fehlers", "Fehleren", "Fehler"], "Fehler", "Masculinos en -er: sin cambio.", "Maskulina auf -er: keine Endung.", "Masculine -er nouns: no change."),
      q("die Frau → zwei ___", ["Frauen", "Fraue", "Fraus"], "Frauen", "die Frau → die Frauen.", "die Frau → die Frauen.", "die Frau → die Frauen."),
    ],
  ],
  "trennbare-verben": [
    [
      q("Ich ___ dich morgen ___. (anrufen)", ["rufe … an", "anrufe …", "rufe an …"], "rufe … an", "El prefijo an- va al final.", "Die Vorsilbe an- steht am Ende.", "The prefix an- goes to the end."),
      q("Wann ___ der Film ___? (anfangen)", ["fängt … an", "anfängt …", "fangt … an"], "fängt … an", "anfangen: er fängt … an.", "anfangen: er fängt … an.", "anfangen: er fängt … an."),
      q("Er ___ gern. (einkaufen)", ["einkauft", "kauft ein", "kauft"], "kauft ein", "ein- va al final: kauft … ein.", "ein- ans Ende: kauft … ein.", "ein- to the end: kauft … ein."),
    ],
    [
      q("Ich ___ um sieben Uhr ___. (aufstehen)", ["stehe … auf", "aufstehe …", "stehe … an"], "stehe … auf", "aufstehen: stehe … auf.", "aufstehen: stehe … auf.", "aufstehen: stehe … auf."),
      q("Ich möchte heute ___. (fernsehen)", ["sehe fern", "fernsehen", "fernsehe"], "fernsehen", "Con verbo modal el infinitivo va junto al final.", "Mit Modalverb steht der Infinitiv zusammen am Ende.", "With a modal the infinitive stays together at the end."),
      q("Sie ___ die Tür ___. (zumachen)", ["macht … zu", "zumacht …", "macht … auf"], "macht … zu", "zumachen: macht … zu.", "zumachen: macht … zu.", "zumachen: macht … zu."),
    ],
    [
      q("Wir ___ das Formular ___. (ausfüllen)", ["füllen … aus", "ausfüllen …", "füllen … an"], "füllen … aus", "ausfüllen: füllen … aus.", "ausfüllen: füllen … aus.", "ausfüllen: füllen … aus."),
      q("Er ___ seine Oma. (besuchen)", ["sucht … be", "besucht", "be … sucht"], "besucht", "be- no se separa.", "be- ist nicht trennbar.", "be- is not separable."),
      q("Der Bus ___ gleich ___. (abfahren)", ["fährt … ab", "abfährt …", "fahrt … ab"], "fährt … ab", "abfahren: fährt … ab.", "abfahren: fährt … ab.", "abfahren: fährt … ab."),
    ],
    [
      q("Kannst du bitte das Licht ___? (ausmachen)", ["machst aus", "ausmachen", "machen aus"], "ausmachen", "Con können el infinitivo va junto.", "Mit können steht der Infinitiv zusammen.", "With können the infinitive stays together."),
      q("Ich ___ meine Freunde zur Party ___. (einladen)", ["lade … ein", "einlade …", "lade … an"], "lade … ein", "einladen: lade … ein.", "einladen: lade … ein.", "einladen: lade … ein."),
      q("Sie ___ das Problem. (verstehen)", ["versteht", "steht … ver", "ver … steht"], "versteht", "ver- no se separa.", "ver- ist nicht trennbar.", "ver- is not separable."),
    ],
  ],
  imperativ: [
    [
      q("___ bitte langsam! (sprechen, du)", ["Sprich", "Sprech", "Sprichst"], "Sprich", "e → i también en imperativo: sprich.", "e → i auch im Imperativ: sprich.", "e → i in the imperative too: sprich."),
      q("___ Sie bitte hier! (warten)", ["Wartet", "Warten", "Warte"], "Warten", "Sie: infinitivo + Sie.", "Sie: Infinitiv + Sie.", "Sie: infinitive + Sie."),
      q("Kinder, ___ leise! (sein)", ["seid", "sind", "sei"], "seid", "sein con ihr: seid.", "sein mit ihr: seid.", "sein with ihr: seid."),
    ],
    [
      q("___ die Tür zu! (machen, du)", ["Machst", "Mach", "Macht"], "Mach", "du: raíz sin -st.", "du: Stamm ohne -st.", "du: stem without -st."),
      q("___ das Buch! (lesen, du)", ["Les", "Lies", "Liest"], "Lies", "e → ie: lies.", "e → ie: lies.", "e → ie: lies."),
      q("___ uns morgen an! (anrufen, ihr)", ["Rufen", "Ruft", "Ruf"], "Ruft", "ihr: forma de ihr sin pronombre.", "ihr: ihr-Form ohne Pronomen.", "ihr: ihr-form without the pronoun."),
    ],
    [
      q("___ ruhig! (sein, du)", ["Bist", "Sei", "Seid"], "Sei", "sein con du: sei.", "sein mit du: sei.", "sein with du: sei."),
      q("___ Sie bitte mit! (kommen)", ["Kommen", "Komm", "Kommt"], "Kommen", "Sie: Kommen Sie mit!", "Sie: Kommen Sie mit!", "Sie: Kommen Sie mit!"),
      q("___ mir das Salz! (geben, du)", ["Geb", "Gibst", "Gib"], "Gib", "e → i: gib.", "e → i: gib.", "e → i: gib."),
    ],
    [
      q("___ nicht so schnell! (fahren, du)", ["Fährst", "Fahr", "Fähr"], "Fahr", "a → ä no ocurre en imperativo: fahr.", "Kein Umlaut im Imperativ: fahr.", "No umlaut in the imperative: fahr."),
      q("___ eure Zimmer auf! (räumen, ihr)", ["Räumt", "Räum", "Räumen"], "Räumt", "ihr: räumt … auf.", "ihr: räumt … auf.", "ihr: räumt … auf."),
      q("___ Sie bitte Ihren Namen! (schreiben)", ["Schreib", "Schreiben", "Schreibt"], "Schreiben", "Sie: Schreiben Sie …", "Sie: Schreiben Sie …", "Sie: Schreiben Sie …"),
    ],
  ],
  zeitangaben: [
    [
      q("Der Kurs beginnt ___ neun Uhr.", ["um", "am", "im"], "um", "Hora exacta: um.", "Uhrzeit: um.", "Clock time: um."),
      q("Ich habe ___ Mittwoch frei.", ["im", "um", "am"], "am", "Días: am.", "Wochentage: am.", "Days: am."),
      q("___ Dezember ist es kalt.", ["Am", "Im", "Um"], "Im", "Meses: im.", "Monate: im.", "Months: im."),
    ],
    [
      q("Wir essen ___ Mittag.", ["am", "um", "im"], "am", "Partes del día: am (excepto in der Nacht).", "Tageszeiten: am (außer in der Nacht).", "Parts of the day: am (except in der Nacht)."),
      q("___ Winter fahren wir Ski.", ["Am", "Im", "Um"], "Im", "Estaciones: im.", "Jahreszeiten: im.", "Seasons: im."),
      q("Das Konzert ist ___ 20 Uhr.", ["um", "im", "am"], "um", "Hora: um.", "Uhrzeit: um.", "Clock time: um."),
    ],
    [
      q("Ich schlafe ___ der Nacht.", ["am", "in", "um"], "in", "Excepción: in der Nacht.", "Ausnahme: in der Nacht.", "Exception: in der Nacht."),
      q("Mein Geburtstag ist ___ Mai.", ["im", "am", "um"], "im", "Meses: im.", "Monate: im.", "Months: im."),
      q("Wir treffen uns ___ Wochenende.", ["im", "am", "um"], "am", "am Wochenende.", "am Wochenende.", "am Wochenende."),
    ],
    [
      q("Der Laden öffnet ___ acht.", ["am", "um", "im"], "um", "Hora: um.", "Uhrzeit: um.", "Clock time: um."),
      q("___ Morgen trinke ich Kaffee.", ["Am", "Im", "Um"], "Am", "am Morgen.", "am Morgen.", "am Morgen."),
      q("___ Frühling blühen die Blumen.", ["Am", "Um", "Im"], "Im", "Estaciones: im.", "Jahreszeiten: im.", "Seasons: im."),
    ],
  ],
};
