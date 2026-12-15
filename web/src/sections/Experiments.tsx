import { SectionHead, Reveal, Stat } from "../components/Reveal";

const WL = [["W1 · light", "5", "3", "10", "1,000"], ["W2 · medium", "10", "4", "12", "1,000"], ["W3 · heavy", "20", "5", "15", "1,000"], ["Process count", "2, 4 … 20", "4", "12", "500 each"], ["Unsafe test", "10", "4", "12", "1,000 × 5"]];
const PTS = [["Naive baseline", "gives a request if it is available"], ["Banker", "runs request_resources()"], ["Same seed", "both see the same processes → fair"], ["Deadlock", "nobody can get 1 unit of what it needs"]];
const DS: [string, string, string, string, string][] = [
  ["google_tasks.csv", "43,021", "Real", "one real Google task (input)", "—"],
  ["google_runs.csv", "43,020", "Real", "one run on 10 real tasks", "google_load.csv"],
  ["google_sweep_runs.csv", "20,000", "Real", "one run on 2–20 real tasks", "google_sweep_n.csv"],
  ["sweep_runs.csv", "10,000", "Random", "one run, 2–20 processes", "sweep_n.csv"],
  ["google_unsafe_runs.csv", "8,604", "Real", "naive + banker on one group", "google_unsafe.csv"],
  ["runs.csv", "6,000", "Random", "one run of W1, W2 or W3", "workloads.csv"],
  ["unsafe_runs.csv", "5,000", "Random", "naive + banker on one seed", "unsafe_vs_deadlock.csv"],
  ["trace.csv", "1,000", "Random", "one step of one run", "—"],
  ["timing_runs.csv", "1,000", "Random", "one time measurement", "timing.csv"],
];

export function Experiments() {
  return (
    <section id="experiments" className="band alt">
      <div className="wrap">
        <SectionHead title="Experiment design: banker vs naive" who={["Aidos"]}>Every run gets a fixed seed (run k: 1000 + 7919·k), so any number can be produced again.</SectionHead>
        <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-6">
          <Reveal><div className="scroll-x"><table className="t">
            <thead><tr><th>Workload</th><th>Processes</th><th>Resource types</th><th>Units each</th><th>Runs</th></tr></thead>
            <tbody>{WL.map(r => <tr key={r[0]}>{r.map((c, k) => <td key={k} className={k ? "text-center num" : "font-bold"}>{c}</td>)}</tr>)}</tbody>
          </table></div></Reveal>
          <div className="grid gap-2.5 content-start">{PTS.map(([h, d], i) => <Reveal key={h} delay={i * 0.08}><div className="card py-3"><b className="text-safe">{h}: </b>{d}</div></Reveal>)}</div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          <Reveal className="h-full"><Stat value="26,000" label="random runs: 6,000 + 10,000 + 5,000 pairs" /></Reveal>
          <Reveal className="h-full" delay={0.08}><Stat value="80,228" label="runs on real tasks: 43,020 + 20,000 + 8,604 pairs" tone="safe" /></Reveal>
          <Reveal className="h-full" delay={0.16}><Stat value="137,645" label="rows in the 9 raw files" tone="vio" /></Reveal>
        </div>

        <h3 className="mt-7">Datasets: every experiment has 1,000+ rows</h3>
        <p>The small tables are summaries: each of their rows is a count or average of the raw rows. Example: 325 deadlocks out of 4,302 runs → 7.6%.</p>
        <Reveal><div className="scroll-x"><table className="t">
          <thead><tr><th>Raw file</th><th className="!text-right">Rows</th><th>Data</th><th>One row is</th><th>Summary table</th></tr></thead>
          <tbody>{DS.map(([f, n, k, row, s]) => <tr key={f}><td className="num">{f}</td><td className="num !text-right font-bold">{n}</td><td><span className={`tag ${k === "Real" ? "who-y" : "who-b"}`}>{k}</span></td><td className="text-dim">{row}</td><td className="num">{s}</td></tr>)}</tbody>
        </table></div></Reveal>
      </div>
    </section>
  );
}
