import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

/** Measures its own width so the SVG is drawn at the real size. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export interface Series { name: string; tone: string; values: number[] }

/** Nice axis: step of 1, 2, 2.5 or 5 × 10^k, about four steps */
function niceTicks(max: number) {
  const raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= raw - 1e-9)!;
  const top = Math.ceil(max / step - 1e-9) * step;
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => +(i * step).toFixed(6)) };
}

/** Line-art fills: banker = mint, naive = hatched, other = grey or black, always with a black outline */
const FILL: Record<string, string> = { acc: "rgb(var(--mint))", safe: "rgb(var(--mint))", bad: "url(#hatch)", warn: "rgb(var(--m2))", vio: "rgb(var(--ink))" };
const fillOf = (t: string) => FILL[t] ?? "rgb(var(--mint))";
const Hatch = () => (
  <defs>
    <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill="rgb(var(--bg2))" /><line x1="0" y1="0" x2="0" y2="6" stroke="rgb(var(--stroke))" strokeWidth="1.4" />
    </pattern>
  </defs>
);
/** Line charts: banker mint and thick, naive solid black, other dashed */
const LINE: Record<string, { stroke: string; dash?: string; w: number }> = {
  acc: { stroke: "rgb(var(--acc))", w: 3 }, safe: { stroke: "rgb(var(--acc))", w: 3 }, bad: { stroke: "rgb(var(--stroke))", w: 2 }, warn: { stroke: "rgb(var(--ink))", dash: "6 5", w: 2 }, vio: { stroke: "rgb(var(--grey))", dash: "2 4", w: 2 },
};

function Legend({ series, line }: { series: Series[]; line?: boolean }) {
  return (
    <div className="flex flex-wrap gap-4 text-[13px] text-dim mb-2">
      {series.map(s => line ? (
        <span key={s.name} className="flex items-center gap-2"><svg width="22" height="10"><line x1="1" y1="5" x2="21" y2="5" stroke={(LINE[s.tone] ?? LINE.acc).stroke} strokeWidth={(LINE[s.tone] ?? LINE.acc).w} strokeDasharray={(LINE[s.tone] ?? LINE.acc).dash} /><circle cx="11" cy="5" r="3.5" fill={s.tone === "acc" || s.tone === "safe" ? "rgb(var(--mint))" : "rgb(var(--bg2))"} stroke="rgb(var(--stroke))" strokeWidth="1.3" /></svg>{s.name}</span>
      ) : <span key={s.name} className="flex items-center gap-2"><i className={`w-3.5 h-3.5 rounded-[4px] inline-block border-[1.5px] border-edge ${s.tone === "bad" ? "hatch" : ""}`} style={s.tone === "bad" ? {} : { background: fillOf(s.tone) }} />{s.name}</span>)}
    </div>
  );
}

/** Grouped column chart with value labels, like the charts in our slides. */
export function ColumnChart({ labels, series, max = 100, unit = "%", height = 250, title, xTitle }: { labels: string[]; series: Series[]; max?: number; unit?: string; height?: number; title: string; xTitle?: string }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const L = 44, R = 10, T = 22, B = xTitle ? 52 : 34, H = height;
  const iw = Math.max(10, W - L - R), ih = H - T - B;
  const gw = iw / labels.length, bw = Math.min(46, (gw * 0.72) / series.length);
  const { top, ticks } = niceTicks(max);
  const y = (v: number) => T + ih - (Math.min(v, top) / top) * ih;
  const showZero = bw >= 26;
  return (
    <figure className="m-0">
      <figcaption className="font-bold text-[16px] tracking-tight mb-1.5">{title}</figcaption>
      <Legend series={series} />
      <div ref={ref} className="w-full">
        <svg width={W} height={H} role="img" aria-label={title}><Hatch />
          {ticks.map(t => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={t === 0 ? "rgb(var(--stroke))" : "rgb(var(--line) / .18)"} strokeWidth={t === 0 ? 1.5 : 1} strokeDasharray={t === 0 ? undefined : "3 4"} /><text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="rgb(var(--grey))">{t}{unit}</text></g>)}
          {labels.map((lb, i) => {
            const gx = L + i * gw + (gw - bw * series.length) / 2;
            return (
              <g key={lb}>
                {series.map((s, k) => {
                  const v = s.values[i], x = gx + k * bw;
                  return (
                    <g key={s.name}>
                      <motion.rect x={x + 2} width={Math.max(1, bw - 4)} rx={4} fill={fillOf(s.tone)} stroke="rgb(var(--stroke))" strokeWidth={1.5}
                        initial={{ y: y(0), height: 0 }} whileInView={{ y: Math.min(y(v), y(0) - 3), height: Math.max(y(0) - y(v), 3) }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.08 + k * 0.05, ease: [0.22, 1, 0.36, 1] }} />
                      <motion.text x={x + bw / 2} y={y(v) - 6} textAnchor="middle" fontSize={11} fontWeight={700} fill="rgb(var(--ink))" className="num"
                        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.6 + i * 0.08 }}>{v === 0 && !showZero ? "" : v.toFixed(1)}</motion.text>
                    </g>
                  );
                })}
                <text x={L + i * gw + gw / 2} y={T + ih + 18} textAnchor="middle" fontSize={12} fill="rgb(var(--dim))">{lb}</text>
              </g>
            );
          })}
          {xTitle && <text x={L + iw / 2} y={H - 8} textAnchor="middle" fontSize={12} fill="rgb(var(--grey))">{xTitle}</text>}
        </svg>
      </div>
    </figure>
  );
}

