/** Die Zusatzmodule der Lernplattform. Texte (Titel, Beschreibung) stehen in messages/*.json unter modules.items. */
import type { ModuleKey } from "@/lib/auth";
import type { ModuleTrack } from "@/lib/exercises/types";

export type ProModule = { slug: "medizin" | "technik" | "recht"; key: Exclude<ModuleKey, "goethe">; track: ModuleTrack; index: number };

export const PRO_MODULES: ProModule[] = [
  { slug: "medizin", key: "med", track: "MED", index: 0 },
  { slug: "technik", key: "tech", track: "TECH", index: 1 },
  { slug: "recht", key: "jur", track: "JUR", index: 2 },
];

export const MODULE_SLUGS = [...PRO_MODULES.map((m) => m.slug), "goethe"] as const;
