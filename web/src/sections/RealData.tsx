import { useState } from "react";
import { Select } from "../components/Select";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { SectionHead, Reveal, Stat } from "../components/Reveal";
import { ColumnChart, LineChart, PairCard } from "../components/Charts";
import { RESULTS } from "../data/results";
import { GOOGLE_TASKS } from "../data/googleTasks";
import { SEEDS, simulate, type Scenario } from "../core/banker";
import { NumInput } from "../components/NumInput";

const MAP = [["Process", "one real task"], ["Resource types", "memory, disk"], ["Max (declared first)", "the task’s request"], ["Real need", "its real peak usage"], ["Total t", "40–80% of the group’s Max"]];
const GROUPS = Math.floor(GOOGLE_TASKS.length / 40);

type Out = { dead: number; util: number; wait: number; denied: number; unsafe: number; err: number };
function Lab() {
  const [mode, setMode] = useState<"google" | "random">("google");
  const [n, setN] = useState(10), [m, setM] = useState(4), [t, setT] = useState(12), [early, setEarly] = useState(0);
  const [load, setLoad] = useState(40), [runs, setRuns] = useState(GROUPS), [worst, setWorst] = useState(false);
  const [busy, setBusy] = useState(false), [prog, setProg] = useState(0), [note, setNote] = useState("");
  const [out, setOut] = useState<[Out, Out] | null>(null);
  const go = () => {
    const total = mode === "google" ? Math.min(runs, Math.floor(GOOGLE_TASKS.length / 4 / n)) : runs;
    const acc = [0, 1].map(() => ({ dead: 0, util: 0, wait: 0, ok: 0, denied: 0, unsafe: 0, err: 0 }));
    let k = 0; const t0 = performance.now(); setBusy(true); setProg(0);
    const sc: Scenario = mode === "google" ? { type: "google", n, load, worst } : { type: "random", n, m, t, early };
    const chunk = () => {
      const end = Math.min(total, k + 50);
      for (; k < end; k++) for (const b of [0, 1]) {
        const r = simulate(sc, mode === "google" ? SEEDS.google(k) : SEEDS.workload(k), b === 1, GOOGLE_TASKS, k * n), a = acc[b];
        a.dead += +r.deadlock; a.util += r.util; if (!r.deadlock) { a.wait += r.longestWait; a.ok++; } a.denied += r.denied; a.unsafe += +r.unsafe; a.err += r.errors;
      }
      setProg(k / total);
      if (k < total) setTimeout(chunk, 0);
      else {
        const f = (a: (typeof acc)[number]): Out => ({ dead: (100 * a.dead) / total, util: (100 * a.util) / total, wait: a.ok ? a.wait / a.ok : 0, denied: a.denied / total, unsafe: (100 * a.unsafe) / total, err: a.err });
        setOut([f(acc[0]), f(acc[1])]); setBusy(false);
        setNote(`${(total * 2).toLocaleString()} runs in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
      }
    };
    chunk();
  };
  const num = (label: string, v: number, set: (x: number) => void, lo: number, hi: number) => (
    <label className="grid gap-1 text-[14px] text-dim">{label}<NumInput className="field num" value={v} min={lo} max={hi} onChange={set} /></label>
  );
  const pct = (x: number) => x.toFixed(1) + "%";
  return (
    <div className="card p-5 md:p-6">
      <h3 className="mb-1">Run it yourself: banker vs naive</h3>
      <p className="text-[15px]">Same seeds as banker.c, so 1,000 runs of W1–W3 and all 4,302 real groups give exactly the numbers above.</p>
      <div className="flex flex-wrap gap-2 mb-3">
        <button className={`btn ${mode === "google" ? "btn-acc" : ""}`} onClick={() => { setMode("google"); setRuns(GROUPS); setN(x => Math.min(20, Math.max(2, x))); }}>Real Google tasks</button>
        <button className={`btn ${mode === "random" ? "btn-acc" : ""}`} onClick={() => { setMode("random"); setRuns(1000); }}>Random workload</button>
        {mode === "random" && [[5, 3, 10], [10, 4, 12], [20, 5, 15]].map(([a, b, c], i) => <button key={i} className="btn" onClick={() => { setN(a); setM(b); setT(c); setEarly(0); setRuns(1000); }}>W{i + 1} · {a} processes</button>)}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
        {num(mode === "google" ? "Tasks per group" : "Processes", n, setN, 2, mode === "google" ? 20 : 40)}
        {mode === "random" ? <>{num("Resource types", m, setM, 1, 8)}{num("Units of each type", t, setT, 4, 50)}{num("Finish below max (%)", early, setEarly, 0, 100)}</> : <>
          {num("Machine size (% of declared)", load, setLoad, 0, 1000)}
          <div className="grid gap-1 text-[14px] text-dim">Tasks use<Select label="Tasks use" value={worst ? 1 : 0} onChange={v => setWorst(v === 1)} options={[{ value: 0, label: "their real usage" }, { value: 1, label: "their full max (worst case)" }]} /></div></>}
        {num(mode === "google" ? "Groups" : "Runs", runs, setRuns, 10, mode === "google" ? GROUPS : 5000)}
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-4"><button className="btn btn-acc" onClick={go} disabled={busy}><Play size={16} /> {busy ? "Running…" : "Run simulation"}</button><span className="note">{note}</span></div>
      {(busy || prog > 0) && <div className="h-2 rounded-full border-[1.5px] border-edge overflow-hidden mt-3"><motion.i className="block h-full bg-mint" animate={{ width: `${prog * 100}%` }} /></div>}
      {out && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          <PairCard title="Runs ending in deadlock" naive={out[0].dead} banker={out[1].dead} max={100} fmt={pct} />
          <PairCard title="Resource utilization" naive={out[0].util} banker={out[1].util} max={100} fmt={pct} />
          <PairCard title="Longest wait, runs that finished" naive={out[0].wait} banker={out[1].wait} max={Math.max(out[0].wait, out[1].wait, 1)} fmt={x => x.toFixed(1)} />
          <div className="card text-[15px] leading-7"><h4 className="m-0 mb-2 text-[15px] font-semibold text-dim">Banker’s extra facts</h4>Denied per run: <b className="num">{out[1].denied.toFixed(2)}</b><br />Naive went unsafe: <b className="num">{pct(out[0].unsafe)}</b><br />Invariant errors: <b className="num text-safe">{out[0].err + out[1].err}</b></div>
        </div>
      )}
    </div>
  );
}

export function RealData() {
  const G = RESULTS.gload, U = RESULTS.gunsafe, GS = RESULTS.gsweep;
  const r = U.find(x => x.need === "real")!, wc = U.find(x => x.need === "worst_case")!;
  return (
    <section id="real" className="band alt">
      <div className="wrap">
        <SectionHead title="Real data: 43,021 tasks from Google’s cluster" who={["Aidos"]}>
          Google cluster-usage traces, <span className="num">clusterdata-2011-2</span>: 29 days of a real Google production cluster, May 2011. We use part 00000 of 500 (the first ~1.5 hours) of two tables, task_events (what each task asked for) and task_usage (what it really used); SHA-256 checksums match Google’s list.
        </SectionHead>
        <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-5">
          <Reveal><div className="scroll-x"><table className="t">
            <thead><tr><th>Banker’s algorithm</th><th>Google trace</th></tr></thead>
            <tbody>{MAP.map(([a, b]) => <tr key={a}><td className="font-bold">{a}</td><td>{b}</td></tr>)}</tbody>
          </table></div></Reveal>
          <div className="grid gap-4 content-start">
            <div className="grid grid-cols-2 gap-4"><Reveal className="h-full"><Stat value="48%" label="of requested memory really used, on average" tone="safe" /></Reveal><Reveal className="h-full" delay={0.08}><Stat value="98.5%" label="of tasks used less memory than declared" tone="safe" /></Reveal></div>
            <Reveal><div className="card text-[15px]" style={{ borderColor: "rgb(var(--bad) / .5)" }}><b className="text-bad">Why no CPU? </b>CPU can be taken away (preempted); the banker is for resources that cannot. 96% of tasks used more CPU than they asked.</div></Reveal>
            <p className="note m-0">Our simplification: the trace has no order of requests inside a task, so that part is still random. Source: <a className="text-acc underline" href="https://github.com/google/cluster-data">github.com/google/cluster-data</a></p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-5 mt-7">
          <Reveal><div className="card h-full">
            <h3>Result 5: on real tasks, still 0% deadlock</h3>
            <ColumnChart title="Runs (%), 4,302 groups of 10 real tasks" labels={G.map(x => x.load_pct + "%")} max={40} xTitle="Machine size, % of what the group declared"
              series={[{ name: "Naive: became unsafe", tone: "warn", values: G.map(x => +x.naive_unsafe_pct) }, { name: "Naive: deadlock", tone: "bad", values: G.map(x => +x.naive_deadlock_pct) }, { name: "Banker: deadlock", tone: "acc", values: G.map(x => +x.banker_deadlock_pct) }]} />
            <p className="mt-3 mb-0 text-[15px]">Smallest machine: naive <b className="text-bad">{G[0].naive_deadlock_pct}%</b>, banker <b className="text-acc">0%</b> of 21,510 runs, at a price of <b className="num">{G[0].banker_denied_per_run}</b> denied requests per run.</p>
          </div></Reveal>
          <Reveal delay={0.08}><div className="card h-full">
            <h3>Result 6: real usage makes deadlock rare</h3>
            <ColumnChart title="Naive runs (%), machine size 60%" labels={["Real usage (trace)", "Worst case (full Max)"]} max={25}
              series={[{ name: "Became unsafe", tone: "warn", values: [+r.went_unsafe_pct, +wc.went_unsafe_pct] }, { name: "Really deadlocked", tone: "bad", values: [+r.deadlock_pct, +wc.deadlock_pct] }]} />
            <p className="mt-3 mb-0 text-[15px]"><b className="text-safe">{Math.round(+r.unsafe_but_finished_pct)}%</b> of unsafe runs still finished with real usage, <b className="text-bad">0%</b> in the worst case. Same lesson as Result 4: unsafe ≠ deadlock.</p>
          </div></Reveal>
        </div>
        <Reveal className="mt-5"><div className="card">
          <LineChart title="Real tasks: deadlock (%) vs tasks per group, machine 60%, 1,000 groups each" labels={GS.map(x => x.n)} max={12} xTitle="Tasks per group"
            series={[{ name: "Naive allocator", tone: "bad", values: GS.map(x => +x.naive_deadlock_pct) }, { name: "Banker’s algorithm", tone: "acc", values: GS.map(x => +x.banker_deadlock_pct) }]} />
          <p className="note mt-2 mb-0">Bigger groups get a bigger machine (60% of a larger sum) and real tasks use about half their Max, so deadlocks fade out. The banker stays at 0% everywhere.</p>
        </div></Reveal>
        <div className="mt-8"><Lab /></div>
      </div>
    </section>
  );
}
