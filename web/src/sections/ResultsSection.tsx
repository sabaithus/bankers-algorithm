import { SectionHead, Reveal, Stat } from "../components/Reveal";
import { ColumnChart, LineChart } from "../components/Charts";
import { RESULTS } from "../data/results";

const W = RESULTS.workloads;
const w = (k: string, p: string, f: keyof (typeof W)[number]) => +W.find(r => r.workload === k && r.policy === p)![f];
const K = ["W1", "W2", "W3"];
/** 100.0 -> "100", 79.8 -> "79.8" */
const pc = (v: string | number) => { const x = +v; return (Number.isInteger(x) ? x.toFixed(0) : x.toFixed(1)) + "%"; };

function Block({ title, chart, side }: { title: string; chart: React.ReactNode; side: React.ReactNode }) {
  return (
    <div className="mt-7 first:mt-0">
      <Reveal><h3>{title}</h3></Reveal>
      <div className="grid lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] gap-5">
        <Reveal><div className="card">{chart}</div></Reveal>
        <div className="grid gap-4 content-start">{side}</div>
      </div>
    </div>
  );
}

export function ResultsSection() {
  const S = RESULTS.sweep, U = RESULTS.unsafe;
  return (
    <section id="results" className="band">
      <div className="wrap">
        <SectionHead title="Results on random workloads" who={["Aidos"]}>All numbers come from banker.c and its CSV files (4_P10_Code/data).</SectionHead>
        <Block title="Result 1: the banker never deadlocked"
          chart={<ColumnChart title="Runs ending in deadlock (%), 1,000 runs each" labels={K.map(k => `${k} (${{ W1: 5, W2: 10, W3: 20 }[k]} proc.)`)} series={[{ name: "Naive allocator", tone: "bad", values: K.map(k => w(k, "naive", "deadlock_pct")) }, { name: "Banker’s algorithm", tone: "acc", values: K.map(k => w(k, "banker", "deadlock_pct")) }]} />}
          side={<><Reveal><Stat value="0%" label="banker deadlocks in all 3,000 runs" /></Reveal><Reveal delay={0.08}><Stat value={pc(w("W3", "naive", "deadlock_pct"))} label="naive deadlocks with 20 processes (W3)" tone="bad" /></Reveal><Reveal delay={0.16}><Stat value="0" label="invariant errors" tone="safe" /></Reveal></>} />
        <Block title="Result 2: more processes, more deadlocks"
          chart={<LineChart title="Runs ending in deadlock (%) vs number of processes, 500 runs each" labels={S.map(r => r.n)} series={[{ name: "Naive allocator", tone: "bad", values: S.map(r => +r.naive_deadlock_pct) }, { name: "Banker’s algorithm", tone: "acc", values: S.map(r => +r.banker_deadlock_pct) }]} xTitle="Number of processes" />}
          side={<><Reveal><Stat value="≈ 6" label="processes: half of naive runs deadlock" tone="bad" /></Reveal><Reveal delay={0.08}><Stat value={pc(S[S.length - 1].naive_deadlock_pct)} label="naive deadlocks at 20 processes" tone="bad" /></Reveal><Reveal delay={0.16}><Stat value="0%" label="banker, for every number of processes" /></Reveal></>} />
        <Block title="Result 3: the price of safety"
          chart={<ColumnChart title="Resource utilization (% of units in use)" labels={K} series={[{ name: "Naive allocator", tone: "bad", values: K.map(k => w(k, "naive", "util_pct")) }, { name: "Banker’s algorithm", tone: "acc", values: K.map(k => w(k, "banker", "util_pct")) }]} />}
          side={<Reveal><div className="card">
            <div className="font-bold text-[16px] tracking-tight mb-2">What safety costs the banker</div>
            <table className="t c !border-0">
            <thead><tr><th className="!text-left">Per run</th>{K.map(k => <th key={k}>{k}</th>)}</tr></thead>
            <tbody>
              <tr><td className="!text-left">Requests denied</td>{K.map(k => <td key={k} className="num">{w(k, "banker", "denied_per_run").toFixed(1)}</td>)}</tr>
              <tr><td className="!text-left">Longest wait, steps</td>{K.map(k => <td key={k} className="num">{w(k, "banker", "max_longest_wait")}</td>)}</tr>
              <tr><td className="!text-left">Fewer units in use</td>{K.map(k => <td key={k} className="num">−{(w(k, "naive", "util_pct") - w(k, "banker", "util_pct")).toFixed(0)} pts</td>)}</tr>
            </tbody></table>
            <p className="text-[14px] mt-3 mb-0">The banker keeps units free so that a safe order always exists. The more processes, the more it has to hold back.</p>
          </div></Reveal>} />
        <Block title="Result 4: unsafe does not mean deadlock"
          chart={<ColumnChart title="Naive runs (%), 1,000 each" labels={U.map(r => r.early_pct + "%")} xTitle="Share of processes that need less than their declared Max" series={[{ name: "Became unsafe", tone: "warn", values: U.map(r => +r.went_unsafe_pct) }, { name: "Really deadlocked", tone: "bad", values: U.map(r => +r.deadlock_pct) }]} />}
          side={<><Reveal><Stat value={pc(U[U.length - 1].unsafe_but_finished_pct)} label="of unsafe runs still finished when everyone finishes early" tone="safe" /></Reveal><Reveal delay={0.08}><Stat value={pc(U[0].unsafe_but_finished_pct)} label="finished when everyone uses its full Max" tone="bad" /></Reveal><Reveal delay={0.16}><div className="card text-[15px]"><b>Unsafe = no guarantee</b>, not deadlock (Lecture 7). The banker plans for the worst case, so it sometimes refuses requests that would have been fine.</div></Reveal></>} />
      </div>
    </section>
  );
}
