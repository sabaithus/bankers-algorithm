import { motion } from "framer-motion";
import { ArrowRight, Moon, Sun } from "lucide-react";
import { SplitText } from "../components/SplitText";
import { Avatar, PEOPLE } from "../components/People";
import { HeroArt } from "../components/HeroArt";
import { scrollTo } from "../hooks/useLenis";
import { useTheme } from "../hooks/useTheme";

export const NAV: [string, string][] = [["project", "Project"], ["deadlock", "Deadlock"], ["design", "How it works"], ["code", "Implementation"], ["correct", "Correctness"],
  ["simulator", "Simulator"], ["playground", "Playground"], ["experiments", "Experiments"], ["results", "Results"], ["real", "Real data"], ["answers", "Answers"]];

const SPEC: [string, string][] = [["Course", "Operating Systems"], ["Team", "LSJ"], ["Simulation runs", "106,228"], ["Real Google tasks", "43,021"], ["Banker deadlocks", "0%"]];

export function Header() {
  const { dark, toggle } = useTheme();
  return (
    <header id="top" className="band relative !pt-3 !pb-5 min-[900px]:min-h-[calc(var(--vh,1svh)*100)] flex flex-col">
      <div className="wrap w-full flex items-center gap-4">
        <nav className="flex-1 flex max-[899px]:overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[900px]:flex-wrap items-center gap-x-4 gap-y-0">
          {NAV.map(([id, l]) => <button key={id} onClick={() => scrollTo(id)} className="relative shrink-0 py-1.5 text-[13.5px] font-medium text-dim hover:text-ink transition-colors after:absolute after:left-0 after:right-0 after:bottom-1 after:h-[1.5px] after:bg-ink after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform">{l}</button>)}
        </nav>
        <button onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} className="w-11 h-11 shrink-0 grid place-items-center rounded-full border-[1.5px] border-edge hover:bg-mintsoft transition-colors overflow-hidden">
          <motion.span key={dark ? "d" : "l"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.3 }}>{dark ? <Moon size={18} /> : <Sun size={18} />}</motion.span>
        </button>
      </div>
      <div className="flex-1 flex flex-col justify-center">
      <div className="wrap w-full grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] gap-8 items-end !mt-3">
        <div>
          <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="tag who-y !text-[13px] !px-3.5 !py-0.5">Mini Project 10 · Operating Systems</motion.span>
          <h1 className="text-[clamp(30px,min(calc(var(--vw,1vw)*4.4),calc(var(--vh,1svh)*6)),64px)] leading-[0.98] mt-3.5 mb-3.5 max-w-[12.5ch]"><SplitText text="Banker’s algorithm for deadlock avoidance" /></h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-[clamp(14.5px,calc(var(--vh,1svh)*2.2),17px)] leading-[1.5] max-w-[40ch]">
            Our C program <span className="num text-ink">banker.c</span>, running in your browser: the lecture examples, a simulator, 106,228 runs against a naive allocator, and 43,021 real tasks from Google’s cluster.
          </motion.p>
          <div className="flex flex-wrap gap-x-5 gap-y-2.5 mt-4">
            {(["Yerassyl", "Aidos"] as const).map((w, k) => (
              <motion.div key={w} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 + k * 0.1 }} className="flex items-center gap-3">
                <Avatar who={w} size={38} />
                <span className="leading-tight"><b className="text-[15px] font-bold tracking-tight">{PEOPLE[w].name}</b><br /><span className="text-[13px] text-dim"><span className="num font-bold text-ink">{PEOPLE[w].id.slice(-3)}</span> · {PEOPLE[w].role.split(",")[0]}</span></span>
              </motion.div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-4">
            <button className="btn btn-acc h-[48px] px-6 !text-[15px]" onClick={() => scrollTo("playground")}>Open the playground <ArrowRight size={18} /></button>
            <button className="text-[15.5px] font-semibold underline underline-offset-4 decoration-[1.5px] hover:decoration-[rgb(var(--acc))]" onClick={() => scrollTo("simulator")}>or try the simulator</button>
          </div>
        </div>
        <motion.div className="relative w-full max-w-[min(100%,calc((var(--vh,1svh)*100-215px)*1.27))] mx-auto" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
          <HeroArt />
        </motion.div>
      </div>
      {/* project passport as a ledger strip, part of the page grid */}
      <motion.dl initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
        className="wrap w-full !mt-7 !mb-0 grid grid-cols-2 lg:grid-cols-[auto_repeat(5,minmax(0,1fr))] gap-[1.5px] rounded-[14px] border-[1.5px] border-edge overflow-hidden bg-edge">
        <div className="rail-mark hidden lg:flex items-center px-5 bg-ink text-bg font-extrabold tracking-tight text-[15px] whitespace-nowrap">PROJECT <sup className="text-[9px] ml-0.5">No</sup>10</div>
        {SPEC.map(([k, v], i) => (
          <div key={k} className="px-4 py-2.5 min-w-0 bg-bg2 max-lg:last:col-span-2">
            <dt className="text-[12px] text-dim leading-tight">{k}</dt>
            <dd className={`m-0 font-bold tracking-tight leading-tight mt-0.5 ${i === 4 ? "text-[20px]" : "text-[16px]"}`}>{v}</dd>
          </div>
        ))}
      </motion.dl>
      </div>
    </header>
  );
}
