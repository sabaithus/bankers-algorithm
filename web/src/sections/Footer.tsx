import { CheckCircle2 } from "lucide-react";

const CHECKS = ["Figure 7.6: safe, order P2 → P3 → P1", "Figure 7.7: unsafe", "Figure 7.8: request denied", "Part 1b: DENIED, GRANTED, WAIT, ERROR", "W1–W3 deadlock % and utilization", "Google trace 40% and 60%: 7.6% and 0.7%"];

export function Footer() {
  return (
    <footer className="band alt">
      <div className="wrap grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6">
        <div>
          <h3>Same numbers as the C program</h3>
          <p className="text-[15px]">The page uses banker.c’s logic ported line by line to TypeScript, with the same random number generator as Windows UCRT <span className="num">rand()</span>. A test (<span className="num">npm test</span>) checks it against the C output:</p>
          <ul className="grid sm:grid-cols-2 gap-1.5 p-0 m-0 list-none">{CHECKS.map(c => <li key={c} className="flex items-start gap-2 text-[14px]"><CheckCircle2 size={17} className="text-safe mt-0.5" />{c}</li>)}</ul>
        </div>
        <div className="text-[14px] text-dim leading-relaxed">
          <b>Project 10 · Banker’s Algorithm for Deadlock Avoidance</b><br />Operating Systems<br />Tashkenov Yerassyl &amp; Rysbek Aidos
          <br /><br />Real data: Google cluster-usage traces, clusterdata-2011-2 · <a className="text-acc underline" href="https://github.com/google/cluster-data">github.com/google/cluster-data</a>
        </div>
      </div>
    </footer>
  );
}
