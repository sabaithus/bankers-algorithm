import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, Pause, Play, RotateCcw, Search, SkipForward, X } from "lucide-react";
import { SectionHead, Reveal } from "../components/Reveal";
import { Select } from "../components/Select";
import { createRun, isSafe, SEEDS, type Run, type RunEvent, type Scenario } from "../core/banker";
import { GOOGLE_TASKS } from "../data/googleTasks";
import { useInterval } from "../hooks/useInterval";
import { NumInput } from "../components/NumInput";

const SC: Record<string, { label: string; sc: Scenario }> = {
  small: { label: "Small · 4 processes, 2 types, 8 units", sc: { type: "random", n: 4, m: 2, t: 8 } },
  w1: { label: "W1 · 5 processes, 3 types, 10 units", sc: { type: "random", n: 5, m: 3, t: 10 } },
  w2: { label: "W2 · 10 processes, 4 types, 12 units", sc: { type: "random", n: 10, m: 4, t: 12 } },
  real: { label: "Real Google tasks · 10 per group, machine 40%", sc: { type: "google", n: 10, load: 40 } },
};
const GROUPS = Math.floor(GOOGLE_TASKS.length / 40);
const make = (key: string, k: number, banker: boolean) => {
  const { sc } = SC[key];
  return sc.type === "google" ? createRun(sc, SEEDS.google(k), banker, GOOGLE_TASKS, k * 10, "every") : createRun(sc, SEEDS.workload(k), banker, undefined, 0, "every");
};
function findSeed(key: string, from: number) {
  const lim = SC[key].sc.type === "google" ? GROUPS : 5000;
  for (let t = 0; t < lim; t++) {
    const k = (from + t) % lim, r = make(key, k, false);
    while (!r.end && r.step < 3000) r.tick();
    if (r.end === "deadlock" && r.step >= 15 && r.step < 140) return k;
  }
  return from;
}
type Log = { id: number; e: RunEvent };
const P = (i: number) => `P${i + 1}`;

/* ---------- small pieces ---------- */

/** A vector like (2, 0, 1); each number wears its resource colour */
function Vec({ v, dim, hi }: { v: number[]; dim?: boolean; hi?: boolean[] }) {
  return (
    <span className={`num whitespace-nowrap ${dim ? "opacity-40" : ""}`}>
      ({v.map((x, j) => <span key={j}>{j > 0 && <span className="text-grey">, </span>}<b className={hi?.[j] ? "underline decoration-2 underline-offset-2 decoration-[rgb(var(--bad))]" : ""} style={{ color: hi?.[j] ? "rgb(var(--bad))" : "rgb(var(--ink))", fontWeight: 700 }}>{x}</b></span>)})
    </span>
  );
}
const Ok = ({ ok }: { ok: boolean }) => ok
  ? <span className="inline-grid place-items-center w-5 h-5 rounded-full bg-acc/15 text-acc shrink-0"><Check size={13} strokeWidth={3} /></span>
  : <span className="inline-grid place-items-center w-5 h-5 rounded-full bg-bad/15 text-bad shrink-0"><X size={13} strokeWidth={3} /></span>;

function Line({ ok, children }: { ok?: boolean; children: ReactNode }) {
  return <motion.li initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-2.5 py-1">{ok === undefined ? <span className="w-5 h-5 grid place-items-center text-grey shrink-0">•</span> : <Ok ok={ok} />}<span>{children}</span></motion.li>;
}

const Order = ({ o }: { o: number[] }) => <span className="num">{o.length ? o.map(P).join(" → ") : "—"}</span>;

