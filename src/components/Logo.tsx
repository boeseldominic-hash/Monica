import { MillyLogoMark } from "./MillyPaths";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-display text-lg font-bold leading-none">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-sun">
        <MillyLogoMark className="h-9 w-9" />
      </span>
      <span className={`${light ? "text-cream" : "hidden sm:inline"}`}>
        Deutsch <span className="text-salmon-deep">con</span> Monica
      </span>
    </span>
  );
}
