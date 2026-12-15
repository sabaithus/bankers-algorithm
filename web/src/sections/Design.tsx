import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { Reveal, SectionHead } from "../components/Reveal";
import { SafetyPlayer } from "../components/SafetyPlayer";
import { PRESETS, derive } from "../core/banker";

const S = PRESETS.safe.state;
const TERMS = [["max(Pi)", "maximum need, declared first", "maximum[i][j]"], ["loan(Pi)", "current loan", "allocation[i][j]"], ["claim(Pi)", "max − loan", "need[i][j]"], ["a", "t − sum of loans", "available[j]"]];
const FLOW: [string, string, string, string][] = [["1", "Request ≤ Need?", "no → ERROR", "bad"], ["2", "Request ≤ Available?", "no → WAIT", "warn"], ["3", "Give it for a moment, run is_safe()", "", "acc"], ["4", "Safe → GRANTED  ·  Unsafe → undo, DENIED", "", "safe"]];

function Matrix({ title, data, tone, anim }: { title: string; data: number[][]; tone: string; anim?: (i: number, j: number) => object }) {
  return (
    <div>
      <div className="text-[13px] text-dim mb-2 text-center font-semibold">{title}</div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${data[0].length}, minmax(0,1fr))` }}>
        {data.map((row, i) => row.map((v, j) => (
          <motion.div key={`${i}-${j}`} {...(anim ? anim(i, j) : {})} className="num w-12 h-11 grid place-items-center rounded-lg text-[17px] font-bold"
            style={{ background: `rgb(var(--${tone}) / .14)`, color: `rgb(var(--${tone}))`, border: `1px solid rgb(var(--${tone}) / .35)` }}>{v}</motion.div>
        )))}
      </div>
    </div>
  );
}

export function Design() {
  const [run, setRun] = useState(0);
  const reduce = useReducedMotion();
  const d = derive(S);
  const vp = { once: true, margin: "-60px" };
  return (
    <section id="design" className="band">
      <div className="wrap">
        <SectionHead title="Design: terms and request decision" who={["Yerassyl"]}>
          We keep the names from Lecture 7. One column per resource type: the lecture uses one type, the project needs several.
        </SectionHead>
        <div className="grid lg:grid-cols-2 gap-6">
          <Reveal>
            <div className="scroll-x"><table className="t">
              <thead><tr><th>Lecture 7</th><th>Meaning</th><th>Array in banker.c</th></tr></thead>
              <tbody>{TERMS.map(r => <tr key={r[0]}><td className="num font-bold">{r[0]}</td><td>{r[1]}</td><td className="num text-acc font-semibold">{r[2]}</td></tr>)}</tbody>
            </table></div>
          </Reveal>
          <div className="grid gap-2.5">
            {FLOW.map(([n, t, out, c], i) => (
              <Reveal key={n} delay={i * 0.1}>
                <div className="card flex items-center gap-3 py-3">
                  <span className="w-8 h-8 rounded-full grid place-items-center text-bg font-bold shrink-0 border-[1.5px] border-edge" style={{ background: `rgb(var(--${c}))` }}>{n}</span>
                  <b className="flex-1">{t}</b>
                  {out && <b className="text-[14px]" style={{ color: `rgb(var(--${c}))` }}>{out}</b>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <h3 className="mt-8">Need = Max − Allocation</h3>
        <p>Every process declares its maximum need in advance. <b>Need</b> is what it may still ask for. Example: Figure 7.6 plus a second resource type, t = (12, 6).</p>
        <Reveal>
          <div key={run} className="card p-6 md:p-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-6">
            <div className="hidden sm:grid gap-1.5 pt-7">{S.maximum.map((_, i) => <div key={i} className="h-11 grid place-items-center num text-dim">P{i + 1}</div>)}</div>
            <Matrix title="Max" data={S.maximum} tone="acc" />
            <span className="text-3xl text-dim">−</span>
            <Matrix title="Allocation" data={S.allocation} tone="vio"
              anim={(i, j) => reduce ? {} : { initial: { x: 0, opacity: 1 }, whileInView: { x: [0, -90, -90, 0], opacity: [1, 0.9, 0, 1] }, viewport: vp, transition: { duration: 2.2, delay: 0.25 + (i * 2 + j) * 0.12, times: [0, 0.45, 0.6, 1] } }} />
            <span className="text-3xl text-dim">=</span>
            <Matrix title="Need" data={d.need} tone="safe"
              anim={(i, j) => reduce ? {} : { initial: { scale: 0.4, opacity: 0 }, whileInView: { scale: 1, opacity: 1 }, viewport: vp, transition: { type: "spring", delay: 1.2 + (i * 2 + j) * 0.12 } }} />
            <div className="w-full flex flex-wrap items-center justify-center gap-4 text-[14px] text-dim">
              <span>Available = Total − all allocations = <b className="num">({S.total.join(", ")}) − ({S.total.map((t, j) => t - d.available[j]).join(", ")}) = ({d.available.join(", ")})</b></span>
              <button className="btn" onClick={() => setRun(r => r + 1)}><RotateCcw size={15} /> Replay</button>
            </div>
          </div>
        </Reveal>

        <h3 className="mt-8">Safety algorithm, step by step</h3>
        <p>Start with <b>work = available</b>. Find a process whose need fits into work, let it finish and add its loan back. If everyone finishes, the state is safe. Press Play; the line of <span className="num">is_safe()</span> that runs is highlighted.</p>
        <Reveal><SafetyPlayer state={S} /></Reveal>
      </div>
    </section>
  );
}
