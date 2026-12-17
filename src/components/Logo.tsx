export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-display text-lg font-bold leading-none">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-coral font-display text-base font-bold text-white">
        D
      </span>
      <span className={`${light ? "text-cream" : "hidden sm:inline"}`}>
        Deutsch <span className="text-salmon-deep">con</span> Monica
      </span>
    </span>
  );
}
