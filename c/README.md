# Project 10 — Banker's Algorithm · Final version with real data

**Team:** Tashkenov Yerassyl · Rysbek Aidos
**Language:** standalone C (C99), one file `banker.c`

## What is new for the final

1. **Real dataset:** 43,021 real tasks from the Google cluster trace (clusterdata-2011-2).
2. **Part 3:** the Banker's algorithm and the naive allocator are now also tested on these real tasks.
3. **Every experiment now saves its raw data:** one row per run, at least 1,000 rows in each file.

## The real dataset

**Source:** Google Cluster Data, `clusterdata-2011-2`. It records 29 days of a Google production cluster of about 12,500 machines in May 2011.

- Repository: https://github.com/google/cluster-data
- Description: https://github.com/google/cluster-data/blob/master/ClusterData2011_2.md
- Bucket: `gs://clusterdata-2011-2/`
- Citation: C. Reiss, J. Wilkes, J. L. Hellerstein. *Google cluster-usage traces: format + schema.* Google Inc., 2011.

**Original files we used:**

| File | What it contains | SHA-256 (matches Google's `SHA256SUM`) |
|---|---|---|
| `task_events/part-00000-of-00500.csv.gz` | What each task **asked for** | `eae977d5…e10f18`* |
| `task_usage/part-00000-of-00500.csv.gz` | What each task **really used** | `841254d3…1c6e28` |

\* Full hashes are in `dataset_source/checksums.txt`.

**How `google_tasks.csv` was made** (`dataset_source/prepare_google.py`):

- We kept tasks that were submitted with a resource request, ran, and **finished normally**.
- One row is one task: what it requested and its peak usage. The rows are in order of arrival.
- Result: **43,021 rows**. The original numbers were not changed.

**How the trace maps to the Banker's algorithm:**

| Banker's algorithm | Google trace |
|---|---|
| Process | One real task |
| Resource types | Memory and disk (2 types) |
| Max, declared in advance | The task's memory request and disk request |
| Real need | The task's peak memory and disk usage, at most its request |
| Total units *t* | A percentage (40–80%) of what the group declared |

**Why not CPU?** CPU can be taken away from a task (preempted). The Banker's algorithm is for resources that cannot be taken back, like memory and disk. The trace confirms this: 96% of tasks used more CPU than they requested, because Google treats CPU as flexible.

**Units:** the trace gives values as fractions of the biggest machine. We use 1 memory unit = 0.001 of a machine's memory and 1 disk unit = 0.00001 of a machine's disk, rounded up.

## Web version

Open `site/index.html` in any browser. It is one self-contained file.

- It uses the same logic as `banker.c`, and the same random number generator as Windows UCRT `rand()`.
- So with the same seeds it prints the same numbers: W1–W3 in section 3 and Part 3A in section 4 match `results.txt`.
- It holds the same 43,021 real tasks, already in whole units.
- Source code (React + TypeScript) and its test against `banker.c` are in `../web`.

## How to run (Windows, MSYS2 UCRT64)

```bash
cd c
gcc -O2 -std=c99 -o banker banker.c
./banker
```

`google_tasks.csv` must be in the same folder as `banker.exe`. The program runs in about 7–10 seconds.

To check against our results:

```bash
./banker > my_output.txt
diff data/results.txt my_output.txt
```

Only the microsecond timings differ between computers.

## All datasets

### Raw data (one row per run or task, all ≥ 1,000 rows)

| File | Rows | One row = | Experiment |
|---|---:|---|---|
| `google_tasks.csv` | 43,021 | One real Google task | Input data |
| `google_runs.csv` | 43,020 | One run on real tasks | 3A: machine size 40–80% |
| `google_sweep_runs.csv` | 20,000 | One run on real tasks | 3B: 2 … 20 tasks |
| `google_unsafe_runs.csv` | 8,604 | One pair of runs | 3C: real need vs worst case |
| `sweep_runs.csv` | 10,000 | One run | 2B: 2 … 20 processes |
| `runs.csv` | 6,000 | One run | 2A: workloads W1–W3 |
| `unsafe_runs.csv` | 5,000 | One pair of runs (naive + banker) | 2C: unsafe vs deadlock |
| `trace.csv` | 1,000 | One step of one run | 2D |
| `timing_runs.csv` | 1,000 | One time measurement | 2E |

### Summary tables (computed from the raw data above)

| File | Rows | Computed from |
|---|---:|---|
| `workloads.csv` | 6 | `runs.csv` |
| `sweep_n.csv` | 10 | `sweep_runs.csv` |
| `unsafe_vs_deadlock.csv` | 5 | `unsafe_runs.csv` |
| `timing.csv` | 5 | `timing_runs.csv` (average of 200 measurements) |
| `google_load.csv` | 5 | `google_runs.csv` |
| `google_sweep_n.csv` | 10 | `google_sweep_runs.csv` |
| `google_unsafe.csv` | 2 | `google_unsafe_runs.csv` |

Every summary row is a count or average of its raw rows. For example, in `google_runs.csv`, filter `load_pct = 40` and `policy = naive`. Out of 4,302 rows, 325 have `deadlock = 1`, which gives 7.6%.

## Main results on real data

| Machine size | Naive: deadlock | Naive: went unsafe | Banker: deadlock | Banker: denied per run |
|---|---:|---:|---:|---:|
| 40% | 7.6% | 38.8% | **0.0%** | 3.9 |
| 50% | 2.2% | 17.4% | **0.0%** | 1.0 |
| 60% | 0.7% | 5.9% | **0.0%** | 0.3 |
| 70% | 0.1% | 1.5% | **0.0%** | 0.1 |
| 80% | 0.0% | 0.1% | **0.0%** | 0.0 |

- Real tasks used on average **48% of the memory** they requested, and 98.5% used less than they declared.
- Because of this, deadlocks on real data are much rarer than in the random simulation. The banker still prevents all of them, and when the machine is not small it costs almost nothing.
- **Real need vs worst case (3C):** if every task used its full request, unsafe always became deadlock (20.8% and 20.8%). With the real usage from the trace, only 0.8% deadlocked out of 5.9% unsafe. This confirms on real data that **unsafe ≠ deadlock**.

## Limitations of the real-data part

- The trace gives what each task requested and its peak usage, but not the order of its requests. Like in Part 2, each task asks for random portions until it reaches its real need.
- We used one of 500 parts of the trace, which covers about the first 1.5 hours.
- A group is 10 (or 2–20) tasks that arrived one after another. The machine size is chosen by us (40–80% of what the group declared), not taken from the trace.

## Correctness checks

- Lecture Figures 7.6, 7.7 and 7.8 give the same answers as in Lecture 7.
- Parts 1 and 2 give exactly the same numbers as the version we presented before.
- After every step of every run (106,228 runs: 26,000 random + 80,228 on real tasks): Need = Max − Allocation, Need ≥ 0, Available + Σ Allocation = Total. **0 errors.**
- Under the banker, every granted state is checked again with `is_safe()`: always safe.
