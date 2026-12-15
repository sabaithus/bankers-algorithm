import { useEffect, useMemo, useState } from "react";
import { Select } from "../components/Select";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Copy, Dice5, Download, FileJson, Minus, Plus, Undo2, Upload, Check, X, Send } from "lucide-react";
import { SectionHead, Reveal } from "../components/Reveal";
import { SafetyPlayer } from "../components/SafetyPlayer";
import { WorkBars } from "../components/WorkBars";
import { PRESETS, clone, derive, isSafe, randomState, requestResources, validate, type BankState, type RequestResult } from "../core/banker";
import { L, load, save, vec } from "../lib/store";

const KEY = "bk-sim-state";
/** Downloads only work when the page is opened as a file, not inside a viewer frame. */
const CAN_DOWNLOAD = (() => { try { return window.self === window.top; } catch { return false; } })();

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[13px] text-dim">{label}</span>
      <div className="flex items-center rounded-full border-[1.5px] border-edge bg-bg2 h-10 overflow-hidden">
        <button className="w-9 h-9 grid place-items-center hover:bg-mintsoft disabled:opacity-30 disabled:hover:bg-transparent" aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={15} /></button>
        <span className="num w-6 text-center font-bold">{value}</span>
        <button className="w-9 h-9 grid place-items-center hover:bg-mintsoft disabled:opacity-30 disabled:hover:bg-transparent" aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={15} /></button>
      </div>
    </div>
  );
}

