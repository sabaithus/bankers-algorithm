# Banker's algorithm — website

Website for Project 10 (Tashkenov Yerassyl, Rysbek Aidos), course Operating Systems.
It shows the same algorithm as `banker.c`, ported line by line to TypeScript.

## Open it
Open `../site/index.html` in any browser (double-click it).
It is one self-contained file (about 1.6 MB): fonts, avatars and the 43,021 Google tasks are inside,
so it works offline and can be sent as a single file (for example in WhatsApp).

## What is inside
| Section | What it shows |
|---|---|
| Project | the 11 objectives and how the work went |
| Deadlock | the four conditions and the banker's idea |
| How it works | Lecture 7 terms, the request decision, Need = Max − Allocation, the safety algorithm step by step |
| Implementation | the functions of `banker.c` and the time of one `is_safe()` check |
| Correctness | Figures 7.6–7.8 and the four answers of a request, computed live |
| Simulator | edit Max / Allocation / Total, see the safety check and send requests |
| Playground | the naive allocator and the banker on the same run, every step explained |
| Experiments, Results | the experiment design, all datasets and Results 1–4 |
| Real data | the Google trace, Results 5–6 and a runner that reproduces the numbers |
| Answers | the three assigned questions and the conclusion |

## Stack
Vite + React 18 + TypeScript (strict) · Tailwind CSS with CSS variables for the light and dark theme ·
Framer Motion · GSAP ScrollTrigger · Lenis smooth scroll · Lucide icons · Inter and JetBrains Mono (bundled).

## Source structure
```
src/core/banker.ts        the algorithm, no UI: derive (Need, Available), validate, isSafe (every step),
                          requestResources, createRun / simulate, UCRT rand(), presets
src/core/banker.test.ts   compares the TypeScript port with the output of banker.c
src/data/googleTasks.ts   43,021 real tasks from the Google cluster trace (whole units)
src/data/results.ts       summary tables printed by banker.c
src/data/avatars.ts       the two avatars (small WebP, embedded)
src/components/           Charts, HeroArt, Rail, SafetyPlayer, Select, People, Reveal, WorkBars
src/sections/             Header, Overview, Deadlock, Design, Implementation, Correctness, Simulator,
                          Playground, Experiments, ResultsSection, RealData, Answers, Footer
src/hooks/                useLenis, useTheme, useInterval
```

## Same numbers as the C program
The random numbers use the same formula as Windows UCRT `rand()`, so with the same seeds the website
gives the same numbers as `banker.c`.
```
npm test
```
checks Figures 7.6–7.8, the four answers of Part 1b, W1–W3 (deadlock % and utilization)
and the Google trace at 40% and 60%. All 15 checks pass.

## Build
```
npm install
npm run dev        # local server with hot reload
npm run build      # dist/index.html: one self-contained file
```
