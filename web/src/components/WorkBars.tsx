import { motion } from "framer-motion";
import type { SafetyEvent } from "../core/banker";

/** The old "How the check works" diagram: one row per finished process, Work as bars (blue = before, green = returned). */
export function WorkBars({ events, total, allocation, need }: { events: SafetyEvent[]; total: number[]; allocation: number[][]; need: number[][] }) {
  const init = events.find(e => e.kind === "init") as Extract<SafetyEvent, { kind: "init" }> | undefined;
  const fin = events.filter(e => e.kind === "finish") as Extract<SafetyEvent, { kind: "finish" }>[];
  const L = (j: number) => (total.length > 1 ? " " + "ABCD"[j] : "");
  const bar = (a: number, add: number, t: number, label: string, k: number) => (
    <div>
    <div className="relative h-3 rounded-full bg-line/10 overflow-hidden">
      <motion.i className="absolute inset-y-0 left-0 rounded-full" style={{ background: "rgb(var(--safe))" }} initial={{ width: 0 }} animate={{ width: `${Math.min(100, (100 * (a + add)) / t)}%` }} transition={{ duration: 0.6, delay: k * 0.12 }} />
      <motion.i className="absolute inset-y-0 left-0 rounded-full" style={{ background: "rgb(var(--acc))" }} initial={{ width: 0 }} animate={{ width: `${Math.min(100, (100 * a) / t)}%` }} transition={{ duration: 0.6, delay: k * 0.12 }} />
    </div>
    <div className="num text-[12.5px] text-dim mt-1">{label}</div>
    </div>
  );
  if (!init) return null;
  return (
    <div>
      <div className="grid grid-cols-[4.8em_minmax(0,1fr)] gap-2.5 items-center my-2">
        <b>Start</b><div className="grid gap-1">{total.map((t, j) => <div key={j}>{bar(init.work[j], 0, t, `Work${L(j)} = ${init.work[j]}`, 0)}</div>)}</div>
      </div>
      {fin.map((f, k) => (
        <div key={f.i} className="grid grid-cols-[4.8em_minmax(0,1fr)] gap-2.5 items-center my-2">
          <b>P{f.i + 1} done</b>
          <div className="grid gap-1">{total.map((t, j) => <div key={j}>{bar(f.before[j], f.work[j] - f.before[j], t, `needed ${need[f.i][j]}, returns ${allocation[f.i][j]} → ${f.work[j]}`, k + 1)}</div>)}</div>
        </div>
      ))}
      <p className="note mt-2">Work starts at Available. A process can finish if its Need ≤ Work for every type; then it returns its allocation, so Work grows.</p>
    </div>
  );
}