/** Plain-language explanation of the last step of one allocator */
function Story({ run, banker, names }: { run: Run; banker: boolean; names: string[] }) {
  const e = run.last;
  if (!run.step) return <p className="note m-0">Press Step. Each step a random process either asks for some resources or, once it has everything it really needs, finishes and gives everything back.</p>;
  if (!e) return <p className="note m-0">Step {run.step}: the picked process had already finished, nothing happens.</p>;
  if (e.kind === "finish") return (
    <ul className="list-none p-0 m-0 text-[16.5px]">
      <Line ok>{P(e.p)} has everything it actually needs and <b>finishes</b>.</Line>
      <Line>It returns <Vec v={e.returned!} />; free is now <Vec v={run.available} />.</Line>
    </ul>
  );
  if (e.kind === "deadlock") return null;
  const q = e.request!, nb = e.needBefore!, ab = e.availBefore!;
  const c1 = q.every((v, j) => v <= nb[j]), c2 = q.every((v, j) => v <= ab[j]);
  const head = <Line>{P(e.p)} asks for <Vec v={q} /> <span className="text-grey">({names.join(", ")})</span>.</Line>;
  if (!banker) return (
    <ul className="list-none p-0 m-0 text-[16.5px]">
      {head}
      <Line ok={c2}>Is it free? <Vec v={q} /> ≤ <Vec v={ab} hi={q.map((v, j) => v > ab[j])} /> {c2 ? "yes → given at once, no other question asked." : <>no → <b className="text-warn">WAIT</b>, {P(e.p)} keeps what it holds and tries later.</>}</Line>
      {c2 && <Line ok={!e.unsafeNow}>{e.unsafeNow
        ? <>The state is now <b className="text-bad">UNSAFE</b>: no order lets every process reach its Max. A deadlock is now possible.</>
        : <>The state is still safe. Naive got lucky this time.</>}</Line>}
    </ul>
  );
  return (
    <ul className="list-none p-0 m-0 text-[16.5px]">
      {head}
      <Line ok={c1}>Check 1, Request ≤ Need: <Vec v={q} /> ≤ <Vec v={nb} /> {c1 ? "it stays within its declared Max." : <>→ <b className="text-bad">ERROR</b>.</>}</Line>
      {c1 && <Line ok={c2}>Check 2, Request ≤ Available: <Vec v={q} /> ≤ <Vec v={ab} hi={q.map((v, j) => v > ab[j])} /> {c2 ? "enough is free." : <>→ <b className="text-warn">WAIT</b>, not enough free right now.</>}</Line>}
      {c1 && c2 && (e.answer === "GRANTED"
        ? <Line ok>Check 3, pretend to give it, then run the safety algorithm: everyone can still finish in the order <Order o={(e.order ?? []).filter(i => !run.finished[i] || i === e.p)} />. <b className="text-acc">GRANTED</b>.</Line>
        : <Line ok={false}>Check 3, pretend to give it, then run the safety algorithm: <b>no order</b> lets everyone finish. Roll back, <b className="text-bad">DENIED</b>. {P(e.p)} waits even though the units are free.</Line>)}
    </ul>
  );
}

/** Why each stuck process cannot move */
function DeadlockWhy({ run, names }: { run: Run; names: string[] }) {
  const rows = run.declared.map((_, i) => i).filter(i => !run.finished[i]);
  return (
    <div className="mt-3 rounded-2xl bg-bad/10 px-4 py-3 text-[16px]">
      <div className="font-bold text-[17px] text-bad mb-1">Deadlock: who waits for what</div>
      <ul className="list-none p-0 m-0">
        {rows.map(i => {
          const want = run.realNeed[i].map((r, j) => Math.max(0, r - run.allocation[i][j]));
          const short = want.map((w, j) => w > 0 && run.available[j] === 0);
          return <li key={i} className="py-0.5">{P(i)} holds <Vec v={run.allocation[i]} />, still wants <Vec v={want} hi={short} />, but {names.filter((_, j) => short[j]).join(" and ")} {short.filter(Boolean).length > 1 ? "are" : "is"} all used up.</li>;
        })}
      </ul>
      <p className="note mt-2 mb-0">Every unfinished process holds something and waits for something another one holds. All four conditions hold, including circular wait, so nobody will ever move.</p>
    </div>
  );
}

/* ---------- one allocator ---------- */

