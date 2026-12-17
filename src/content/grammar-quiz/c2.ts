import { q, type QuizQ } from "./helpers";

export const QUIZ_C2: Record<string, QuizQ[][]> = {
  funktionsverbgefuege: [
    [
      q("Wir müssen eine Entscheidung ___.", ["treffen", "machen", "geben"], "treffen", "eine Entscheidung treffen.", "eine Entscheidung treffen.", "eine Entscheidung treffen."),
      q("Der Vorschlag fand große ___.", ["Zustimmung", "Ordnung", "Kraft"], "Zustimmung", "Zustimmung finden = ser aprobado.", "Zustimmung finden = zugestimmt werden.", "Zustimmung finden = be approved."),
      q("Das Thema kommt morgen zur ___.", ["Sprache", "Verfügung", "Kraft"], "Sprache", "zur Sprache kommen = mencionarse.", "zur Sprache kommen = besprochen werden.", "zur Sprache kommen = be raised."),
    ],
    [
      q("Er hat großen ___ auf die Entscheidung genommen.", ["Einfluss", "Abschied", "Bezug"], "Einfluss", "Einfluss nehmen auf.", "Einfluss nehmen auf.", "Einfluss nehmen auf."),
      q("Wir haben das Projekt in ___ genommen.", ["Angriff", "Kraft", "Frage"], "Angriff", "in Angriff nehmen = abordar.", "in Angriff nehmen = beginnen.", "in Angriff nehmen = tackle."),
      q("Das kommt nicht in ___!", ["Frage", "Kraft", "Ordnung"], "Frage", "Das kommt nicht in Frage.", "Das kommt nicht in Frage.", "Das kommt nicht in Frage."),
    ],
    [
      q("Die Maschine wird morgen in ___ gesetzt.", ["Betrieb", "Kraft", "Ordnung"], "Betrieb", "in Betrieb setzen = poner en marcha.", "in Betrieb setzen = starten.", "in Betrieb setzen = put into operation."),
      q("Sie hat ihm einen Rat ___.", ["gegeben", "gemacht", "gestellt"], "gegeben", "einen Rat geben.", "einen Rat geben.", "einen Rat geben."),
      q("Der Antrag wurde in ___ gezogen.", ["Erwägung", "Kraft", "Verfügung"], "Erwägung", "in Erwägung ziehen = considerar.", "in Erwägung ziehen = überlegen.", "in Erwägung ziehen = consider."),
    ],
    [
      q("Er hat seine Kritik zum ___ gebracht.", ["Ausdruck", "Abschluss", "Einsatz"], "Ausdruck", "zum Ausdruck bringen = expresar.", "zum Ausdruck bringen = ausdrücken.", "zum Ausdruck bringen = express."),
      q("Wir sollten darauf ___ nehmen.", ["Rücksicht", "Kenntnis", "Frage"], "Rücksicht", "Rücksicht nehmen auf.", "Rücksicht nehmen auf.", "Rücksicht nehmen auf."),
      q("Das Projekt ist zum ___ gekommen.", ["Abschluss", "Ausdruck", "Antrag"], "Abschluss", "zum Abschluss kommen = terminar.", "zum Abschluss kommen = enden.", "zum Abschluss kommen = come to an end."),
    ],
  ],
  modalpartikeln: [
    [
      q("Komm ___ rein! (invitación amable)", ["doch", "denn", "ja"], "doch", "Invitación: doch.", "Einladung: doch.", "Invitation: doch."),
      q("Das ist ___ unglaublich! (asombro)", ["ja", "mal", "denn"], "ja", "Sorpresa: ja.", "Staunen: ja.", "Surprise: ja."),
      q("Wie spät ist es ___?", ["denn", "mal", "doch"], "denn", "Pregunta: denn.", "Frage: denn.", "Question: denn."),
    ],
    [
      q("Hör ___ zu, ich erkläre es dir.", ["mal", "ja", "denn"], "mal", "Petición suavizada: mal.", "Abgeschwächte Bitte: mal.", "Softened request: mal."),
      q("Du bist ___ schon wieder zu spät!", ["ja", "mal", "denn"], "ja", "Reproche: ja.", "Vorwurf: ja.", "Reproach: ja."),
      q("Das ist ___ so. Man kann nichts machen.", ["eben", "denn", "mal"], "eben", "Resignación: eben.", "Resignation: eben.", "Resignation: eben."),
    ],
    [
      q("Ruf mich ___ an, wenn du Zeit hast!", ["doch", "denn", "eben"], "doch", "Sugerencia: doch.", "Vorschlag: doch.", "Suggestion: doch."),
      q("Ist das ___ wahr?", ["denn", "mal", "eben"], "denn", "Interés/sorpresa en pregunta: denn.", "Interesse/Überraschung in Frage: denn.", "Interest/surprise in question: denn."),
      q("Wo ist ___ mein Schlüssel?", ["bloß", "mal", "ja"], "bloß", "Preocupación: bloß.", "Sorge: bloß.", "Worry: bloß."),
    ],
    [
      q("Mach das ___ nicht!", ["bloß", "denn", "mal"], "bloß", "Advertencia: bloß.", "Warnung: bloß.", "Warning: bloß."),
      q("Er ist ___ noch ein Kind. (atenuante)", ["halt", "denn", "doch mal"], "halt", "Aceptación: halt.", "Hinnahme: halt.", "Acceptance: halt."),
      q("Das habe ich dir ___ gesagt!", ["doch", "mal", "denn"], "doch", "Recordatorio: doch.", "Erinnerung: doch.", "Reminder: doch."),
    ],
  ],
  "konditional-ohne-wenn": [
    [
      q("___ du Hilfe brauchen, ruf an.", ["Solltest", "Wenn", "Falls"], "Solltest", "Verbo en pos. 1: Solltest du …", "Verb auf Pos. 1: Solltest du …", "Verb first: Solltest du …"),
      q("Wäre ich reich, ___ ich ein Haus kaufen.", ["würde", "ich würde", "werde"], "würde", "Tras condicional: verbo directamente.", "Nach Konditionalsatz: Verb direkt.", "After the clause: verb directly."),
      q("___ er nicht krank gewesen, wäre er gekommen.", ["Wäre", "Hätte", "War"], "Wäre", "krank sein → wäre gewesen.", "krank sein → wäre gewesen.", "krank sein → wäre gewesen."),
    ],
    [
      q("___ man genauer hin, sieht man den Fehler.", ["Schaut", "Wenn schaut", "Schaute man"], "Schaut", "Real: verbo en pos. 1.", "Real: Verb auf Pos. 1.", "Real: verb first."),
      q("Hätten wir Zeit, ___ wir mitkommen.", ["würden", "wir würden", "werden"], "würden", "Inversión: würden wir.", "Inversion: würden wir.", "Inversion: würden wir."),
      q("___ es morgen regnen, fällt das Fest aus.", ["Sollte", "Wenn", "Würde"], "Sollte", "Sollte = si acaso.", "Sollte = falls.", "Sollte = should it."),
    ],
    [
      q("___ ich du, würde ich kündigen.", ["Wäre", "Hätte", "War"], "Wäre", "Wäre ich du …", "Wäre ich du …", "Wäre ich du …"),
      q("Hätte sie angerufen, ___ ich sie abgeholt.", ["hätte", "ich hätte", "habe"], "hätte", "Pasado irreal: hätte.", "Irreale Vergangenheit: hätte.", "Past unreal: hätte."),
      q("___ Fragen auftreten, wenden Sie sich an uns.", ["Sollten", "Sollen", "Wenn"], "Sollten", "Plural: Sollten.", "Plural: Sollten.", "Plural: Sollten."),
    ],
    [
      q("___ wir den Zug verpasst, wären wir zu spät gekommen.", ["Hätten", "Wären", "Haben"], "Hätten", "verpassen con haben: hätten.", "verpassen mit haben: hätten.", "verpassen takes haben: hätten."),
      q("Kommt er nicht, ___ wir ohne ihn an.", ["fangen", "wir fangen", "fingen"], "fangen", "Inversión: fangen wir an.", "Inversion: fangen wir an.", "Inversion: fangen wir an."),
      q("___ die Ware beschädigt sein, ersetzen wir sie.", ["Sollte", "Wäre", "Wenn"], "Sollte", "Sollte + infinitivo al final.", "Sollte + Infinitiv am Ende.", "Sollte + infinitive at end."),
    ],
  ],
  partizipialkonstruktionen: [
    [
      q("Objektiv ___, ist das ein Erfolg.", ["betrachtet", "betrachtend", "zu betrachten"], "betrachtet", "objektiv betrachtet = visto objetivamente.", "objektiv betrachtet = sachlich gesehen.", "objektiv betrachtet = objectively."),
      q("Laut ___, verließ sie den Raum.", ["lachend", "gelacht", "lachen"], "lachend", "Simultáneo: Partizip I.", "Gleichzeitig: Partizip I.", "Simultaneous: Partizip I."),
      q("___ in Paris, zog sie nach Berlin.", ["Geboren", "Gebärend", "Zu gebären"], "Geboren", "Pasivo: Partizip II.", "Passiv: Partizip II.", "Passive: Partizip II."),
    ],
    [
      q("Im Büro ___, schaltete er den Computer ein.", ["angekommen", "ankommend", "anzukommen"], "angekommen", "Anterior: Partizip II.", "Vorzeitig: Partizip II.", "Prior: Partizip II."),
      q("Ehrlich ___, ich habe keine Ahnung.", ["gesagt", "sagend", "zu sagen"], "gesagt", "Fórmula: ehrlich gesagt.", "Formel: ehrlich gesagt.", "Set phrase: ehrlich gesagt."),
      q("Den Brief in der Hand ___, wartete sie.", ["haltend", "gehalten", "halten"], "haltend", "Simultáneo activo: haltend.", "Gleichzeitig aktiv: haltend.", "Simultaneous active: haltend."),
    ],
    [
      q("___ von der Kritik, änderte er den Text.", ["Beeindruckt", "Beeindruckend", "Zu beeindrucken"], "Beeindruckt", "Pasivo: beeindruckt.", "Passiv: beeindruckt.", "Passive: beeindruckt."),
      q("Streng ___, ist das verboten.", ["genommen", "nehmend", "zu nehmen"], "genommen", "Fórmula: streng genommen.", "Formel: streng genommen.", "Set phrase: streng genommen."),
      q("Laut ___, rannten die Kinder hinaus.", ["schreiend", "geschrien", "schreien"], "schreiend", "Simultáneo: schreiend.", "Gleichzeitig: schreiend.", "Simultaneous: schreiend."),
    ],
    [
      q("Kurz ___, das Projekt ist gescheitert.", ["gesagt", "sagend", "zu sagen"], "gesagt", "Fórmula: kurz gesagt.", "Formel: kurz gesagt.", "Set phrase: kurz gesagt."),
      q("Zu Hause ___, legte sie sich hin.", ["angekommen", "ankommend", "anzukommen"], "angekommen", "Anterior: Partizip II.", "Vorzeitig: Partizip II.", "Prior: Partizip II."),
      q("Im Vergleich zum Vorjahr ___, sind die Zahlen gut.", ["gesehen", "sehend", "zu sehen"], "gesehen", "Fórmula: … gesehen.", "Formel: … gesehen.", "Set phrase: … gesehen."),
    ],
  ],
  "gehobene-praepositionen": [
    [
      q("___ der hohen Kosten wurde das Projekt gestoppt.", ["Angesichts", "Zufolge", "Mittels"], "Angesichts", "angesichts = en vista de.", "angesichts = wegen/in Anbetracht.", "angesichts = in view of."),
      q("___ aller Warnungen fuhr er los.", ["Ungeachtet", "Kraft", "Zwecks"], "Ungeachtet", "ungeachtet = a pesar de.", "ungeachtet = trotz.", "ungeachtet = despite."),
      q("___ Klärung der Frage rief er an.", ["Zwecks", "Zufolge", "Kraft"], "Zwecks", "zwecks = con el fin de.", "zwecks = zum Zweck.", "zwecks = for the purpose of."),
    ],
    [
      q("Der Umfrage ___ sind viele unzufrieden.", ["zufolge", "mittels", "angesichts"], "zufolge", "zufolge va detrás (dativo).", "zufolge steht nach (Dativ).", "zufolge follows (dative)."),
      q("___ eines Unfalls ist die Straße gesperrt.", ["Infolge", "Zufolge", "Zwecks"], "Infolge", "infolge = como consecuencia de.", "infolge = als Folge von.", "infolge = as a result of."),
      q("Der Zugang erfolgt ___ eines Passworts.", ["mittels", "zufolge", "ungeachtet"], "mittels", "mittels = mediante.", "mittels = mit Hilfe von.", "mittels = by means of."),
    ],
    [
      q("___ der Tatsache, dass er neu ist, macht er es gut.", ["In Anbetracht", "Zufolge", "Mittels"], "In Anbetracht", "in Anbetracht = considerando.", "in Anbetracht = wenn man bedenkt.", "in Anbetracht = considering."),
      q("Der Sicherheit ___ bleiben die Türen zu.", ["halber", "zufolge", "kraft"], "halber", "… halber = por motivos de.", "… halber = wegen.", "… halber = for the sake of."),
      q("___ Vertrag muss er zahlen.", ["Laut", "Zwecks", "Ungeachtet"], "Laut", "laut = según.", "laut = gemäß.", "laut = according to."),
    ],
    [
      q("___ der Gesetze muss jeder Steuern zahlen.", ["Gemäß", "Zwecks", "Infolge"], "Gemäß", "gemäß = conforme a.", "gemäß = entsprechend.", "gemäß = in accordance with."),
      q("___ seiner Erfahrung bekam er die Stelle.", ["Aufgrund", "Zwecks", "Zufolge"], "Aufgrund", "aufgrund = debido a.", "aufgrund = wegen.", "aufgrund = due to."),
      q("Er hat ___ besseres Wissen gehandelt.", ["wider", "zufolge", "mittels"], "wider", "wider + acusativo = contra.", "wider + Akkusativ = gegen.", "wider + accusative = against."),
    ],
  ],
  wortbildung: [
    [
      q("Jemand, der Musik macht, ist ein ___.", ["Musiker", "Musikung", "Musikling"], "Musiker", "Sufijo -er: Musiker.", "Suffix -er: Musiker.", "Suffix -er: Musiker."),
      q("Das Gegenteil von „möglich“ ist ___.", ["unmöglich", "nichtmöglich", "missmöglich"], "unmöglich", "Prefijo un-.", "Präfix un-.", "Prefix un-."),
      q("Etwas, das man essen kann, ist ___.", ["essbar", "esslich", "essig"], "essbar", "-bar: essbar.", "-bar: essbar.", "-bar: essbar."),
    ],
    [
      q("Das Kind hat das Wort falsch verstanden. Es hat es ___.", ["missverstanden", "unverstanden", "zerverstanden"], "missverstanden", "miss- = mal.", "miss- = falsch.", "miss- = wrongly."),
      q("frei → die ___", ["Freiheit", "Freiung", "Freikeit"], "Freiheit", "Adjetivo + -heit.", "Adjektiv + -heit.", "Adjective + -heit."),
      q("Ein Mensch ohne Arbeit ist ___.", ["arbeitslos", "arbeitsfrei", "unarbeitig"], "arbeitslos", "-los = sin.", "-los = ohne.", "-los = without."),
    ],
    [
      q("freundlich → die ___", ["Freundlichkeit", "Freundlichheit", "Freundlichung"], "Freundlichkeit", "-lich + -keit.", "-lich + -keit.", "-lich + -keit."),
      q("Er hat das ganze Geld ___. (gastado del todo)", ["verbraucht", "zerbraucht", "missbraucht"], "verbraucht", "ver- = agotar.", "ver- = aufbrauchen.", "ver- = use up."),
      q("wohnen + das Zimmer → ___ Wohnzimmer", ["das", "die", "der"], "das", "El género lo da la última palabra.", "Genus nach dem letzten Wort.", "Gender follows the last word."),
    ],
    [
      q("Eine Frage, die man beantworten kann, ist ___.", ["beantwortbar", "beantwortlich", "beantwortig"], "beantwortbar", "-bar: beantwortbar.", "-bar: beantwortbar.", "-bar: beantwortbar."),
      q("Der Plan ist ___. (no se puede realizar)", ["undurchführbar", "missdurchführbar", "durchführlos"], "undurchführbar", "un- + -bar.", "un- + -bar.", "un- + -bar."),
      q("lesen → der ___ (persona)", ["Leser", "Lesung", "Lesling"], "Leser", "-er = persona.", "-er = Person.", "-er = person."),
    ],
  ],
  korrelate: [
    [
      q("Ich bin ___ überzeugt, dass er recht hat.", ["davon", "darauf", "daran"], "davon", "überzeugt von → davon.", "überzeugt von → davon.", "überzeugt von → davon."),
      q("Er denkt nicht ___, aufzuhören.", ["daran", "darauf", "davon"], "daran", "denken an → daran.", "denken an → daran.", "denken an → daran."),
      q("___ ist wichtig, dass du kommst.", ["Es", "Das", "Da"], "Es", "Correlato es en pos. 1.", "Korrelat es auf Pos. 1.", "Correlate es in pos. 1."),
    ],
    [
      q("Sie freut sich ___, dass du kommst.", ["darüber", "davon", "daran"], "darüber", "sich freuen über → darüber.", "sich freuen über → darüber.", "sich freuen über → darüber."),
      q("Wir warten ___, dass der Regen aufhört.", ["darauf", "davon", "dafür"], "darauf", "warten auf → darauf.", "warten auf → darauf.", "warten auf → darauf."),
      q("Mich freut ___, dich zu sehen.", ["es", "das", "da"], "es", "es anticipa la frase.", "es kündigt den Satz an.", "es anticipates the clause."),
    ],
    [
      q("Er hat sich ___ entschuldigt, dass er zu spät kam.", ["dafür", "darauf", "davon"], "dafür", "sich entschuldigen für → dafür.", "sich entschuldigen für → dafür.", "sich entschuldigen für → dafür."),
      q("Es kommt ___ an, was du daraus machst.", ["darauf", "davon", "daran"], "darauf", "ankommen auf → darauf.", "ankommen auf → darauf.", "ankommen auf → darauf."),
      q("Dass er lügt, ___ mich.", ["ärgert", "ärgert es", "es ärgert"], "ärgert", "Frase en pos. 1: sin es.", "Satz auf Pos. 1: ohne es.", "Clause in pos. 1: no es."),
    ],
    [
      q("Sie besteht ___, alles selbst zu machen.", ["darauf", "daran", "davon"], "darauf", "bestehen auf → darauf.", "bestehen auf → darauf.", "bestehen auf → darauf."),
      q("Ich erinnere mich gut ___, wie wir uns kennenlernten.", ["daran", "darauf", "davon"], "daran", "sich erinnern an → daran.", "sich erinnern an → daran.", "sich erinnern an → daran."),
      q("Er hat ___ aufgehört, zu rauchen.", ["damit", "davon", "daran"], "damit", "aufhören mit → damit.", "aufhören mit → damit.", "aufhören mit → damit."),
    ],
  ],
};
