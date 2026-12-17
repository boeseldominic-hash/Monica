/** Milly als SVG (viewBox 0 0 224 180), Posen und Accessoires, ohne Client-Code. */
export type DogMood = "idle" | "happy" | "sleep" | "sad";
export type DogPose = "stand" | "sit" | "lie" | "beg";
export type DogProp = "none" | "glasses" | "cap" | "headphones";

const G = "#8e93a8"; // Fell
const D = "#5b6075"; // Sattel, Ohr, Schwanz
const L = "#eef0f5"; // Bart, Beine
const F = "#cfd3df"; // ferne Beine
const INK = "#1c1b3a";

function Head({ mood, prop, dx = 0, dy = 0, lying = false, still = false, bigCap = false }: { mood: DogMood; prop: DogProp; dx?: number; dy?: number; lying?: boolean; still?: boolean; bigCap?: boolean }) {
  const beard = lying
    ? "M182 48 C192 48 206 50 216 52 C218 60 214 70 208 76 L206 80 L201 76 L197 82 L193 77 L188 82 L185 76 L179 80 L178 74 C172 70 172 54 182 48 Z"
    : "M182 48 C192 48 206 50 216 52 C218 60 214 70 208 76 L206 84 L201 78 L197 88 L193 79 L188 87 L185 78 L179 83 L178 74 C172 70 172 54 182 48 Z";
  return (
    <g transform={dx || dy ? `translate(${dx} ${dy})` : undefined}>
      <g className={lying || still ? "" : "milly-head"}>
        <path d="M142 38 C142 20 154 10 170 10 C184 10 192 18 194 28 L210 32 C217 34 218 48 212 52 L196 56 C192 66 182 70 170 70 C154 70 142 56 142 38 Z" fill={G} />
        <path className="milly-ear" d="M148 18 C146 8 154 2 162 4 C170 6 172 16 168 26 L160 34 C154 30 150 26 148 18 Z" fill={D} />
        <path d={beard} fill={L} />
        <ellipse cx="214" cy="43" rx="6" ry="5" fill={INK} />
        <path d="M166 30 L170 24 L174 28 L178 21 L182 27 L187 21 L190 27 L196 23 L198 31 C190 30 180 32 170 36 Z" fill={L} />
        {mood === "sleep" ? (
          <path d="M177 41 Q182 45 187 41" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        ) : mood === "happy" ? (
          <path d="M177 42 Q182 35 187 42" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        ) : (
          <g className="dog-eyes">
            <circle cx="182" cy="39" r="4" fill={INK} />
            <circle cx="183.4" cy="37.6" r="1.3" fill="#fff" />
          </g>
        )}
        <circle cx="170" cy="52" r="5" fill="#ff8fab" opacity=".55" />
        {!lying && (
          <g className="milly-sadface">
            <path d="M174 31 C179 33 184 32 190 27" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path className="milly-tear" d="M184 47 C181 52 181 56 184 57 C187 56 187 52 184 47 Z" fill="#6fc3ff" />
          </g>
        )}
        {prop === "glasses" && (
          <g>
            <circle cx="182" cy="40" r="8.5" fill="none" stroke={INK} strokeWidth="2.5" />
            <path d="M190 40 L206 38 M174 39 L160 36" stroke={INK} strokeWidth="2.5" />
          </g>
        )}
        {prop === "cap" && (
          <g transform={bigCap ? "translate(170 6) scale(1.4) translate(-172 -14)" : undefined}>
            <path d="M146 12 L172 2 L198 12 L172 22 Z" fill={INK} />
            <path d="M156 15 L156 24 C164 30 182 30 188 24 L188 15 L172 21 Z" fill={INK} />
            <g className="milly-tassel">
              <path d="M172 12 L196 16 L196 30" stroke={bigCap ? "#e2604a" : "#ffd25e"} strokeWidth="2" fill="none" />
              <circle cx="196" cy="31" r="3" fill={bigCap ? "#e2604a" : "#ffd25e"} />
            </g>
          </g>
        )}
        {prop === "headphones" && (
          <g>
            <path d="M150 30 C150 2 196 0 196 24" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
            <rect x="143" y="24" width="14" height="22" rx="7" fill="#ffd25e" />
          </g>
        )}
        {(prop === "none" || prop === "glasses") && (
          <g transform="translate(166 8) rotate(-10)">
            <path d="M0 0 L-14 -9 C-18 -4 -18 4 -14 9 Z" fill="#ff8fab" />
            <path d="M0 0 L14 -9 C18 -4 18 4 14 9 Z" fill="#ff8fab" />
            <circle r="4.5" fill="#ff5d8a" />
          </g>
        )}
      </g>
    </g>
  );
}

