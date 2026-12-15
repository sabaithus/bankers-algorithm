import { motion } from "framer-motion";

const INK = "rgb(var(--stroke))", TXT = "rgb(var(--ink))", MINT = "rgb(var(--mint))", BG = "rgb(var(--bg2))";
const V = { x: 395, y: 196 };
const P = [
  { id: "P1", x: 230, y: 212 },
  { id: "P2", x: 560, y: 212 },
  { id: "P3", x: 290, y: 338 },
  { id: "P4", x: 505, y: 338 },
];
const LINKS: { p: number; label: string; t: number }[] = [
  { p: 0, label: "Request", t: 0.5 },
  { p: 1, label: "Grant", t: 0.5 },
  { p: 2, label: "Wait", t: 0.72 },
  { p: 3, label: "Deny", t: 0.72 },
];

function Pill({ x, y, text, fill = MINT }: { x: number; y: number; text: string; fill?: string }) {
  const w = text.length * 7.4 + 26;
  return (
    <g>
      <rect x={x - w / 2} y={y - 12} width={w} height={24} rx={12} fill={fill} stroke={INK} strokeWidth={1.3} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize={12.5} fontWeight={650} fill={fill === MINT ? "#111" : TXT}>{text}</text>
    </g>
  );
}

function Node({ x, y, k }: { x: number; y: number; k: number }) {
  const alloc = [18, 10, 24, 14][k], need = [12, 22, 8, 16][k];
  return (
    <g>
      <ellipse cx={x} cy={y} rx={62} ry={24} fill={BG} stroke={INK} strokeWidth={1.3} />
      <rect x={x - 16} y={y - 6 - alloc} width={13} height={alloc} fill={MINT} stroke={INK} strokeWidth={1.3} />
      <rect x={x + 3} y={y - 6 - need} width={13} height={need} fill={BG} stroke={INK} strokeWidth={1.3} strokeDasharray="3 2.5" />
      <text x={x} y={y + 15} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={TXT} className="num">P{k + 1}</text>
    </g>
  );
}

/** Line-art illustration: processes on a plate, the banker in the middle, requests travelling */
export function HeroArt() {
  return (
    <svg viewBox="40 0 660 520" className="w-full h-auto" role="img" aria-label="Processes ask the banker for resources; the banker grants, makes them wait or denies after a safety check">
      <defs>
        <pattern id="hh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill={BG} /><line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeWidth="1" /></pattern>
      </defs>
      {/* strings from above */}
      {[[255, 120], [270, 120], [395, 112], [412, 112], [535, 120], [550, 120]].map(([x, y], i) => (
        <path key={i} d={`M${x} 0 V${y - 40} C${x} ${y - 20} ${x + (x < 395 ? 10 : x > 412 ? -10 : 0)} ${y - 10} ${x + (x < 395 ? 10 : x > 412 ? -10 : 0)} ${y}`} fill="none" stroke={INK} strokeWidth={1} />
      ))}
      <Pill x={262} y={58} text="Total t = 12" />
      <Pill x={542} y={58} text="Available a" />
      <circle cx={403} cy={52} r={5} fill={MINT} stroke={INK} strokeWidth={1.2} />
      {/* plate */}
      <path d="M170 120 H600 L680 420 H90 Z" fill={BG} stroke={INK} strokeWidth={1.5} />
      <path d="M90 420 H680 V438 H90 Z" fill="url(#hh)" stroke={INK} strokeWidth={1.3} />
      {/* strings below */}
      {[170, 200, 560, 590].map((x, i) => <path key={i} d={`M${x} 438 C${x} 470 ${x + (i < 2 ? -30 : 30)} 480 ${x + (i < 2 ? -30 : 30)} 520`} fill="none" stroke={INK} strokeWidth={1} />)}
      <text x={385} y={478} textAnchor="middle" fontSize={22} fontWeight={500} letterSpacing="1" fill={TXT}>SAFETY CHECK</text>

      {/* links */}
      {P.map((p, i) => <line key={i} x1={V.x} y1={V.y} x2={p.x} y2={p.y} stroke={INK} strokeWidth={1.2} strokeDasharray="3 4" />)}
      {/* the banker */}
      <ellipse cx={V.x} cy={V.y} rx={66} ry={26} fill={BG} stroke={INK} strokeWidth={1.3} />
      <path d={`M${V.x - 26} ${V.y - 22} L${V.x} ${V.y - 40} L${V.x + 26} ${V.y - 22} Z`} fill={MINT} stroke={INK} strokeWidth={1.3} />
      {[-18, -6, 6, 18].map(dx => <rect key={dx} x={V.x + dx - 3} y={V.y - 20} width={6} height={16} fill={BG} stroke={INK} strokeWidth={1.2} />)}
      <rect x={V.x - 28} y={V.y - 4} width={56} height={5} fill={TXT} />
      <text x={V.x} y={V.y + 18} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={TXT}>Banker</text>
      {P.map((p, k) => <Node key={k} x={p.x} y={p.y} k={k} />)}
      {LINKS.map(({ p, label, t }) => <Pill key={label} x={V.x + (P[p].x - V.x) * t} y={V.y + (P[p].y - V.y) * t - 2} text={label} fill={label === "Deny" ? BG : MINT} />)}
      <Pill x={395} y={258} text="Is it safe?" fill={BG} />
      {/* travelling request */}
      <motion.circle r={6} fill={MINT} stroke={INK} strokeWidth={1.3}
        animate={{ cx: [P[0].x, V.x, P[1].x, V.x, P[2].x, V.x, P[0].x], cy: [P[0].y, V.y, P[1].y, V.y, P[2].y, V.y, P[0].y] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
      {/* coins in the vault area */}
      {[0, 1, 2].map(i => <ellipse key={i} cx={608} cy={392 - i * 9} rx={16} ry={6} fill={i === 2 ? MINT : BG} stroke={INK} strokeWidth={1.2} />)}
      <line x1={592} y1={392} x2={592} y2={374} stroke={INK} strokeWidth={1.2} /><line x1={624} y1={392} x2={624} y2={374} stroke={INK} strokeWidth={1.2} />
    </svg>
  );
}
