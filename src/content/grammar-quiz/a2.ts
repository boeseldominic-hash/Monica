import { q, type QuizQ } from "./helpers";

export const QUIZ_A2: Record<string, QuizQ[][]> = {
  dativ: [
    [
      q("Ich gebe ___ Mann den Schlüssel. (der Mann)", ["den", "dem", "der"], "dem", "Masculino en dativo: dem.", "Maskulin im Dativ: dem.", "Masculine dative: dem."),
      q("Das Auto gehört ___ Freundin. (meine Freundin)", ["meine", "meiner", "meinen"], "meiner", "gehören + dativo; femenino: meiner.", "gehören + Dativ; feminin: meiner.", "gehören + dative; feminine: meiner."),
      q("Er dankt ___ Lehrern. (die Lehrer)", ["den", "die", "der"], "den", "Plural en dativo: den + -n.", "Plural im Dativ: den + -n.", "Dative plural: den + -n."),
    ],
    [
      q("Wir fahren mit ___ Bus.", ["den", "dem", "der"], "dem", "mit + dativo; der Bus → dem.", "mit + Dativ; der Bus → dem.", "mit + dative; der Bus → dem."),
      q("Kannst du ___ helfen? (yo)", ["mich", "mir", "ich"], "mir", "helfen + dativo: mir.", "helfen + Dativ: mir.", "helfen + dative: mir."),
      q("Sie erzählt ___ Kind eine Geschichte. (das Kind)", ["das", "dem", "den"], "dem", "Neutro en dativo: dem.", "Neutral im Dativ: dem.", "Neuter dative: dem."),
    ],
    [
      q("Die Jacke gefällt ___. (ella)", ["sie", "ihr", "ihn"], "ihr", "gefallen + dativo: ihr.", "gefallen + Dativ: ihr.", "gefallen + dative: ihr."),
      q("Ich wohne seit ___ Jahr hier. (ein Jahr)", ["einem", "einen", "ein"], "einem", "seit + dativo: einem Jahr.", "seit + Dativ: einem Jahr.", "seit + dative: einem Jahr."),
      q("Wir gratulieren ___ Oma. (unsere Oma)", ["unsere", "unserer", "unseren"], "unserer", "gratulieren + dativo, femenino: unserer.", "gratulieren + Dativ, feminin: unserer.", "gratulieren + dative, feminine: unserer."),
    ],
    [
      q("Nach ___ Essen gehen wir spazieren. (das Essen)", ["das", "dem", "den"], "dem", "nach + dativo: dem Essen.", "nach + Dativ: dem Essen.", "nach + dative: dem Essen."),
      q("Wie geht es ___? (tú)", ["dich", "du", "dir"], "dir", "Es geht + dativo: dir.", "Es geht + Dativ: dir.", "Es geht + dative: dir."),
      q("Er schreibt ___ Kunden eine E-Mail. (die Kunden, plural)", ["den", "die", "dem"], "den", "Plural dativo: den Kunden.", "Dativ Plural: den Kunden.", "Dative plural: den Kunden."),
    ],
  ],
  perfekt: [
    [
      q("Ich ___ nach Spanien geflogen.", ["habe", "bin", "hat"], "bin", "Movimiento: sein.", "Bewegung: sein.", "Movement: sein."),
      q("Er hat lange ___. (schlafen)", ["geschlafen", "geschlaft", "schlafen"], "geschlafen", "Irregular: geschlafen.", "Unregelmäßig: geschlafen.", "Irregular: geschlafen."),
      q("Wir haben Pizza ___. (bestellen)", ["gebestellt", "bestellt", "bestellen"], "bestellt", "be- no lleva ge-: bestellt.", "be- ohne ge-: bestellt.", "be- has no ge-: bestellt."),
    ],
    [
      q("Was ___ ihr am Wochenende gemacht?", ["seid", "habt", "hat"], "habt", "machen va con haben.", "machen mit haben.", "machen takes haben."),
      q("Sie hat ihre Mutter ___. (anrufen)", ["angeruft", "geanrufen", "angerufen"], "angerufen", "Separable: an-ge-rufen.", "Trennbar: an-ge-rufen.", "Separable: an-ge-rufen."),
      q("Der Zug ___ pünktlich angekommen.", ["hat", "ist", "war"], "ist", "ankommen: cambio de lugar → sein.", "ankommen: Ortswechsel → sein.", "ankommen: change of place → sein."),
    ],
    [
      q("Hast du das ___? (verstehen)", ["verstanden", "geverstanden", "versteht"], "verstanden", "ver- sin ge-: verstanden.", "ver- ohne ge-: verstanden.", "ver- without ge-: verstanden."),
      q("Ich habe viel ___. (arbeiten)", ["gearbeitet", "gearbeit", "arbeitet"], "gearbeitet", "Raíz en -t: ge-…-et.", "Stamm auf -t: ge-…-et.", "Stem in -t: ge-…-et."),
      q("Wir ___ zu Hause geblieben.", ["haben", "sind", "hatten"], "sind", "bleiben va con sein.", "bleiben mit sein.", "bleiben takes sein."),
    ],
    [
      q("Sie hat Deutsch ___. (studieren)", ["gestudiert", "studiert", "studieren"], "studiert", "-ieren sin ge-: studiert.", "-ieren ohne ge-: studiert.", "-ieren without ge-: studiert."),
      q("Was ist ___? (passieren)", ["gepassiert", "passiert", "passieren"], "passiert", "-ieren sin ge-; passieren va con sein.", "-ieren ohne ge-; passieren mit sein.", "-ieren without ge-; passieren takes sein."),
      q("Er hat einen Brief ___. (schreiben)", ["geschreibt", "geschrieben", "schrieb"], "geschrieben", "Irregular: geschrieben.", "Unregelmäßig: geschrieben.", "Irregular: geschrieben."),
    ],
  ],
  modalverben: [
    [
      q("Ich ___ heute lange arbeiten. (müssen)", ["muss", "musst", "müsse"], "muss", "ich/er muss: sin terminación.", "ich/er muss: ohne Endung.", "ich/er muss: no ending."),
      q("___ du schwimmen? (können)", ["Kannst", "Könnst", "Kann"], "Kannst", "können: du kannst.", "können: du kannst.", "können: du kannst."),
      q("Wir ___ ein Eis essen. (wollen)", ["will", "wollen", "wollt"], "wollen", "wir wollen.", "wir wollen.", "wir wollen."),
    ],
    [
      q("Hier ___ man parken. Es ist erlaubt.", ["muss", "darf", "soll"], "darf", "Permiso: dürfen.", "Erlaubnis: dürfen.", "Permission: dürfen."),
      q("Er ___ keinen Fisch. (mögen)", ["mögt", "mag", "möchte"], "mag", "mögen: er mag.", "mögen: er mag.", "mögen: er mag."),
      q("Ihr ___ leise sein, das Baby schläft.", ["müsst", "muss", "müssen"], "müsst", "ihr müsst.", "ihr müsst.", "ihr müsst."),
    ],
    [
      q("Ich ___ einen Kaffee, bitte.", ["möchte", "mag", "muss"], "möchte", "Deseo cortés: möchte.", "Höflicher Wunsch: möchte.", "Polite wish: möchte."),
      q("Du ___ nicht so viel Zucker essen. (Consejo)", ["sollst", "darfst", "kannst"], "sollst", "Consejo de otro: sollen.", "Rat von anderen: sollen.", "Advice from others: sollen."),
      q("Sie ___ sehr gut singen. (können)", ["kann", "können", "kannst"], "kann", "sie (ella) kann.", "sie (Singular) kann.", "sie (she) kann."),
    ],
    [
      q("Ich ___ morgen nicht kommen.", ["kann", "kommen", "kannst"], "kann", "Modal en posición 2, infinitivo al final.", "Modalverb auf Position 2, Infinitiv am Ende.", "Modal in 2nd position, infinitive at the end."),
      q("Kinder ___ hier nicht spielen. Es ist verboten.", ["dürfen", "müssen", "wollen"], "dürfen", "Prohibición: nicht dürfen.", "Verbot: nicht dürfen.", "Prohibition: nicht dürfen."),
      q("___ ihr mitkommen? (wollen)", ["Wollt", "Wollen", "Willst"], "Wollt", "ihr wollt.", "ihr wollt.", "ihr wollt."),
    ],
  ],
  wechselpraepositionen: [
    [
      q("Ich lege das Buch auf ___ Tisch.", ["dem", "den", "der"], "den", "¿Adónde? → acusativo: den Tisch.", "Wohin? → Akkusativ: den Tisch.", "Where to? → accusative: den Tisch."),
      q("Das Buch liegt auf ___ Tisch.", ["den", "dem", "der"], "dem", "¿Dónde? → dativo: dem Tisch.", "Wo? → Dativ: dem Tisch.", "Where? → dative: dem Tisch."),
      q("Wir gehen in ___ Kino.", ["das", "dem", "den"], "das", "Movimiento hacia: acusativo, das Kino.", "Richtung: Akkusativ, das Kino.", "Direction: accusative, das Kino."),
    ],
    [
      q("Die Lampe hängt über ___ Tisch.", ["den", "dem", "der"], "dem", "¿Dónde? → dativo.", "Wo? → Dativ.", "Where? → dative."),
      q("Er stellt die Flasche in ___ Kühlschrank.", ["dem", "den", "der"], "den", "¿Adónde? → acusativo, der → den.", "Wohin? → Akkusativ, der → den.", "Where to? → accusative, der → den."),
      q("Das Kind steht vor ___ Tür.", ["der", "die", "den"], "der", "¿Dónde? → dativo femenino: der.", "Wo? → Dativ feminin: der.", "Where? → feminine dative: der."),
    ],
    [
      q("Ich setze mich neben ___ Fenster.", ["dem", "das", "den"], "das", "sich setzen = movimiento → acusativo.", "sich setzen = Richtung → Akkusativ.", "sich setzen = movement → accusative."),
      q("Sie sitzt neben ___ Fenster.", ["das", "dem", "den"], "dem", "sitzen = lugar → dativo.", "sitzen = Ort → Dativ.", "sitzen = location → dative."),
      q("Der Hund läuft unter ___ Bett.", ["dem", "der", "das"], "das", "Va hacia debajo de la cama: acusativo.", "Er läuft dorthin: Akkusativ.", "Moving there: accusative."),
    ],
    [
      q("Die Kinder spielen hinter ___ Haus.", ["das", "dem", "den"], "dem", "¿Dónde? → dativo.", "Wo? → Dativ.", "Where? → dative."),
      q("Ich hänge die Jacke in ___ Schrank.", ["dem", "den", "die"], "den", "¿Adónde? → acusativo.", "Wohin? → Akkusativ.", "Where to? → accusative."),
      q("Das Foto steht zwischen ___ Büchern.", ["die", "den", "der"], "den", "¿Dónde? → dativo plural: den Büchern.", "Wo? → Dativ Plural: den Büchern.", "Where? → dative plural: den Büchern."),
    ],
  ],
  "praeteritum-sein-haben": [
    [
      q("Gestern ___ es sehr kalt.", ["war", "hatte", "ist"], "war", "sein en pasado: war.", "sein im Präteritum: war.", "sein in the past: war."),
      q("Wir ___ keine Zeit.", ["hatten", "waren", "hattet"], "hatten", "haben: wir hatten.", "haben: wir hatten.", "haben: wir hatten."),
      q("Ich ___ nicht kommen, ich war krank.", ["konnte", "kann", "könnte"], "konnte", "können en pasado: konnte.", "können im Präteritum: konnte.", "können in the past: konnte."),
    ],
    [
      q("___ ihr im Urlaub?", ["Wart", "Wart ihr", "Waren"], "Wart", "ihr wart.", "ihr wart.", "ihr wart."),
      q("Er ___ Arzt werden.", ["wollte", "will", "wolltet"], "wollte", "wollen en pasado: wollte.", "wollen im Präteritum: wollte.", "wollen in the past: wollte."),
      q("Du ___ Glück!", ["hattest", "hatte", "hast"], "hattest", "du hattest.", "du hattest.", "du hattest."),
    ],
    [
      q("Die Kinder ___ sehr müde.", ["waren", "war", "hatten"], "waren", "sie (plural) waren.", "sie (Plural) waren.", "they: waren."),
      q("Ich ___ früh aufstehen.", ["musste", "muss", "müsste"], "musste", "müssen en pasado: musste (sin Umlaut).", "müssen im Präteritum: musste (ohne Umlaut).", "müssen in the past: musste (no umlaut)."),
      q("Sie ___ eine Katze.", ["hatte", "war", "hat"], "hatte", "haben en pasado: hatte.", "haben im Präteritum: hatte.", "haben in the past: hatte."),
    ],
    [
      q("Wo ___ Sie gestern Abend?", ["waren", "wart", "war"], "waren", "Sie waren.", "Sie waren.", "Sie waren."),
      q("Wir ___ dort nicht rauchen.", ["durften", "dürften", "dürfen"], "durften", "dürfen en pasado: durften.", "dürfen im Präteritum: durften.", "dürfen in the past: durften."),
      q("Ich ___ letzte Woche Geburtstag.", ["hatte", "war", "habe"], "hatte", "Geburtstag haben → hatte.", "Geburtstag haben → hatte.", "Geburtstag haben → hatte."),
    ],
  ],
  "reflexive-verben": [
    [
      q("Ich wasche ___ die Hände.", ["mich", "mir", "sich"], "mir", "Con otro objeto (die Hände): dativo mir.", "Mit weiterem Objekt (die Hände): Dativ mir.", "With another object: dative mir."),
      q("Wir treffen ___ um acht.", ["uns", "euch", "sich"], "uns", "wir → uns.", "wir → uns.", "wir → uns."),
      q("Du musst ___ beeilen!", ["dich", "dir", "sich"], "dich", "du → dich.", "du → dich.", "du → dich."),
    ],
    [
      q("Sie zieht ___ an.", ["sich", "ihr", "sie"], "sich", "er/sie/es → sich.", "er/sie/es → sich.", "er/sie/es → sich."),
      q("Ich ärgere ___ über den Lärm.", ["mir", "mich", "sich"], "mich", "Sin otro objeto: acusativo mich.", "Ohne weiteres Objekt: Akkusativ mich.", "No other object: accusative mich."),
      q("Habt ihr ___ gut erholt?", ["euch", "uns", "sich"], "euch", "ihr → euch.", "ihr → euch.", "ihr → euch."),
    ],
    [
      q("Ich putze ___ die Zähne.", ["mich", "mir", "mein"], "mir", "die Zähne es objeto → dativo mir.", "die Zähne ist Objekt → Dativ mir.", "die Zähne is the object → dative mir."),
      q("Er interessiert ___ für Kunst.", ["sich", "ihn", "ihm"], "sich", "er → sich.", "er → sich.", "er → sich."),
      q("Setz ___ bitte!", ["dir", "dich", "sich"], "dich", "Imperativo con du: dich.", "Imperativ mit du: dich.", "Imperative with du: dich."),
    ],
    [
      q("Die Kinder freuen ___ auf Weihnachten.", ["sich", "ihnen", "sie"], "sich", "sie (plural) → sich.", "sie (Plural) → sich.", "they → sich."),
      q("Kannst du ___ das vorstellen?", ["dich", "dir", "du"], "dir", "sich etwas vorstellen: dativo dir.", "sich etwas vorstellen: Dativ dir.", "sich etwas vorstellen: dative dir."),
      q("Ich fühle ___ heute nicht gut.", ["mich", "mir", "ich"], "mich", "sich fühlen: acusativo mich.", "sich fühlen: Akkusativ mich.", "sich fühlen: accusative mich."),
    ],
  ],
  komparativ: [
    [
      q("Mexiko-Stadt ist ___ als Puebla.", ["größer", "groß", "größte"], "größer", "Comparativo: -er + Umlaut.", "Komparativ: -er + Umlaut.", "Comparative: -er + umlaut."),
      q("Ich trinke ___ Tee als Kaffee.", ["gut", "lieber", "gerner"], "lieber", "gern → lieber (irregular).", "gern → lieber (unregelmäßig).", "gern → lieber (irregular)."),
      q("Er ist so groß ___ sein Vater.", ["als", "wie", "dann"], "wie", "Igualdad: so … wie.", "Gleichheit: so … wie.", "Equality: so … wie."),
    ],
    [
      q("Das ist der ___ Berg in Deutschland. (hoch)", ["höchste", "hochste", "höher"], "höchste", "hoch → höchste.", "hoch → höchste.", "hoch → höchste."),
      q("Heute ist es ___ als gestern. (warm)", ["wärmer", "warmer", "am wärmsten"], "wärmer", "warm → wärmer.", "warm → wärmer.", "warm → wärmer."),
      q("Ich esse am ___ Tacos. (gern)", ["gernsten", "liebsten", "meisten"], "liebsten", "gern → am liebsten.", "gern → am liebsten.", "gern → am liebsten."),
    ],
    [
      q("Mein Bruder hat ___ Geld als ich. (viel)", ["mehr", "vieler", "meist"], "mehr", "viel → mehr.", "viel → mehr.", "viel → mehr."),
      q("Der Film war ___ als das Buch. (gut)", ["guter", "besser", "am besten"], "besser", "gut → besser.", "gut → besser.", "gut → besser."),
      q("Sie läuft am ___. (schnell)", ["schnellsten", "schneller", "schnellste"], "schnellsten", "Superlativo: am …-sten.", "Superlativ: am …-sten.", "Superlative: am …-sten."),
    ],
    [
      q("Berlin ist nicht so teuer ___ München.", ["als", "wie", "so"], "wie", "nicht so … wie.", "nicht so … wie.", "nicht so … wie."),
      q("Das ist das ___ Restaurant der Stadt. (gut)", ["beste", "guteste", "besser"], "beste", "gut → das beste.", "gut → das beste.", "gut → das beste."),
      q("Im Winter sind die Tage ___. (kurz)", ["kurzer", "kürzer", "kürzeste"], "kürzer", "kurz → kürzer.", "kurz → kürzer.", "kurz → kürzer."),
    ],
  ],
  "verben-mit-praepositionen": [
    [
      q("Ich warte ___ den Bus.", ["auf", "für", "an"], "auf", "warten auf + acusativo.", "warten auf + Akkusativ.", "warten auf + accusative."),
      q("Er denkt oft ___ seine Familie.", ["über", "an", "von"], "an", "denken an + acusativo.", "denken an + Akkusativ.", "denken an + accusative."),
      q("Wir freuen uns ___ den Urlaub. (futuro)", ["über", "auf", "für"], "auf", "Algo futuro: sich freuen auf.", "Zukünftiges: sich freuen auf.", "Future thing: sich freuen auf."),
    ],
    [
      q("Sie hat Angst ___ Hunden.", ["vor", "von", "für"], "vor", "Angst haben vor + dativo.", "Angst haben vor + Dativ.", "Angst haben vor + dative."),
      q("Ich bedanke mich ___ das Geschenk.", ["für", "über", "an"], "für", "sich bedanken für.", "sich bedanken für.", "sich bedanken für."),
      q("Er erzählt ___ seiner Reise.", ["über", "von", "an"], "von", "erzählen von + dativo.", "erzählen von + Dativ.", "erzählen von + dative."),
    ],
    [
      q("Wir freuen uns ___ das Geschenk. (ya recibido)", ["auf", "über", "für"], "über", "Algo presente/pasado: sich freuen über.", "Gegenwart/Vergangenheit: sich freuen über.", "Present/past thing: sich freuen über."),
      q("Ich ärgere mich ___ den Stau.", ["über", "auf", "an"], "über", "sich ärgern über.", "sich ärgern über.", "sich ärgern über."),
      q("Sie fragt ___ dem Weg.", ["nach", "von", "über"], "nach", "fragen nach + dativo.", "fragen nach + Dativ.", "fragen nach + dative."),
    ],
    [
      q("Kümmerst du dich ___ die Katze?", ["für", "um", "an"], "um", "sich kümmern um.", "sich kümmern um.", "sich kümmern um."),
      q("Ich nehme ___ einem Kurs teil.", ["an", "bei", "in"], "an", "teilnehmen an + dativo.", "teilnehmen an + Dativ.", "teilnehmen an + dative."),
      q("Er hat sich ___ die Stelle beworben.", ["für", "um", "auf"], "um", "sich bewerben um.", "sich bewerben um.", "sich bewerben um."),
    ],
  ],
  "praepositionen-akk-dat": [
    [
      q("Das Geschenk ist ___ dich.", ["für", "mit", "bei"], "für", "für + acusativo.", "für + Akkusativ.", "für + accusative."),
      q("Ich fahre ___ dem Fahrrad.", ["mit", "ohne", "durch"], "mit", "mit + dativo.", "mit + Dativ.", "mit + dative."),
      q("Er geht ___ seinen Freund ins Kino. (sin)", ["ohne", "mit", "von"], "ohne", "ohne + acusativo.", "ohne + Akkusativ.", "ohne + accusative."),
    ],
    [
      q("Wir gehen ___ Fluss entlang.", ["am", "um", "durch"], "am", "an + dativo … entlang: am Fluss entlang.", "an + Dativ … entlang: am Fluss entlang.", "an + dative … entlang: am Fluss entlang."),
      q("Ich komme gerade ___ der Arbeit.", ["von", "aus", "zu"], "von", "Venir de una actividad o lugar: von.", "Von einem Ort/einer Tätigkeit: von.", "Coming from an activity: von."),
      q("Sie arbeitet ___ einer Bank.", ["bei", "zu", "mit"], "bei", "Trabajar en una empresa: bei.", "Bei einer Firma arbeiten.", "Working at a company: bei."),
    ],
    [
      q("Wir sitzen ___ den Tisch herum.", ["um", "durch", "gegen"], "um", "um … herum + acusativo.", "um … herum + Akkusativ.", "um … herum + accusative."),
      q("Ich gehe ___ Arzt.", ["zum", "beim", "nach"], "zum", "Ir a una persona: zu + dativo → zum.", "Zu einer Person: zu + Dativ → zum.", "Going to a person: zu → zum."),
      q("Er wohnt ___ drei Jahren in Köln.", ["seit", "für", "vor"], "seit", "seit + dativo.", "seit + Dativ.", "seit + dative."),
    ],
    [
      q("Das Auto fuhr ___ einen Baum.", ["gegen", "mit", "durch"], "gegen", "gegen + acusativo (choque).", "gegen + Akkusativ (Aufprall).", "gegen + accusative (collision)."),
      q("Wir fahren ___ Deutschland.", ["nach", "zu", "in"], "nach", "Países sin artículo: nach.", "Länder ohne Artikel: nach.", "Countries without article: nach."),
      q("___ dem Essen trinke ich einen Kaffee.", ["Nach", "Seit", "Durch"], "Nach", "nach + dativo (después de).", "nach + Dativ (zeitlich).", "nach + dative (after)."),
    ],
  ],
  "konnektoren-hauptsatz": [
    [
      q("Ich möchte kommen, ___ ich habe keine Zeit.", ["aber", "denn", "oder"], "aber", "Contraste: aber.", "Gegensatz: aber.", "Contrast: aber."),
      q("Es regnet, deshalb ___ einen Schirm.", ["nehme ich", "ich nehme", "nehmen ich"], "nehme ich", "Después de deshalb: verbo + sujeto.", "Nach deshalb: Verb + Subjekt.", "After deshalb: verb + subject."),
      q("Trinkst du Tee ___ Kaffee?", ["oder", "aber", "denn"], "oder", "Alternativa: oder.", "Alternative: oder.", "Alternative: oder."),
    ],
    [
      q("Er lernt Deutsch, ___ er will in Wien studieren.", ["denn", "deshalb", "aber"], "denn", "Causa: denn (orden normal).", "Grund: denn (normale Wortstellung).", "Reason: denn (normal word order)."),
      q("Sie ist müde, ___ geht sie früh ins Bett.", ["deshalb", "denn", "oder"], "deshalb", "Consecuencia: deshalb + verbo.", "Folge: deshalb + Verb.", "Consequence: deshalb + verb."),
      q("Das ist kein Hund, ___ eine Katze.", ["aber", "sondern", "oder"], "sondern", "Corrección tras negación: sondern.", "Korrektur nach Verneinung: sondern.", "Correction after a negative: sondern."),
    ],
    [
      q("Ich gehe einkaufen ___ koche dann.", ["und", "denn", "deshalb"], "und", "Unir dos acciones: und.", "Zwei Handlungen verbinden: und.", "Joining two actions: und."),
      q("Der Bus kommt nicht, ___ gehen wir zu Fuß.", ["denn", "also", "aber"], "also", "Consecuencia: also + verbo.", "Folge: also + Verb.", "Consequence: also + verb."),
      q("Ich bleibe zu Hause, ___ ich bin krank.", ["deshalb", "denn", "sondern"], "denn", "Causa: denn.", "Grund: denn.", "Reason: denn."),
    ],
    [
      q("Er hat Hunger, deshalb ___ ein Brot.", ["isst er", "er isst", "essen er"], "isst er", "deshalb + verbo + sujeto.", "deshalb + Verb + Subjekt.", "deshalb + verb + subject."),
      q("Sie spricht nicht Englisch, ___ Französisch.", ["aber", "sondern", "denn"], "sondern", "nicht …, sondern …", "nicht …, sondern …", "nicht …, sondern …"),
      q("Das Hotel ist schön, ___ es ist teuer.", ["aber", "oder", "denn"], "aber", "Contraste: aber.", "Gegensatz: aber.", "Contrast: aber."),
    ],
  ],
};
