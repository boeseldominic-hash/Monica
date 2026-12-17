/** Flache Illustrationen im Memphis-Stil mit Milly, eigene Zeichnungen. */
import { MillyAt } from "./MillyPaths";

type P = { className?: string };
const box = "block h-auto w-full";
const INK = "#1c1b3a";

export function CalendarPlan({ className = "" }: P) {
  return (
    <svg viewBox="0 0 300 240" className={`${box} ${className}`} aria-hidden>
      <g transform="rotate(-4 110 150)">
      <rect x="30" y="92" width="150" height="118" rx="8" fill="#ffffff"/>
      <rect x="30" y="92" width="150" height="24" rx="8" fill="#1c1b3a"/>
      <rect x="30" y="106" width="150" height="10" fill="#1c1b3a"/>
      <rect x="52" y="84" width="6" height="18" rx="3" fill="#ffd25e"/>
      <rect x="150" y="84" width="6" height="18" rx="3" fill="#ffd25e"/>
      <g fill="#e5e8fd">
      <rect x="40" y="126" width="22" height="16" rx="3"/><rect x="68" y="126" width="22" height="16" rx="3"/><rect x="96" y="126" width="22" height="16" rx="3"/><rect x="124" y="126" width="22" height="16" rx="3"/><rect x="152" y="126" width="20" height="16" rx="3"/>
      <rect x="40" y="148" width="22" height="16" rx="3"/><rect x="96" y="148" width="22" height="16" rx="3"/><rect x="124" y="148" width="22" height="16" rx="3"/><rect x="152" y="148" width="20" height="16" rx="3"/>
      <rect x="40" y="170" width="22" height="16" rx="3"/><rect x="68" y="170" width="22" height="16" rx="3"/><rect x="96" y="170" width="22" height="16" rx="3"/><rect x="152" y="170" width="20" height="16" rx="3"/>
      <rect x="40" y="192" width="22" height="12" rx="3"/><rect x="68" y="192" width="22" height="12" rx="3"/>
      </g>
      <rect x="68" y="148" width="22" height="16" rx="3" fill="#f6a08c"/>
      <rect x="124" y="170" width="22" height="16" rx="3" fill="#ffd25e"/>
      <rect x="96" y="192" width="22" height="12" rx="3" fill="#9aa5f6"/>
      <path d="M73 156 L78 161 L86 151" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round"/>
      </g>
      <circle cx="196" cy="60" r="26" fill="#ffffff"/>
      <circle cx="196" cy="60" r="26" fill="none" stroke="#1c1b3a" strokeWidth="4"/>
      <path d="M196 44 L196 60 L208 66" stroke="#1c1b3a" strokeWidth="4" fill="none" strokeLinecap="round"/>
      <MillyAt x={176} y={120} w={124} pose="sit" />
    </svg>
  );
}

/** Großer Laptop mit Übung auf dem Bildschirm, Milly davor. */
export function LaptopLearner({ className = "" }: P) {
  return (
    <svg viewBox="0 0 300 240" className={`${box} ${className}`} aria-hidden>
      <g transform="translate(300 18) scale(0.86) translate(-300 0)">
      <rect x="70" y="30" width="200" height="132" rx="10" fill={INK} />
      <rect x="80" y="40" width="180" height="112" rx="5" fill="#ffffff" />
      <rect x="92" y="52" width="60" height="7" rx="3.5" fill="#e5e8fd" />
      <rect x="92" y="66" width="120" height="9" rx="4.5" fill={INK} opacity=".85" />
      <rect x="92" y="81" width="86" height="9" rx="4.5" fill={INK} opacity=".85" />
      <rect x="92" y="102" width="44" height="22" rx="11" fill="#d6f4f0" />
      <rect x="142" y="102" width="44" height="22" rx="11" fill="#33c6b6" />
      <rect x="192" y="102" width="44" height="22" rx="11" fill="#fde4dd" />
      <path d="M156 113 L162 119 L172 107" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="92" y="136" width="156" height="6" rx="3" fill="#e5e8fd" />
      <rect x="92" y="136" width="96" height="6" rx="3" fill="#ffd25e" />
      <path d="M52 162 L288 162 L300 176 L40 176 Z" fill={INK} />
      <rect x="146" y="166" width="48" height="4" rx="2" fill="#5b5a76" />
      <g transform="translate(250 22) rotate(12)">
        <path d="M0 -14 L4 -4 L15 -4 L6 3 L9 14 L0 7 L-9 14 L-6 3 L-15 -4 L-4 -4 Z" fill="#ffd25e" />
      </g>
      </g>
      <MillyAt x={-4} y={126} w={130} pose="sit" prop="glasses" />
    </svg>
  );
}

/** Videostunde: Laptop mit Sprechblasen, Milly winkt mit dem Schwanz. */
export function VideoCall({ className = "" }: P) {
  return (
    <svg viewBox="0 0 300 240" className={`${box} ${className}`} aria-hidden>
      <rect x="40" y="34" width="190" height="124" rx="10" fill={INK} />
      <rect x="50" y="44" width="170" height="104" rx="5" fill="#fde4dd" />
      <circle cx="135" cy="86" r="22" fill="#ffd25e" />
      <path d="M100 148 C104 122 118 112 135 112 C152 112 166 122 170 148 Z" fill="#ffd25e" />
      <circle cx="135" cy="86" r="22" fill="none" stroke="#fff" strokeWidth="4" />
      <rect x="196" y="52" width="16" height="11" rx="3" fill="#33c6b6" />
      <path d="M212 55 L218 52 L218 63 L212 60 Z" fill="#33c6b6" />
      <path d="M26 158 L244 158 L256 172 L14 172 Z" fill={INK} />
      <g transform="rotate(-6 70 24)">
        <rect x="14" y="6" width="70" height="30" rx="15" fill="#ffffff" />
        <path d="M30 34 L26 46 L42 35 Z" fill="#ffffff" />
        <text x="49" y="26" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>¡Hola!</text>
      </g>
      <g transform="rotate(5 220 20)">
        <rect x="188" y="2" width="74" height="30" rx="15" fill={INK} />
        <path d="M244 30 L252 42 L236 31 Z" fill={INK} />
        <text x="225" y="22" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">Hallo!</text>
      </g>
      <MillyAt x={176} y={114} w={130} mood="happy" pose="beg" prop="headphones" />
    </svg>
  );
}

export function Rocket({ className = "" }: P) {
  return (
    <svg viewBox="0 0 120 100" className={`${box} ${className}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <path d="M14 66 C30 34 64 16 104 12 C100 52 80 84 48 98 Z" />
      <circle cx="70" cy="44" r="9" />
      <path d="M30 62 L12 58 L26 42 L44 44" />
      <path d="M52 82 L56 100 L72 86 L70 68" />
      <path d="M24 80 C16 84 10 92 8 100 C16 98 24 92 28 84" />
    </svg>
  );
}
