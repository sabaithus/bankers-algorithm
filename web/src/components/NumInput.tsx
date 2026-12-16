import { useEffect, useRef, useState, type InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "min" | "max"> & {
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
};

/**
 * Number field that can be cleared while typing.
 * The text you type stays as typed; the clamped number is sent on every valid keystroke,
 * and the field shows the real value again when it loses focus.
 */
export function NumInput({ value, min = -Infinity, max = Infinity, onChange, onBlur, onFocus, ...rest }: Props) {
  const [draft, setDraft] = useState(String(value));
  const focused = useRef(false);
  useEffect(() => { if (!focused.current) setDraft(String(value)); }, [value]);
  return (
    <input
      {...rest}
      type="number"
      inputMode="numeric"
      min={Number.isFinite(min) ? min : undefined}
      max={Number.isFinite(max) ? max : undefined}
      value={draft}
      onFocus={e => { focused.current = true; e.currentTarget.select(); onFocus?.(e); }}
      onChange={e => {
        const t = e.target.value;
        setDraft(t);
        const p = parseInt(t, 10);
        if (!Number.isNaN(p)) onChange(Math.max(min, Math.min(max, p)));
      }}
      onBlur={e => {
        focused.current = false;
        const p = parseInt(draft, 10);
        const v = Number.isNaN(p) ? Math.max(min, Math.min(max, 0)) : Math.max(min, Math.min(max, p));
        if (v !== value) onChange(v);
        setDraft(String(v));
        onBlur?.(e);
      }}
    />
  );
}
