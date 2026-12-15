import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { SectionHead, Reveal } from "../components/Reveal";
import { PRESETS, derive, isSafe, requestResources, type BankState, type Answer } from "../core/banker";

const F78: BankState = { total: [12], maximum: [[4], [6], [8]], allocation: [[1], [4], [6]] };
const tone = (a: string) => (a === "SAFE" || a === "GRANTED" ? "safe" : a === "WAIT" ? "warn" : "bad");

function FigCard({ title, s, verdict, sub, i }: { title: string; s: BankState; verdict: string; sub: string; i: number }) {
  const d = derive(s);
  return (
    <Reveal delay={i * 0.1}>
      <div className="card h-full">
        <b className="text-[17px]">{title} · t = {s.total[0]}</b>
        <table className="t c mt-3 num">
          <thead><tr><th>P</th><th>max</th><th>loan</th><th>claim</th></tr></thead>
          <tbody>{s.maximum.map((m, k) => <tr key={k}><td className="font-bold">P{k + 1}</td><td>{m[0]}</td><td>{s.allocation[k][0]}</td><td className="text-acc font-bold">{d.need[k][0]}</td></tr>)}</tbody>
        </table>
        <div className="text-dim mt-3 num">a = {d.available[0]}</div>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", delay: 0.3 + i * 0.1 }}
          className="text-[30px] font-bold mt-1" style={{ color: `rgb(var(--${tone(verdict)}))` }}>{verdict}</motion.div>
        <div className="text-dim text-[14px]">{sub}</div>
      </div>
    </Reveal>
  );
}

export function Correctness() {
  const f76 = isSafe(PRESETS.fig76.state), f77 = isSafe(PRESETS.unsafe.state);
  const r78 = requestResources(PRESETS.fig76.state, 2, [1]);
  const two = PRESETS.safe.state, d2 = derive(two);
  const reqs: [number, number[]][] = [[2, [1, 0]], [1, [1, 0]], [0, [0, 2]], [1, [0, 1]]];
  const rows = reqs.map(([p, q]) => {
    const r = requestResources(two, p, q);
    const needOk = q.every((v, j) => v <= d2.need[p][j]), availOk = q.every((v, j) => v <= d2.available[j]);
    const after = r.answer === "GRANTED" ? "safe" : r.answer === "DENIED" ? `a = (${d2.available.map((a, j) => a - q[j]).join(", ")}) fits nobody → unsafe` : "—";
    return { p, q, needOk, availOk, after, answer: r.answer as Answer };
  });
  return (
    <section id="correct" className="band">
      <div className="wrap">
        <SectionHead title="Correctness 1: known safe and unsafe states" who={["Yerassyl"]}>These answers are computed live by the same code as the simulator, not typed in.</SectionHead>
        <div className="grid md:grid-cols-3 gap-4">
          <FigCard i={0} title="Figure 7.6" s={PRESETS.fig76.state} verdict={f76.safe ? "SAFE" : "UNSAFE"} sub={"order " + f76.order.map(i => "P" + (i + 1)).join(" → ")} />
          <FigCard i={1} title="Figure 7.7" s={PRESETS.unsafe.state} verdict={f77.safe ? "SAFE" : "UNSAFE"} sub="no safe order" />
          <FigCard i={2} title="Figure 7.8" s={F78} verdict={r78.answer} sub="from 7.6, P3 asked 1 more" />
        </div>
        <p className="mt-4 flex items-center gap-2 font-semibold text-safe"><CheckCircle2 size={18} /> All three answers are the same as in Lecture 7.</p>

        <h3 className="mt-7">Correctness 2: within Need, but unsafe</h3>
        <p className="num text-[14px]">Figure 7.6 + a second resource type (6 scanners) · t = ({two.total.join(", ")}) · a = ({d2.available.join(", ")}) · safe order {isSafe(two).order.map(i => "P" + (i + 1)).join(" → ")}</p>
        <Reveal>
          <div className="scroll-x"><table className="t">
            <thead><tr><th>Request</th><th>≤ Need?</th><th>≤ Available?</th><th>After granting</th><th>Result</th></tr></thead>
            <tbody>{rows.map((r, k) => (
              <tr key={k} style={r.answer === "DENIED" ? { background: "rgb(var(--bad) / .10)" } : undefined}>
                <td className="font-bold num">P{r.p + 1} asks ({r.q.join(", ")})</td>
                <td>{r.needOk ? "yes" : "no"}</td><td>{!r.needOk ? "—" : r.availOk ? "yes" : "no"}</td><td>{r.after}</td>
                <td><b style={{ color: `rgb(var(--${tone(r.answer)}))` }}>{r.answer}</b></td>
              </tr>
            ))}</tbody>
          </table></div>
        </Reveal>
        <div className="mt-4 rounded-[14px] p-4" style={{ background: "rgb(var(--bad) / .10)" }}>
          <b className="text-bad">Highlighted row: </b>P3’s request is allowed and affordable, but after it no process could finish. The banker refuses it; a naive allocator would grant it. All four possible answers appear.
        </div>
      </div>
    </section>
  );
}
