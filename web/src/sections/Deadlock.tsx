import { useLayoutEffect, useRef } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionHead } from "../components/Reveal";

gsap.registerPlugin(ScrollTrigger);

const CH = [
  { title: "1. Mutual exclusion", text: "A resource can be used by only one process at a time." },
  { title: "2. Hold and wait", text: "A process keeps what it has while it waits for more." },
  { title: "3. No preemption", text: "Nobody can take a resource away; only its owner gives it back." },
  { title: "4. Circular wait", text: "P1 waits for P2, P2 waits for P1: a closed circle." },
  { title: "The banker’s idea", text: "Lend only while you can still pay every client back in some order. Never enter a state with no safe order." },
];

const loop = { repeat: Infinity, duration: 2.4, ease: "easeInOut" as const };

const STROKE = "rgb(var(--stroke))", TXT = "rgb(var(--ink))", DIM = "rgb(var(--dim))";

function Proc({ x, y, label, tone = "acc" }: { x: number; y: number; label: string; tone?: "acc" | "bad" | "safe" }) {
  const bad = tone === "bad";
  return (
    <g>
      <circle cx={x} cy={y} r={24} fill={bad ? "rgb(var(--bad) / .12)" : "rgb(var(--mint))"} stroke={bad ? "rgb(var(--bad))" : STROKE} strokeWidth={1.5} />
      <text x={x} y={y + 6.5} textAnchor="middle" fontSize={18} fontWeight={800} fill={bad ? "rgb(var(--bad))" : "#111"}>{label}</text>
    </g>
  );
}
function Res({ x, y, label, w = 52 }: { x: number; y: number; label: string; w?: number }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 21} width={w} height={42} rx={10} fill="rgb(var(--bg2))" stroke={STROKE} strokeWidth={1.5} />
      <text x={x} y={y + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill={TXT}>{label}</text>
    </g>
  );
}
const Cap = ({ y, children }: { y: number; children: string }) => <text x={150} y={y} textAnchor="middle" fontSize={17} fontWeight={600} fill={DIM}>{children}</text>;

function Scene({ i }: { i: number }) {
  if (i === 0) return (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <Res x={150} y={92} label="Printer" w={84} />
      <motion.g animate={{ x: [0, 52, 52, 0] }} transition={loop}><Proc x={40} y={92} label="P1" /></motion.g>
      <motion.g animate={{ x: [0, -44, -30, 0] }} transition={{ ...loop, times: [0, 0.4, 0.55, 1] }}><Proc x={260} y={92} label="P2" tone="bad" /></motion.g>
      <Cap y={170}>P1 uses it, P2 waits</Cap>
    </svg>
  );
  if (i === 1) return (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <Res x={60} y={40} label="A" /><Res x={240} y={40} label="B" />
      <Proc x={150} y={150} label="P1" />
      <line x1={133} y1={134} x2={74} y2={60} stroke={STROKE} strokeWidth={2} />
      <motion.line x1={167} y1={134} x2={226} y2={60} stroke="rgb(var(--bad))" strokeWidth={2} strokeDasharray="6 6" animate={{ strokeDashoffset: [0, -24] }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} />
      <text x={92} y={112} textAnchor="end" fontSize={17} fontWeight={700} fill={TXT}>holds</text>
      <text x={204} y={112} fontSize={17} fontWeight={700} fill="rgb(var(--bad))">waits for</text>
    </svg>
  );
  if (i === 2) return (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <Proc x={60} y={92} label="P1" />
      <motion.g animate={{ x: [0, 16, 0, 12, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}><Res x={140} y={92} label="A" /></motion.g>
      <motion.g animate={{ x: [0, 10, 0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}><Proc x={240} y={92} label="P2" tone="bad" /></motion.g>
      <motion.text x={190} y={52} textAnchor="middle" fontSize={22} fontWeight={800} fill="rgb(var(--bad))" animate={{ opacity: [0.15, 1, 0.15] }} transition={{ repeat: Infinity, duration: 1.6 }}>✕</motion.text>
      <Cap y={170}>P2 can’t take A away</Cap>
    </svg>
  );
  if (i === 3) return (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L9 5L1 9z" fill="rgb(var(--bad))" /></marker></defs>
      <Proc x={60} y={40} label="P1" tone="bad" /><Proc x={240} y={160} label="P2" tone="bad" />
      <Res x={240} y={40} label="R1" /><Res x={60} y={160} label="R2" />
      {[[84, 40, 210, 40], [240, 61, 240, 136], [216, 160, 90, 160], [60, 139, 60, 64]].map((c, k) => (
        <motion.line key={k} x1={c[0]} y1={c[1]} x2={c[2]} y2={c[3]} stroke="rgb(var(--bad))" strokeWidth={2} markerEnd="url(#ah)" strokeDasharray="7 5"
          animate={{ strokeDashoffset: [0, -24] }} transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }} />
      ))}
      <text x={150} y={106} textAnchor="middle" fontSize={17} fontWeight={800} letterSpacing=".5" fill="rgb(var(--bad))">DEADLOCK</text>
    </svg>
  );
  return (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <rect x={100} y={8} width={100} height={62} rx={12} fill="rgb(var(--mint-soft))" stroke={STROKE} strokeWidth={1.5} />
      <text x={150} y={32} textAnchor="middle" fontSize={15} fill={DIM}>bank holds</text>
      <text x={150} y={60} textAnchor="middle" fontSize={22} fontWeight={800} fill={TXT}>2 free</text>
      {[["P1", 50, "1 of 4"], ["P2", 150, "4 of 6"], ["P3", 250, "5 of 8"]].map(([l, x, sub], k) => (
        <g key={l as string}>
          <motion.line x1={150} y1={70} x2={x as number} y2={124} stroke={STROKE} strokeWidth={1.5} strokeDasharray="4 4"
            animate={{ opacity: [0.25, 1, 0.25] }} transition={{ repeat: Infinity, duration: 2.4, delay: [0.8, 0, 1.6][k] }} />
          <Proc x={x as number} y={146} label={l as string} />
          <text x={x as number} y={194} textAnchor="middle" fontSize={16} fontWeight={700} fill={DIM}>{sub as string}</text>
        </g>
      ))}
    </svg>
  );
}


export function Deadlock() {
  const grid = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!grid.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = grid.current.querySelectorAll(".dl-card");
    gsap.set(cards, { opacity: 0, y: 40 });
    const st = ScrollTrigger.batch(cards, { start: "top 88%", onEnter: b => gsap.to(b, { opacity: 1, y: 0, stagger: 0.12, duration: 0.7, ease: "power3.out" }) });
    return () => st.forEach(s => s.kill());
  }, []);
  return (
    <section id="deadlock" className="band alt">
      <div className="wrap">
        <SectionHead title="What is deadlock?" who={["Both"]}>
          Deadlock needs all four conditions at once (Lecture 7). Prevention breaks one of them; <b>avoidance</b>, our topic, allows all four but checks every request first.
        </SectionHead>
        <div ref={grid} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {CH.map((c, i) => (
            <div key={c.title} className={`dl-card card flex flex-col ${i === 4 ? "glow-acc" : ""}`}>
              <div className="aspect-[3/2] mb-3"><Scene i={i} /></div>
              <b className={i === 4 ? "text-safe" : i === 3 ? "text-bad" : ""}>{c.title}</b>
              <span className="text-[14px] text-dim mt-1">{c.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
