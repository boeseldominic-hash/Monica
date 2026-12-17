import { q, type QuizQ } from "./helpers";

export const QUIZ_B2: Record<string, QuizQ[][]> = {
  "konjunktiv-ii": [
    [
      q("Wenn ich reich ___, würde ich reisen.", ["wäre", "war", "bin"], "wäre", "Irreal: wäre.", "Irreal: wäre.", "Unreal: wäre."),
      q("___ du mir das Salz geben?", ["Würdest", "Wurdest", "Wirst"], "Würdest", "Petición cortés: würdest.", "Höfliche Bitte: würdest.", "Polite request: würdest."),
      q("Ich ___ gern mehr Zeit.", ["hätte", "hatte", "habe"], "hätte", "Deseo: hätte.", "Wunsch: hätte.", "Wish: hätte."),
    ],
    [
      q("Wenn er Zeit hätte, ___ er mitkommen.", ["würde", "wurde", "wird"], "würde", "würde + infinitivo.", "würde + Infinitiv.", "würde + infinitive."),
      q("Du ___ mehr schlafen. (consejo)", ["solltest", "sollst", "solltet"], "solltest", "Consejo: solltest.", "Rat: solltest.", "Advice: solltest."),
      q("Wenn ich das gewusst ___, wäre ich gekommen.", ["hätte", "wäre", "würde"], "hätte", "Pasado irreal: hätte + participio.", "Irreale Vergangenheit: hätte + Partizip.", "Past unreal: hätte + participle."),
    ],
    [
      q("Ich wünschte, ich ___ fliegen.", ["könnte", "konnte", "kann"], "könnte", "Deseo irreal: könnte.", "Irrealer Wunsch: könnte.", "Unreal wish: könnte."),
      q("Wenn es nicht so kalt ___, gingen wir raus.", ["wäre", "war", "würde"], "wäre", "Condición irreal: wäre.", "Irreale Bedingung: wäre.", "Unreal condition: wäre."),
      q("___ Sie bitte das Fenster öffnen?", ["Könnten", "Konnten", "Können Sie"], "Könnten", "Cortesía: Könnten Sie …?", "Höflich: Könnten Sie …?", "Polite: Könnten Sie …?"),
    ],
    [
      q("An deiner Stelle ___ ich das nicht machen.", ["würde", "wurde", "werde"], "würde", "Consejo: an deiner Stelle würde ich …", "Rat: an deiner Stelle würde ich …", "Advice: an deiner Stelle würde ich …"),
      q("Wenn wir früher losgefahren ___, wären wir pünktlich.", ["wären", "hätten", "würden"], "wären", "losfahren con sein: wären … losgefahren.", "losfahren mit sein: wären … losgefahren.", "losfahren takes sein: wären … losgefahren."),
      q("Es ___ schön, wenn du kommst.", ["wäre", "würde", "hätte"], "wäre", "Es wäre schön.", "Es wäre schön.", "Es wäre schön."),
    ],
  ],
  passiv: [
    [
      q("Das Haus ___ 1900 gebaut.", ["wurde", "wird", "würde"], "wurde", "Pasado: wurde + participio.", "Präteritum: wurde + Partizip.", "Past: wurde + participle."),
      q("Hier ___ Deutsch gesprochen.", ["wird", "werden", "ist"], "wird", "Presente: wird.", "Präsens: wird.", "Present: wird."),
      q("Die Briefe werden morgen ___.", ["verschickt", "verschicken", "verschickte"], "verschickt", "werden + participio.", "werden + Partizip.", "werden + participle."),
    ],
    [
      q("Der Dieb ist gefasst ___.", ["worden", "geworden", "werden"], "worden", "Perfecto pasivo: ist … worden.", "Passiv Perfekt: ist … worden.", "Passive perfect: ist … worden."),
      q("Die Fenster ___ jeden Tag geputzt.", ["werden", "wird", "wurde"], "werden", "Plural: werden.", "Plural: werden.", "Plural: werden."),
      q("Das Problem muss gelöst ___.", ["werden", "wurde", "worden"], "werden", "Modal + participio + werden.", "Modalverb + Partizip + werden.", "Modal + participle + werden."),
    ],
    [
      q("Der Brief wurde ___ meiner Schwester geschrieben.", ["von", "durch", "mit"], "von", "Agente persona: von.", "Handelnde Person: von.", "Person as agent: von."),
      q("Die Stadt wurde ___ ein Erdbeben zerstört.", ["durch", "von", "mit"], "durch", "Causa/medio: durch.", "Ursache/Mittel: durch.", "Cause/means: durch."),
      q("Im Restaurant ___ viel gelacht.", ["wurde", "wurden", "war"], "wurde", "Pasivo impersonal: wurde.", "Unpersönliches Passiv: wurde.", "Impersonal passive: wurde."),
    ],
    [
      q("Die Rechnung ist schon bezahlt ___.", ["worden", "geworden", "wird"], "worden", "Perfecto pasivo: worden.", "Passiv Perfekt: worden.", "Passive perfect: worden."),
      q("Das Paket ___ gestern abgeholt.", ["wurde", "wird", "ist"], "wurde", "Pasado: wurde.", "Präteritum: wurde.", "Past: wurde."),
      q("Die Wohnung soll renoviert ___.", ["werden", "worden", "wird"], "werden", "Modal + werden al final.", "Modalverb + werden am Ende.", "Modal + werden at the end."),
    ],
  ],
  relativsaetze: [
    [
      q("Das ist der Mann, ___ mir geholfen hat.", ["der", "den", "dem"], "der", "Sujeto masculino: der.", "Subjekt maskulin: der.", "Masculine subject: der."),
      q("Die Stadt, in ___ ich wohne, ist klein.", ["der", "die", "den"], "der", "in + dativo femenino: der.", "in + Dativ feminin: der.", "in + feminine dative: der."),
      q("Das Buch, ___ du mir gegeben hast, ist toll.", ["das", "dem", "den"], "das", "Acusativo neutro: das.", "Akkusativ neutral: das.", "Neuter accusative: das."),
    ],
    [
      q("Der Freund, ___ ich das Buch schenke, liest gern.", ["dem", "den", "der"], "dem", "schenken + dativo: dem.", "schenken + Dativ: dem.", "schenken + dative: dem."),
      q("Die Leute, ___ dort stehen, warten auf den Bus.", ["die", "denen", "der"], "die", "Sujeto plural: die.", "Subjekt Plural: die.", "Plural subject: die."),
      q("Die Kinder, mit ___ ich spiele, sind lustig.", ["denen", "den", "die"], "denen", "Dativo plural: denen.", "Dativ Plural: denen.", "Dative plural: denen."),
    ],
    [
      q("Der Kollege, ___ Auto kaputt ist, kommt zu Fuß.", ["dessen", "deren", "der"], "dessen", "Genitivo masculino: dessen.", "Genitiv maskulin: dessen.", "Masculine genitive: dessen."),
      q("Die Frau, ___ ich gestern getroffen habe, ist Ärztin.", ["die", "der", "den"], "die", "Acusativo femenino: die.", "Akkusativ feminin: die.", "Feminine accusative: die."),
      q("Das Hotel, in ___ wir übernachtet haben, war billig.", ["dem", "das", "den"], "dem", "in + dativo neutro: dem.", "in + Dativ neutral: dem.", "in + neuter dative: dem."),
    ],
    [
      q("Die Nachbarin, ___ Hund immer bellt, ist nett.", ["deren", "dessen", "die"], "deren", "Genitivo femenino: deren.", "Genitiv feminin: deren.", "Feminine genitive: deren."),
      q("Der Film, über ___ alle sprechen, ist neu.", ["den", "dem", "der"], "den", "über + acusativo: den.", "über + Akkusativ: den.", "über + accusative: den."),
      q("Das ist das Mädchen, ___ ich helfe.", ["dem", "das", "den"], "dem", "helfen + dativo: dem.", "helfen + Dativ: dem.", "helfen + dative: dem."),
    ],
  ],
  genitiv: [
    [
      q("Das Auto ___ Lehrers ist neu.", ["des", "dem", "der"], "des", "Genitivo masculino: des …-s.", "Genitiv maskulin: des …-s.", "Masculine genitive: des …-s."),
      q("Die Tasche ___ Frau ist rot.", ["der", "des", "die"], "der", "Genitivo femenino: der.", "Genitiv feminin: der.", "Feminine genitive: der."),
      q("Der Name des ___ ist Max. (das Kind)", ["Kindes", "Kind", "Kinder"], "Kindes", "Neutro monosílabo: -es.", "Einsilbig neutral: -es.", "One-syllable neuter: -es."),
    ],
    [
      q("Trotz ___ Regens gingen wir raus.", ["des", "dem", "den"], "des", "trotz + genitivo.", "trotz + Genitiv.", "trotz + genitive."),
      q("Die Meinung ___ Experten ist wichtig. (plural)", ["der", "den", "des"], "der", "Genitivo plural: der.", "Genitiv Plural: der.", "Genitive plural: der."),
      q("Das Haus meines ___ ist alt. (der Vater)", ["Vaters", "Vater", "Vatern"], "Vaters", "Masculino: -s.", "Maskulin: -s.", "Masculine: -s."),
    ],
    [
      q("Während ___ Films hat niemand gesprochen.", ["des", "dem", "der"], "des", "während + genitivo.", "während + Genitiv.", "während + genitive."),
      q("Die Farbe ___ Autos gefällt mir.", ["des", "der", "dem"], "des", "das Auto → des Autos.", "das Auto → des Autos.", "das Auto → des Autos."),
      q("Das Ende ___ Woche ist nah.", ["der", "des", "die"], "der", "die Woche → der Woche.", "die Woche → der Woche.", "die Woche → der Woche."),
    ],
    [
      q("Das Büro ___ Chefin ist oben.", ["der", "des", "dem"], "der", "Femenino: der.", "Feminin: der.", "Feminine: der."),
      q("Wegen ___ Staus kam ich zu spät.", ["des", "dem", "der"], "des", "wegen + genitivo: des Staus.", "wegen + Genitiv: des Staus.", "wegen + genitive: des Staus."),
      q("Das sind die Spielsachen ___ Kinder.", ["der", "den", "die"], "der", "Genitivo plural: der Kinder.", "Genitiv Plural: der Kinder.", "Genitive plural: der Kinder."),
    ],
  ],
  "zweiteilige-konnektoren": [
    [
      q("Sowohl mein Bruder ___ meine Schwester sprechen Deutsch.", ["als auch", "noch", "oder"], "als auch", "sowohl … als auch.", "sowohl … als auch.", "sowohl … als auch."),
      q("Je mehr ich übe, ___ besser spreche ich.", ["desto", "als", "so"], "desto", "je … desto.", "je … desto.", "je … desto."),
      q("Er hat ___ Zeit noch Geld.", ["weder", "entweder", "sowohl"], "weder", "weder … noch.", "weder … noch.", "weder … noch."),
    ],
    [
      q("___ wir nehmen den Zug, oder wir fliegen.", ["Entweder", "Weder", "Sowohl"], "Entweder", "entweder … oder.", "entweder … oder.", "entweder … oder."),
      q("Das Hotel war zwar teuer, ___ sehr schön.", ["aber", "sondern", "noch"], "aber", "zwar … aber.", "zwar … aber.", "zwar … aber."),
      q("Je älter er wird, ___ ruhiger wird er.", ["umso", "als", "wie"], "umso", "je … umso.", "je … umso.", "je … umso."),
    ],
    [
      q("Sie spricht nicht nur Spanisch, ___ auch Englisch.", ["sondern", "aber", "oder"], "sondern", "nicht nur … sondern auch.", "nicht nur … sondern auch.", "nicht nur … sondern auch."),
      q("Weder ich ___ mein Mann haben das gewusst.", ["noch", "oder", "auch"], "noch", "weder … noch.", "weder … noch.", "weder … noch."),
      q("Einerseits will ich reisen, ___ habe ich kein Geld.", ["andererseits", "anderseits auch", "sondern"], "andererseits", "einerseits … andererseits.", "einerseits … andererseits.", "einerseits … andererseits."),
    ],
    [
      q("Je früher wir losfahren, desto ___ sind wir da.", ["eher", "früh", "am frühesten"], "eher", "desto + comparativo: eher.", "desto + Komparativ: eher.", "desto + comparative: eher."),
      q("Entweder du hilfst mir, ___ ich mache es allein.", ["oder", "noch", "aber"], "oder", "entweder … oder.", "entweder … oder.", "entweder … oder."),
      q("Sowohl im Sommer ___ im Winter ist es hier schön.", ["als auch", "wie auch noch", "oder"], "als auch", "sowohl … als auch.", "sowohl … als auch.", "sowohl … als auch."),
    ],
  ],
  "n-deklination": [
    [
      q("Ich frage den ___. (der Student)", ["Studenten", "Student", "Studentes"], "Studenten", "N-declinación: -en fuera del nominativo.", "N-Deklination: -en außer im Nominativ.", "N-declension: -en except nominative."),
      q("Wir sprechen mit dem ___. (der Präsident)", ["Präsidenten", "Präsident", "Präsidents"], "Präsidenten", "Dativo: Präsidenten.", "Dativ: Präsidenten.", "Dative: Präsidenten."),
      q("Der ___ ist sehr klug. (der Junge)", ["Junge", "Jungen", "Jungens"], "Junge", "Nominativo: sin -n.", "Nominativ: ohne -n.", "Nominative: no -n."),
    ],
    [
      q("Ich sehe einen ___. (der Löwe)", ["Löwen", "Löwe", "Löwes"], "Löwen", "Acusativo: Löwen.", "Akkusativ: Löwen.", "Accusative: Löwen."),
      q("Das Auto des ___ ist neu. (der Kollege)", ["Kollegen", "Kolleges", "Kollege"], "Kollegen", "Genitivo: Kollegen.", "Genitiv: Kollegen.", "Genitive: Kollegen."),
      q("Kennst du Herrn ___? (Herr Schmidt)", ["Schmidt", "Schmidts", "Schmidten"], "Schmidt", "Herr → Herrn; el apellido no cambia.", "Herr → Herrn; Nachname bleibt.", "Herr → Herrn; surname stays."),
    ],
    [
      q("Wir helfen dem ___. (der Tourist)", ["Touristen", "Tourist", "Touristes"], "Touristen", "-ist: N-declinación.", "-ist: N-Deklination.", "-ist: N-declension."),
      q("Der Name ist ein ___. (sustantivo especial: der Name)", ["Problem", "Namen", "Name"], "Problem", "Pregunta trampa: Problem no es N-declinación.", "Fangfrage: Problem gehört nicht zur N-Deklination.", "Trick: Problem is not n-declension."),
      q("Ich habe den ___ vergessen. (der Name)", ["Namen", "Name", "Names"], "Namen", "der Name → den Namen.", "der Name → den Namen.", "der Name → den Namen."),
    ],
    [
      q("Sie liebt ihren ___. (der Nachbar)", ["Nachbarn", "Nachbar", "Nachbars"], "Nachbarn", "Nachbar → Nachbarn.", "Nachbar → Nachbarn.", "Nachbar → Nachbarn."),
      q("Der Arzt untersucht den ___. (der Patient)", ["Patienten", "Patient", "Patients"], "Patienten", "-ent: N-declinación.", "-ent: N-Deklination.", "-ent: N-declension."),
      q("Ein ___ hat mich angerufen. (der Kunde)", ["Kunde", "Kunden", "Kundes"], "Kunde", "Nominativo: Kunde.", "Nominativ: Kunde.", "Nominative: Kunde."),
    ],
  ],
  "futur-ii": [
    [
      q("Bis morgen werde ich das Buch gelesen ___.", ["haben", "sein", "werden"], "haben", "lesen con haben.", "lesen mit haben.", "lesen takes haben."),
      q("Er wird schon nach Hause gegangen ___.", ["sein", "haben", "werden"], "sein", "gehen con sein.", "gehen mit sein.", "gehen takes sein."),
      q("Sie ___ den Zug verpasst haben. (suposición)", ["wird", "werden", "würde"], "wird", "Suposición sobre el pasado: wird … haben.", "Vermutung über Vergangenes: wird … haben.", "Assumption about the past: wird … haben."),
    ],
    [
      q("In einem Jahr werden wir das Haus ___ haben.", ["gekauft", "kaufen", "kauften"], "gekauft", "Participio + haben.", "Partizip + haben.", "Participle + haben."),
      q("Bis Freitag ___ ich alles erledigt haben.", ["werde", "wird", "würde"], "werde", "ich werde.", "ich werde.", "ich werde."),
      q("Er wird wohl eingeschlafen ___.", ["sein", "haben", "werden"], "sein", "einschlafen con sein.", "einschlafen mit sein.", "einschlafen takes sein."),
    ],
    [
      q("Ihr werdet das bis morgen ___ haben.", ["vergessen", "vergesst", "vergaß"], "vergessen", "Participio: vergessen.", "Partizip: vergessen.", "Participle: vergessen."),
      q("Sie werden schon angekommen ___.", ["sein", "haben", "werden"], "sein", "ankommen con sein.", "ankommen mit sein.", "ankommen takes sein."),
      q("Das ___ wohl ein Missverständnis gewesen sein.", ["wird", "werden", "ist"], "wird", "Suposición: wird … gewesen sein.", "Vermutung: wird … gewesen sein.", "Assumption: wird … gewesen sein."),
    ],
    [
      q("Bis 2030 werden wir viel gelernt ___.", ["haben", "sein", "werden"], "haben", "lernen con haben.", "lernen mit haben.", "lernen takes haben."),
      q("Du ___ es sicher schon gehört haben.", ["wirst", "wird", "würdest"], "wirst", "du wirst.", "du wirst.", "du wirst."),
      q("Bis dahin wird der Schnee geschmolzen ___.", ["sein", "haben", "werden"], "sein", "schmelzen (cambio de estado) con sein.", "schmelzen (Zustandsänderung) mit sein.", "schmelzen (change of state) takes sein."),
    ],
  ],
  "genitiv-praepositionen": [
    [
      q("___ des Streiks fuhren keine Busse.", ["Wegen", "Trotz", "Während"], "Wegen", "Causa: wegen.", "Grund: wegen.", "Cause: wegen."),
      q("Innerhalb ___ Woche bekommen Sie eine Antwort.", ["einer", "eine", "einem"], "einer", "innerhalb + genitivo.", "innerhalb + Genitiv.", "innerhalb + genitive."),
      q("___ der Ferien ist die Schule geschlossen.", ["Während", "Wegen", "Statt"], "Während", "Tiempo: während.", "Zeit: während.", "Time: während."),
    ],
    [
      q("Statt ___ Kaffees trinke ich Tee.", ["des", "dem", "den"], "des", "statt + genitivo.", "statt + Genitiv.", "statt + genitive."),
      q("Außerhalb ___ Stadt ist es ruhiger.", ["der", "die", "den"], "der", "außerhalb + genitivo.", "außerhalb + Genitiv.", "außerhalb + genitive."),
      q("___ seiner Krankheit arbeitet er.", ["Trotz", "Wegen", "Statt"], "Trotz", "Concesión: trotz.", "Gegensatz: trotz.", "Concession: trotz."),
    ],
    [
      q("Aufgrund ___ hohen Kosten wurde das Projekt gestoppt.", ["der", "den", "des"], "der", "Genitivo plural: der.", "Genitiv Plural: der.", "Genitive plural: der."),
      q("Wir wohnen oberhalb ___ Sees.", ["des", "dem", "der"], "des", "der See → des Sees.", "der See → des Sees.", "der See → des Sees."),
      q("___ des Unwetters fiel das Konzert aus.", ["Wegen", "Trotz", "Innerhalb"], "Wegen", "Causa: wegen.", "Grund: wegen.", "Cause: wegen."),
    ],
    [
      q("Trotz ___ guten Vorbereitung war er nervös.", ["der", "die", "dem"], "der", "Femenino genitivo: der.", "Genitiv feminin: der.", "Feminine genitive: der."),
      q("Während ___ Reise habe ich viel gelesen.", ["der", "die", "dem"], "der", "die Reise → der Reise.", "die Reise → der Reise.", "die Reise → der Reise."),
      q("Innerhalb ___ Jahres hat sich viel verändert.", ["eines", "einem", "ein"], "eines", "Genitivo neutro: eines Jahres.", "Genitiv neutral: eines Jahres.", "Neuter genitive: eines Jahres."),
    ],
  ],
  zustandspassiv: [
    [
      q("Das Geschäft ___ heute geschlossen.", ["ist", "wird", "wurde"], "ist", "Estado: sein + participio.", "Zustand: sein + Partizip.", "State: sein + participle."),
      q("Das Geschäft ___ um 20 Uhr geschlossen. (acción)", ["wird", "ist", "hat"], "wird", "Proceso: werden.", "Vorgang: werden.", "Process: werden."),
      q("Der Tisch ___ schon gedeckt.", ["ist", "wird", "hat"], "ist", "Resultado: ist gedeckt.", "Ergebnis: ist gedeckt.", "Result: ist gedeckt."),
    ],
    [
      q("Als wir ankamen, ___ das Essen schon gekocht.", ["war", "wurde", "hatte"], "war", "Estado en el pasado: war.", "Zustand in der Vergangenheit: war.", "Past state: war."),
      q("Die Tür ___ gerade gestrichen. (en este momento)", ["wird", "ist", "war"], "wird", "Proceso en curso: wird.", "Laufender Vorgang: wird.", "Ongoing process: wird."),
      q("Alle Plätze ___ reserviert.", ["sind", "werden", "haben"], "sind", "Estado: sind.", "Zustand: sind.", "State: sind."),
    ],
    [
      q("Das Problem ___ gelöst. Wir können weitermachen.", ["ist", "wird", "hat"], "ist", "Resultado: ist gelöst.", "Ergebnis: ist gelöst.", "Result: ist gelöst."),
      q("Die Stadt ___ 1945 zerstört. (acción)", ["wurde", "war", "ist"], "wurde", "Acción pasada: wurde.", "Vorgang in der Vergangenheit: wurde.", "Past action: wurde."),
      q("Das Fenster ___ offen gelassen worden.", ["ist", "wird", "hat"], "ist", "Perfecto pasivo: ist … worden.", "Passiv Perfekt: ist … worden.", "Passive perfect: ist … worden."),
    ],
    [
      q("Der Antrag ___ bereits genehmigt.", ["ist", "wird", "hat"], "ist", "Estado actual: ist genehmigt.", "Aktueller Zustand: ist genehmigt.", "Current state: ist genehmigt."),
      q("Die Straße ___ morgen repariert.", ["wird", "ist", "war"], "wird", "Acción futura: wird.", "Vorgang (morgen): wird.", "Action (tomorrow): wird."),
      q("Die Kinder ___ gut versorgt.", ["sind", "werden", "haben"], "sind", "Estado: sind versorgt.", "Zustand: sind versorgt.", "State: sind versorgt."),
    ],
  ],
  "modalverben-perfekt": [
    [
      q("Ich habe gestern arbeiten ___.", ["müssen", "gemusst", "musste"], "müssen", "Con infinitivo: doble infinitivo.", "Mit Infinitiv: doppelter Infinitiv.", "With infinitive: double infinitive."),
      q("Er hat das nicht ___. (sin otro verbo)", ["gewollt", "wollen", "will"], "gewollt", "Sin otro verbo: participio.", "Ohne weiteres Verb: Partizip.", "No other verb: participle."),
      q("Wir haben nicht kommen ___.", ["können", "gekonnt", "konnten"], "können", "Doble infinitivo.", "Doppelter Infinitiv.", "Double infinitive."),
    ],
    [
      q("Sie hat Deutsch sehr gut ___. (sin otro verbo)", ["gekonnt", "können", "konnte"], "gekonnt", "etwas können → gekonnt.", "etwas können → gekonnt.", "etwas können → gekonnt."),
      q("Ich weiß, dass er hat ___ müssen.", ["gehen", "gegangen", "geht"], "gehen", "Subordinada: hat + infinitivo + modal.", "Nebensatz: hat + Infinitiv + Modalverb.", "Clause: hat + infinitive + modal."),
      q("Habt ihr lange warten ___?", ["müssen", "gemusst", "müsst"], "müssen", "Doble infinitivo.", "Doppelter Infinitiv.", "Double infinitive."),
    ],
    [
      q("Das Kind hat kein Gemüse essen ___.", ["wollen", "gewollt", "will"], "wollen", "Doble infinitivo.", "Doppelter Infinitiv.", "Double infinitive."),
      q("Er sagt, dass er nicht hat schlafen ___.", ["können", "gekonnt", "konnte"], "können", "hat antes del doble infinitivo.", "hat vor dem doppelten Infinitiv.", "hat before the double infinitive."),
      q("Ich habe das nicht ___. Es war verboten.", ["gedurft", "dürfen", "durfte"], "gedurft", "Sin otro verbo: gedurft.", "Ohne weiteres Verb: gedurft.", "No other verb: gedurft."),
    ],
    [
      q("Sie haben die Wohnung verlassen ___.", ["müssen", "gemusst", "mussten"], "müssen", "Doble infinitivo.", "Doppelter Infinitiv.", "Double infinitive."),
      q("Hast du das wirklich so ___? (sin otro verbo)", ["gewollt", "wollen", "willst"], "gewollt", "Participio: gewollt.", "Partizip: gewollt.", "Participle: gewollt."),
      q("…, obwohl wir nicht ___.", ["haben bleiben dürfen", "bleiben dürfen haben", "haben gedurft bleiben"], "haben bleiben dürfen", "Subordinada: haben + infinitivo + modal.", "Nebensatz: haben + Infinitiv + Modalverb.", "Clause: haben + infinitive + modal."),
    ],
  ],
  konsekutivsaetze: [
    [
      q("Es regnete stark, ___ wir zu Hause blieben.", ["sodass", "damit", "obwohl"], "sodass", "Consecuencia: sodass.", "Folge: sodass.", "Result: sodass."),
      q("Sie sprach ___ leise, dass niemand sie verstand.", ["so", "zu", "sehr"], "so", "so … dass.", "so … dass.", "so … dass."),
      q("Der Koffer ist ___ schwer, als dass ich ihn tragen könnte.", ["zu", "so", "sehr"], "zu", "zu … als dass.", "zu … als dass.", "zu … als dass."),
    ],
    [
      q("Er hatte Fieber. ___ blieb er im Bett.", ["Folglich", "Obwohl", "Damit"], "Folglich", "Consecuencia: folglich + verbo.", "Folge: folglich + Verb.", "Result: folglich + verb."),
      q("Es war ___ heiß, dass wir nicht schlafen konnten.", ["so", "zu", "sodass"], "so", "so + adjetivo + dass.", "so + Adjektiv + dass.", "so + adjective + dass."),
      q("Der Zug hatte Verspätung, ___ ich den Termin verpasste.", ["sodass", "damit", "weil"], "sodass", "Resultado: sodass.", "Ergebnis: sodass.", "Result: sodass."),
    ],
    [
      q("Er arbeitete ___ viel, dass er krank wurde.", ["so", "zu", "sehr"], "so", "so … dass.", "so … dass.", "so … dass."),
      q("Die Straße war gesperrt. ___ mussten wir umfahren.", ["Deshalb", "Obwohl", "Trotz"], "Deshalb", "Consecuencia: deshalb.", "Folge: deshalb.", "Result: deshalb."),
      q("Das Wasser war zu kalt, als dass man darin ___ könnte.", ["schwimmen", "geschwommen", "schwimmt"], "schwimmen", "Infinitivo + könnte.", "Infinitiv + könnte.", "Infinitive + könnte."),
    ],
    [
      q("Sie lernte fleißig, ___ sie die Prüfung bestand.", ["sodass", "damit", "obwohl"], "sodass", "Resultado real: sodass.", "Tatsächliches Ergebnis: sodass.", "Actual result: sodass."),
      q("Der Film war ___ langweilig, dass ich einschlief.", ["so", "zu", "als"], "so", "so … dass.", "so … dass.", "so … dass."),
      q("Die Firma machte Verluste. ___ wurden Stellen gestrichen.", ["Infolgedessen", "Obwohl", "Damit"], "Infolgedessen", "Consecuencia formal: infolgedessen.", "Formelle Folge: infolgedessen.", "Formal result: infolgedessen."),
    ],
  ],
  "partizip-als-adjektiv": [
    [
      q("Die ___ Kinder spielen im Park. (lachen)", ["lachenden", "gelachten", "lachende"], "lachenden", "Partizip I + -en (plural con die).", "Partizip I + -en (Plural mit die).", "Present participle + -en."),
      q("Das ___ Auto steht vor der Tür. (reparieren)", ["reparierte", "reparierende", "reparierten"], "reparierte", "Pasivo terminado: Partizip II + -e.", "Abgeschlossen/passiv: Partizip II + -e.", "Completed/passive: past participle + -e."),
      q("Ein ___ Zug fährt ab. (warten)", ["wartender", "gewarteter", "wartende"], "wartender", "ein + masculino: -er.", "ein + maskulin: -er.", "ein + masculine: -er."),
    ],
    [
      q("Ich trinke gern ___ Wasser. (kochen)", ["gekochtes", "kochendes", "gekochte"], "gekochtes", "Ya hervida: gekocht; neutro sin artículo -es.", "Schon gekocht; neutral ohne Artikel -es.", "Already boiled; neuter, no article: -es."),
      q("Vorsicht, ___ Wasser! (kochen, ahora)", ["kochendes", "gekochtes", "kochende"], "kochendes", "En proceso: Partizip I.", "Gerade im Gange: Partizip I.", "In progress: present participle."),
      q("Die ___ Tür war offen. (schließen, negado: nicht)", ["nicht geschlossene", "nicht schließende", "nicht geschlossen"], "nicht geschlossene", "Partizip II + -e.", "Partizip II + -e.", "Past participle + -e."),
    ],
    [
      q("Der ___ Brief liegt auf dem Tisch. (schreiben)", ["geschriebene", "schreibende", "geschriebener"], "geschriebene", "der + Partizip II + -e.", "der + Partizip II + -e.", "der + past participle + -e."),
      q("Sie hat ein ___ Lächeln. (gewinnen)", ["gewinnendes", "gewonnenes", "gewinnende"], "gewinnendes", "Partizip I como adjetivo: gewinnend.", "Partizip I als Adjektiv: gewinnend.", "Present participle: gewinnend."),
      q("Die ___ Gäste kamen spät. (einladen)", ["eingeladenen", "einladenden", "eingeladene"], "eingeladenen", "die + plural: -en.", "die + Plural: -en.", "die + plural: -en."),
    ],
    [
      q("Mit ___ Stimme sang er. (zittern)", ["zitternder", "gezitterter", "zitternde"], "zitternder", "Sin artículo, dativo femenino: -er.", "Ohne Artikel, Dativ feminin: -er.", "No article, feminine dative: -er."),
      q("Das ___ Geld wurde gefunden. (stehlen)", ["gestohlene", "stehlende", "gestohlenes"], "gestohlene", "das + Partizip II + -e.", "das + Partizip II + -e.", "das + past participle + -e."),
      q("Wir suchen eine ___ Lösung. (passen)", ["passende", "gepasste", "passenden"], "passende", "eine + Partizip I + -e.", "eine + Partizip I + -e.", "eine + present participle + -e."),
    ],
  ],
};
