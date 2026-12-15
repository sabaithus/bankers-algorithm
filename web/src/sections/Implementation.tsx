import { SectionHead, Reveal, Stat, WhoTag, type Who } from "../components/Reveal";
import { LineChart } from "../components/Charts";
import { RESULTS } from "../data/results";

const FNS: [string, string, Who][] = [
  ["is_safe()", "Safety algorithm, prints safe order", "Yerassyl"], ["request_resources()", "Grant / wait / deny / error", "Yerassyl"],
  ["part1_examples()", "Lecture Figures 7.6–7.8 + example", "Yerassyl"], ["check_invariants()", "Need = Max − Allocation, nothing lost", "Yerassyl"],
  ["simulate()", "One random run, banker or naive", "Aidos"], ["is_deadlocked()", "Nobody can move → deadlock", "Aidos"],
  ["experiment_*()", "8 experiments → CSV files", "Aidos"], ["setup_google()", "Builds a run from real Google tasks", "Aidos"],
  ["web (React + TypeScript)", "This page: same logic, tested against banker.c", "Yerassyl"],
];

export function Implementation() {
  const T = RESULTS.timing;
  return (
    <section id="code" className="band alt">
      <div className="wrap">
        <SectionHead title="Implementation: one C file" who={["Yerassyl", "Aidos"]}>Standalone C99, global arrays like in the lecture, no libraries beyond stdio, stdlib and time.</SectionHead>
        <div className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6">
          <Reveal>
            <div className="scroll-x"><table className="t">
              <thead><tr><th>Function</th><th>What it does</th><th>Owner</th></tr></thead>
              <tbody>{FNS.map(([f, d, w]) => <tr key={f}><td className="num font-bold">{f}</td><td>{d}</td><td><WhoTag who={w} /></td></tr>)}</tbody>
            </table></div>
          </Reveal>
          <div className="grid gap-4 content-start">
            <Reveal>
              <div className="card !bg-mintsoft">
                <div className="text-[13px] font-semibold mb-2 text-dim">How to run (MSYS2 UCRT64)</div>
                <pre className="num text-[14px] m-0 whitespace-pre-wrap">gcc -O2 -std=c99 -o banker banker.c{"\n"}./banker</pre>
                <div className="text-[14px] mt-3 text-dim">≈ 7 seconds · prints all results · writes 16 CSV files</div>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 gap-4">
              <Reveal className="h-full"><Stat value="822" label="lines of C" /></Reveal>
              <Reveal className="h-full" delay={0.1}><Stat value="0" label="invariant errors in 106,228 runs" tone="safe" /></Reveal>
            </div>
            <Reveal>
              <div className="card">
                <LineChart title="Time of one is_safe() check (µs), 4 resource types" labels={T.map(r => r.n)} series={[{ name: "average of 200 measurements", tone: "acc", values: T.map(r => +r.us_per_check) }]} max={10} unit="" height={220} xTitle="Number of processes" />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
