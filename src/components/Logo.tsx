export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-display text-lg font-bold leading-none">
      <span className="grid h-9 w-9 place-items-center rounded-xl border border-ink/15 bg-sun font-pixel text-base text-ink shadow-[2px_2px_0_0_var(--color-ink)]">
        D
      </span>
      <span className={`${light ? "text-cream" : "hidden sm:inline"}`}>
        Deutsch <span className="text-coral">con</span> Monica
      </span>
    </span>
  );
}
