import { notFound } from "next/navigation";

// Unbekannte Adressen unter /es, /de, /en zeigen die eigene 404-Seite (not-found.tsx)
export default function CatchAll() {
  notFound();
}
