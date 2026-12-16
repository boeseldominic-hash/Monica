/**
 * ENTWÜRFE, keine Rechtsberatung. Vor dem Start von einer Contadora oder Anwältin in Mexiko prüfen lassen.
 * Angaben in eckigen Klammern [ ... ] müssen Monica oder Dominic ausfüllen.
 * Maßgeblich ist die spanische Fassung.
 */
export type LegalDoc = { title: string; updated: string; intro: string; sections: { h: string; p: string[] }[] };
type Loc = "es" | "de" | "en";

const RESPONSABLE = "Karla Monica Perez Cruz, Tlaxcala, Tlaxcala, México, boeseldominic@outlook.de";

export const privacy: Record<Loc, LegalDoc> = {
  es: {
    title: "Aviso de privacidad",
    updated: "Última actualización: 16 de diciembre de 2026",
    intro:
      "Este aviso explica qué datos personales recabamos en deutschconmonica.com, para qué los usamos y cómo puedes ejercer tus derechos, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.",
    sections: [
      { h: "Responsable", p: [`El responsable del tratamiento de tus datos es ${RESPONSABLE}.`] },
      {
        h: "Datos que recabamos",
        p: [
          "Datos de identificación y contacto: nombre, correo electrónico, idioma preferido y zona horaria.",
          "Datos de aprendizaje: nivel de alemán, ejercicios resueltos, puntos y progreso.",
          "Datos de reservas: fecha y hora de tus clases.",
          "Datos de pago: los procesa Stripe. Nosotros no vemos ni guardamos el número completo de tu tarjeta.",
          "No recabamos datos personales sensibles.",
        ],
      },
      {
        h: "Finalidades",
        p: [
          "Finalidades necesarias: crear y administrar tu cuenta, agendar y dar clases por Google Meet, cobrar clases y suscripciones, darte acceso a la plataforma de ejercicios y guardar tu progreso, y enviarte avisos sobre tus clases y pagos.",
          "Finalidades adicionales: enviarte novedades y ofertas. Puedes negarte en cualquier momento escribiendo a boeseldominic@outlook.de o con el enlace de cada correo.",
        ],
      },
      {
        h: "Transferencias y proveedores",
        p: [
          "Para dar el servicio usamos proveedores que tratan datos por nuestra cuenta: Stripe (pagos), Supabase (cuentas y base de datos), Vercel (alojamiento web), Cal.com y Google (calendario y videollamadas) y Anthropic (generación y corrección de ejercicios; solo recibe tus respuestas, no tu nombre ni tu correo). Algunos de estos proveedores están fuera de México.",
          "No vendemos tus datos ni los compartimos con terceros para fines publicitarios.",
        ],
      },
      {
        h: "Tus derechos ARCO",
        p: [
          "Puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su uso, así como revocar tu consentimiento. Escribe a boeseldominic@outlook.de con tu nombre, el derecho que quieres ejercer y una copia de una identificación. Te respondemos en un máximo de 20 días hábiles.",
        ],
      },
      {
        h: "Cookies",
        p: ["Usamos solo cookies necesarias para mantener tu sesión iniciada y recordar tu idioma. No usamos cookies de publicidad."],
      },
      {
        h: "Cambios a este aviso",
        p: ["Si cambiamos este aviso, publicaremos la nueva versión en esta página y te avisaremos por correo si tienes una cuenta."],
      },
    ],
  },
  de: {
    title: "Datenschutzhinweis",
    updated: "Stand: 16.12.2026",
    intro:
      "Dieser Hinweis erklärt, welche personenbezogenen Daten wir auf deutschconmonica.com erheben, wofür wir sie nutzen und wie du deine Rechte ausübst, nach dem mexikanischen Datenschutzgesetz (LFPDPPP). Rechtlich maßgeblich ist die spanische Fassung.",
    sections: [
      { h: "Verantwortliche", p: [`Verantwortlich für deine Daten ist ${RESPONSABLE}.`] },
      {
        h: "Welche Daten wir erheben",
        p: [
          "Identifikations- und Kontaktdaten: Name, E-Mail, bevorzugte Sprache und Zeitzone.",
          "Lerndaten: Deutschniveau, gelöste Übungen, Punkte und Fortschritt.",
          "Buchungsdaten: Datum und Uhrzeit deiner Stunden.",
          "Zahlungsdaten: Diese verarbeitet Stripe. Wir sehen und speichern deine vollständige Kartennummer nicht.",
          "Wir erheben keine sensiblen personenbezogenen Daten.",
        ],
      },
      {
        h: "Zwecke",
        p: [
          "Notwendige Zwecke: dein Konto anlegen und verwalten, Stunden per Google Meet planen und geben, Stunden und Abos abrechnen, dir Zugang zur Übungsplattform geben und deinen Fortschritt speichern, dich über Stunden und Zahlungen informieren.",
          "Zusätzliche Zwecke: Neuigkeiten und Angebote per E-Mail. Du kannst jederzeit widersprechen, per E-Mail an boeseldominic@outlook.de oder über den Link in jeder E-Mail.",
        ],
      },
      {
        h: "Weitergabe und Dienstleister",
        p: [
          "Für den Betrieb nutzen wir Dienstleister, die Daten in unserem Auftrag verarbeiten: Stripe (Zahlungen), Supabase (Konten und Datenbank), Vercel (Hosting), Cal.com und Google (Kalender und Videocalls) sowie Anthropic (Erstellen und Korrigieren von Übungen; erhält nur deine Antworten, nicht deinen Namen oder deine E-Mail). Einige davon sitzen außerhalb Mexikos.",
          "Wir verkaufen deine Daten nicht und geben sie nicht für Werbung an Dritte weiter.",
        ],
      },
      {
        h: "Deine Rechte (ARCO)",
        p: [
          "Du kannst Auskunft verlangen, Daten berichtigen oder löschen lassen, der Nutzung widersprechen und deine Einwilligung widerrufen. Schreib an boeseldominic@outlook.de mit deinem Namen, dem gewünschten Recht und einer Kopie eines Ausweises. Wir antworten innerhalb von höchstens 20 Werktagen.",
        ],
      },
      { h: "Cookies", p: ["Wir nutzen nur notwendige Cookies, um dich angemeldet zu halten und deine Sprache zu speichern. Keine Werbe-Cookies."] },
      { h: "Änderungen", p: ["Bei Änderungen veröffentlichen wir die neue Fassung hier und informieren dich per E-Mail, wenn du ein Konto hast."] },
    ],
  },
  en: {
    title: "Privacy notice",
    updated: "Last updated: 16 December 2026",
    intro:
      "This notice explains which personal data we collect on deutschconmonica.com, what we use it for and how you can exercise your rights, under Mexico's Federal Law on the Protection of Personal Data Held by Private Parties (LFPDPPP). The Spanish version is legally binding.",
    sections: [
      { h: "Data controller", p: [`Your data is controlled by ${RESPONSABLE}.`] },
      {
        h: "Data we collect",
        p: [
          "Identification and contact data: name, email, preferred language and time zone.",
          "Learning data: German level, completed exercises, points and progress.",
          "Booking data: date and time of your lessons.",
          "Payment data: processed by Stripe. We never see or store your full card number.",
          "We do not collect sensitive personal data.",
        ],
      },
      {
        h: "Purposes",
        p: [
          "Necessary purposes: creating and managing your account, scheduling and teaching lessons on Google Meet, charging for lessons and subscriptions, giving you access to the practice platform and saving your progress, and notifying you about lessons and payments.",
          "Additional purposes: news and offers by email. You can opt out at any time by writing to boeseldominic@outlook.de or using the link in each email.",
        ],
      },
      {
        h: "Transfers and providers",
        p: [
          "To run the service we use providers that process data on our behalf: Stripe (payments), Supabase (accounts and database), Vercel (hosting), Cal.com and Google (calendar and video calls) and Anthropic (creating and correcting exercises; it only receives your answers, not your name or email). Some of them are located outside Mexico.",
          "We do not sell your data or share it with third parties for advertising.",
        ],
      },
      {
        h: "Your ARCO rights",
        p: [
          "You can access, rectify or delete your data, object to its use and withdraw your consent. Write to boeseldominic@outlook.de with your name, the right you want to exercise and a copy of an ID. We reply within 20 business days at most.",
        ],
      },
      { h: "Cookies", p: ["We only use necessary cookies to keep you logged in and remember your language. No advertising cookies."] },
      { h: "Changes", p: ["If we change this notice, we will publish the new version here and email you if you have an account."] },
    ],
  },
};

