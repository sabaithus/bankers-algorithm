/* Checks that the TypeScript port gives the same answers as banker.c (data/results.txt). Run: npm test */
declare const process: { exit(code: number): never };
import { PRESETS, isSafe, requestResources, simulate, SEEDS } from "./banker.ts";
import { GOOGLE_TASKS } from "../data/googleTasks.ts";
let failed = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}: ${JSON.stringify(got)}${ok ? "" : "  expected " + JSON.stringify(want)}`);
};
eq("Figure 7.6 safe order", isSafe(PRESETS.fig76.state).order.map(i => "P" + (i + 1)), ["P2", "P3", "P1"]);
eq("Figure 7.7 unsafe", isSafe(PRESETS.unsafe.state).safe, false);
eq("Figure 7.8 P3 asks 1", requestResources(PRESETS.fig76.state, 2, [1]).answer, "DENIED");
const two = PRESETS.safe.state;
eq("Part 1b four answers", [requestResources(two, 2, [1, 0]), requestResources(two, 1, [1, 0]), requestResources(two, 0, [0, 2]), requestResources(two, 1, [0, 1])].map(r => r.answer), ["DENIED", "GRANTED", "WAIT", "ERROR"]);
const W: [string, number, number, number, number, number][] = [["W1", 5, 3, 10, 24.8, 39.3], ["W2", 10, 4, 12, 86.4, 65.4], ["W3", 20, 5, 15, 100.0, 79.1]];
for (const [name, n, m, t, dl, ut] of W) {
  for (const banker of [false, true]) {
    let d = 0, u = 0, e = 0;
    for (let k = 0; k < 1000; k++) { const r = simulate({ type: "random", n, m, t }, SEEDS.workload(k), banker); d += +r.deadlock; u += r.util; e += r.errors; }
    eq(`${name} ${banker ? "banker" : "naive"} deadlock %, errors`, [(d / 10).toFixed(1), e], [banker ? "0.0" : dl.toFixed(1), 0]);
    if (!banker) eq(`${name} naive utilization %`, (u / 10).toFixed(1), ut.toFixed(1));
  }
}
const groups = Math.floor(GOOGLE_TASKS.length / 40);
for (const [load, want] of [[40, "7.6"], [60, "0.7"]] as const) {
  let d = 0;
  for (let g = 0; g < groups; g++) d += +simulate({ type: "google", n: 10, load }, SEEDS.google(g), false, GOOGLE_TASKS, g * 10).deadlock;
  eq(`Google ${load}% naive deadlock %`, (100 * d / groups).toFixed(1), want);
}
console.log(failed ? `${failed} FAILED` : "All checks match banker.c");
process.exit(failed ? 1 : 0);
