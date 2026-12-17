import { q, type QuizQ } from "./helpers";

export const QUIZ_B1: Record<string, QuizQ[][]> = {
  nebensaetze: [
    [
      q("Ich glaube, dass sie heute nicht ___.", ["kommt", "kommt sie", "sie kommt"], "kommt", "Oración subordinada: verbo al final.", "Nebensatz: Verb am Ende.", "Subordinate clause: verb at the end."),
      q("Er bleibt zu Hause, ___ er krank ist.", ["weil", "denn", "deshalb"], "weil", "weil + verbo al final.", "weil + Verb am Ende.", "weil + verb at the end."),
      q("___ du Zeit hast, ruf mich an.", ["Wenn", "Denn", "Dass"], "Wenn", "Condición: wenn.", "Bedingung: wenn.", "Condition: wenn."),
    ],
    [
      q("Weil es kalt ist, ___ ich eine Jacke an.", ["ziehe", "ich ziehe", "zieht"], "ziehe", "Tras subordinada: verbo + sujeto.", "Nach dem Nebensatz: Verb + Subjekt.", "After the clause: verb + subject."),
      q("Sie sagt, dass sie keine Zeit ___.", ["hat", "haben", "hat sie"], "hat", "Verbo conjugado al final.", "Konjugiertes Verb am Ende.", "Conjugated verb at the end."),
      q("Ich weiß nicht, ___ er wohnt.", ["wo", "dass", "weil"], "wo", "Pregunta indirecta con wo.", "Indirekte Frage mit wo.", "Indirect question with wo."),
    ],
    [
      q("Er lernt viel, weil er die Prüfung bestehen ___.", ["will", "wollen", "will er"], "will", "Modal al final en subordinada.", "Modalverb am Ende im Nebensatz.", "Modal at the end in the clause."),
      q("Wenn ich müde bin, ___ ich Kaffee.", ["trinke", "ich trinke", "trinken"], "trinke", "Subordinada primero → verbo inmediato.", "Nebensatz zuerst → Verb direkt danach.", "Clause first → verb right after."),
      q("Es ist wichtig, ___ du pünktlich bist.", ["dass", "weil", "wenn"], "dass", "Contenido: dass.", "Inhalt: dass.", "Content: dass."),
    ],
    [
      q("Ich weiß, dass du mich ___ hast.", ["angerufen", "anrufst", "rufst an"], "angerufen", "Perfecto en subordinada: participio + haben al final.", "Perfekt im Nebensatz: Partizip + haben am Ende.", "Perfect in clause: participle + haben at end."),
      q("Sie ist traurig, ___ ihr Hund krank ist.", ["weil", "dass", "wenn"], "weil", "Causa: weil.", "Grund: weil.", "Reason: weil."),
      q("Wenn es morgen ___, gehen wir schwimmen.", ["nicht regnet", "regnet nicht", "nicht regnen"], "nicht regnet", "nicht antes del verbo final.", "nicht vor dem Verb am Ende.", "nicht before the final verb."),
    ],
  ],
  adjektivendungen: [
    [
      q("Der alt___ Mann wohnt hier.", ["-e", "-en", "-er"], "-e", "Artículo definido, nominativo: -e.", "Bestimmter Artikel, Nominativ: -e.", "Definite article, nominative: -e."),
      q("Ich habe einen neu___ Computer.", ["-er", "-en", "-es"], "-en", "Acusativo masculino: -en.", "Akkusativ maskulin: -en.", "Masculine accusative: -en."),
      q("Das ist eine gut___ Idee.", ["-e", "-en", "-es"], "-e", "eine + femenino nominativo: -e.", "eine + feminin Nominativ: -e.", "eine + feminine nominative: -e."),
    ],
    [
      q("Ein klein___ Kind spielt im Park.", ["-e", "-es", "-en"], "-es", "ein + neutro: -es.", "ein + neutral: -es.", "ein + neuter: -es."),
      q("Sie trägt die rot___ Jacke.", ["-e", "-en", "-er"], "-e", "die + femenino acusativo: -e.", "die + feminin Akkusativ: -e.", "die + feminine accusative: -e."),
      q("Wir wohnen in einem groß___ Haus.", ["-es", "-em", "-en"], "-en", "Dativo: siempre -en tras artículo.", "Dativ: immer -en nach Artikel.", "Dative: always -en after an article."),
    ],
    [
      q("Ein jung___ Mann fragt nach dem Weg.", ["-e", "-er", "-en"], "-er", "ein + masculino nominativo: -er.", "ein + maskulin Nominativ: -er.", "ein + masculine nominative: -er."),
      q("Ich mag frisch___ Brot.", ["-es", "-e", "-en"], "-es", "Sin artículo, neutro: -es.", "Ohne Artikel, neutral: -es.", "No article, neuter: -es."),
      q("Die neu___ Schuhe sind bequem.", ["-e", "-en", "-es"], "-en", "Plural con die: -en.", "Plural mit die: -en.", "Plural with die: -en."),
    ],
    [
      q("Mit kalt___ Wasser.", ["-em", "-en", "-es"], "-em", "Sin artículo, dativo neutro: -em.", "Ohne Artikel, Dativ neutral: -em.", "No article, neuter dative: -em."),
      q("Er hat keine gut___ Noten.", ["-e", "-en", "-er"], "-en", "keine + plural: -en.", "keine + Plural: -en.", "keine + plural: -en."),
      q("Das schön___ Wetter freut uns.", ["-e", "-es", "-en"], "-e", "das + nominativo: -e.", "das + Nominativ: -e.", "das + nominative: -e."),
    ],
  ],
  praeteritum: [
    [
      q("Sie ___ nach Hause. (gehen)", ["ging", "gang", "gehte"], "ging", "gehen → ging.", "gehen → ging.", "gehen → ging."),
      q("Wir ___ den ganzen Tag. (arbeiten)", ["arbeiteten", "arbeitete", "arbeitet"], "arbeiteten", "Regular: -te + -n (wir).", "Regelmäßig: -te + -n (wir).", "Regular: -te + -n (wir)."),
      q("Er ___ einen Brief. (schreiben)", ["schrieb", "schreibte", "schrub"], "schrieb", "schreiben → schrieb.", "schreiben → schrieb.", "schreiben → schrieb."),
    ],
    [
      q("Ich ___ ihn sofort. (erkennen)", ["erkannte", "erkennte", "erkann"], "erkannte", "Verbo mixto: erkannte.", "Mischverb: erkannte.", "Mixed verb: erkannte."),
      q("Die Kinder ___ im Garten. (spielen)", ["spielten", "spielte", "spielen"], "spielten", "Plural: spielten.", "Plural: spielten.", "Plural: spielten."),
      q("Es ___ die ganze Nacht. (regnen)", ["regnete", "regnet", "rann"], "regnete", "Regular: regnete.", "Regelmäßig: regnete.", "Regular: regnete."),
    ],
    [
      q("Er ___ sehr schnell. (laufen)", ["lief", "laufte", "lauf"], "lief", "laufen → lief.", "laufen → lief.", "laufen → lief."),
      q("Sie ___ mir ein Geschenk. (geben)", ["gab", "gebte", "gibte"], "gab", "geben → gab.", "geben → gab.", "geben → gab."),
      q("Ich ___ an dich. (denken)", ["dachte", "denkte", "dank"], "dachte", "denken → dachte.", "denken → dachte.", "denken → dachte."),
    ],
    [
      q("Der Zug ___ um acht Uhr ___. (abfahren)", ["fuhr … ab", "abfuhr …", "fahrte … ab"], "fuhr … ab", "Separable: fuhr … ab.", "Trennbar: fuhr … ab.", "Separable: fuhr … ab."),
      q("Wir ___ ihn im Park. (treffen)", ["trafen", "treffte", "trafte"], "trafen", "treffen → trafen.", "treffen → trafen.", "treffen → trafen."),
      q("Sie ___ lange nichts. (sagen)", ["sagte", "sag", "sug"], "sagte", "Regular: sagte.", "Regelmäßig: sagte.", "Regular: sagte."),
    ],
  ],
  plusquamperfekt: [
    [
      q("Nachdem er gegessen ___, ging er spazieren.", ["hatte", "hat", "war"], "hatte", "essen con haben → hatte.", "essen mit haben → hatte.", "essen takes haben → hatte."),
      q("Sie war schon ___, als ich kam. (gehen)", ["gegangen", "ging", "gegeht"], "gegangen", "Participio: gegangen.", "Partizip: gegangen.", "Participle: gegangen."),
      q("Wir ___ den Film schon gesehen.", ["hatten", "waren", "haben"], "hatten", "sehen con haben → hatten.", "sehen mit haben → hatten.", "sehen takes haben → hatten."),
    ],
    [
      q("Als wir ankamen, ___ der Zug schon abgefahren.", ["war", "hatte", "ist"], "war", "abfahren con sein → war.", "abfahren mit sein → war.", "abfahren takes sein → war."),
      q("Er hatte vergessen, was er ___ hatte.", ["gekauft", "kaufte", "kaufen"], "gekauft", "Participio + hatte.", "Partizip + hatte.", "Participle + hatte."),
      q("Ich ___ nie zuvor in Mexiko gewesen.", ["war", "hatte", "bin"], "war", "sein con sein → war … gewesen.", "sein mit sein → war … gewesen.", "sein takes sein → war … gewesen."),
    ],
    [
      q("Nachdem sie die Prüfung ___ hatte, feierte sie.", ["bestanden", "bestand", "bestehen"], "bestanden", "Participio: bestanden.", "Partizip: bestanden.", "Participle: bestanden."),
      q("Er war müde, weil er viel ___.", ["gearbeitet hatte", "hatte gearbeitet", "arbeitete hatte"], "gearbeitet hatte", "Subordinada: hatte al final.", "Nebensatz: hatte am Ende.", "Clause: hatte at the end."),
      q("Die Gäste ___ schon gegangen.", ["waren", "hatten", "haben"], "waren", "gehen con sein → waren.", "gehen mit sein → waren.", "gehen takes sein → waren."),
    ],
    [
      q("Bevor ich anrief, ___ ich lange überlegt.", ["hatte", "war", "habe"], "hatte", "überlegen con haben → hatte.", "überlegen mit haben → hatte.", "überlegen takes haben → hatte."),
      q("Sie fand den Schlüssel, den sie verloren ___.", ["hatte", "war", "hat"], "hatte", "verlieren con haben.", "verlieren mit haben.", "verlieren takes haben."),
      q("Nachdem es aufgehört ___ zu regnen, gingen wir raus.", ["hatte", "war", "ist"], "hatte", "aufhören con haben.", "aufhören mit haben.", "aufhören takes haben."),
    ],
  ],
  "futur-i": [
    [
      q("Morgen ___ es regnen.", ["wird", "werden", "wirst"], "wird", "es wird.", "es wird.", "es wird."),
      q("Ich werde dich ___. (anrufen)", ["anrufen", "angerufen", "rufe an"], "anrufen", "werden + infinitivo al final.", "werden + Infinitiv am Ende.", "werden + infinitive at the end."),
      q("___ ihr uns besuchen?", ["Werdet", "Wird", "Werden"], "Werdet", "ihr werdet.", "ihr werdet.", "ihr werdet."),
    ],
    [
      q("Sie ___ bestimmt müde sein. (suposición)", ["wird", "werden", "wirst"], "wird", "Suposición sobre el presente: wird … sein.", "Vermutung: wird … sein.", "Assumption: wird … sein."),
      q("Wir ___ nächstes Jahr umziehen.", ["werden", "wird", "werdet"], "werden", "wir werden.", "wir werden.", "we: werden."),
      q("Ich verspreche, dass ich pünktlich sein ___.", ["werde", "wird", "werden"], "werde", "Subordinada: werde al final.", "Nebensatz: werde am Ende.", "Clause: werde at the end."),
    ],
    [
      q("Du ___ es nicht bereuen.", ["wirst", "wird", "werdest"], "wirst", "du wirst.", "du wirst.", "du wirst."),
      q("Er wird morgen nach Berlin ___.", ["fahren", "fährt", "gefahren"], "fahren", "Infinitivo al final.", "Infinitiv am Ende.", "Infinitive at the end."),
      q("Das ___ teuer werden!", ["wird", "werden", "wirst"], "wird", "das wird.", "das wird.", "das wird."),
    ],
    [
      q("Die Preise ___ weiter steigen.", ["werden", "wird", "werdet"], "werden", "Plural: werden.", "Plural: werden.", "Plural: werden."),
      q("Ich ___ das nie vergessen.", ["werde", "wird", "werden"], "werde", "ich werde.", "ich werde.", "ich werde."),
      q("Wann wirst du ___? (zurückkommen)", ["zurückkommen", "zurückkommst", "kommst zurück"], "zurückkommen", "Infinitivo junto al final.", "Infinitiv zusammen am Ende.", "Infinitive together at the end."),
    ],
  ],
  "infinitiv-mit-zu": [
    [
      q("Es ist schwer, Deutsch ___.", ["zu lernen", "lernen", "zu lernt"], "zu lernen", "Es ist schwer + zu + infinitivo.", "Es ist schwer + zu + Infinitiv.", "Es ist schwer + zu + infinitive."),
      q("Ich habe keine Zeit, dich ___.", ["anzurufen", "zu anrufen", "anrufen"], "anzurufen", "Separable: zu en medio: anzurufen.", "Trennbar: zu in der Mitte: anzurufen.", "Separable: zu in the middle."),
      q("Er versucht, ruhig ___.", ["zu bleiben", "bleiben", "bleibt"], "zu bleiben", "versuchen + zu.", "versuchen + zu.", "versuchen + zu."),
    ],
    [
      q("Ich kann gut ___. (sin zu)", ["kochen", "zu kochen", "kocht"], "kochen", "Tras modal: sin zu.", "Nach Modalverb: ohne zu.", "After a modal: no zu."),
      q("Sie hat vergessen, das Licht ___.", ["auszumachen", "zu ausmachen", "ausmachen"], "auszumachen", "aus-zu-machen.", "aus-zu-machen.", "aus-zu-machen."),
      q("Er spart Geld, ___ ein Auto zu kaufen.", ["um", "damit", "ohne"], "um", "Finalidad mismo sujeto: um … zu.", "Ziel, gleiches Subjekt: um … zu.", "Purpose, same subject: um … zu."),
    ],
    [
      q("Hör auf, so laut ___!", ["zu singen", "singen", "singst"], "zu singen", "aufhören + zu.", "aufhören + zu.", "aufhören + zu."),
      q("Es macht Spaß, mit Freunden ___.", ["zu reisen", "reisen", "reist"], "zu reisen", "Es macht Spaß + zu.", "Es macht Spaß + zu.", "Es macht Spaß + zu."),
      q("Wir haben vor, im Sommer ___.", ["zu verreisen", "verzureisen", "verreisen"], "zu verreisen", "ver- no se separa: zu verreisen.", "ver- ist untrennbar: zu verreisen.", "ver- is inseparable: zu verreisen."),
    ],
    [
      q("Er ging, ohne ein Wort ___.", ["zu sagen", "sagen", "gesagt"], "zu sagen", "ohne … zu + infinitivo.", "ohne … zu + Infinitiv.", "ohne … zu + infinitive."),
      q("Ich möchte morgen ___. (sin zu)", ["schwimmen", "zu schwimmen", "geschwommen"], "schwimmen", "möchten: sin zu.", "möchten: ohne zu.", "möchten: no zu."),
      q("Es ist verboten, hier ___.", ["zu rauchen", "rauchen", "raucht"], "zu rauchen", "Es ist verboten + zu.", "Es ist verboten + zu.", "Es ist verboten + zu."),
    ],
  ],
  "temporale-nebensaetze": [
    [
      q("___ ich klein war, wohnten wir in Oaxaca.", ["Als", "Wenn", "Wann"], "Als", "Una vez en el pasado: als.", "Einmal in der Vergangenheit: als.", "Once in the past: als."),
      q("___ ich nach Hause komme, koche ich.", ["Wenn", "Als", "Wann"], "Wenn", "Repetido o presente: wenn.", "Wiederholt/Gegenwart: wenn.", "Repeated/present: wenn."),
      q("___ er gegessen hatte, schlief er.", ["Nachdem", "Bevor", "Während"], "Nachdem", "Primero comer, después dormir: nachdem.", "Zuerst essen, dann schlafen: nachdem.", "First eat, then sleep: nachdem."),
    ],
    [
      q("___ ich koche, höre ich Radio.", ["Während", "Nachdem", "Als"], "Während", "Al mismo tiempo: während.", "Gleichzeitig: während.", "At the same time: während."),
      q("Warte, ___ ich zurückkomme!", ["bis", "seit", "als"], "bis", "Hasta que: bis.", "Bis zu einem Zeitpunkt: bis.", "Until: bis."),
      q("___ sie in Berlin wohnt, lernt sie Deutsch.", ["Seit", "Bis", "Bevor"], "Seit", "Desde que: seit.", "Seit einem Zeitpunkt: seit.", "Since: seit."),
    ],
    [
      q("Jedes Mal, ___ ich ihn sehe, lacht er.", ["wenn", "als", "wann"], "wenn", "Repetición: wenn.", "Wiederholung: wenn.", "Repetition: wenn."),
      q("___ du gehst, mach das Licht aus.", ["Bevor", "Nachdem", "Seit"], "Bevor", "Antes de: bevor.", "Vor einer Handlung: bevor.", "Before: bevor."),
      q("___ wir in Rom waren, regnete es jeden Tag.", ["Als", "Wenn", "Bis"], "Als", "Periodo único en el pasado: als.", "Einmaliger Zeitraum in der Vergangenheit: als.", "One-time period in the past: als."),
    ],
    [
      q("___ ich Zeit habe, lese ich.", ["Wenn", "Als", "Nachdem"], "Wenn", "Presente/repetido: wenn.", "Gegenwart/wiederholt: wenn.", "Present/repeated: wenn."),
      q("Ich warte, ___ der Regen aufhört.", ["bis", "seit", "während"], "bis", "bis = hasta que.", "bis = bis zu dem Moment.", "bis = until."),
      q("___ die Kinder schlafen, räumen wir auf.", ["Während", "Bevor", "Seit"], "Während", "Simultáneo: während.", "Gleichzeitig: während.", "Simultaneous: während."),
    ],
  ],
  "da-woerter": [
    [
      q("___ wartest du? – Auf den Bus.", ["Worauf", "Auf was", "Wofür"], "Worauf", "Cosa + warten auf → worauf.", "Sache + warten auf → worauf.", "Thing + warten auf → worauf."),
      q("Der Urlaub? Ich freue mich schon ___.", ["darauf", "dafür", "davon"], "darauf", "sich freuen auf → darauf.", "sich freuen auf → darauf.", "sich freuen auf → darauf."),
      q("Auf ___ wartest du? – Auf meine Schwester.", ["wen", "was", "wem"], "wen", "Persona: preposición + pronombre: auf wen.", "Person: Präposition + Pronomen: auf wen.", "Person: preposition + pronoun: auf wen."),
    ],
    [
      q("___ interessierst du dich? – Für Musik.", ["Wofür", "Für was", "Worüber"], "Wofür", "sich interessieren für → wofür.", "sich interessieren für → wofür.", "sich interessieren für → wofür."),
      q("Das Geschenk? Ich habe mich sehr ___ gefreut.", ["darüber", "darauf", "dafür"], "darüber", "sich freuen über → darüber.", "sich freuen über → darüber.", "sich freuen über → darüber."),
      q("Mein Opa? Ich denke oft an ___.", ["ihn", "daran", "es"], "ihn", "Persona: an ihn, no daran.", "Person: an ihn, nicht daran.", "Person: an ihn, not daran."),
    ],
    [
      q("___ sprecht ihr? – Über das Wetter.", ["Worüber", "Wovon", "Woran"], "Worüber", "sprechen über → worüber.", "sprechen über → worüber.", "sprechen über → worüber."),
      q("Die Prüfung? Ich habe Angst ___.", ["davor", "dafür", "darauf"], "davor", "Angst vor → davor.", "Angst vor → davor.", "Angst vor → davor."),
      q("___ träumst du? – Von einer Reise.", ["Wovon", "Worüber", "Wofür"], "Wovon", "träumen von → wovon.", "träumen von → wovon.", "träumen von → wovon."),
    ],
    [
      q("Der Plan? Ich bin ___ einverstanden.", ["damit", "dafür", "darüber"], "damit", "einverstanden mit → damit.", "einverstanden mit → damit.", "einverstanden mit → damit."),
      q("Über ___ ärgerst du dich? – Über meinen Chef.", ["wen", "was", "wem"], "wen", "Persona: über wen.", "Person: über wen.", "Person: über wen."),
      q("___ erinnerst du dich? – An den Sommer.", ["Woran", "Worauf", "Wovon"], "Woran", "sich erinnern an → woran.", "sich erinnern an → woran.", "sich erinnern an → woran."),
    ],
  ],
  "indirekte-fragen": [
    [
      q("Weißt du, ___ der Supermarkt öffnet?", ["wann", "ob", "dass"], "wann", "Pregunta con W: se mantiene la W-palabra.", "W-Frage: W-Wort bleibt.", "W-question: keep the W-word."),
      q("Ich frage mich, ob sie recht ___.", ["hat", "hat sie", "haben"], "hat", "Verbo al final.", "Verb am Ende.", "Verb at the end."),
      q("Kannst du mir sagen, wo ___?", ["der Bahnhof ist", "ist der Bahnhof", "der Bahnhof"], "der Bahnhof ist", "Sujeto + verbo al final.", "Subjekt + Verb am Ende.", "Subject + verb at the end."),
    ],
    [
      q("Er will wissen, ___ du mitkommst.", ["ob", "wenn", "dass"], "ob", "Pregunta sí/no → ob.", "Ja/Nein-Frage → ob.", "Yes/no question → ob."),
      q("Wissen Sie, wie viel das ___?", ["kostet", "kostet das", "kosten"], "kostet", "Verbo al final.", "Verb am Ende.", "Verb at the end."),
      q("Ich weiß nicht, ___ er so traurig ist.", ["warum", "ob", "was"], "warum", "Causa → warum.", "Grund → warum.", "Reason → warum."),
    ],
    [
      q("Sag mir bitte, ___ du heißt.", ["wie", "ob", "was"], "wie", "¿Cómo te llamas? → wie.", "Wie heißt du? → wie.", "Wie heißt du? → wie."),
      q("Ich bin nicht sicher, ob ich das ___ kann.", ["schaffen", "schaffe", "geschafft"], "schaffen", "Infinitivo + modal al final.", "Infinitiv + Modalverb am Ende.", "Infinitive + modal at the end."),
      q("Weißt du, ___ das Handy gehört?", ["wem", "wen", "wer"], "wem", "gehören + dativo → wem.", "gehören + Dativ → wem.", "gehören + dative → wem."),
    ],
    [
      q("Frag ihn, ___ er morgen Zeit hat.", ["ob", "wann", "dass"], "ob", "Sí/no → ob.", "Ja/Nein → ob.", "Yes/no → ob."),
      q("Ich möchte wissen, was du gestern ___.", ["gemacht hast", "hast gemacht", "machst gestern"], "gemacht hast", "Auxiliar al final.", "Hilfsverb am Ende.", "Auxiliary at the end."),
      q("Er hat vergessen, ___ der Film beginnt.", ["wann", "ob", "dass"], "wann", "Momento → wann.", "Zeitpunkt → wann.", "Time → wann."),
    ],
  ],
  lassen: [
    [
      q("Ich ___ mir die Haare schneiden.", ["lasse", "lass", "lässt"], "lasse", "ich lasse.", "ich lasse.", "ich lasse."),
      q("___ mich bitte in Ruhe!", ["Lass", "Lässt", "Lasse"], "Lass", "Imperativo du: lass.", "Imperativ du: lass.", "Imperative du: lass."),
      q("Wir ___ das Paket liefern.", ["lassen", "lässt", "lasst"], "lassen", "wir lassen.", "wir lassen.", "wir lassen."),
    ],
    [
      q("Sie ___ ihr Auto reparieren.", ["lässt", "lasst", "lasse"], "lässt", "sie lässt (con Umlaut).", "sie lässt (mit Umlaut).", "sie lässt (with umlaut)."),
      q("Er hat seinen Schlüssel zu Hause ___.", ["gelassen", "lassen", "gelasst"], "gelassen", "Sin otro verbo: participio gelassen.", "Ohne weiteres Verb: Partizip gelassen.", "No other verb: participle gelassen."),
      q("Ich habe mir einen Anzug machen ___.", ["lassen", "gelassen", "lässt"], "lassen", "Con otro infinitivo: doble infinitivo lassen.", "Mit Infinitiv: doppelter Infinitiv lassen.", "With an infinitive: double infinitive lassen."),
    ],
    [
      q("___ ihr die Kinder allein spielen?", ["Lasst", "Lässt", "Lassen"], "Lasst", "ihr lasst.", "ihr lasst.", "ihr lasst."),
      q("Der Lehrer ___ uns früher gehen.", ["lässt", "lasst", "lassen"], "lässt", "er lässt (permitir).", "er lässt (erlauben).", "er lässt (allow)."),
      q("___ Sie mich bitte ausreden!", ["Lassen", "Lass", "Lasst"], "Lassen", "Imperativo Sie: Lassen Sie.", "Imperativ Sie: Lassen Sie.", "Imperative Sie: Lassen Sie."),
    ],
    [
      q("Du ___ dein Handy immer liegen.", ["lässt", "lasst", "lasse"], "lässt", "du lässt.", "du lässt.", "du lässt."),
      q("Wo hast du die Tasche ___?", ["gelassen", "lassen", "gelasst"], "gelassen", "Solo lassen: gelassen.", "lassen allein: gelassen.", "lassen alone: gelassen."),
      q("___ uns ins Kino gehen!", ["Lass", "Lasst", "Lassen"], "Lass", "Propuesta a una persona: Lass uns …", "Vorschlag an eine Person: Lass uns …", "Suggestion to one person: Lass uns …"),
    ],
  ],
  finalsaetze: [
    [
      q("Ich lerne Deutsch, ___ in Deutschland zu arbeiten.", ["um", "damit", "weil"], "um", "Mismo sujeto: um … zu.", "Gleiches Subjekt: um … zu.", "Same subject: um … zu."),
      q("Ich erkläre es langsam, ___ du es verstehst.", ["damit", "um", "dass"], "damit", "Sujetos distintos: damit.", "Verschiedene Subjekte: damit.", "Different subjects: damit."),
      q("Er läuft, um den Bus ___.", ["zu erreichen", "erreichen", "erreicht"], "zu erreichen", "um … zu + infinitivo.", "um … zu + Infinitiv.", "um … zu + infinitive."),
    ],
    [
      q("Wir sparen, ___ die Kinder studieren können.", ["damit", "um", "weil"], "damit", "Sujeto distinto (die Kinder): damit.", "Anderes Subjekt (die Kinder): damit.", "Different subject: damit."),
      q("Sie fährt nach Berlin, um ihre Tante ___.", ["zu besuchen", "besuchen", "zubesuchen"], "zu besuchen", "be- inseparable: zu besuchen.", "be- untrennbar: zu besuchen.", "be- inseparable: zu besuchen."),
      q("Ich stelle den Wecker, ___ ich nicht verschlafe.", ["damit", "um", "ob"], "damit", "Con sujeto en la subordinada: damit.", "Mit Subjekt im Nebensatz: damit.", "With a subject in the clause: damit."),
    ],
    [
      q("Er trinkt Kaffee, um wach ___.", ["zu bleiben", "bleiben", "bleibt"], "zu bleiben", "um … zu bleiben.", "um … zu bleiben.", "um … zu bleiben."),
      q("Sprich lauter, ___ alle dich hören.", ["damit", "um", "denn"], "damit", "Sujeto distinto: damit.", "Anderes Subjekt: damit.", "Different subject: damit."),
      q("Ich gehe zur Bank, um Geld ___.", ["abzuheben", "zu abheben", "abheben"], "abzuheben", "Separable: ab-zu-heben.", "Trennbar: ab-zu-heben.", "Separable: ab-zu-heben."),
    ],
    [
      q("Wozu brauchst du das? – ___ ein Regal zu bauen.", ["Um", "Damit", "Weil"], "Um", "Respuesta a wozu con mismo sujeto: um … zu.", "Antwort auf wozu, gleiches Subjekt: um … zu.", "Answer to wozu, same subject: um … zu."),
      q("Ich schreibe es auf, damit ich es nicht ___.", ["vergesse", "zu vergessen", "vergessen"], "vergesse", "damit + verbo conjugado al final.", "damit + konjugiertes Verb am Ende.", "damit + conjugated verb at the end."),
      q("Sie macht Sport, ___ gesund zu bleiben.", ["um", "damit", "dass"], "um", "Mismo sujeto: um … zu.", "Gleiches Subjekt: um … zu.", "Same subject: um … zu."),
    ],
  ],
  "konzessive-saetze": [
    [
      q("___ es regnet, gehen wir spazieren.", ["Obwohl", "Trotzdem", "Weil"], "Obwohl", "Subordinada concesiva: obwohl.", "Konzessiver Nebensatz: obwohl.", "Concessive clause: obwohl."),
      q("Er ist krank. ___ geht er zur Arbeit.", ["Trotzdem", "Obwohl", "Deshalb"], "Trotzdem", "Oración principal: trotzdem + verbo.", "Hauptsatz: trotzdem + Verb.", "Main clause: trotzdem + verb."),
      q("Obwohl sie müde ist, ___ sie weiter.", ["arbeitet", "sie arbeitet", "arbeiten"], "arbeitet", "Tras subordinada: verbo + sujeto.", "Nach Nebensatz: Verb + Subjekt.", "After the clause: verb + subject."),
    ],
    [
      q("Das Essen war teuer. Es hat ___ nicht geschmeckt.", ["trotzdem", "obwohl", "weil"], "trotzdem", "trotzdem también en medio de la frase.", "trotzdem auch im Mittelfeld.", "trotzdem can also sit mid-sentence."),
      q("Ich habe gut geschlafen, ___ es laut war.", ["obwohl", "trotzdem", "deshalb"], "obwohl", "obwohl + verbo al final.", "obwohl + Verb am Ende.", "obwohl + verb at the end."),
      q("Er hat viel gelernt. Trotzdem ___ er durchgefallen.", ["ist", "er ist", "hat"], "ist", "trotzdem + verbo + sujeto; durchfallen con sein.", "trotzdem + Verb + Subjekt; durchfallen mit sein.", "trotzdem + verb + subject; durchfallen takes sein."),
    ],
    [
      q("___ er reich ist, ist er nicht glücklich.", ["Obwohl", "Trotzdem", "Denn"], "Obwohl", "Concesión: obwohl.", "Einräumung: obwohl.", "Concession: obwohl."),
      q("Es war kalt. Wir sind ___ schwimmen gegangen.", ["trotzdem", "obwohl", "deshalb"], "trotzdem", "Contra lo esperado: trotzdem.", "Gegen die Erwartung: trotzdem.", "Against expectation: trotzdem."),
      q("Sie kam zur Party, obwohl sie keine Lust ___.", ["hatte", "hatte sie", "haben"], "hatte", "Verbo al final.", "Verb am Ende.", "Verb at the end."),
    ],
    [
      q("Ich mag ihn, ___ er manchmal nervt.", ["obwohl", "trotzdem", "sondern"], "obwohl", "Subordinada: obwohl.", "Nebensatz: obwohl.", "Clause: obwohl."),
      q("Der Test war schwer. ___ habe ich bestanden.", ["Trotzdem", "Obwohl", "Weil"], "Trotzdem", "trotzdem + verbo.", "trotzdem + Verb.", "trotzdem + verb."),
      q("Obwohl der Zug Verspätung hatte, ___ wir pünktlich.", ["waren", "wir waren", "sind wir"], "waren", "Verbo inmediatamente después.", "Verb direkt danach.", "Verb right after."),
    ],
  ],
};
