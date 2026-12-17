import { Marked } from "@/components/Marked";

// Renders a grammar "what" explanation. Lines starting with "1. ", "2. " …
// become a numbered list; the part before the first ":" is shown bold.
export function WhatText({ text }: { text: string }) {
  const lines = text.split("\n").map((s) => s.trim()).filter(Boolean);
  const blocks: ({ kind: "p"; text: string } | { kind: "ol"; items: string[] })[] = [];
  for (const line of lines) {
    const m = line.match(/^\d+\.\s+(.*)$/);
    if (m) {
      const last = blocks[blocks.length - 1];
      if (last && last.kind === "ol") last.items.push(m[1]);
      else blocks.push({ kind: "ol", items: [m[1]] });
    } else blocks.push({ kind: "p", text: line });
  }
  return (
    <div className="mt-2 space-y-3 text-lg leading-relaxed" data-what>
      {blocks.map((b, i) =>
        b.kind === "p" ? (
          <p key={i}><Marked text={b.text} /></p>
        ) : (
          <ol key={i} className="space-y-2">
            {b.items.map((item, j) => {
              const c = item.indexOf(":");
              return (
                <li key={j} className="flex gap-3">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-ink/10 bg-sun font-display text-base font-bold">{j + 1}</span>
                  <span>
                    {c > 0 ? (
                      <>
                        <strong><Marked text={item.slice(0, c)} /></strong>
                        <Marked text={item.slice(c)} />
                      </>
                    ) : (
                      <Marked text={item} />
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        ),
      )}
    </div>
  );
}
