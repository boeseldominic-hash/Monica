import { Fragment } from "react";

const STYLES: Record<string, string> = {
  m: "bg-sky-soft text-[#2c47c9] border-sky",
  f: "bg-coral-soft text-[#c23a1a] border-coral",
  n: "bg-mint-soft text-[#137a62] border-mint",
  p: "bg-[#ece6ff] text-[#5b3fc4] border-lilac",
  v: "bg-sun-soft text-[#8a5a00] border-sun",
};

/** Zeigt deutschen Text mit farbigen Markierungen wie [m:der] oder lern[v:e]. */
export function Marked({ text }: { text: string }) {
  const parts = text.split(/(\[[mfnpv]:[^\]]+\])/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[([mfnpv]):([^\]]+)\]$/);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        return (
          <mark key={i} className={`rounded-md border-b-2 px-0.5 font-bold ${STYLES[m[1]]}`}>
            {m[2]}
          </mark>
        );
      })}
    </>
  );
}

export const LEGEND = ["m", "f", "n", "p", "v"] as const;
export function legendClass(k: string) {
  return STYLES[k];
}
