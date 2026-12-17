import SYN from "@/content/synonyme.json";
import VOCAB from "@/content/pool/vokabeln.json";

/**
 * Synonyme für den Vokabeltrainer: Ein anderes deutsches Wort zählt als richtig,
 * wenn es in src/content/synonyme.json in derselben Gruppe steht oder im Wortschatz
 * A1–C2 dieselbe Übersetzung hat (z. B. el certificado → das Zeugnis, das Zertifikat).
 */
const strip = (s: string) =>
  s.trim().toLowerCase().replace(/^(el|la|los|las|un|una|the|a|an|to)\s+/, "").replace(/[.,!?¿¡;:()]/g, "").replace(/\s+/g, " ");

let byTr: Map<string, Set<string>> | null = null;
function trIndex() {
  if (byTr) return byTr;
  byTr = new Map();
  for (const list of Object.values(VOCAB as Record<string, string[][]>))
    for (const [de, es, en] of list)
      for (const tr of [es, en]) {
        if (!tr) continue;
        const k = strip(tr);
        if (!byTr.has(k)) byTr.set(k, new Set());
        byTr.get(k)!.add(de);
      }
  return byTr;
}

/** Andere deutsche Wörter, die für dieses Wort mit dieser Übersetzung auch passen. */
export function synonymsFor(de: string, tr: string): string[] {
  const out = new Set<string>();
  const low = de.trim().toLowerCase();
  for (const g of SYN as string[][]) if (g.some((w) => w.toLowerCase() === low)) g.forEach((w) => out.add(w));
  trIndex().get(strip(tr))?.forEach((w) => out.add(w));
  out.forEach((w) => { if (w.toLowerCase() === low) out.delete(w); });
  return [...out];
}
