import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { Avatar } from "./People";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export type Who = "Yerassyl" | "Aidos" | "Both";
export const whoClass = (w: Who) => (w === "Yerassyl" ? "who-y" : w === "Aidos" ? "who-a" : "who-b");
export function WhoTag({ who }: { who: Who }) {
  return <span className={`tag ${whoClass(who)} ${who !== "Both" ? "!pl-1" : ""}`}>{who !== "Both" && <Avatar who={who} size={20} className="!shadow-none" />}{who}</span>;
}

/** Section title in the old style: number, title, owner tag, short text. */
export function SectionHead({ num, title, who, children }: { num?: string; title: string; who?: Who[]; children?: ReactNode }) {
  return (
    <Reveal className="mb-4">
      <div className="flex flex-wrap items-center gap-2.5 mb-2">
        {num && <span className="label !text-acc">{num}</span>}
        {who?.map(w => <WhoTag key={w} who={w} />)}
      </div>
      <h2 className="max-w-[30ch]">{title}</h2>
      {children && <p>{children}</p>}
    </Reveal>
  );
}

export function Stat({ value, label, tone = "acc" }: { value: string; label: string; tone?: string }) {
  return (
    <div className="card h-full">
      <div className="text-[28px] font-extrabold tracking-tight leading-tight" style={{ color: tone === "bad" ? "rgb(var(--bad))" : "rgb(var(--ink))" }}>{value}</div><div className="h-[5px] w-10 rounded-full my-1.5 border-[1.5px] border-edge" style={{ background: tone === "bad" ? "rgb(var(--bad))" : "rgb(var(--mint))" }} />
      <div className="text-[14px] text-dim">{label}</div>
    </div>
  );
}
