/**
 * Goethe-Prüfungsvorbereitung: Aufbau der Prüfungen und Aufgaben zum Schreiben und Sprechen.
 * Eigene Aufgaben im Stil der Prüfung, keine Originalaufgaben des Goethe-Instituts.
 * Zeiten: Summen geprüft gegen die Prüfungsübersicht des Goethe-Instituts (PDF, Dezember 2026): schriftlich A1 65, A2 90, B1 165, B2 180, C1 190, C2 195 Min., mündlich je ca. 15.
 */
import type { L, Level } from "./grammar";
import { tx } from "./grammar-lessons";

export type ExamPart = { name: string; minutes: string; what: L };
export type WritingTask = { title: L; prompt: string; points: string[]; words: string; model: string };
export type SpeakingTask = { title: L; prompt: string; phrases: string[] };
export type GoetheLevel = { level: Level; exam: string; parts: ExamPart[]; writing: WritingTask[]; speaking: SpeakingTask[] };

const lesen = (es: string, de: string, en: string) => ({ name: "Lesen", what: tx(es, de, en) });
const hoeren = (es: string, de: string, en: string) => ({ name: "Hören", what: tx(es, de, en) });
const schreiben = (es: string, de: string, en: string) => ({ name: "Schreiben", what: tx(es, de, en) });
const sprechen = (es: string, de: string, en: string) => ({ name: "Sprechen", what: tx(es, de, en) });