const Collar = ({ y = 0 }: { y?: number }) => (
  <g transform={y ? `translate(0 ${y})` : undefined}>
    <path d="M136 62 C142 76 152 84 166 86 L168 76 C158 74 150 68 146 56 Z" fill="#f6a08c" />
    <circle cx="163" cy="89" r="4.5" fill="#ffd25e" />
  </g>
);

export function MillyPaths({ mood = "idle", pose = "stand", prop = "none" }: { mood?: DogMood; pose?: DogPose; prop?: DogProp }) {
  const tail = mood === "sleep" ? "" : "milly-tail";
  if (pose === "lie" || mood === "sleep") {
    return (
      <>
        <ellipse cx="112" cy="170" rx="88" ry="6" fill={INK} opacity=".08" />
        <g className="milly-breathe-slow">
          <path d="M40 150 C28 146 22 136 26 128 C30 124 34 128 34 132 C36 138 40 142 46 144 Z" fill={D} />
          <path d="M36 146 C36 124 56 112 84 112 L130 112 C150 112 160 124 160 140 C160 156 150 166 130 166 L60 166 C44 166 36 158 36 146 Z" fill={G} />
          <path d="M40 134 C46 120 60 112 84 112 L130 112 C140 112 148 116 152 122 C130 120 106 124 86 124 C64 124 50 128 40 134 Z" fill={D} />
        </g>
        <rect x="58" y="156" width="40" height="11" rx="5.5" fill={L} />
        <rect x="132" y="159" width="74" height="10" rx="5" fill={F} />
        <rect x="138" y="154" width="72" height="12" rx="6" fill={L} />
        <Head mood={mood === "idle" ? "sleep" : mood} prop={prop} dx={-6} dy={82} lying />
      </>
    );
  }
  if (pose === "sit" || pose === "beg") {
    const beg = pose === "beg";
    return (
      <g className={beg ? "milly-bounce" : ""}>
        <ellipse cx="112" cy="170" rx="60" ry="6" fill={INK} opacity=".08" />
        <path className={tail} d="M66 132 C52 122 46 104 50 92 C53 86 60 88 59 95 C58 106 64 118 74 126 Z" fill={D} />
        <g className="milly-breathe">
          {/* ein durchgehender Körper mit glattem Rücken */}
          <path d={beg ? "M80 158 C62 156 56 134 64 116 C72 98 90 88 104 78 C112 70 118 64 128 62 C146 58 158 68 160 88 C162 108 154 128 140 144 C130 156 100 162 80 158 Z" : "M80 158 C62 156 56 134 64 116 C72 98 92 88 110 78 C118 70 124 62 134 58 C150 54 162 64 162 82 C164 106 158 132 150 152 C140 160 100 162 80 158 Z"} fill={G} />
          <path d={beg ? "M64 116 C72 98 90 88 104 78 C112 70 118 64 128 62 L134 72 C124 74 118 82 110 88 C96 98 80 106 68 126 C66 122 64 120 64 116 Z" : "M64 116 C72 98 92 88 110 78 C118 70 124 62 134 58 L140 68 C130 72 124 80 116 88 C100 98 82 106 68 126 C66 122 64 120 64 116 Z"} fill={D} />
        </g>
        {beg ? (
          <g className="milly-paws">
            <path d="M140 96 C150 92 166 92 172 98 C176 104 170 110 164 108 L148 108 Z" fill={L} />
            <path d="M138 114 C150 112 164 114 170 120 C172 126 166 130 160 128 L144 126 Z" fill={L} />
          </g>
        ) : (
          <>
            <path d="M128 108 C128 128 127 148 128 160 L130 164 L133 160 L136 164 L139 160 L142 164 L144 160 C144 146 146 128 147 108 Z" fill={L} />
            <path d="M146 104 C146 126 146 148 147 160 L149 164 L152 160 L155 164 L158 160 L161 164 L163 160 C163 146 163 126 162 100 Z" fill={L} />
          </>
        )}
        <rect x="74" y="156" width="46" height="10" rx="5" fill={L} />
        <Collar y={beg ? 2 : 0} />
        <Head mood={mood} prop={prop} dx={beg ? -4 : 0} dy={beg ? 2 : 0} />
      </g>
    );
  }
  return (
    <>
      <ellipse cx="112" cy="170" rx="74" ry="6" fill={INK} opacity=".08" />
      <path className={tail} d="M52 84 C42 68 40 50 46 40 C50 34 57 37 56 44 C54 56 58 68 64 78 Z" fill={D} />
      <path d="M66 112 C64 132 62 150 63 164 L76 164 C76 150 79 132 82 114 Z" fill={F} />
      <path d="M130 112 C129 132 128 150 129 164 L142 164 C142 150 144 132 146 114 Z" fill={F} />
      <g className="milly-breathe">
        <path d="M128 92 C126 70 136 48 152 40 L176 56 C170 70 162 86 156 100 Z" fill={G} />
        <path d="M50 96 C50 76 66 68 88 68 L132 68 C150 68 160 80 160 98 C160 116 148 124 130 124 L78 124 C60 124 50 114 50 96 Z" fill={G} />
        <path d="M54 86 C58 74 70 68 88 68 L130 68 C140 68 146 70 150 74 C132 76 110 82 90 80 C74 79 62 82 54 86 Z" fill={D} />
      </g>
      <path d="M78 108 C76 130 74 148 75 160 L77 164 L80 160 L83 164 L86 160 L89 164 L91 160 C91 146 94 128 97 112 Z" fill={L} />
      <path d="M140 106 C139 128 138 148 139 160 L141 164 L144 160 L147 164 L150 160 L153 164 L155 160 C155 146 157 128 159 108 Z" fill={L} />
      <path d="M84 122 L90 130 L96 123 L102 131 L108 123 L114 131 L120 123 L126 130 L132 122 Z" fill={F} />
      <Collar />
      <Head mood={mood} prop={prop} />
    </>
  );
}

/** Milly an Position x/y mit Breite w, für Illustrationen. flip spiegelt sie. */
export function MillyAt({ x, y, w, mood = "idle", pose = "stand", prop = "none", flip = false }: { x: number; y: number; w: number; mood?: DogMood; pose?: DogPose; prop?: DogProp; flip?: boolean }) {
  const h = (w * 180) / 224;
  return (
    <svg x={x} y={y} width={w} height={h} viewBox="0 0 224 180" overflow="visible">
      <g transform={flip ? "translate(224 0) scale(-1 1)" : undefined}>
        <MillyPaths mood={mood} pose={pose} prop={prop} />
      </g>
    </svg>
  );
}

/** Logo: Millys Kopf mit schwarzem Doktorhut, ohne Animation. */
export function MillyLogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="136 -14 88 98" className={className} aria-hidden="true">
      <Head mood="idle" prop="cap" still bigCap />
      <path d="M150 64 C156 74 166 80 178 82 L180 74 C170 72 162 68 156 60 Z" fill="#f6a08c" />
    </svg>
  );
}
