/**
 * Wortdatenbank für den Regel-Generator (ohne KI, ohne Kosten).
 * Jedes Wort hat Bedeutungsgruppen (cats). Satzmuster kombinieren nur Wörter, deren Gruppen zusammenpassen,
 * damit die Sätze Sinn ergeben ("Ich esse einen Apfel", nicht "Ich esse einen Tisch").
 * WICHTIG: Reihenfolge nicht ändern, nur hinten anfügen. Die IDs der Übungen verweisen auf Positionen.
 * Entwurf: Monica sollte die Liste prüfen und erweitern.
 */

export type Gender = "m" | "f" | "n";
export type Cat =
  | "food" | "drink" | "person" | "animal" | "furniture" | "place" | "thing"
  | "clothing" | "vehicle" | "transit" | "text" | "msg" | "device" | "plant";

export type Noun = {
  s: string;
  g: Gender;
  pl: string;
  cats: Cat[];
  gen?: string; // Genitiv Singular, wenn nicht s + "s"
  weak?: boolean; // n-Deklination: Akk/Dat/Gen = pl-Form ohne Plural (der Kollege -> den Kollegen)
  weakForm?: string; // Form bei n-Deklination, wenn nicht gleich pl
  mass?: boolean; // nicht zählbar (kein Plural-Training)
};

const n = (s: string, g: Gender, pl: string, cats: Cat[], extra: Partial<Noun> = {}): Noun => ({ s, g, pl, cats, ...extra });