export const GOETHE: GoetheLevel[] = [
  {
    level: "A1",
    exam: "Goethe-Zertifikat A1: Start Deutsch 1",
    parts: [
      { ...hoeren("Anuncios y diálogos cortos de la vida diaria.", "Kurze Ansagen und Alltagsgespräche.", "Short announcements and everyday dialogues."), minutes: "ca. 20" },
      { ...lesen("Anuncios, carteles y mensajes cortos.", "Anzeigen, Schilder und kurze Nachrichten.", "Ads, signs and short messages."), minutes: "25" },
      { ...schreiben("Rellenar un formulario y escribir un mensaje corto.", "Ein Formular ausfüllen und eine kurze Nachricht schreiben.", "Fill in a form and write a short message."), minutes: "20" },
      { ...sprechen("Presentarse, preguntar y responder, pedir algo (en grupo).", "Sich vorstellen, Fragen stellen und antworten, um etwas bitten (in der Gruppe).", "Introduce yourself, ask and answer, make requests (in a group)."), minutes: "ca. 15" },
    ],
    writing: [
      {
        title: tx("Mensaje a una amiga", "Nachricht an eine Freundin", "Message to a friend"),
        prompt: "Sie können am Samstag nicht zum Geburtstag Ihrer Freundin Lena kommen. Schreiben Sie Lena eine Nachricht.",
        points: ["Entschuldigen Sie sich.", "Warum können Sie nicht kommen?", "Machen Sie einen Vorschlag für ein Treffen."],
        words: "ca. 30 Wörter",
        model: "Liebe Lena,\nes tut mir leid, aber ich kann am Samstag nicht zu deiner Party kommen. Meine Mutter ist krank und ich fahre zu ihr nach Puebla. Hast du am Mittwoch Zeit? Dann können wir zusammen Kaffee trinken.\nViele Grüße\nAna",
      },
      {
        title: tx("Correo a la escuela de idiomas", "E-Mail an die Sprachschule", "Email to the language school"),
        prompt: "Sie möchten einen Deutschkurs machen. Schreiben Sie eine E-Mail an die Sprachschule.",
        points: ["Wann beginnt der Kurs?", "Wie viel kostet er?", "Gibt es Kurse am Abend?"],
        words: "ca. 30 Wörter",
        model: "Sehr geehrte Damen und Herren,\nich möchte einen Deutschkurs A1 machen. Wann beginnt der nächste Kurs und wie viel kostet er? Ich arbeite am Tag. Gibt es auch Kurse am Abend?\nMit freundlichen Grüßen\nCarlos Ruiz",
      },
    ],
    speaking: [
      { title: tx("Presentarse", "Sich vorstellen", "Introduce yourself"), prompt: "Stellen Sie sich vor: Name, Alter, Land, Wohnort, Sprachen, Beruf, Hobby.", phrases: ["Ich heiße …", "Ich komme aus …", "Ich wohne in …", "Ich spreche …", "Ich bin … von Beruf.", "Mein Hobby ist …"] },
      { title: tx("Preguntar con tarjetas", "Fragen mit Karten", "Questions with cards"), prompt: "Thema Essen und Trinken. Fragen Sie Ihre Partnerin oder Ihren Partner mit dem Wort auf der Karte: Frühstück, Lieblingsessen, Getränk.", phrases: ["Was isst du zum Frühstück?", "Was ist dein Lieblingsessen?", "Trinkst du gern Kaffee?"] },
      { title: tx("Pedir algo", "Um etwas bitten", "Make a request"), prompt: "Bitten Sie um etwas: ein Glas Wasser, das Fenster öffnen, einen Stift.", phrases: ["Kann ich bitte ein Glas Wasser haben?", "Können Sie bitte das Fenster öffnen?", "Hast du einen Stift für mich?"] },
    ],
  },
  {
    level: "A2",
    exam: "Goethe-Zertifikat A2",
    parts: [
      { ...lesen("Textos cortos, anuncios y correos.", "Kurze Texte, Anzeigen und E-Mails.", "Short texts, ads and emails."), minutes: "30" },
      { ...hoeren("Anuncios, conversaciones y radio.", "Ansagen, Gespräche und Radio.", "Announcements, conversations and radio."), minutes: "30" },
      { ...schreiben("Un mensaje SMS y un correo semiformal.", "Eine SMS und eine halbformelle E-Mail.", "A text message and a semi-formal email."), minutes: "30" },
      { ...sprechen("Preguntar y responder, contar algo, planear juntos.", "Fragen stellen und antworten, von sich erzählen, etwas zusammen planen.", "Ask and answer, talk about yourself, plan something together."), minutes: "ca. 15" },
    ],
    writing: [
      {
        title: tx("Invitación", "Einladung beantworten", "Reply to an invitation"),
        prompt: "Ihr Kollege Thomas lädt Sie zu seinem Abschiedsfest ein. Antworten Sie ihm.",
        points: ["Bedanken Sie sich.", "Sagen Sie, dass Sie kommen.", "Fragen Sie, was Sie mitbringen sollen."],
        words: "ca. 40 Wörter",
        model: "Lieber Thomas,\nvielen Dank für die Einladung! Ich komme sehr gern zu deinem Abschiedsfest. Es ist schade, dass du gehst. Soll ich etwas mitbringen? Ich kann einen Salat oder Getränke kaufen.\nBis Freitag!\nMaría",
      },
      {
        title: tx("Cancelar una cita", "Einen Termin absagen", "Cancel an appointment"),
        prompt: "Sie haben morgen einen Termin bei Frau Schulz (Wohnungsbesichtigung), können aber nicht kommen. Schreiben Sie eine E-Mail.",
        points: ["Entschuldigen Sie sich.", "Nennen Sie einen Grund.", "Schlagen Sie einen neuen Termin vor."],
        words: "ca. 40 Wörter",
        model: "Sehr geehrte Frau Schulz,\nleider kann ich morgen nicht zur Wohnungsbesichtigung kommen, weil ich länger arbeiten muss. Das tut mir sehr leid. Ich interessiere mich aber sehr für die Wohnung. Geht es vielleicht am Donnerstag um 18 Uhr?\nMit freundlichen Grüßen\nLuis Hernández",
      },
    ],
    speaking: [
      { title: tx("Contar de ti", "Von sich erzählen", "Talk about yourself"), prompt: "Erzählen Sie: Was machen Sie am Wochenende gern? Was haben Sie letztes Wochenende gemacht?", phrases: ["Am Wochenende … ich gern …", "Letztes Wochenende habe ich …", "Am Samstag bin ich … gefahren.", "Das hat mir gut gefallen, weil …"] },
      { title: tx("Planear juntos", "Etwas zusammen planen", "Plan something together"), prompt: "Sie möchten einer Kollegin ein Geschenk kaufen. Finden Sie zusammen einen Termin zum Einkaufen. Sie haben beide einen Kalender.", phrases: ["Hast du am Montag Zeit?", "Da kann ich leider nicht, ich muss …", "Wie wäre es mit …?", "Gut, dann treffen wir uns um …"] },
    ],
  },
  {
    level: "B1",
    exam: "Goethe-Zertifikat B1",
    parts: [
      { ...lesen("Blogs, artículos, anuncios y textos de opinión (5 partes).", "Blogs, Artikel, Anzeigen und Meinungstexte (5 Teile).", "Blogs, articles, ads and opinion texts (5 parts)."), minutes: "65" },
      { ...hoeren("Mensajes, guías, debates de radio (4 partes).", "Durchsagen, Führungen, Radiodiskussionen (4 Teile).", "Announcements, guided tours, radio discussions (4 parts)."), minutes: "40" },
      { ...schreiben("Correo personal, opinión en un foro y correo formal corto.", "Persönliche E-Mail, Meinung in einem Forum und kurze formelle E-Mail.", "Personal email, forum opinion and a short formal email."), minutes: "60" },
      { ...sprechen("Planear algo juntos, presentar un tema, responder preguntas (en pareja).", "Etwas gemeinsam planen, ein Thema präsentieren, auf Fragen reagieren (zu zweit).", "Plan something together, present a topic, react to questions (in pairs)."), minutes: "ca. 15" },
    ],
    writing: [
      {
        title: tx("Opinión en un foro", "Meinung im Forum", "Forum opinion"),
        prompt: "In einem Forum lesen Sie zum Thema: „Kinder sollten kein eigenes Smartphone haben.“ Schreiben Sie Ihre Meinung.",
        points: ["Ihre Meinung mit Begründung", "ein Beispiel aus Ihrer Erfahrung", "ein Vorschlag oder Fazit"],
        words: "ca. 80 Wörter",
        model: "Ich finde, dass Kinder unter zwölf Jahren kein eigenes Smartphone brauchen. Sie sollten lieber draußen spielen und echte Freunde treffen. Mein Neffe ist neun und hat schon ein Handy. Er sitzt jeden Tag stundenlang vor kleinen Videos und schläft schlecht. Andererseits verstehe ich die Eltern, denn mit einem Handy kann man die Kinder erreichen. Deshalb schlage ich vor: lieber ein einfaches Telefon ohne Internet und klare Regeln für die Zeit am Bildschirm.",
      },
      {
        title: tx("Correo formal a un curso", "Formelle E-Mail an die Kursleiterin", "Formal email to the course leader"),
        prompt: "Sie können nächste Woche nicht am Kurs teilnehmen. Schreiben Sie Ihrer Kursleiterin Frau Wagner.",
        points: ["Entschuldigung und Grund", "Bitte um die Unterlagen"],
        words: "ca. 40 Wörter",
        model: "Sehr geehrte Frau Wagner,\nleider kann ich nächste Woche nicht am Kurs teilnehmen, weil ich eine Dienstreise nach Monterrey habe. Könnten Sie mir bitte die Arbeitsblätter per E-Mail schicken? Dann kann ich zu Hause lernen.\nVielen Dank und freundliche Grüße\nSofía Morales",
      },
    ],
    speaking: [
      { title: tx("Presentar un tema", "Ein Thema präsentieren", "Present a topic"), prompt: "Präsentieren Sie das Thema „Leben auf dem Land oder in der Stadt?“ in fünf Schritten: Thema vorstellen, eigene Erfahrung, Situation im Heimatland, Vor- und Nachteile, Meinung und Abschluss.", phrases: ["Ich möchte über das Thema … sprechen.", "Ich habe selbst erlebt, dass …", "In Mexiko ist es so, dass …", "Ein Vorteil ist …, ein Nachteil ist …", "Meiner Meinung nach …", "Vielen Dank fürs Zuhören."] },
      { title: tx("Planear algo juntos", "Gemeinsam etwas planen", "Plan something together"), prompt: "Ein Freund aus dem Kurs zieht um. Planen Sie zusammen, wie Sie ihm helfen: Wann? Wer bringt was? Transport? Essen?", phrases: ["Was hältst du davon, wenn wir …?", "Das ist eine gute Idee, aber …", "Ich schlage vor, dass …", "Einverstanden. Dann machen wir es so."] },
    ],
  },
  {
    level: "B2",
    exam: "Goethe-Zertifikat B2",
    parts: [
      { ...lesen("Textos de prensa, opiniones y guías (5 partes).", "Pressetexte, Meinungen und Ratgeber (5 Teile).", "Press texts, opinions and guides (5 parts)."), minutes: "65" },
      { ...hoeren("Noticias, entrevistas y conferencias (4 partes).", "Nachrichten, Interviews und Vorträge (4 Teile).", "News, interviews and lectures (4 parts)."), minutes: "40" },
      { ...schreiben("Texto de opinión en un foro y mensaje formal.", "Meinungsbeitrag in einem Forum und formelle Mitteilung.", "Forum opinion piece and a formal message."), minutes: "75" },
      { ...sprechen("Presentación y discusión (en pareja).", "Vortrag halten und diskutieren (zu zweit).", "Give a talk and discuss (in pairs)."), minutes: "ca. 15" },
    ],
    writing: [
      {
        title: tx("Opinión: teletrabajo", "Forumsbeitrag: Homeoffice", "Forum post: working from home"),
        prompt: "In einem Online-Forum wird diskutiert: „Homeoffice sollte für alle Büroangestellten ein Recht sein.“ Schreiben Sie einen Beitrag.",
        points: ["Äußern Sie Ihre Meinung.", "Nennen Sie Vor- und Nachteile.", "Gehen Sie auf ein Gegenargument ein.", "Formulieren Sie ein Fazit."],
        words: "ca. 150 Wörter",
        model: "Ob Homeoffice ein Recht für alle sein sollte, wird zurzeit heftig diskutiert. Ich persönlich halte das für sinnvoll, allerdings mit Einschränkungen.\nEin großer Vorteil ist, dass man viel Zeit spart, weil der Weg zur Arbeit wegfällt. Außerdem können sich viele Menschen zu Hause besser konzentrieren. Für Familien wird es leichter, Beruf und Kinder zu verbinden.\nKritiker wenden ein, dass der Kontakt im Team leidet und neue Kollegen schlechter eingearbeitet werden. Dieses Argument nehme ich ernst. Deshalb wäre ein Modell mit zwei oder drei Bürotagen pro Woche aus meiner Sicht ideal.\nZusammenfassend bin ich der Meinung, dass Beschäftigte einen Anspruch auf Homeoffice haben sollten, solange die Arbeit es zulässt. Feste Teamtage sorgen dafür, dass die Zusammenarbeit nicht zu kurz kommt.",
      },
      {
        title: tx("Mensaje formal a la jefa", "Formelle Nachricht an die Vorgesetzte", "Formal message to the manager"),
        prompt: "Sie sollten morgen eine Präsentation halten, sind aber krank. Schreiben Sie Ihrer Vorgesetzten Frau Dr. Keller.",
        points: ["Entschuldigung und Grund", "Vorschlag, wer übernimmt oder neuer Termin", "Hinweis, wo die Unterlagen sind"],
        words: "ca. 100 Wörter",
        model: "Sehr geehrte Frau Dr. Keller,\nleider muss ich Ihnen mitteilen, dass ich morgen die Präsentation für den Kunden nicht halten kann. Ich habe hohes Fieber und war heute beim Arzt, der mich für drei Tage krankgeschrieben hat.\nMein Kollege Herr Braun kennt das Projekt gut und hat sich bereit erklärt, die Präsentation zu übernehmen. Alternativ könnten wir den Termin auf nächste Woche verschieben.\nDie Folien und Notizen finden Sie im Projektordner unter „Kunde Meyer“.\nIch bitte um Ihr Verständnis.\nMit freundlichen Grüßen\nDaniel Ortega",
      },
    ],
    speaking: [
      { title: tx("Presentación", "Vortrag", "Talk"), prompt: "Halten Sie einen kurzen Vortrag (ca. 4 Minuten) zum Thema „Sollte Plastikverpackung verboten werden?“: Situation beschreiben, Vor- und Nachteile, eigene Meinung, Abschluss.", phrases: ["In meinem Vortrag geht es um …", "Zunächst möchte ich … beschreiben.", "Dafür spricht, dass …", "Dagegen lässt sich einwenden, dass …", "Abschließend möchte ich sagen, dass …"] },
      { title: tx("Discusión", "Diskussion", "Discussion"), prompt: "Diskutieren Sie: „Soll Sport in der Schule benotet werden?“ Tauschen Sie Argumente aus und reagieren Sie auf Ihre Partnerin oder Ihren Partner.", phrases: ["Da bin ich anderer Meinung.", "Das sehe ich genauso, und außerdem …", "Ein wichtiger Punkt ist doch …", "Könnten Sie das genauer erklären?"] },
    ],
  },
  {
    level: "C1",
    exam: "Goethe-Zertifikat C1",
    parts: [
      { ...lesen("Textos largos, académicos y periodísticos.", "Längere wissenschaftliche und journalistische Texte.", "Longer academic and journalistic texts."), minutes: "70" },
      { ...hoeren("Entrevistas, conferencias y debates.", "Interviews, Vorträge und Diskussionen.", "Interviews, lectures and discussions."), minutes: "ca. 40" },
      { ...schreiben("Texto argumentativo y correo formal.", "Erörternder Text und formelle E-Mail.", "Argumentative text and formal email."), minutes: "80" },
      { ...sprechen("Presentación y debate (en pareja).", "Vortrag und Diskussion (zu zweit).", "Talk and discussion (in pairs)."), minutes: "ca. 15" },
    ],
    writing: [
      {
        title: tx("Texto argumentativo", "Erörterung: Grundeinkommen", "Essay: basic income"),
        prompt: "Schreiben Sie einen Forumsbeitrag zum Thema „Bedingungsloses Grundeinkommen: Chance oder Illusion?“",
        points: ["Wiedergabe der Diskussion", "Argumente dafür und dagegen", "eigene begründete Position", "Ausblick"],
        words: "ca. 230 Wörter",
        model: "Die Idee eines bedingungslosen Grundeinkommens wird seit Jahren kontrovers diskutiert. Jeder Bürger erhielte monatlich einen festen Betrag, unabhängig davon, ob er arbeitet.\nBefürworter betonen, dass ein solches Einkommen Existenzängste nehmen und Menschen die Freiheit geben würde, sich weiterzubilden oder ehrenamtlich tätig zu sein. Angesichts der Automatisierung, die viele Arbeitsplätze bedroht, könnte es zudem den gesellschaftlichen Zusammenhalt sichern.\nKritiker hingegen befürchten, dass die Motivation zu arbeiten sinken würde. Darüber hinaus stellt sich die Frage der Finanzierung: Ohne deutlich höhere Steuern wäre das Modell kaum umzusetzen.\nIch halte beide Seiten für nachvollziehbar, bin jedoch skeptisch, ob ein Grundeinkommen für alle der richtige Weg ist. Sinnvoller erschiene mir, bestehende Sozialleistungen zu vereinfachen und gezielt diejenigen zu unterstützen, die Hilfe benötigen. Pilotprojekte, wie sie in einigen Ländern bereits laufen, könnten hier wertvolle Erkenntnisse liefern.\nLetztlich wird die Debatte erst dann sachlich geführt werden können, wenn verlässliche Daten vorliegen.",
      },
    ],
    speaking: [
      { title: tx("Presentación", "Vortrag", "Talk"), prompt: "Halten Sie einen Vortrag (ca. 4 Minuten): „Sollten Städte Autos aus der Innenstadt verbannen?“ Strukturieren Sie mit Einleitung, Argumenten, Beispielen und Schluss.", phrases: ["Ich möchte zunächst auf … eingehen.", "Ein zentrales Argument ist …", "Dies lässt sich am Beispiel … verdeutlichen.", "Nicht zu unterschätzen ist …", "Zusammenfassend lässt sich festhalten, dass …"] },
    ],
  },
  {
    level: "C2",
    exam: "Goethe-Zertifikat C2: Großes Deutsches Sprachdiplom",
    parts: [
      { ...lesen("Textos complejos de distintos ámbitos.", "Komplexe Texte aus verschiedenen Bereichen.", "Complex texts from various fields."), minutes: "80" },
      { ...hoeren("Conferencias, entrevistas y radio.", "Vorträge, Interviews und Radiobeiträge.", "Lectures, interviews and radio features."), minutes: "ca. 35" },
      { ...schreiben("Reescribir un texto y escribir un texto argumentativo.", "Einen Text umformulieren und einen argumentativen Text verfassen.", "Rewrite a text and write an argumentative text."), minutes: "80" },
      { ...sprechen("Presentación y discusión.", "Vortrag und Diskussion.", "Talk and discussion."), minutes: "ca. 15" },
    ],
    writing: [
      {
        title: tx("Reformular en estilo formal", "Umformulieren in formellen Stil", "Rewrite in formal style"),
        prompt: "Formulieren Sie die Nachricht in einen formellen Brief an die Hausverwaltung um: „Hey, bei uns im Haus funktioniert seit zwei Wochen die Heizung nicht. Echt nervig! Macht da mal endlich was, sonst zahlen wir weniger Miete.“",
        points: ["formelle Anrede und Schluss", "Nominalstil, wo passend", "sachlicher Ton, klare Forderung mit Frist"],
        words: "ca. 120 Wörter",
        model: "Sehr geehrte Damen und Herren,\nhiermit möchten wir Sie darüber in Kenntnis setzen, dass die Heizungsanlage in unserem Haus seit nunmehr zwei Wochen außer Betrieb ist. Angesichts der derzeitigen Temperaturen ist dieser Zustand für die Bewohnerinnen und Bewohner nicht länger hinnehmbar.\nWir bitten Sie daher, die Reparatur umgehend zu veranlassen, spätestens jedoch bis zum Ende dieser Woche. Sollte der Mangel bis dahin nicht behoben sein, behalten wir uns vor, die Miete im gesetzlich zulässigen Rahmen zu mindern.\nFür eine kurze Rückmeldung zum weiteren Vorgehen wären wir Ihnen dankbar.\nMit freundlichen Grüßen\nDie Mieterinnen und Mieter der Gartenstraße 12",
      },
    ],
    speaking: [
      { title: tx("Presentación y discusión", "Vortrag und Diskussion", "Talk and discussion"), prompt: "Sprechen Sie ca. 5 Minuten über die These „Künstliche Intelligenz macht das Erlernen von Fremdsprachen überflüssig“ und verteidigen Sie Ihre Position anschließend gegen Einwände.", phrases: ["Auf den ersten Blick mag es scheinen, als …", "Bei genauerer Betrachtung zeigt sich jedoch …", "Dem halte ich entgegen, dass …", "Hier muss man differenzieren:", "Unterm Strich …"] },
    ],
  },
];

export function goetheFor(level: string) {
  return GOETHE.find((g) => g.level === level.toUpperCase());
}