function Panel({ run, logs, banker, names }: { run: Run; logs: Log[]; banker: boolean; names: string[] }) {
  const dead = run.end === "deadlock", done = run.end === "done";
  const s = isSafe({ total: run.total, maximum: run.maximum, allocation: run.allocation }, { n: run.n, m: run.m, need: run.need, available: run.available });
  const order = s.order.filter(i => !run.finished[i]);
  const util = run.total.reduce((a, t, j) => a + t - run.available[j], 0) / run.total.reduce((a, b) => a + b, 0);
  const act = run.last && !run.end ? run.last.p : -1;
  const tone = banker ? "acc" : "bad";
  return (
    <div className={`card !p-0 overflow-hidden transition-shadow duration-500 ${dead ? "glow-bad" : done ? "glow-safe" : ""}`}>
      {/* head */}
      <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
        <div>
          <div className="label mb-1.5">{banker ? "checks before giving" : "gives whatever is free"}</div>
          <h3 className="m-0 text-[21px]" style={{ color: `rgb(var(--${tone}))` }}>{banker ? "Banker’s algorithm" : "Naive allocator"}</h3>
        </div>
        <AnimatePresence mode="wait">
          <motion.span key={run.end + (s.safe ? "s" : "u")} initial={{ scale: 0.8, opacity: 0, rotate: 0 }} animate={{ scale: 1, opacity: 1, rotate: 0 }}
            className={`tag !text-[12.5px] border-2 ${dead ? "border-bad text-bad" : done ? "border-acc text-acc" : s.safe ? "border-acc/60 text-acc" : "border-bad/70 text-bad"}`}>
            {dead ? "Deadlock" : done ? "All finished" : s.safe ? "State safe" : "State unsafe"}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* the till: Available */}
      <div className="mx-5 rounded-2xl bg-band text-bandink px-4 py-3">
        <div className="flex items-center justify-between mb-2"><span className="label !text-bandink/70">Available (free now)</span><span className="text-[14px] serif-i opacity-80">of total <span className="num not-italic">({run.total.join(", ")})</span></span></div>
        <div className="grid gap-1.5">
          {run.total.map((t, j) => (
            <div key={j} className="grid grid-cols-[3.2rem_minmax(0,1fr)_3.6rem] items-center gap-2 text-[14px]">
              <span className="num opacity-80">{names[j]}</span>
              <div className="flex flex-wrap gap-[3px]">
                {Array.from({ length: Math.min(t, 40) }, (_, u) => (
                  <motion.span key={u} className="w-[11px] h-[11px] rounded-full" animate={{ opacity: u < Math.round((run.available[j] / t) * Math.min(t, 40)) ? 1 : 0.18, scale: u < Math.round((run.available[j] / t) * Math.min(t, 40)) ? 1 : 0.75 }}
                    style={{ background: "rgb(var(--mint))", boxShadow: "0 0 0 1.3px rgb(var(--ink))" }} />
                ))}
              </div>
              <span className="num text-right">{run.available[j]}/{t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ledger */}
      <div className="px-5 mt-4 scroll-x">
        <table className="t c !text-[15px]">
          <thead><tr><th>P</th><th>Status</th><th>Max</th><th>Allocation</th><th>Need</th></tr></thead>
          <tbody>
            {run.declared.map((mx, i) => {
              const fin = run.finished[i];
              const st = fin ? "done" : dead ? "stuck" : run.waiting[i] ? "waiting" : "running";
              const chip = { done: "bg-acc/10 text-acc", stuck: "bg-bad/15 text-bad", waiting: "bg-warn/15 text-warn", running: "bg-ink/5 text-dim" }[st];
              return (
                <motion.tr key={i} animate={{ backgroundColor: i === act ? `rgb(var(--${tone}) / .10)` : "rgb(0 0 0 / 0)" }}>
                  <td className="num font-bold">{P(i)}</td>
                  <td><span className={`tag !text-[10.5px] !px-2 ${chip}`}>{st}</span></td>
                  <td><Vec v={mx} dim={fin} /></td>
                  <td><Vec v={fin ? mx.map(() => 0) : run.allocation[i]} dim={fin} /></td>
                  <td><Vec v={fin ? mx.map(() => 0) : run.need[i]} dim={fin} /></td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-5 mt-3 text-[15px] text-dim">
        {!run.end && (s.safe
          ? <>Safe order from here: <Order o={order} /></>
          : <span className="text-bad">No safe order exists from here: some run of requests ends in deadlock.</span>)}
      </div>

      {/* what happened */}
      <div className="px-5 py-4">
        <div className="label mb-2">What just happened · step {run.step}</div>
        <Story run={run} banker={banker} names={names} />
        {dead && <DeadlockWhy run={run} names={names} />}
      </div>

      {/* kpis */}
      <div className="grid grid-cols-4 border-t border-line/10">
        {[["Step", run.step], ["Finished", `${run.done}/${run.n}`], ["In use", `${Math.round(util * 100)}%`], [banker ? "Denied" : "Went unsafe", banker ? run.denied : run.wentUnsafe ? "yes" : "no"]].map(([l, v], k) => (
          <div key={l as string} className={`px-3 py-3 ${k ? "border-l border-line/10" : ""}`}><div className="label !text-[10.5px]">{l}</div><div className="num font-bold text-[19px] mt-0.5">{v}</div></div>
        ))}
      </div>

      {/* log */}
      <div data-lenis-prevent tabIndex={0} aria-label="Event log, scroll to see all steps" className="num text-[12.5px] leading-[1.8] h-[7em] overflow-y-auto overscroll-contain px-5 py-2.5 border-t border-line/10 bg-ink/[.025]">
        {!logs.length && <div className="text-grey">Event log: every request and finish will appear here.</div>}
        <AnimatePresence initial={false}>
          {logs.map(({ id, e }) => {
            const c = e.kind === "deadlock" ? "text-bad" : e.kind === "finish" ? "text-acc" : e.answer === "GRANTED" ? "text-ink" : e.answer === "WAIT" ? "text-warn" : "text-bad";
            const t = e.kind === "deadlock" ? "nobody can move: DEADLOCK" : e.kind === "finish" ? `${P(e.p)} finishes, returns (${e.returned!.join(",")})` : `${P(e.p)} asks (${e.request!.join(",")}) → ${e.answer}`;
            return <motion.div key={id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={c}>{e.step}: {t}</motion.div>;
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- section ---------- */

const LEGEND: [string, ReactNode][] = [
  ["Max", "what a process declared it may ever hold"],
  ["Allocation", "what it holds right now"],
  ["Need", "Max − Allocation: what it may still ask for"],
  ["Available", "free units: Total − all allocations"],
  ["Safe state", "there is an order in which every process can get its whole Need and finish"],
  ["Unsafe ≠ deadlock", "unsafe only means a deadlock can happen; whether it does depends on the next requests"],
];

export function Playground() {
  const [key, setKey] = useState("small");
  const [seed, setSeed] = useState(() => findSeed("small", 0));
  const [speed, setSpeed] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [, setVersion] = useState(0);
  const runs = useRef<Run[]>([]);
  const logs = useRef<Log[][]>([[], []]);
  const idc = useRef(0);
  const count = useRef(0);
  const advance = () => {
    runs.current.forEach((r, b) => {
      let e: RunEvent | null = null, g = 0;
      while (!r.end && !e && g++ < 60) e = r.tick();
      if (e) logs.current[b] = [{ id: idc.current++, e }, ...logs.current[b]].slice(0, 400);
    });
    count.current++;
  };
  const reset = (k = key, sd = seed, replay = 0) => {
    runs.current = [make(k, sd, false), make(k, sd, true)]; logs.current = [[], []]; count.current = 0;
    for (let i = 0; i < replay; i++) advance();
    setVersion(v => v + 1);
  };
  useEffect(() => { setPlaying(false); reset(); /* eslint-disable-next-line */ }, [key, seed]);
  const step = () => { advance(); if (runs.current.every(r => r.end)) setPlaying(false); setVersion(v => v + 1); };
  const back = () => { setPlaying(false); reset(key, seed, Math.max(0, count.current - 1)); };
  useInterval(step, playing ? 1000 / speed : null);
  const over = runs.current.length > 0 && runs.current.every(r => r.end);
  const names = SC[key].sc.type === "google" ? ["Mem", "Disk"] : ["A", "B", "C", "D"].slice(0, runs.current[0]?.m ?? 2);
  return (
    <section id="playground" className="band">
      <div className="wrap">
        <SectionHead title="Playground: watch both allocators live" who={["Yerassyl"]}>
          Same processes, same requests, same random order, two different allocators. Step through it: every step is explained in words on both sides, so you see exactly where the naive allocator walks into an unsafe state and how the banker’s three checks keep out of it.
        </SectionHead>

        <Reveal>
          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-px rounded-[20px] overflow-hidden mb-5 hair bg-line/10">
            {LEGEND.map(([t, d]) => <div key={t as string} className="bg-bg2 px-4 py-3"><div className="font-bold text-[15px] text-ink">{t}</div><div className="text-[14.5px] text-dim leading-snug mt-0.5">{d}</div></div>)}
          </div>
        </Reveal>

        <Reveal>
          <div className="card p-4 md:p-5 mb-5 flex flex-wrap items-end gap-3">
            <div className="grid gap-1 text-[13px] text-dim w-full sm:w-auto">Scenario
              <Select label="Scenario" className="w-full sm:w-[22rem]" value={key} onChange={k => { setKey(k); setSeed(findSeed(k, 0)); }}
                options={Object.entries(SC).map(([k, v]) => ({ value: k, label: v.label.split(" · ")[0], hint: v.label.split(" · ")[1] }))} />
            </div>
            <label className="grid gap-1 text-[13px] text-dim">{SC[key].sc.type === "google" ? "Real group" : "Seed number k"}
              <NumInput min={0} max={SC[key].sc.type === "google" ? GROUPS - 1 : 999999} className="field w-24 num" aria-label="Seed" value={seed} onChange={setSeed} />
            </label>
            <label className="grid gap-1 text-[13px] text-dim">Speed · {speed} steps/s
              <input type="range" min={1} max={20} value={speed} onChange={e => setSpeed(+e.target.value)} className="w-32 h-10" />
            </label>
            <div className="flex flex-wrap gap-2 w-full">
              <button className="btn" disabled={count.current === 0} onClick={back} aria-label="Step back"><ChevronLeft size={16} /> Back</button>
              <button className="btn btn-acc min-w-[104px]" disabled={over} onClick={() => setPlaying(p => !p)}>{playing ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Play</>}</button>
              <button className="btn" disabled={over} onClick={() => { setPlaying(false); step(); }}><SkipForward size={16} /> Step</button>
              <button className="btn" onClick={() => { setPlaying(false); reset(); }}><RotateCcw size={16} /> Restart</button>
              <button className="btn" onClick={() => setSeed(findSeed(key, seed + 1))}><Search size={16} /> Find a deadlock</button>
            </div>
            <p className="w-full text-[12.5px] text-grey m-0 num">{SC[key].sc.type === "google" ? `Real tasks ${seed * 10 + 1}–${seed * 10 + 10} from the Google trace (memory, disk) · seed 5000 + 7919 × ${seed}` : `seed = 1000 + 7919 × ${seed} = ${SEEDS.workload(seed)} (same formula as banker.c)`}</p>
          </div>
        </Reveal>

        {runs.current.length > 0 && (
          <div className="grid lg:grid-cols-2 gap-5 items-start">
            <Panel run={runs.current[0]} logs={logs.current[0]} banker={false} names={names} />
            <Panel run={runs.current[1]} logs={logs.current[1]} banker names={names} />
          </div>
        )}

        {over && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card mt-5 text-[17px]">
            <div className="font-bold text-[20px] mb-1">What this run shows</div>
            <p className="m-0 max-w-none">
              The naive allocator {runs.current[0].end === "deadlock" ? <>ended in a <b className="text-bad">deadlock</b> at step {runs.current[0].step}</> : <>finished in {runs.current[0].step} steps</>}
              {runs.current[0].wentUnsafe ? ", after it had let the system into an unsafe state" : ""}. The banker {runs.current[1].end === "done" ? <>finished everyone in {runs.current[1].step} steps</> : <>stopped at step {runs.current[1].step}</>} and denied {runs.current[1].denied} request{runs.current[1].denied === 1 ? "" : "s"} whose units were free but would have made the state unsafe. That waiting is the price of never deadlocking.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
