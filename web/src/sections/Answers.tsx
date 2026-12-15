import { Avatar, PEOPLE } from "../components/People";
import { SectionHead, Reveal, WhoTag, type Who } from "../components/Reveal";

const QS = [["Q1", "Does unsafe mean already deadlocked?", "No. Unsafe = no guarantee (Lecture 7). 80% of random and 86% of real unsafe runs still finished.", "Results 4 and 6"],
  ["Q2", "Why must Need = Max − Allocation?", "The safety check assumes each process can still ask for exactly its Need. Wrong Need → wrong decisions. Our invariant check: 0 errors in 106,228 runs.", "Implementation"],
  ["Q3", "What limits it in a practical RTOS?", "Fixed processes and resources, maximum known in advance (Lecture 7 weaknesses). In FreeRTOS tasks and semaphores are created at run time.", "Results 2 and 3"]];
const CONC: [Who, string][] = [["Yerassyl", "The program gives the lecture’s answers (Figures 7.6–7.8) and handles several resource types."],
  ["Aidos", "The banker had 0% deadlocks in 106,228 runs; the naive allocator up to 100%."],
  ["Aidos", "On real Google tasks: banker 0%, naive up to 7.6%, because real tasks use about half their Max."],
  ["Aidos", "The price: lower resource utilization and longer waits."],
  ["Both", "Best for systems with a fixed set of processes and known maximum needs."]];

export function Answers() {
  return (
    <>
      <section id="answers" className="band">
        <div className="wrap">
          <SectionHead title="Answers to the three assigned questions" who={["Both"]} />
          <div className="grid md:grid-cols-3 gap-4">
            {QS.map(([q, h, a, ev], i) => (
              <Reveal key={q} delay={i * 0.1}><div className="card h-full flex flex-col">
                <span className="w-11 h-11 rounded-full grid place-items-center font-bold text-[#111] bg-mint border-[1.5px] border-edge">{q}</span>
                <b className="text-[18px] mt-3">{h}</b>
                <p className="mt-2 text-[15px]">{a}</p>
                <span className="mt-auto text-[14px] font-bold text-vio">Evidence: {ev}</span>
              </div></Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="band bg-band text-bandink">
        <div className="wrap grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-6">
          <div>
            <h2 className="text-bandhi">Conclusion</h2>
            <div className="grid gap-2.5 mt-4">
              {CONC.map(([w, t], i) => (
                <Reveal key={i} delay={i * 0.06}><div className="grid sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:items-center gap-2 sm:gap-3 rounded-xl px-4 py-3 bg-bg2 border-[1.5px] border-edge"><span><WhoTag who={w} /></span><span>{t}</span></div></Reveal>
              ))}
            </div>
          </div>
          <Reveal><div className="card !p-6 h-full">
            <div className="text-[13px] font-bold" style={{ color: "rgb(var(--bandink))" }}>Live demo</div>
            <pre className="num text-[14px] mt-2 mb-3 whitespace-pre-wrap">gcc -O2 -std=c99 -o banker banker.c{"\n"}./banker</pre>
            <div style={{ color: "rgb(var(--bandink))" }}>Part 1: Figures 7.6–7.8<br />Part 3: real Google data<br />Web: this page</div>
            <div className="mt-6 rounded-xl border-[1.5px] border-edge overflow-hidden">
              <div className="flex items-center justify-between px-3.5 py-2 bg-mintsoft text-[12.5px] font-semibold"><span>Team: LSJ</span><span>Student ID</span></div>
              {(["Yerassyl", "Aidos"] as const).map(w => (
                <div key={w} className="flex items-center gap-3 px-3.5 py-2.5 border-t-[1.5px] border-edge">
                  <Avatar who={w} size={36} />
                  <span className="flex-1 min-w-0 leading-tight"><b className="text-[15px]">{PEOPLE[w].name}</b><br /><span className="text-[12.5px] text-dim">{PEOPLE[w].role.split(",")[0]}</span></span>
                  <span className="num text-[15px] tracking-wide whitespace-nowrap">{PEOPLE[w].id.slice(0, -3)}<b className="text-ink">{PEOPLE[w].id.slice(-3)}</b></span>
                </div>
              ))}
            </div>
            <div className="text-[26px] font-bold mt-3 text-bandhi">Thank you! Questions?</div>
          </div></Reveal>
        </div>
      </section>
    </>
  );
}
