import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

export interface Option<T> { value: T; label: string; hint?: string }

/** Styled dropdown that replaces the native <select>: keyboard and screen-reader friendly. */
export function Select<T extends string | number>({ value, options, onChange, label, className = "" }:
  { value: T; options: Option<T>[]; onChange: (v: T) => void; label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const cur = options.find(o => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    setHi(Math.max(0, options.findIndex(o => o.value === value)));
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open, options, value]);
  useEffect(() => { if (open) list.current?.children[hi]?.scrollIntoView({ block: "nearest" }); }, [hi, open]);

  const pick = (i: number) => { onChange(options[i].value); setOpen(false); };
  const key = (e: React.KeyboardEvent) => {
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setOpen(true); return; }
    if (!open) return;
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setHi(h => Math.min(options.length - 1, h + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi(h => Math.max(0, h - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setHi(0); }
    else if (e.key === "End") { e.preventDefault(); setHi(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(hi); }
    else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={root} className={`relative ${className}`}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-label={label}
        onClick={() => setOpen(o => !o)} onKeyDown={key}
        className={`field w-full flex items-center justify-between gap-3 text-left cursor-pointer transition-[border-color,box-shadow] ${open ? "!border-acc shadow-[0_0_0_3px_rgb(var(--acc)/.18)]" : "hover:border-edge"}`}>
        <span className="truncate">{cur?.label}{cur?.hint && <span className="text-dim"> · {cur.hint}</span>}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="text-dim grid place-items-center"><ChevronDown size={17} /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul ref={list} id={id} role="listbox" aria-activedescendant={`${id}-${hi}`}
            initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute z-40 left-0 mt-2 min-w-full max-h-72 overflow-auto p-1.5 m-0 list-none rounded-2xl bg-bg2 origin-top"
            style={{ boxShadow: "0 0 0 1px rgb(var(--line) / .14), 0 18px 40px -12px rgb(var(--shadow) / .45)" }}>
            {options.map((o, i) => {
              const sel = o.value === value;
              return (
                <li key={String(o.value)} id={`${id}-${i}`} role="option" aria-selected={sel}
                  onPointerEnter={() => setHi(i)} onClick={() => pick(i)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer whitespace-nowrap text-[15px] transition-colors ${i === hi ? "bg-acc/10" : ""} ${sel ? "text-acc font-semibold" : "text-ink"}`}>
                  <span className="flex-1">{o.label}{o.hint && <span className="block text-[12.5px] font-normal text-dim">{o.hint}</span>}</span>
                  <span className="w-4 grid place-items-center">{sel && <Check size={16} strokeWidth={2.5} />}</span>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