export const NOUNS: Noun[] = [
  n("Apfel", "m", "Äpfel", ["food"]),
  n("Kuchen", "m", "Kuchen", ["food"]),
  n("Salat", "m", "Salate", ["food"]),
  n("Käse", "m", "Käse", ["food"], { mass: true }),
  n("Taco", "m", "Tacos", ["food"]),
  n("Banane", "f", "Bananen", ["food"]),
  n("Suppe", "f", "Suppen", ["food"]),
  n("Tortilla", "f", "Tortillas", ["food"]),
  n("Pizza", "f", "Pizzen", ["food"]),
  n("Orange", "f", "Orangen", ["food"]),
  n("Brot", "n", "Brote", ["food"], { gen: "Brotes" }),
  n("Ei", "n", "Eier", ["food"], { gen: "Eies" }),
  n("Brötchen", "n", "Brötchen", ["food"]),
  n("Eis", "n", "Eis", ["food"], { gen: "Eises", mass: true }),
  n("Kaffee", "m", "Kaffees", ["drink"], { mass: true }),
  n("Tee", "m", "Tees", ["drink"], { mass: true }),
  n("Saft", "m", "Säfte", ["drink"], { gen: "Saftes" }),
  n("Milch", "f", "Milch", ["drink"], { mass: true }),
  n("Limonade", "f", "Limonaden", ["drink"]),
  n("Wasser", "n", "Wasser", ["drink"], { mass: true }),
  n("Mann", "m", "Männer", ["person"], { gen: "Mannes" }),
  n("Lehrer", "m", "Lehrer", ["person"]),
  n("Bruder", "m", "Brüder", ["person"]),
  n("Nachbar", "m", "Nachbarn", ["person"], { weak: true }),
  n("Kollege", "m", "Kollegen", ["person"], { weak: true }),
  n("Student", "m", "Studenten", ["person"], { weak: true }),
  n("Arzt", "m", "Ärzte", ["person"], { gen: "Arztes" }),
  n("Frau", "f", "Frauen", ["person"]),
  n("Lehrerin", "f", "Lehrerinnen", ["person"]),
  n("Schwester", "f", "Schwestern", ["person"]),
  n("Mutter", "f", "Mütter", ["person"]),
  n("Freundin", "f", "Freundinnen", ["person"]),
  n("Ärztin", "f", "Ärztinnen", ["person"]),
  n("Kind", "n", "Kinder", ["person"], { gen: "Kindes" }),
  n("Hund", "m", "Hunde", ["animal"], { gen: "Hundes" }),
  n("Vogel", "m", "Vögel", ["animal"]),
  n("Katze", "f", "Katzen", ["animal"]),
  n("Kuh", "f", "Kühe", ["animal"]),
  n("Pferd", "n", "Pferde", ["animal"], { gen: "Pferdes" }),
  n("Kaninchen", "n", "Kaninchen", ["animal"]),
  n("Tisch", "m", "Tische", ["furniture"], { gen: "Tisches" }),
  n("Stuhl", "m", "Stühle", ["furniture"]),
  n("Schrank", "m", "Schränke", ["furniture"]),
  n("Teppich", "m", "Teppiche", ["furniture"]),
  n("Kommode", "f", "Kommoden", ["furniture"]),
  n("Bett", "n", "Betten", ["furniture"], { gen: "Bettes" }),
  n("Sofa", "n", "Sofas", ["furniture"]),
  n("Regal", "n", "Regale", ["furniture"]),
  n("Schlüssel", "m", "Schlüssel", ["thing"]),
  n("Ball", "m", "Bälle", ["thing"]),
  n("Rucksack", "m", "Rucksäcke", ["thing"]),
  n("Stift", "m", "Stifte", ["thing"]),
  n("Tasche", "f", "Taschen", ["thing"]),
  n("Uhr", "f", "Uhren", ["thing"]),
  n("Blume", "f", "Blumen", ["plant"]),
  n("Geschenk", "n", "Geschenke", ["thing"]),
  n("Buch", "n", "Bücher", ["text"], { gen: "Buches" }),
  n("Heft", "n", "Hefte", ["text"]),
  n("Brief", "m", "Briefe", ["msg"]),
  n("Roman", "m", "Romane", ["text"]),
  n("Zeitung", "f", "Zeitungen", ["text"]),
  n("Nachricht", "f", "Nachrichten", ["msg"]),
  n("E-Mail", "f", "E-Mails", ["msg"]),
  n("Computer", "m", "Computer", ["device"]),
  n("Laptop", "m", "Laptops", ["device"]),
  n("Kamera", "f", "Kameras", ["device"]),
  n("Handy", "n", "Handys", ["device"]),
  n("Radio", "n", "Radios", ["device"]),
  n("Pullover", "m", "Pullover", ["clothing"]),
  n("Rock", "m", "Röcke", ["clothing"]),
  n("Hut", "m", "Hüte", ["clothing"], { gen: "Hutes" }),
  n("Jacke", "f", "Jacken", ["clothing"]),
  n("Hose", "f", "Hosen", ["clothing"]),
  n("Bluse", "f", "Blusen", ["clothing"]),
  n("Kleid", "n", "Kleider", ["clothing"], { gen: "Kleides" }),
  n("Hemd", "n", "Hemden", ["clothing"], { gen: "Hemdes" }),
  n("Bus", "m", "Busse", ["transit"], { gen: "Busses" }),
  n("Zug", "m", "Züge", ["transit"], { gen: "Zuges" }),
  n("Wagen", "m", "Wagen", ["vehicle"]),
  n("Auto", "n", "Autos", ["vehicle"]),
  n("Fahrrad", "n", "Fahrräder", ["vehicle"]),
  n("Park", "m", "Parks", ["place"]),
  n("Markt", "m", "Märkte", ["place"], { gen: "Marktes" }),
  n("Bahnhof", "m", "Bahnhöfe", ["place"]),
  n("Garten", "m", "Gärten", ["place"]),
  n("Schule", "f", "Schulen", ["place"]),
  n("Bibliothek", "f", "Bibliotheken", ["place"]),
  n("Apotheke", "f", "Apotheken", ["place"]),
  n("Kino", "n", "Kinos", ["place"]),
  n("Museum", "n", "Museen", ["place"]),
  n("Restaurant", "n", "Restaurants", ["place"]),
  n("Büro", "n", "Büros", ["place"]),
  n("Junge", "m", "Jungen", ["person"], { weak: true }),
  n("Kunde", "m", "Kunden", ["person"], { weak: true }),
  n("Polizist", "m", "Polizisten", ["person"], { weak: true }),
  n("Journalist", "m", "Journalisten", ["person"], { weak: true }),
  n("Praktikant", "m", "Praktikanten", ["person"], { weak: true }),
  n("Herr", "m", "Herren", ["person"], { weak: true, weakForm: "Herrn" }),
  n("Mensch", "m", "Menschen", ["person"], { weak: true }),
  n("Onkel", "m", "Onkel", ["person"]),
  n("Tante", "f", "Tanten", ["person"]),
  n("Chefin", "f", "Chefinnen", ["person"]),
];

/** ich, du, er/sie/es, wir, ihr, sie */
export type Forms = [string, string, string, string, string, string];

export type Verb = {
  inf: string;
  pres: Forms;
  prat: Forms;
  part: string;
  obj?: Cat[]; // Akkusativobjekt
  dat?: Cat[]; // Dativobjekt (Empfänger)
  passive?: boolean; // im Passiv sinnvoll
};

const f = (s: string) => s.split(" ") as Forms;
const v = (inf: string, pres: string, prat: string, part: string, extra: Partial<Verb>): Verb => ({ inf, pres: f(pres), prat: f(prat), part, ...extra });