/** Line chart with dots, like the Result 2 slide. */
export function LineChart({ labels, series, max = 100, unit = "%", height = 250, title, xTitle }: { labels: string[]; series: Series[]; max?: number; unit?: string; height?: number; title: string; xTitle?: string }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const L = 44, R = 16, T = 18, B = xTitle ? 52 : 34, H = height;
  const iw = Math.max(10, W - L - R), ih = H - T - B;
  const x = (i: number) => L + (labels.length > 1 ? (i / (labels.length - 1)) * iw : iw / 2);
  const { top, ticks } = niceTicks(max);
  const y = (v: number) => T + ih - (Math.min(v, top) / top) * ih;
  return (
    <figure className="m-0">
      <figcaption className="font-bold text-[16px] tracking-tight mb-1.5">{title}</figcaption>
      <Legend series={series} line />
      <div ref={ref} className="w-full">
        <svg width={W} height={H} role="img" aria-label={title}><Hatch />
          {ticks.map(t => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={t === 0 ? "rgb(var(--stroke))" : "rgb(var(--line) / .18)"} strokeWidth={t === 0 ? 1.5 : 1} strokeDasharray={t === 0 ? undefined : "3 4"} /><text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="rgb(var(--grey))">{t}{unit}</text></g>)}
          {labels.map((lb, i) => <text key={lb} x={x(i)} y={T + ih + 18} textAnchor="middle" fontSize={12} fill="rgb(var(--dim))">{lb}</text>)}
          {series.map(s => (
            <g key={s.name}>
              <motion.path d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join("")} fill="none" stroke={(LINE[s.tone] ?? LINE.acc).stroke} strokeWidth={(LINE[s.tone] ?? LINE.acc).w} strokeDasharray={(LINE[s.tone] ?? LINE.acc).dash}
                initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1 }} />
              {s.values.map((v, i) => (
                <motion.circle key={i} cx={x(i)} cy={y(v)} r={4.5} fill={s.tone === "acc" || s.tone === "safe" ? "rgb(var(--mint))" : "rgb(var(--bg2))"} stroke="rgb(var(--stroke))" strokeWidth={1.5}
                  initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.08 }}><title>{`${s.name}, ${labels[i]}: ${v}${unit}`}</title></motion.circle>
              ))}
            </g>
          ))}
          {xTitle && <text x={L + iw / 2} y={H - 8} textAnchor="middle" fontSize={12} fill="rgb(var(--grey))">{xTitle}</text>}
        </svg>
      </div>
    </figure>
  );
}

/** Two bars per card: naive vs banker (the batch-result cards of the old page). */
export function PairCard({ title, naive, banker, max, fmt }: { title: string; naive: number; banker: number; max: number; fmt: (v: number) => string }) {
  const row = (name: string, v: number, tone: string) => (
    <div className="grid grid-cols-[4.6em_minmax(0,1fr)_4em] gap-2 items-center my-1.5 text-[14px]">
      <span>{name}</span>
      <div className="h-4 rounded-full border-[1.5px] border-edge overflow-hidden"><motion.i className={`block h-full ${tone === "bad" ? "hatch" : ""}`} style={tone === "bad" ? {} : { background: "rgb(var(--mint))" }} initial={{ width: 0 }} animate={{ width: `${max ? (100 * v) / max : 0}%` }} transition={{ duration: 0.8 }} /></div>
      <b className="num text-right">{fmt(v)}</b>
    </div>
  );
  return <div className="card"><h4 className="m-0 mb-2 text-[15px] font-bold">{title}</h4>{row("Naive", naive, "bad")}{row("Banker", banker, "acc")}</div>;
}
