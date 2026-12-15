/**
 * Banker's algorithm — a 1:1 TypeScript port of banker.c (Project 10).
 * Same names as the C code and Lecture 7:
 *   maximum  = max(Pi)     allocation = loan(Pi)
 *   need     = claim(Pi) = maximum - allocation
 *   available = a = t - sum of loans
 * No UI code in this file.
 */

export type Answer = "GRANTED" | "WAIT" | "DENIED" | "ERROR";

export interface BankState {
  total: number[];          // t for every resource type
  maximum: number[][];
  allocation: number[][];
}

export interface Derived {
  n: number;
  m: number;
  need: number[][];
  available: number[];
}

export const clone = (s: BankState): BankState => ({
  total: [...s.total],
  maximum: s.maximum.map(r => [...r]),
  allocation: s.allocation.map(r => [...r]),
});

/** calculate_need() + available = t - sum of loans */
export function derive(s: BankState): Derived {
  const n = s.maximum.length, m = s.total.length;
  const need = s.maximum.map((row, i) => row.map((v, j) => v - s.allocation[i][j]));
  const available = s.total.map((t, j) => t - s.allocation.reduce((sum, r) => sum + r[j], 0));
  return { n, m, need, available };
}

export interface Problem { kind: "negative" | "alloc>max" | "over-total"; text: string; i?: number; j?: number }

/** Validation with readable messages. */
export function validate(s: BankState): Problem[] {
  const out: Problem[] = [];
  const name = (j: number) => (s.total.length > 1 ? `resource ${"ABCDEFGH"[j]}` : "the resource");
  s.total.forEach((t, j) => { if (t < 0) out.push({ kind: "negative", text: `Total of ${name(j)} is negative`, j }); });
  s.maximum.forEach((row, i) => row.forEach((v, j) => {
    const a = s.allocation[i][j];
    if (v < 0 || a < 0) out.push({ kind: "negative", text: `P${i + 1}: values cannot be negative`, i, j });
    else if (a > v) out.push({ kind: "alloc>max", text: `P${i + 1} holds ${a} of ${name(j)} but its Max is ${v}`, i, j });
  }));
  const { available } = derive(s);
  available.forEach((a, j) => { if (a < 0) out.push({ kind: "over-total", text: `${-a} more units of ${name(j)} are allocated than exist`, j }); });
  return out;
}

/* ---------------- safety algorithm, is_safe() ---------------- */

export type SafetyEvent =
  | { kind: "init"; work: number[] }
  | { kind: "check"; i: number; ok: boolean; work: number[] }
  | { kind: "finish"; i: number; before: number[]; work: number[]; order: number[] }
  | { kind: "pass"; found: boolean }
  | { kind: "result"; safe: boolean; order: number[] };

/** is_safe(): returns safe/unsafe, the safe order, and every step it took (for the step-by-step view). */
export function isSafe(s: BankState, d: Derived = derive(s)): { safe: boolean; order: number[]; events: SafetyEvent[] } {
  const work = [...d.available];
  const finish = Array(d.n).fill(false);
  const order: number[] = [];
  const events: SafetyEvent[] = [{ kind: "init", work: [...work] }];
  let count = 0;
  while (count < d.n) {
    let found = false;
    for (let i = 0; i < d.n; i++) {
      if (finish[i]) continue;
      let canFinish = true;
      for (let j = 0; j < d.m; j++) if (d.need[i][j] > work[j]) canFinish = false;
      events.push({ kind: "check", i, ok: canFinish, work: [...work] });
      if (canFinish) {
        const before = [...work];
        for (let j = 0; j < d.m; j++) work[j] += s.allocation[i][j];
        finish[i] = true;
        order.push(i);
        count++;
        found = true;
        events.push({ kind: "finish", i, before, work: [...work], order: [...order] });
      }
    }
    events.push({ kind: "pass", found });
    if (!found) {
      events.push({ kind: "result", safe: false, order: [...order] });
      return { safe: false, order, events };
    }
  }
  events.push({ kind: "result", safe: true, order: [...order] });
  return { safe: true, order, events };
}

/* ---------------- request_resources() ---------------- */

export interface RequestResult { answer: Answer; after: BankState; failedCheck: 0 | 1 | 2 | 3; order: number[] }

export function requestResources(s: BankState, p: number, request: number[]): RequestResult {
  const d = derive(s);
  for (let j = 0; j < d.m; j++) if (request[j] > d.need[p][j]) return { answer: "ERROR", after: s, failedCheck: 1, order: [] };
  for (let j = 0; j < d.m; j++) if (request[j] > d.available[j]) return { answer: "WAIT", after: s, failedCheck: 2, order: [] };
  const trial = clone(s);
  for (let j = 0; j < d.m; j++) trial.allocation[p][j] += request[j];
  const r = isSafe(trial);
  if (r.safe) return { answer: "GRANTED", after: trial, failedCheck: 0, order: r.order };
  return { answer: "DENIED", after: s, failedCheck: 3, order: [] };
}

/* ---------------- random numbers: same as Windows UCRT rand() ---------------- */

