// Bis Cal.com eingerichtet ist, führt der Buchungsknopf zum Abschnitt "Preise".
export const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL || "#pricing";

// Eigener Buchungslink für Stunden mit Dominic (Muttersprachler).
export const nativeBookingUrl = process.env.NEXT_PUBLIC_NATIVE_BOOKING_URL || bookingUrl;