export const VERBS: Verb[] = [
  v("essen", "esse isst isst essen esst essen", "aß aßt aß aßen aßt aßen", "gegessen", { obj: ["food"], passive: true }),
  v("trinken", "trinke trinkst trinkt trinken trinkt trinken", "trank trankst trank tranken trankt tranken", "getrunken", { obj: ["drink"], passive: true }),
  v("kaufen", "kaufe kaufst kauft kaufen kauft kaufen", "kaufte kauftest kaufte kauften kauftet kauften", "gekauft", { obj: ["food", "drink", "thing", "clothing", "device", "text", "furniture", "vehicle", "plant"], passive: true }),
  v("lesen", "lese liest liest lesen lest lesen", "las last las lasen last lasen", "gelesen", { obj: ["text", "msg"], passive: true }),
  v("schreiben", "schreibe schreibst schreibt schreiben schreibt schreiben", "schrieb schriebst schrieb schrieben schriebt schrieben", "geschrieben", { obj: ["msg"], passive: true }),
  v("suchen", "suche suchst sucht suchen sucht suchen", "suchte suchtest suchte suchten suchtet suchten", "gesucht", { obj: ["thing", "device", "clothing", "text", "animal"], passive: true }),
  v("finden", "finde findest findet finden findet finden", "fand fandest fand fanden fandet fanden", "gefunden", { obj: ["thing", "device", "clothing", "text"] }),
  v("brauchen", "brauche brauchst braucht brauchen braucht brauchen", "brauchte brauchtest brauchte brauchten brauchtet brauchten", "gebraucht", { obj: ["thing", "device", "clothing", "furniture", "vehicle"] }),
  v("tragen", "trage trägst trägt tragen tragt tragen", "trug trugst trug trugen trugt trugen", "getragen", { obj: ["clothing"] }),
  v("waschen", "wasche wäschst wäscht waschen wascht waschen", "wusch wuschst wusch wuschen wuscht wuschen", "gewaschen", { obj: ["clothing", "vehicle"], passive: true }),
  v("kochen", "koche kochst kocht kochen kocht kochen", "kochte kochtest kochte kochten kochtet kochten", "gekocht", { obj: ["food"], passive: true }),
  v("sehen", "sehe siehst sieht sehen seht sehen", "sah sahst sah sahen saht sahen", "gesehen", { obj: ["person", "animal", "vehicle", "transit", "thing"] }),
  v("besuchen", "besuche besuchst besucht besuchen besucht besuchen", "besuchte besuchtest besuchte besuchten besuchtet besuchten", "besucht", { obj: ["person", "place"] }),
  v("fragen", "frage fragst fragt fragen fragt fragen", "fragte fragtest fragte fragten fragtet fragten", "gefragt", { obj: ["person"] }),
  v("vermissen", "vermisse vermisst vermisst vermissen vermisst vermissen", "vermisste vermisstest vermisste vermissten vermisstet vermissten", "vermisst", { obj: ["person", "animal"] }),
  v("reparieren", "repariere reparierst repariert reparieren repariert reparieren", "reparierte repariertest reparierte reparierten repariertet reparierten", "repariert", { obj: ["device", "vehicle", "furniture"], passive: true }),
  v("verkaufen", "verkaufe verkaufst verkauft verkaufen verkauft verkaufen", "verkaufte verkauftest verkaufte verkauften verkauftet verkauften", "verkauft", { obj: ["vehicle", "device", "furniture", "clothing"], passive: true }),
  v("geben", "gebe gibst gibt geben gebt geben", "gab gabst gab gaben gabt gaben", "gegeben", { obj: ["food", "drink", "thing", "text"], dat: ["person"] }),
  v("schenken", "schenke schenkst schenkt schenken schenkt schenken", "schenkte schenktest schenkte schenkten schenktet schenkten", "geschenkt", { obj: ["thing", "clothing", "text", "plant"], dat: ["person"] }),
  v("zeigen", "zeige zeigst zeigt zeigen zeigt zeigen", "zeigte zeigtest zeigte zeigten zeigtet zeigten", "gezeigt", { obj: ["text", "msg", "device", "thing"], dat: ["person"] }),
  v("bringen", "bringe bringst bringt bringen bringt bringen", "brachte brachtest brachte brachten brachtet brachten", "gebracht", { obj: ["food", "drink", "thing", "text"], dat: ["person"] }),
  v("schicken", "schicke schickst schickt schicken schickt schicken", "schickte schicktest schickte schickten schicktet schickten", "geschickt", { obj: ["msg"], dat: ["person"] }),
  v("leihen", "leihe leihst leiht leihen leiht leihen", "lieh liehst lieh liehen lieht liehen", "geliehen", { obj: ["thing", "device", "text", "clothing"], dat: ["person"] }),
];

