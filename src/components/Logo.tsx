import { MillyLogoMark } from "./MillyPaths";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 leading-none">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-sun">
        <MillyLogoMark className="h-9 w-9" />
      </span>
      <span className={`font-script text-[1.65rem] font-bold tracking-normal ${light ? "text-cream" : "hidden sm:inline"}`}>
        Deutsch <span className="text-salmon-deep">con</span> Monica
      </span>
    </span>
  );
}