export const terms: Record<Loc, LegalDoc> = {
  es: {
    title: "Términos y condiciones",
    updated: "Última actualización: 16 de diciembre de 2026",
    intro: `Estos términos regulan el uso de deutschconmonica.com y la contratación de clases y suscripciones con ${RESPONSABLE}. Al reservar o suscribirte los aceptas.`,
    sections: [
      {
        h: "Servicios",
        p: [
          "Clases individuales de alemán de 60 minutos por Google Meet para los niveles A1 a B1, sesiones de conversación de 60 minutos con un hablante nativo de alemán (Dominic), que no son clases ni incluyen gramática, una clase de prueba de 30 minutos, paquetes de 5 y 10 clases, una suscripción a la plataforma de ejercicios (A1 a C2) y módulos especiales de pago adicional (medicina, ingeniería, derecho y preparación Goethe).",
          "Los ejercicios se generan con ayuda de inteligencia artificial y pueden contener errores. Puedes reportarlos con el botón de cada ejercicio.",
        ],
      },
      {
        h: "Precios y pagos",
        p: [
          "Los precios están en dólares estadounidenses (USD) y se pagan por adelantado en la página a través de Stripe. Tu banco puede cobrar comisiones por conversión de moneda.",
          "Todos los precios incluyen el IVA.",
        ],
      },
      {
        h: "Reservas, cambios y cancelaciones",
        p: [
          "Puedes cambiar o cancelar una clase sin costo hasta 24 horas antes. Si cancelas más tarde o no te conectas, la clase cuenta como tomada.",
          "Si Monica tiene que cancelar, la clase se reprograma o se reembolsa, como prefieras.",
          "La clase de prueba se descuenta del precio de tu primer paquete si lo compras dentro de los 14 días siguientes.",
        ],
      },
      {
        h: "Paquetes",
        p: ["El paquete de 5 clases vence 6 meses después de la compra y el de 10 clases, 12 meses después. Mientras tengas un paquete activo, la plataforma de ejercicios está incluida."],
      },
      {
        h: "Suscripción a la plataforma",
        p: [
          "La suscripción se renueva automáticamente cada mes o cada año. Puedes cancelarla cuando quieras desde tu cuenta; el acceso sigue hasta el final del periodo pagado.",
        ],
      },
      {
        h: "Reembolsos",
        p: ["Las clases no usadas de un paquete se reembolsan a solicitud dentro de los 14 días siguientes a la compra. Los periodos de suscripción ya iniciados no se reembolsan."],
      },
      {
        h: "Uso de la plataforma",
        p: ["Tu cuenta es personal. Los materiales y ejercicios son para tu aprendizaje y no pueden copiarse ni venderse."],
      },
      {
        h: "Ley aplicable",
        p: ["Estos términos se rigen por las leyes de México. Para cualquier controversia son competentes los tribunales de Tlaxcala, Tlaxcala."],
      },
      { h: "Contacto", p: ["Para dudas o quejas escribe a boeseldominic@outlook.de."] },
    ],
  },
  de: {
    title: "Nutzungsbedingungen",
    updated: "Stand: 16.12.2026",
    intro: `Diese Bedingungen regeln die Nutzung von deutschconmonica.com und die Buchung von Stunden und Abos bei ${RESPONSABLE}. Mit einer Buchung oder einem Abo stimmst du ihnen zu. Rechtlich maßgeblich ist die spanische Fassung.`,
    sections: [
      {
        h: "Leistungen",
        p: [
          "Deutsch-Einzelstunden von 60 Minuten per Google Meet für die Niveaus A1 bis B1, Gesprächsstunden von 60 Minuten mit einem deutschen Muttersprachler (Dominic), die reine Sprechpraxis und kein Unterricht sind, eine Probestunde von 30 Minuten, Pakete mit 5 und 10 Stunden, ein Abo für die Übungsplattform (A1 bis C2) sowie kostenpflichtige Zusatzmodule (Medizin, Technik, Recht und Goethe-Vorbereitung).",
          "Übungen werden mit Hilfe künstlicher Intelligenz erzeugt und können Fehler enthalten. Du kannst sie über den Knopf bei jeder Übung melden.",
        ],
      },
      {
        h: "Preise und Zahlung",
        p: [
          "Die Preise sind in US-Dollar (USD) und werden im Voraus auf der Seite über Stripe bezahlt. Deine Bank kann Gebühren für die Währungsumrechnung verlangen.",
          "Alle Preise enthalten die mexikanische Mehrwertsteuer (IVA).",
        ],
      },
      {
        h: "Buchung, Verschieben und Absagen",
        p: [
          "Du kannst eine Stunde bis 24 Stunden vorher kostenlos verschieben oder absagen. Bei späterer Absage oder Nichterscheinen gilt die Stunde als genommen.",
          "Muss Monica absagen, wird die Stunde nach deiner Wahl verschoben oder erstattet.",
          "Die Probestunde wird auf dein erstes Paket angerechnet, wenn du es innerhalb von 14 Tagen kaufst.",
        ],
      },
      { h: "Pakete", p: ["Das 5er-Paket gilt 6 Monate, das 10er-Paket 12 Monate ab Kauf. Solange ein Paket läuft, ist die Übungsplattform inklusive."] },
      { h: "Abo der Plattform", p: ["Das Abo verlängert sich automatisch monatlich oder jährlich. Du kannst es jederzeit in deinem Konto kündigen; der Zugang bleibt bis zum Ende des bezahlten Zeitraums."] },
      { h: "Erstattungen", p: ["Nicht genutzte Stunden eines Pakets werden auf Wunsch innerhalb von 14 Tagen nach dem Kauf erstattet. Bereits begonnene Abo-Zeiträume werden nicht erstattet."] },
      { h: "Nutzung der Plattform", p: ["Dein Konto ist persönlich. Materialien und Übungen sind für dein Lernen bestimmt und dürfen nicht kopiert oder verkauft werden."] },
      { h: "Anwendbares Recht", p: ["Es gilt mexikanisches Recht. Zuständig sind die Gerichte in Tlaxcala, Tlaxcala."] },
      { h: "Kontakt", p: ["Bei Fragen oder Beschwerden schreib an boeseldominic@outlook.de."] },
    ],
  },
  en: {
    title: "Terms and conditions",
    updated: "Last updated: 16 December 2026",
    intro: `These terms govern the use of deutschconmonica.com and the purchase of lessons and subscriptions from ${RESPONSABLE}. By booking or subscribing you accept them. The Spanish version is legally binding.`,
    sections: [
      {
        h: "Services",
        p: [
          "60-minute 1:1 German lessons on Google Meet for levels A1 to B1, 60-minute conversation sessions with a native German speaker (Dominic), which are speaking practice only, not lessons, a 30-minute trial lesson, packages of 5 and 10 lessons, a subscription to the practice platform (A1 to C2), and extra paid modules (medicine, engineering, law and Goethe exam prep).",
          "Exercises are generated with the help of artificial intelligence and may contain mistakes. You can report them with the button on each exercise.",
        ],
      },
      {
        h: "Prices and payment",
        p: [
          "Prices are in US dollars (USD) and paid in advance on the site through Stripe. Your bank may charge currency conversion fees.",
          "All prices include Mexican VAT (IVA).",
        ],
      },
      {
        h: "Booking, rescheduling and cancelling",
        p: [
          "You can reschedule or cancel a lesson free of charge up to 24 hours in advance. Later cancellations or no-shows count as a lesson taken.",
          "If Monica has to cancel, the lesson is rescheduled or refunded, whichever you prefer.",
          "The trial lesson is credited towards your first package if you buy it within 14 days.",
        ],
      },
      { h: "Packages", p: ["The 5-lesson package is valid for 6 months and the 10-lesson package for 12 months from purchase. While a package is active, the practice platform is included."] },
      { h: "Platform subscription", p: ["The subscription renews automatically each month or year. You can cancel any time in your account; access continues until the end of the paid period."] },
      { h: "Refunds", p: ["Unused lessons from a package are refunded on request within 14 days of purchase. Subscription periods that have already started are not refunded."] },
      { h: "Use of the platform", p: ["Your account is personal. Materials and exercises are for your own learning and may not be copied or sold."] },
      { h: "Governing law", p: ["These terms are governed by the laws of Mexico. The courts of Tlaxcala, Tlaxcala have jurisdiction."] },
      { h: "Contact", p: ["For questions or complaints write to boeseldominic@outlook.de."] },
    ],
  },
};