export function Simulator() {
  const [s, setS] = useState<BankState>(() => load<BankState>(KEY, clone(PRESETS.fig76.state)));
  const [hist, setHist] = useState<BankState[]>([]);
  const [json, setJson] = useState<string | null>(null);
  const [jsonErr, setJsonErr] = useState("");
  const [copied, setCopied] = useState(false);
  const n = s.maximum.length, m = s.total.length;
  const d = useMemo(() => derive(s), [s]);
  const problems = useMemo(() => validate(s), [s]);
  const safety = useMemo(() => isSafe(s, d), [s, d]);
  const bad = (i: number, j: number) => problems.some(p => p.i === i && p.j === j);
  useEffect(() => { save(KEY, s); }, [s]);

  const edit = (f: (x: BankState) => void) => setS(prev => { const x = clone(prev); f(x); return x; });
  const num = (v: string) => Math.max(-99, Math.min(999, parseInt(v) || 0));
  const resize = (nn: number, mm: number) => edit(x => {
    while (x.total.length < mm) { x.total.push(6); x.maximum.forEach(r => r.push(1)); x.allocation.forEach(r => r.push(0)); }
    x.total.length = mm; x.maximum.forEach(r => (r.length = mm)); x.allocation.forEach(r => (r.length = mm));
    while (x.maximum.length < nn) { x.maximum.push(Array(mm).fill(1)); x.allocation.push(Array(mm).fill(0)); }
    x.maximum.length = nn; x.allocation.length = nn;
  });

  /* request panel */
  const [rp, setRp] = useState(0);
  const [rq, setRq] = useState<number[]>([1]);
  const [res, setRes] = useState<RequestResult | null>(null);
  useEffect(() => { setRq(r => Array.from({ length: m }, (_, j) => r[j] ?? 0)); setRp(p => Math.min(p, n - 1)); setRes(null); }, [n, m]);
  const ask = () => setRes(problems.length ? null : requestResources(s, rp, rq));
  const apply = () => { if (res?.answer !== "GRANTED") return; setHist(h => [...h, s]); setS(res.after); setRes(null); };
  const undo = () => setHist(h => { if (!h.length) return h; setS(h[h.length - 1]); return h.slice(0, -1); });

  const exportJson = () => { setJson(JSON.stringify(s, null, 2)); setJsonErr(""); };
  const importJson = () => {
    try {
      const x = JSON.parse(json ?? "");
      const ok = Array.isArray(x.total) && Array.isArray(x.maximum) && Array.isArray(x.allocation) && x.maximum.length === x.allocation.length && x.maximum.length > 0 &&
        x.maximum.every((r: unknown[], i: number) => Array.isArray(r) && r.length === x.total.length && x.allocation[i].length === x.total.length && r.every(Number.isInteger) && x.allocation[i].every(Number.isInteger));
      if (!ok) throw new Error("Need { total: [..], maximum: [[..]], allocation: [[..]] } with whole numbers, one row per process.");
      if (x.maximum.length > 10 || x.total.length > 4) throw new Error("At most 10 processes and 4 resource types.");
      setHist(h => [...h, s]); setS({ total: x.total, maximum: x.maximum, allocation: x.allocation }); setJson(null);
    } catch (e) { setJsonErr(e instanceof Error ? e.message : "Not valid JSON"); }
  };
  const download = () => {
    try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([json ?? ""], { type: "application/json" })); a.download = "bankers-state.json"; a.click(); } catch { /* blocked in some viewers */ }
  };

  const head = (k: string) => Array.from({ length: m }, (_, j) => <th key={k + j} className="px-1 pb-2 font-medium text-dim text-[12px]">{k}{L(j, m) && " " + L(j, m)}</th>);
  const checks = res ? [
    { t: "Request ≤ Need?", d: `${vec(rq)} vs ${vec(d.need[rp])}`, ok: res.failedCheck !== 1, ran: true },
    { t: "Request ≤ Available?", d: `${vec(rq)} vs ${vec(d.available)}`, ok: res.failedCheck !== 2, ran: res.failedCheck !== 1 },
    { t: "Give it for a moment: still safe?", d: res.answer === "GRANTED" ? "safe order " + res.order.map(i => "P" + (i + 1)).join(" → ") : "no safe order → undo", ok: res.failedCheck === 0, ran: res.failedCheck === 0 || res.failedCheck === 3 },
  ] : [];
  const tone = res ? ({ GRANTED: "safe", WAIT: "warn", DENIED: "bad", ERROR: "bad" } as const)[res.answer] : "acc";
  const why = res ? { GRANTED: "The state after this request is still safe.", WAIT: "Not enough free units right now. The process waits.", DENIED: "There are enough free units, but giving them would leave no safe order.", ERROR: "The process asked for more than it declared as its maximum." }[res.answer] : "";

  return (
    <section id="simulator" className="band alt">
      <div className="wrap">
        <SectionHead title="Simulator: is this state safe?" who={["Yerassyl"]}>
          Edit <b>Max</b>, <b>Allocation</b> and the totals. <b>Need</b> = Max − Allocation and <b>Available</b> = Total − all allocations are computed for you, then the safety check runs at once. Your state is saved in this browser.
        </SectionHead>

        <Reveal>
          <div className="card p-5 md:p-7">
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {Object.entries(PRESETS).map(([k, p]) => (
                <button key={k} className="btn" title={p.note} onClick={() => { setHist(h => [...h, s]); setS(clone(p.state)); setRes(null); }}>{p.label}</button>
              ))}
              <button className="btn" onClick={() => { setHist(h => [...h, s]); setS(randomState(n, m, Date.now() % 100000)); setRes(null); }}><Dice5 size={16} /> Random</button>
              <span className="flex-1" />
              <button className="btn" onClick={exportJson}><FileJson size={16} /> Export JSON</button>
              <button className="btn" onClick={() => { setJson(""); setJsonErr(""); }}><Upload size={16} /> Import JSON</button>
              <button className="btn" onClick={undo} disabled={!hist.length}><Undo2 size={16} /> Undo</button>
            </div>
            <div className="flex flex-wrap gap-6 mb-6">
              <Stepper label="Processes" value={n} min={1} max={10} onChange={v => resize(v, m)} />
              <Stepper label="Resource types" value={m} min={1} max={4} onChange={v => resize(n, v)} />
            </div>

            <AnimatePresence>
              {json !== null && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
                  <textarea value={json} onChange={e => setJson(e.target.value)} spellCheck={false} aria-label="State as JSON"
                    placeholder='{ "total": [12], "maximum": [[4],[6],[8]], "allocation": [[1],[4],[5]] }'
                    className="field w-full h-48 py-3 num text-[13px]" />
                  {jsonErr && <p className="text-bad text-[14px] mt-2">{jsonErr}</p>}
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button className="btn btn-acc" onClick={importJson}>Load this state</button>
                    <button className="btn" onClick={() => { navigator.clipboard?.writeText(json).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {}); }}><Copy size={15} /> {copied ? "Copied" : "Copy"}</button>
                    {CAN_DOWNLOAD && <button className="btn" onClick={download}><Download size={15} /> Download</button>}
                    <button className="btn" onClick={() => setJson(null)}>Close</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-7">
            <div>
            <div className="scroll-x">
              <table className="border-separate border-spacing-x-1 border-spacing-y-1.5">
                <thead><tr><th />{head("Max")}<th className="w-4" />{head("Alloc")}<th className="w-4" />{head("Need")}</tr></thead>
                <tbody>
                  {s.maximum.map((row, i) => (
                    <motion.tr key={i} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                      <td className="num font-bold pr-3">P{i + 1}</td>
                      {row.map((v, j) => <td key={"m" + j}><input type="number" className="cell" value={v} aria-label={`Max P${i + 1} ${L(j, m)}`} aria-invalid={bad(i, j)} onChange={e => edit(x => { x.maximum[i][j] = num(e.target.value); })} /></td>)}
                      <td />
                      {s.allocation[i].map((v, j) => <td key={"a" + j}><input type="number" className="cell" value={v} aria-label={`Allocation P${i + 1} ${L(j, m)}`} aria-invalid={bad(i, j)} onChange={e => edit(x => { x.allocation[i][j] = num(e.target.value); })} /></td>)}
                      <td />
                      {d.need[i].map((v, j) => <td key={"n" + j} className={`num text-center font-bold w-[3.1rem] ${v < 0 ? "text-bad" : "text-safe"}`}>{v}</td>)}
                    </motion.tr>
                  ))}
                  <tr>
                    <td className="text-[12px] text-dim pr-3 pt-3">Total t</td>
                    {s.total.map((v, j) => <td key={"t" + j} className="pt-3"><input type="number" className="cell" value={v} aria-label={`Total ${L(j, m)}`} onChange={e => edit(x => { x.total[j] = num(e.target.value); })} /></td>)}
                    <td />
                    <td colSpan={m} className="text-[12px] text-dim text-right pr-2 pt-3">Available a</td>
                    <td />
                    {d.available.map((v, j) => <td key={"av" + j} className={`num text-center font-bold pt-3 ${v < 0 ? "text-bad" : "text-acc"}`}>{v}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
            <AnimatePresence>
              {problems.length > 0 && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 rounded-2xl bg-bad/10 text-bad px-4 py-3 text-[14px]">
                  <div className="flex items-center gap-2 font-semibold mb-1"><AlertTriangle size={16} /> This is not a valid state yet</div>
                  <ul className="list-disc pl-6 space-y-0.5">{[...new Set(problems.map(p => p.text))].map(t => <li key={t}>{t}</li>)}</ul>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
            <div>
              {problems.length ? <div className="verdict v-bad"><b className="block text-[30px] leading-tight text-bad">Invalid</b>Fix the table first.</div> : (
                <>
                  <AnimatePresence mode="wait">
                    <motion.div key={String(safety.safe) + safety.order.join()} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className={`verdict ${safety.safe ? "v-safe" : "v-bad"}`}>
                      <b className="block text-[30px] leading-tight" style={{ color: "inherit" }}>{safety.safe ? "SAFE" : "UNSAFE"}</b>
                      {safety.safe ? "Safe order: " + safety.order.map(i => "P" + (i + 1)).join(" → ") : "No order lets every process finish" + (safety.order.length ? ` (stuck after ${safety.order.map(i => "P" + (i + 1)).join(", ")})` : "") + "."}
                    </motion.div>
                  </AnimatePresence>
                  <h3 className="mt-5">How the check works</h3>
                  <WorkBars key={JSON.stringify(s)} events={safety.events} total={s.total} allocation={s.allocation} need={d.need} />
                </>
              )}
            </div>
            </div>
          </div>
        </Reveal>

        <h3 className="mt-7">Step through the check</h3>
        <div>
          {problems.length === 0 ? <SafetyPlayer state={s} compact /> : <div className="card p-8 text-dim text-center">Fix the table and the safety check will run here.</div>}
        </div>

        <Reveal className="mt-8">
          <div className="card p-5 md:p-7">
            <h3 className="text-[22px] font-bold mb-1">Send a request</h3>
            <p className="text-dim text-[15px] mb-5">The banker runs three checks in order, exactly like <span className="num">request_resources()</span> in our C program.</p>
            <div className="flex flex-wrap items-center gap-3">
              <Select label="Process" className="w-24" value={rp} onChange={v => { setRp(v); setRes(null); }} options={s.maximum.map((_, i) => ({ value: i, label: `P${i + 1}` }))} />
              <span className="text-dim">asks for</span>
              {rq.map((v, j) => (
                <label key={j} className="flex items-center gap-1.5 text-[13px] text-dim">{L(j, m)}
                  <input type="number" min={0} className="cell" value={v} aria-label={`Request ${L(j, m) || "units"}`} onChange={e => { const r = [...rq]; r[j] = Math.max(0, parseInt(e.target.value) || 0); setRq(r); setRes(null); }} />
                </label>
              ))}
              <button className="btn btn-acc" onClick={ask} disabled={problems.length > 0}><Send size={16} /> Check request</button>
              <button className="btn" onClick={apply} disabled={res?.answer !== "GRANTED"}><Check size={16} /> Apply</button>
              <button className="btn" onClick={undo} disabled={!hist.length}><Undo2 size={16} /> Undo</button>
            </div>
            <AnimatePresence mode="wait">
              {res && (
                <motion.div key={JSON.stringify([rp, rq, res.answer])} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-5 mt-6">
                  <div className="space-y-2">
                    {checks.map((c, k) => (
                      <motion.div key={k} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.18 }}
                        className={`flex items-start gap-3 rounded-2xl px-4 py-3 bg-bg2/70 hair ${!c.ran ? "opacity-40" : ""}`}>
                        <span className={`grid place-items-center w-7 h-7 rounded-full shrink-0 ${!c.ran ? "bg-line/10" : c.ok ? "bg-safe/20 text-safe" : "bg-bad/20 text-bad"}`}>{!c.ran ? "–" : c.ok ? <Check size={15} /> : <X size={15} />}</span>
                        <div><div className="font-semibold">{k + 1} · {c.t}</div><div className="num text-[13px] text-dim">{c.ran ? c.d : "not checked"}</div></div>
                      </motion.div>
                    ))}
                  </div>
                  <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.5, type: "spring" }}
                    className={`rounded-[14px] p-6 grid content-center ${tone === "safe" ? "glow-safe" : tone === "bad" ? "glow-bad" : ""}`} style={{ background: `rgb(var(--${tone}) / .08)` }}>
                    <div className="font-extrabold text-[40px] leading-none" style={{ color: `rgb(var(--${tone}))` }}>{res.answer}</div>
                    <p className="text-dim mt-3">{why}</p>
                    {res.answer === "GRANTED" && <p className="text-[13px] text-dim mt-1">Press Apply to give the resources and keep going.</p>}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