/** Bewegungsverben (Perfekt mit sein) mit passenden Zielen */
export const MOTION: { v: Verb; goals: string[] }[] = [
  { v: v("gehen", "gehe gehst geht gehen geht gehen", "ging gingst ging gingen gingt gingen", "gegangen", {}), goals: ["ins Kino", "nach Hause", "in den Park", "zum Arzt", "in die Schule", "auf den Markt"] },
  { v: v("fahren", "fahre fährst fährt fahren fahrt fahren", "fuhr fuhrst fuhr fuhren fuhrt fuhren", "gefahren", {}), goals: ["nach Puebla", "nach Berlin", "in die Stadt", "zum Bahnhof", "ans Meer", "nach Oaxaca"] },
  { v: v("fliegen", "fliege fliegst fliegt fliegen fliegt fliegen", "flog flogst flog flogen flogt flogen", "geflogen", {}), goals: ["nach Deutschland", "nach Cancún", "nach Madrid", "nach Wien"] },
  { v: v("kommen", "komme kommst kommt kommen kommt kommen", "kam kamst kam kamen kamt kamen", "gekommen", {}), goals: ["spät nach Hause", "pünktlich zum Unterricht", "zu spät ins Büro"] },
  { v: v("laufen", "laufe läufst läuft laufen lauft laufen", "lief liefst lief liefen lieft liefen", "gelaufen", {}), goals: ["in den Park", "zum Supermarkt", "nach Hause"] },
];

export type Subject = { de: string; lower: string; p: 0 | 1 | 2 | 3 | 4 | 5; pron: string };

export const SUBJECTS: Subject[] = [
  { de: "Ich", lower: "ich", p: 0, pron: "ich" },
  { de: "Du", lower: "du", p: 1, pron: "du" },
  { de: "Er", lower: "er", p: 2, pron: "er" },
  { de: "Sie", lower: "sie", p: 2, pron: "sie" },
  { de: "Wir", lower: "wir", p: 3, pron: "wir" },
  { de: "Ihr", lower: "ihr", p: 4, pron: "ihr" },
  { de: "Monica", lower: "Monica", p: 2, pron: "sie" },
  { de: "Dominic", lower: "Dominic", p: 2, pron: "er" },
  { de: "Meine Schwester", lower: "meine Schwester", p: 2, pron: "sie" },
  { de: "Mein Bruder", lower: "mein Bruder", p: 2, pron: "er" },
  { de: "Die Kinder", lower: "die Kinder", p: 5, pron: "sie" },
  { de: "Unsere Nachbarn", lower: "unsere Nachbarn", p: 5, pron: "sie" },
];

export type Adjective = { base: string; stem: string; cats: Cat[] };
const a = (base: string, cats: Cat[], stem = base): Adjective => ({ base, stem, cats });

export const ADJECTIVES: Adjective[] = [
  a("frisch", ["food", "drink"]),
  a("lecker", ["food", "drink"]),
  a("warm", ["food", "drink", "clothing"]),
  a("kalt", ["food", "drink"]),
  a("groß", ["animal", "furniture", "place", "thing", "vehicle", "transit"]),
  a("klein", ["animal", "furniture", "place", "thing", "vehicle", "transit", "device"]),
  a("alt", ["furniture", "thing", "vehicle", "transit", "clothing", "device", "text", "animal"]),
  a("neu", ["furniture", "thing", "vehicle", "transit", "clothing", "device", "text"]),
  a("schön", ["place", "clothing", "thing", "plant", "furniture"]),
  a("teuer", ["thing", "vehicle", "clothing", "device", "furniture"], "teur"),
  a("billig", ["thing", "vehicle", "clothing", "device", "furniture"]),
  a("rot", ["clothing", "vehicle", "transit", "thing", "plant"]),
  a("blau", ["clothing", "vehicle", "transit", "thing"]),
  a("schwarz", ["clothing", "vehicle", "thing", "animal", "device"]),
  a("weiß", ["clothing", "vehicle", "transit", "thing", "animal"]),
  a("bequem", ["furniture", "clothing"]),
  a("spannend", ["text"]),
  a("langweilig", ["text"]),
  a("freundlich", ["person", "animal"]),
  a("nett", ["person"]),
  a("müde", ["person", "animal"]),
  a("dunkel", ["place", "clothing", "furniture"], "dunkl"),
  a("ruhig", ["place", "person", "animal"]),
  a("schnell", ["vehicle", "transit", "device", "animal"]),
  a("süß", ["food", "animal"]),
];

export const PREPS = ["auf", "unter", "neben", "hinter", "vor"] as const;
