/** localStorage with try/catch: the page must work without it. */
export function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
export function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage not available */ }
}
export const L = (j: number, m: number) => (m > 1 ? "ABCDEFGH"[j] : "");
export const vec = (a: number[]) => `(${a.join(", ")})`;