export function makeRand(seed: number) {
  let x = seed >>> 0;
  return () => { x = (Math.imul(x, 214013) + 2531011) >>> 0; return (x >>> 16) & 0x7fff; };
}

/* ---------------- simulation: setup_random / setup_google / run_simulation ---------------- */

export type Scenario =
  | { type: "random"; n: number; m: number; t: number; early?: number }
  | { type: "google"; n: number; load: number; worst?: boolean };

export interface RunEvent {
  step: number; p: number; kind: "ask" | "finish" | "deadlock" | "done";
  request?: number[]; answer?: Answer; returned?: number[];
  /** only in the live playground (detect = "every"): what the allocator looked at */
  needBefore?: number[]; availBefore?: number[]; order?: number[]; unsafeNow?: boolean;
}

export interface Run {
  banker: boolean;
  n: number; m: number;
  total: number[]; available: number[];
  declared: number[][];          // Max as declared at the start (for drawing)
  maximum: number[][]; allocation: number[][]; need: number[][]; realNeed: number[][];
  finished: boolean[]; waiting: number[];
  step: number; done: number; denied: number; wentUnsafe: boolean; errors: number;
  longestWait: number; utilSum: number; lastGrant: number;
  end: "" | "done" | "deadlock" | "limit";
  last: RunEvent | null;
  /** one step of run_simulation(); returns the event (null when the picked process had already finished) */
  tick(): RunEvent | null;
}

/**
 * Creates one run. `firstTask` picks the group of real tasks for the google scenario.
 * detect = "c": check deadlock after 50·n steps without progress (exactly like banker.c)
 * detect = "every": check after every refused step (used by the live playground)
 */
export function createRun(sc: Scenario, seed: number, banker: boolean, google?: ArrayLike<number>, firstTask = 0, detect: "c" | "every" = "c"): Run {
  const rand = makeRand(seed);
  let n: number, m: number;
  const total: number[] = [], maximum: number[][] = [], realNeed: number[][] = [];
  if (sc.type === "random") {
    n = sc.n; m = sc.m;
    for (let j = 0; j < m; j++) total.push(sc.t);
    const lim = Math.floor((sc.t * 6) / 10);
    for (let i = 0; i < n; i++) { maximum.push([]); for (let j = 0; j < m; j++) maximum[i].push(1 + (rand() % lim)); }
    for (let i = 0; i < n; i++) realNeed.push([...maximum[i]]);
    const early = sc.early ?? 0;
    for (let i = 0; i < n; i++) if (rand() % 100 < early) for (let j = 0; j < m; j++) realNeed[i][j] = 1 + (rand() % maximum[i][j]);
  } else {
    if (!google) throw new Error("google data missing");
    n = sc.n; m = 2;
    const sum = [0, 0], big = [0, 0];
    for (let i = 0; i < n; i++) {
      const k = (firstTask + i) * 4;
      maximum.push([google[k], google[k + 1]]);
      realNeed.push(sc.worst ? [google[k], google[k + 1]] : [google[k + 2], google[k + 3]]);
      for (let j = 0; j < 2; j++) { sum[j] += maximum[i][j]; big[j] = Math.max(big[j], maximum[i][j]); }
    }
    for (let j = 0; j < 2; j++) total.push(Math.max(Math.trunc((sum[j] * sc.load) / 100), big[j]));
  }
  const allocation = maximum.map(r => r.map(() => 0));
  const need = maximum.map(r => [...r]);
  const run: Run = {
    banker, n, m, total, available: [...total], declared: maximum.map(r => [...r]),
    maximum, allocation, need, realNeed,
    finished: Array(n).fill(false), waiting: Array(n).fill(0),
    step: 0, done: 0, denied: 0, wentUnsafe: false, errors: 0, longestWait: 0, utilSum: 0, lastGrant: 0,
    end: "", last: null, tick: () => null,
  };
  let noProgress = 0;
  const util = () => { let u = 0, a = 0; for (let j = 0; j < m; j++) { u += total[j] - run.available[j]; a += total[j]; } return u / a; };
  const safeNow = () => isSafe({ total, maximum, allocation }, { n, m, need, available: run.available }).safe;
  const deadlocked = () => {
    for (let i = 0; i < n; i++) {
      if (run.finished[i]) continue;
      let canMove = true, left = 0;
      for (let j = 0; j < m; j++) { const rest = realNeed[i][j] - allocation[i][j]; if (rest > 0) left += rest; if (rest > 0 && run.available[j] === 0) canMove = false; }
      if (canMove || left === 0) return false;
    }
    return true;
  };
  const give = (p: number, q: number[], sign: 1 | -1) => {
    for (let j = 0; j < m; j++) { run.available[j] -= sign * q[j]; allocation[p][j] += sign * q[j]; need[p][j] -= sign * q[j]; }
  };
  run.tick = () => {
    if (run.end) return null;
    if (run.step >= 200000) { run.end = "limit"; return null; }
    run.step++;
    const p = rand() % n;
    if (run.finished[p]) { run.last = null; return null; }
    let left = 0;
    for (let j = 0; j < m; j++) left += realNeed[p][j] - allocation[p][j];
    if (left <= 0) {
      const returned = [...allocation[p]];
      for (let j = 0; j < m; j++) { run.available[j] += allocation[p][j]; allocation[p][j] = 0; maximum[p][j] = 0; need[p][j] = 0; }
      run.finished[p] = true; run.done++; noProgress = 0;
      run.last = { step: run.step, p, kind: "finish", returned };
      if (run.done === n) run.end = "done";
      return run.last;
    }
    const q: number[] = [];
    for (let j = 0; j < m; j++) { const rest = realNeed[p][j] - allocation[p][j]; q.push(rest > 0 ? 1 + (rand() % rest) : 0); }
    const explain = detect === "every";
    const needBefore = explain ? [...need[p]] : undefined, availBefore = explain ? [...run.available] : undefined;
    let order: number[] | undefined, unsafeNow: boolean | undefined;
    let answer: Answer;
    if (banker) {
      if (q.some((v, j) => v > need[p][j])) answer = "ERROR";
      else if (q.some((v, j) => v > run.available[j])) answer = "WAIT";
      else {
        give(p, q, 1); answer = "GRANTED";
        if (explain) {
          const r = isSafe({ total, maximum, allocation }, { n, m, need, available: run.available });
          if (r.safe) order = r.order; else { give(p, q, -1); answer = "DENIED"; }
        } else if (!safeNow()) { give(p, q, -1); answer = "DENIED"; }
      }
      if (answer === "GRANTED" && !safeNow()) run.errors++;
    } else {
      answer = q.some((v, j) => v > run.available[j]) ? "WAIT" : "GRANTED";
      if (answer === "GRANTED") { give(p, q, 1); if (!safeNow()) { run.wentUnsafe = true; unsafeNow = true; } else unsafeNow = false; }
    }
    if (answer === "GRANTED") { noProgress = 0; run.waiting[p] = 0; run.lastGrant = run.step; }
    else { noProgress++; run.waiting[p]++; run.longestWait = Math.max(run.longestWait, run.waiting[p]); }
    if (answer === "DENIED") run.denied++;
    // check_invariants()
    for (let j = 0; j < m; j++) {
      let s = run.available[j];
      for (let i = 0; i < n; i++) { s += allocation[i][j]; if (need[i][j] !== maximum[i][j] - allocation[i][j] || need[i][j] < 0) run.errors++; }
      if (s !== total[j]) run.errors++;
    }
    run.utilSum += util();
    run.last = { step: run.step, p, kind: "ask", request: q, answer, needBefore, availBefore, order, unsafeNow };
    const limit = detect === "c" ? 50 * n : 0;
    if (noProgress > limit) {
      if (deadlocked()) { run.end = "deadlock"; run.last = { step: run.step, p, kind: "deadlock", request: q, answer, needBefore, availBefore }; }
      else if (detect === "c") noProgress = 0;
    }
    return run.last;
  };
  return run;
}

