import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { SectionHead, WhoTag, Reveal, type Who } from "../components/Reveal";
import { scrollTo } from "../hooks/useLenis";

const OBJ: [string, Who, string, string][] = [
  ["Implement the safety algorithm", "Yerassyl", "design", "Design"],
  ["Implement the request algorithm", "Yerassyl", "design", "Design"],
  ["Check on known safe and unsafe states", "Yerassyl", "correct", "Correctness"],
  ["Several resource types", "Yerassyl", "correct", "Correctness"],
  ["Simulation with random processes", "Aidos", "experiments", "Experiments"],
  ["Compare with naive grant-if-available baseline", "Aidos", "results", "Result 1"],
  ["Multiple resource types and changing process count", "Aidos", "results", "Result 2"],
  ["Resource utilization under each policy", "Aidos", "results", "Result 3"],
  ["Answer the three assigned questions", "Both", "answers", "Answers"],
  ["Final: real dataset, all datasets ≥ 1,000 rows", "Aidos", "real", "Real data"],
  ["Final: web version of the simulator", "Yerassyl", "simulator", "Simulator"],
];
const STEPS: [string, string, string, Who, string][] = [
  ["1", "Study Lecture 7", "max, loan, claim, a, t", "Both", "Day 1"],
  ["2", "Safety + request", "is_safe(), request_resources()", "Yerassyl", "Day 2"],
  ["3", "Lecture checks", "Figures 7.6–7.8", "Yerassyl", "Day 3"],
  ["4", "Simulation", "random processes, seeds", "Aidos", "Day 3–4"],
  ["5", "Experiments", "26,000 runs, CSV files", "Aidos", "Day 5"],
  ["6", "Report & slides", "answers to 3 questions", "Both", "Day 6–7"],
  ["7", "Real data", "Google trace, 43,021 tasks", "Aidos", "Final"],
  ["8", "Web version", "this simulator", "Yerassyl", "Final"],
];

export function Overview() {
  return (
    <section id="project" className="band">
      <div className="wrap">
        <SectionHead title="Objectives: 11 of 11 done" who={["Both"]}>
          The first nine come from the project catalogue for Project 10; the last two were asked for the final. Click a row to see the proof.
        </SectionHead>
        <Reveal>
          <div className="scroll-x">
            <table className="t">
              <thead><tr><th>Objective</th><th>Owner</th><th>Status</th><th>Proof</th></tr></thead>
              <tbody>
                {OBJ.map(([o, w, id, l], i) => (
                  <motion.tr key={o} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}>
                    <td>{o}</td><td><WhoTag who={w} /></td>
                    <td><span className="inline-flex items-center gap-1 font-semibold text-safe"><Check size={16} /> Done</span></td>
                    <td><button onClick={() => scrollTo(id)} className="text-acc font-semibold underline underline-offset-2">{l}</button></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        <h3 className="mt-7 mb-3">Process: from first version to final</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {STEPS.map(([n, t, d, w, day], i) => (
            <Reveal key={n} delay={i * 0.06}>
              <div className="card lift h-full flex flex-col gap-1 !p-4">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full grid place-items-center font-bold text-[14px] border-[1.5px] border-edge bg-mint text-[#111] shrink-0">{n}</span>
                  <b className="text-[16px] leading-snug">{t}</b>
                </div>
                <span className="text-[14px] text-dim mt-1.5">{d}</span>
                <span className="mt-auto pt-3 flex items-center justify-between gap-2 text-[12.5px] text-grey"><WhoTag who={w} /><span className="whitespace-nowrap">{day}</span></span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
