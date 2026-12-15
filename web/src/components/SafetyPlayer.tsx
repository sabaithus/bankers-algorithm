import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Check, X } from "lucide-react";
import { derive, isSafe, type BankState, type SafetyEvent } from "../core/banker";
import { useInterval } from "../hooks/useInterval";
import { L } from "../lib/store";

const CODE = [
  "work = available;  finish[i] = false for all i",
  "while (count < n) {",
  "  for each i with finish[i] == false:",
  "    if (need[i] <= work)            // every type",
  "      work = work + allocation[i]   // Pi gives it back",
  "      finish[i] = true;  add Pi to the safe order",
  "  if (no process found) return UNSAFE;",
  "}",
  "return SAFE;",
];
function lineOf(e: SafetyEvent | undefined): number[] {
  if (!e) return [];
  switch (e.kind) {
    case "init": return [0];
    case "check": return [2, 3];
    case "finish": return [4, 5];
    case "pass": return e.found ? [1] : [6];
    case "result": return e.safe ? [8] : [6];
  }
}

/** Step-by-step safety check with pseudocode highlighted in sync. */
export function SafetyPlayer({ state, autoPlay = false, compact = false }: { state: BankState; autoPlay?: boolean; compact?: boolean }) {
  const d = useMemo(() => derive(state), [state]);
  const res = useMemo(() => isSafe(state, d), [state, d]);
  const ev = res.events;
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [speed, setSpeed] = useState(1.4);
  useEffect(() => { setIdx(0); }, [state]);
  useInterval(() => setIdx(i => { if (i >= ev.length - 1) { setPlaying(false); return i; } return i + 1; }), playing ? 900 / speed : null);

  const cur = ev[idx];
  const upto = ev.slice(0, idx + 1);
  const order = [...upto].reverse().find(e => e.kind === "finish") as Extract<SafetyEvent, { kind: "finish" }> | undefined;
  const finished = new Set(order?.order ?? []);
  const lastW = [...upto].reverse().find(e => "work" in e) as { work: number[] } | undefined;
  const work = lastW ? lastW.work : d.available;
  const checking = cur?.kind === "check" ? cur : null;
  const lines = lineOf(cur);
  const result = cur?.kind === "result" ? cur : null;
  const m = d.m;

  return (
    <div className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-5">
      <div className="card p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="text-[13px] text-dim">Work vector</div>
            <div className="flex gap-2 mt-1">
              {work.map((w, j) => (
                <div key={j} className="rounded-xl border-[1.5px] border-edge bg-bg2 px-3 py-1.5 num text-[20px] font-bold flex items-baseline gap-1.5">
                  <span className="text-[12px] text-dim font-sans">{L(j, m) || "a"}</span>
                  <AnimatePresence mode="popLayout"><motion.span key={w} initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 14, opacity: 0 }}>{w}</motion.span></AnimatePresence>
                </div>
              ))}
            </div>
          </div>
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div key="r" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`verdict !py-2 !px-4 font-extrabold text-[22px] ${result.safe ? "v-safe" : "v-bad"}`}>
                {result.safe ? "SAFE" : "UNSAFE"}
              </motion.div>
            ) : (
              <motion.div key="s" className="text-[13px] text-dim num">step {idx + 1} / {ev.length}</motion.div>
            )}
          </AnimatePresence>
        </div>

        <LayoutGroup>
          <div className="text-[13px] text-dim mb-2">Safe sequence</div>
          <div className="min-h-[58px] rounded-2xl border border-dashed border-line/15 p-2 flex flex-wrap items-center gap-2 mb-5">
            {(order?.order ?? []).map((i, k) => (
              <div key={i} className="flex items-center gap-2">
                {k > 0 && <span className="text-dim">→</span>}
                <motion.div layoutId={`p-${i}`} className="rounded-xl px-3 py-2 num font-bold bg-safe/15 text-safe glow-safe" transition={{ type: "spring", stiffness: 300, damping: 28 }}>P{i + 1}</motion.div>
              </div>
            ))}
            {!order && <span className="text-[13px] text-dim px-2">Processes that can finish will fly here.</span>}
          </div>
          <div className={`grid gap-3 ${compact ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"}`}>
            {d.need.map((need, i) => {
              if (finished.has(i)) return <div key={i} className="rounded-2xl border border-dashed border-line/10 min-h-[92px] grid place-items-center text-[12px] text-dim">P{i + 1} done</div>;
              const on = checking?.i === i;
              const ok = on && checking!.ok;
              return (
                <motion.div key={i} layoutId={`p-${i}`} animate={on ? { scale: 1.04 } : { scale: 1 }}
                  className={`rounded-2xl p-3 bg-bg2/70 hair ${on ? (ok ? "glow-safe" : "glow-bad") : ""}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="num font-bold">P{i + 1}</span>
                    {on && (ok ? <Check size={16} className="text-safe" /> : <X size={16} className="text-bad" />)}
                  </div>
                  <div className="space-y-1">
                    {need.map((v, j) => (
                      <div key={j} className="flex items-center justify-between text-[12.5px] num">
                        <span className="text-dim">need{L(j, m) && " " + L(j, m)}</span>
                        <span className={on ? (v <= work[j] ? "text-safe" : "text-bad") : ""}>{v}{on && <span className="text-dim"> {v <= work[j] ? "≤" : ">"} {work[j]}</span>}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </LayoutGroup>

        <div className="flex flex-wrap items-center gap-2 mt-6">
          <button className="btn w-11 px-0" aria-label="Step back" onClick={() => { setPlaying(false); setIdx(i => Math.max(0, i - 1)); }} disabled={idx === 0}><SkipBack size={17} /></button>
          <button className="btn btn-acc min-w-[110px]" onClick={() => { if (idx >= ev.length - 1) setIdx(0); setPlaying(p => !p); }}>
            {playing ? <><Pause size={17} /> Pause</> : <><Play size={17} /> Play</>}
          </button>
          <button className="btn w-11 px-0" aria-label="Step forward" onClick={() => { setPlaying(false); setIdx(i => Math.min(ev.length - 1, i + 1)); }} disabled={idx >= ev.length - 1}><SkipForward size={17} /></button>
          <button className="btn w-11 px-0" aria-label="Reset" onClick={() => { setPlaying(false); setIdx(0); }}><RotateCcw size={17} /></button>
          <label className="flex items-center gap-2 text-[13px] text-dim ml-auto">Speed
            <input type="range" min={0.5} max={4} step={0.5} value={speed} onChange={e => setSpeed(+e.target.value)} className="w-28" aria-label="Speed" />
            <span className="num w-8">{speed}×</span>
          </label>
        </div>
      </div>

      <div className="card p-5 md:p-6 flex flex-col">
        <div className="text-[13px] text-dim mb-3">is_safe() — the line that runs now is highlighted</div>
        <pre data-lenis-prevent className="num text-[12.5px] leading-[1.9] scroll-x m-0"><div className="w-max min-w-full">
          {CODE.map((c, k) => {
            const on = lines.includes(k);
            const tone = on && cur?.kind === "check" && k === 3 ? (checking!.ok ? "safe" : "bad") : on && (k === 6 || (k === 8 && result)) ? (result?.safe ? "safe" : "bad") : "acc";
            return (
              <motion.div key={k} animate={{ backgroundColor: on ? `rgb(var(--${tone}) / .16)` : "rgba(0,0,0,0)" }} className="rounded-md px-2 flex gap-3 whitespace-pre">
                <span className="text-dim/60 select-none w-4 text-right">{k + 1}</span>
                <span className={on ? `text-${tone}` : "text-dim"}>{c}</span>
              </motion.div>
            );
          })}
        </div></pre>
        <div className="mt-auto pt-5 text-[14px] text-dim leading-relaxed min-h-[72px]">
          {cur?.kind === "init" && <>Start: <b className="text-ink">work = available = ({d.available.join(", ")})</b>. Nobody has finished yet.</>}
          {cur?.kind === "check" && <>Can <b className="text-ink">P{cur.i + 1}</b> finish? Need ({d.need[cur.i].join(", ")}) vs work ({cur.work.join(", ")}): <b className={cur.ok ? "text-safe" : "text-bad"}>{cur.ok ? "yes, it fits" : "no, not enough"}</b>.</>}
          {cur?.kind === "finish" && <><b className="text-ink">P{cur.i + 1}</b> finishes and returns ({state.allocation[cur.i].join(", ")}). Work grows from ({cur.before.join(", ")}) to <b className="text-safe">({cur.work.join(", ")})</b>.</>}
          {cur?.kind === "pass" && (cur.found ? <>At least one process finished in this pass, so we go round again.</> : <>Nobody could finish in this pass.</>)}
          {cur?.kind === "result" && (cur.safe ? <>Every process can finish: <b className="text-safe">safe order {cur.order.map(i => "P" + (i + 1)).join(" → ")}</b>.</> : <>No order lets every process finish: <b className="text-bad">unsafe</b>. That is not a deadlock yet, only no guarantee.</>)}
        </div>
      </div>
    </div>
  );
}