/** Whole run to the end, exactly like simulate() in banker.c. */
export function simulate(sc: Scenario, seed: number, banker: boolean, google?: ArrayLike<number>, firstTask = 0) {
  const r = createRun(sc, seed, banker, google, firstTask, "c");
  while (!r.end) r.tick();
  return { deadlock: r.end === "deadlock", steps: r.step, denied: r.denied, unsafe: r.wentUnsafe, errors: r.errors, util: r.utilSum / r.step, longestWait: r.longestWait };
}

/** The seeds banker.c uses. */
export const SEEDS = {
  workload: (k: number) => 1000 + k * 7919,
  google: (g: number) => 5000 + g * 7919,
};

/* ---------------- presets (same states as Part 1 of banker.c) ---------------- */

export const PRESETS: Record<string, { label: string; note: string; state: BankState }> = {
  fig76: { label: "Textbook example", note: "Lecture 7, Figure 7.6 · safe", state: { total: [12], maximum: [[4], [6], [8]], allocation: [[1], [4], [5]] } },
  safe: { label: "Safe state", note: "Two types, t = (12, 6) · our Part 1b", state: { total: [12, 6], maximum: [[4, 2], [6, 4], [8, 3]], allocation: [[1, 0], [4, 4], [5, 1]] } },
  unsafe: { label: "Unsafe state", note: "Lecture 7, Figure 7.7", state: { total: [12], maximum: [[10], [5], [3]], allocation: [[8], [2], [1]] } },
};

export function randomState(n: number, m: number, seed: number): BankState {
  const rand = makeRand(seed);
  const total = Array.from({ length: m }, () => 6 + (rand() % 10));
  const maximum = Array.from({ length: n }, () => total.map(t => 1 + (rand() % Math.max(1, Math.floor(t * 0.7)))));
  const allocation = maximum.map(r => r.map(() => 0));
  const free = [...total];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const a = Math.min(free[j], rand() % (maximum[i][j] + 1));
    allocation[i][j] = a; free[j] -= a;
  }
  return { total, maximum, allocation };
}
