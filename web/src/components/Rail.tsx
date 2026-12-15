import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { scrollTo } from "../hooks/useLenis";
import { NAV } from "../sections/Header";

/** Left rail like the book site: mark, vertical title, and the section you are in */
export function Rail() {
  const [cur, setCur] = useState(-1);
  useEffect(() => {
    const els = NAV.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const on = () => {
      const y = innerHeight * 0.4;
      let k = -1;
      els.forEach((e, i) => { if (e.getBoundingClientRect().top < y) k = i; });
      setCur(k);
    };
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const label = cur < 0 ? "Operating Systems · Project 10" : NAV[cur][1];
  return (
    <aside className="hidden min-[900px]:flex fixed left-0 inset-y-0 w-[var(--rail)] z-40 flex-col items-center border-r-[1.5px] border-edge bg-bg">
      <button onClick={() => scrollTo("top")} aria-label="Back to top" className="w-[var(--rail)] h-[var(--rail)] rail-mark grid place-items-center bg-ink text-bg font-extrabold text-[17px] tracking-tight shrink-0">P10</button>
      <div className="flex-1 grid place-items-center overflow-hidden">
          <motion.span key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
            className="[writing-mode:vertical-rl] rotate-180 font-bold text-[14.5px] tracking-tight whitespace-nowrap">{label}</motion.span>
      </div>
      <div className="mb-5 grid place-items-center gap-1.5">
        <span className="num text-[13px] font-bold">{cur < 0 ? "00" : String(cur + 1).padStart(2, "0")}</span>
        <span className="w-4 border-t-[1.5px] border-edge" />
        <span className="num text-[13px] text-grey">{String(NAV.length).padStart(2, "0")}</span>
      </div>
    </aside>
  );
}
