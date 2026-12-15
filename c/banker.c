/*
 * OS Mini Project 10 - Banker's Algorithm for Deadlock Avoidance
 * Team: Tashkenov Yerassyl, Rysbek Aidos
 *
 * Compile and run (MSYS2 UCRT64):
 *     gcc -O2 -std=c99 -o banker banker.c
 *     ./banker
 *   (google_tasks.csv must be in the same folder for Part 3)
 *
 * Words from the lecture (Ch.7, Dijkstra's Banker's Algorithm):
 *     max(Pi)   = maximum need   -> maximum[i][j]
 *     loan(Pi)  = current loan   -> allocation[i][j]
 *     claim(Pi) = current claim  -> need[i][j]     (claim = max - loan)
 *     a         = available      -> available[j]   (a = t - sum of loans)
 * The lecture uses one resource type. We use the same idea for several
 * resource types (one column for each type).
 */

#include <stdio.h>
#include <stdlib.h>
#include <time.h>

#define MAX_P 64      /* max number of processes */
#define MAX_R 8       /* max number of resource types */

/* answers of request_resources() */
#define GRANTED 0
#define ERROR_TOO_MUCH 1    /* asked more than its claim */
#define MUST_WAIT 2         /* not enough available now */
#define DENIED_UNSAFE 3     /* would go to an unsafe state */

/* ----------- state of the system ----------- */
int n;                       /* number of processes */
int m;                       /* number of resource types */
int available[MAX_R];
int maximum[MAX_P][MAX_R];
int allocation[MAX_P][MAX_R];
int need[MAX_P][MAX_R];
int safe_order[MAX_P];

void calculate_need() {
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++)
            need[i][j] = maximum[i][j] - allocation[i][j];
}

/* Safe state check: can all processes finish in some order?
   returns 1 = safe, 0 = unsafe. The order is saved in safe_order[] */
int is_safe() {
    int work[MAX_R];
    int finish[MAX_P];
    int count = 0;

    for (int j = 0; j < m; j++) work[j] = available[j];
    for (int i = 0; i < n; i++) finish[i] = 0;

    while (count < n) {
        int found = 0;
        for (int i = 0; i < n; i++) {
            if (finish[i] == 1) continue;

            int can_finish = 1;
            for (int j = 0; j < m; j++)
                if (need[i][j] > work[j]) can_finish = 0;

            if (can_finish == 1) {
                /* process i finishes and returns its loan */
                for (int j = 0; j < m; j++) work[j] = work[j] + allocation[i][j];
                finish[i] = 1;
                safe_order[count] = i;
                count++;
                found = 1;
            }
        }
        if (found == 0) return 0;   /* nobody can finish -> unsafe */
    }
    return 1;
}

/* process p asks for request[] */
int request_resources(int p, int request[]) {
    for (int j = 0; j < m; j++)
        if (request[j] > need[p][j]) return ERROR_TOO_MUCH;

    for (int j = 0; j < m; j++)
        if (request[j] > available[j]) return MUST_WAIT;

    /* give the resources for a moment */
    for (int j = 0; j < m; j++) {
        available[j] = available[j] - request[j];
        allocation[p][j] = allocation[p][j] + request[j];
        need[p][j] = need[p][j] - request[j];
    }

    if (is_safe() == 1) return GRANTED;

    /* unsafe -> take them back */
    for (int j = 0; j < m; j++) {
        available[j] = available[j] + request[j];
        allocation[p][j] = allocation[p][j] - request[j];
        need[p][j] = need[p][j] + request[j];
    }
    return DENIED_UNSAFE;
}

/* ----------- printing ----------- */
void print_answer(int answer) {
    if (answer == GRANTED) printf("GRANTED\n");
    if (answer == ERROR_TOO_MUCH) printf("ERROR (more than its claim)\n");
    if (answer == MUST_WAIT) printf("WAIT (not enough available)\n");
    if (answer == DENIED_UNSAFE) printf("DENIED (state would be unsafe)\n");
}

void print_state() {
    printf("  Process   max      loan     claim\n");
    for (int i = 0; i < n; i++) {
        printf("  P%d        ", i + 1);
        for (int j = 0; j < m; j++) printf("%d ", maximum[i][j]);
        printf("    ");
        for (int j = 0; j < m; j++) printf("%d ", allocation[i][j]);
        printf("    ");
        for (int j = 0; j < m; j++) printf("%d ", need[i][j]);
        printf("\n");
    }
    printf("  a = ");
    for (int j = 0; j < m; j++) printf("%d ", available[j]);
    printf("\n");
    if (is_safe() == 1) {
        printf("  SAFE, order: ");
        for (int k = 0; k < n; k++) printf("P%d ", safe_order[k] + 1);
        printf("\n");
    } else {
        printf("  UNSAFE\n");
    }
}

/* load a state with one resource type (like the lecture) */
void load_one_type(int procs, int total, int max_list[], int loan_list[]) {
    n = procs;
    m = 1;
    available[0] = total;
    for (int i = 0; i < n; i++) {
        maximum[i][0] = max_list[i];
        allocation[i][0] = loan_list[i];
        available[0] = available[0] - loan_list[i];
    }
    calculate_need();
}

/* our example with 2 resource types:
   A = tape drives (12, same as Figure 7.6), B = scanners (6) */
void load_two_types() {
    int max_list[3][2]  = {{4, 2}, {6, 4}, {8, 3}};
    int loan_list[3][2] = {{1, 0}, {4, 4}, {5, 1}};
    int total[2] = {12, 6};
    n = 3;
    m = 2;
    for (int j = 0; j < m; j++) available[j] = total[j];
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            maximum[i][j] = max_list[i][j];
            allocation[i][j] = loan_list[i][j];
            available[j] = available[j] - loan_list[i][j];
        }
    }
    calculate_need();
}

/* =============== PART 1: examples =============== */
void part1_examples() {
    printf("===== PART 1: lecture examples (one resource type, t = 12) =====\n");

    int max76[3] = {4, 6, 8}, loan76[3] = {1, 4, 5};
    printf("\nFigure 7.6:\n");
    load_one_type(3, 12, max76, loan76);
    print_state();

    int max77[3] = {10, 5, 3}, loan77[3] = {8, 2, 1};
    printf("\nFigure 7.7:\n");
    load_one_type(3, 12, max77, loan77);
    print_state();

    printf("\nFigure 7.8: start from 7.6, P3 asks for 1 more -> ");
    load_one_type(3, 12, max76, loan76);
    int one[1] = {1};
    print_answer(request_resources(2, one));

    printf("\n===== PART 1b: our example with two resource types =====\n");
    printf("A = tape drives (t = 12), B = scanners (t = 6)\n");
    load_two_types();
    print_state();

    int r1[2] = {1, 0};
    printf("P3 asks (1,0) -> ");          /* same as Figure 7.8 */
    print_answer(request_resources(2, r1));
    load_two_types();

    int r2[2] = {1, 0};
    printf("P2 asks (1,0) -> ");
    print_answer(request_resources(1, r2));
    load_two_types();

    int r3[2] = {0, 2};
    printf("P1 asks (0,2) -> ");
    print_answer(request_resources(0, r3));
    load_two_types();

    int r4[2] = {0, 1};
    printf("P2 asks (0,1) -> ");
    print_answer(request_resources(1, r4));
}

/* =============== PART 2: simulation =============== */
/*
 * Every process gets a random max. At each step a random process asks
 * for a random part of what it still needs. When it has everything, it
 * finishes and returns its whole loan.
 *   use_banker = 1 -> Banker's algorithm decides
 *   use_banker = 0 -> naive: give it if it is available
 *   early = % of processes that really need less than their max
 */

/* results of one run (global, so we do not need a struct) */
int r_deadlock, r_steps, r_denied, r_unsafe, r_errors, r_longest_wait;
int r_last_grant;         /* step of the last granted request */
double r_util;
double r_util_end;        /* utilization when the run stopped */

int real_need[MAX_P][MAX_R];
int finished[MAX_P];
int waiting[MAX_P];          /* how many times in a row p did not get its request */
double trace[1000];          /* utilization at every step (for one picture) */

int total_units[MAX_R];       /* t for every resource type */

double utilization() {
    int used = 0, all = 0;
    for (int j = 0; j < m; j++) {
        used = used + (total_units[j] - available[j]);
        all = all + total_units[j];
    }
    return (double)used / all;
}

/* invariants: claim = max - loan, claim >= 0, nothing lost */
void check_invariants() {
    for (int j = 0; j < m; j++) {
        int sum = available[j];
        for (int i = 0; i < n; i++) {
            sum = sum + allocation[i][j];
            if (need[i][j] != maximum[i][j] - allocation[i][j]) r_errors++;
            if (need[i][j] < 0) r_errors++;
        }
        if (sum != total_units[j]) r_errors++;
    }
}

/* Deadlock check, like "reduction of resource-allocation graphs" from the
   lecture: if no waiting process can get even 1 of each resource it still
   needs, nobody can move -> deadlock */
int is_deadlocked() {
    for (int i = 0; i < n; i++) {
        if (finished[i]) continue;
        int can_move = 1;
        int left = 0;
        for (int j = 0; j < m; j++) {
            int rest = real_need[i][j] - allocation[i][j];
            if (rest > 0) left = left + rest;
            if (rest > 0 && available[j] == 0) can_move = 0;
        }
        if (can_move == 1 || left == 0) return 0;
    }
    return 1;
}

/* start of a run with RANDOM processes (Part 2) */
void setup_random(int procs, int types, int total, unsigned int seed, int early) {
    n = procs;
    m = types;
    srand(seed);
    for (int j = 0; j < m; j++) {
        total_units[j] = total;
        available[j] = total;
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            maximum[i][j] = 1 + rand() % (total * 6 / 10);
            allocation[i][j] = 0;
            real_need[i][j] = maximum[i][j];
        }
    }
    for (int i = 0; i < n; i++) {
        if (rand() % 100 < early) {
            for (int j = 0; j < m; j++) real_need[i][j] = 1 + rand() % maximum[i][j];
        }
    }
    calculate_need();
}

/* the run itself: random process asks, the allocator decides */
void run_simulation(int use_banker, int save_trace) {
    int done = 0;
    int no_progress = 0;
    double util_sum = 0;

    r_deadlock = 0; r_steps = 0; r_denied = 0; r_unsafe = 0; r_errors = 0; r_longest_wait = 0; r_last_grant = 0;
    for (int i = 0; i < n; i++) {
        finished[i] = 0;
        waiting[i] = 0;
    }

    while (done < n && r_steps < 200000) {
        r_steps++;
        if (save_trace && r_steps <= 1000) trace[r_steps - 1] = utilization();

        int p = rand() % n;
        if (finished[p]) continue;

        int left = 0;
        for (int j = 0; j < m; j++) left = left + real_need[p][j] - allocation[p][j];

        if (left <= 0) {
            /* p finished: return the whole loan */
            for (int j = 0; j < m; j++) {
                available[j] = available[j] + allocation[p][j];
                allocation[p][j] = 0;
                maximum[p][j] = 0;
                need[p][j] = 0;
            }
            finished[p] = 1;
            done++;
            no_progress = 0;
            if (save_trace && r_steps <= 1000) trace[r_steps - 1] = utilization();
            continue;
        }

        int request[MAX_R];
        for (int j = 0; j < m; j++) {
            int rest = real_need[p][j] - allocation[p][j];
            if (rest > 0) request[j] = 1 + rand() % rest;
            else request[j] = 0;
        }

        int answer;
        if (use_banker == 1) {
            answer = request_resources(p, request);
            if (answer == GRANTED && is_safe() == 0) r_errors++;   /* must never happen */
        } else {
            answer = GRANTED;
            for (int j = 0; j < m; j++)
                if (request[j] > available[j]) answer = MUST_WAIT;
            if (answer == GRANTED) {
                for (int j = 0; j < m; j++) {
                    available[j] = available[j] - request[j];
                    allocation[p][j] = allocation[p][j] + request[j];
                    need[p][j] = need[p][j] - request[j];
                }
                if (is_safe() == 0) r_unsafe = 1;
            }
        }

        if (answer == GRANTED) {
            no_progress = 0;
            waiting[p] = 0;
            r_last_grant = r_steps;
        } else {
            no_progress++;
            waiting[p]++;
            if (waiting[p] > r_longest_wait) r_longest_wait = waiting[p];
        }
        if (answer == DENIED_UNSAFE) r_denied++;

        check_invariants();
        util_sum = util_sum + utilization();
        if (save_trace && r_steps <= 1000) trace[r_steps - 1] = utilization();

        if (no_progress > 50 * n) {
            if (is_deadlocked()) {
                r_deadlock = 1;
                break;
            }
            no_progress = 0;
        }
    }
    r_util = util_sum / r_steps;
    r_util_end = utilization();
}

/* one run with random processes = setup + run (used by Part 2) */
void simulate(int procs, int types, int total, int use_banker, unsigned int seed, int early, int save_trace) {
    setup_random(procs, types, total, seed, early);
    run_simulation(use_banker, save_trace);
}

/* ---- experiment A: three workloads ---- */
void experiment_workloads() {
    int procs[3] = {5, 10, 20};
    int types[3] = {3, 4, 5};
    int total[3] = {10, 12, 15};
    int runs = 1000;

    FILE *f = fopen("workloads.csv", "w");
    FILE *all = fopen("runs.csv", "w");   /* one line for every run */
    fprintf(all, "workload,policy,run,deadlock,steps,last_grant,util,util_end,denied,longest_wait,errors\n");
    fprintf(f, "workload,policy,deadlock_pct,util_pct,avg_steps,denied_per_run,avg_longest_wait,max_longest_wait,errors\n");
    printf("\n===== PART 2A: banker vs naive, %d runs each =====\n", runs);
    printf("workload policy  deadlock  util    steps  denied  longest wait (avg/max)  errors\n");

    for (int w = 0; w < 3; w++) {
        for (int b = 0; b <= 1; b++) {
            int deadlocks = 0, ok_runs = 0, errors = 0, max_wait = 0;
            double util = 0, steps = 0, denied = 0, wait_sum = 0;
            for (int t = 0; t < runs; t++) {
                simulate(procs[w], types[w], total[w], b, 1000 + t * 7919, 0, 0);
                fprintf(all, "W%d,%s,%d,%d,%d,%d,%.4f,%.4f,%d,%d,%d\n", w + 1, b ? "banker" : "naive", t,
                        r_deadlock, r_steps, r_last_grant, r_util, r_util_end, r_denied, r_longest_wait, r_errors);
                deadlocks += r_deadlock;
                util += r_util;
                denied += r_denied;
                errors += r_errors;
                if (r_deadlock == 0) {
                    steps += r_steps;
                    wait_sum += r_longest_wait;
                    if (r_longest_wait > max_wait) max_wait = r_longest_wait;
                    ok_runs++;
                }
            }
            double avg_steps = 0, avg_wait = 0;
            if (ok_runs > 0) {
                avg_steps = steps / ok_runs;
                avg_wait = wait_sum / ok_runs;
            }
            printf("W%d       %-6s  %5.1f%%   %5.1f%%  %5.0f  %5.1f   %5.1f / %d   %d\n", w + 1, b ? "banker" : "naive",
                   100.0 * deadlocks / runs, 100.0 * util / runs, avg_steps, denied / runs, avg_wait, max_wait, errors);
            fprintf(f, "W%d,%s,%.1f,%.1f,%.0f,%.1f,%.1f,%d,%d\n", w + 1, b ? "banker" : "naive",
                    100.0 * deadlocks / runs, 100.0 * util / runs, avg_steps, denied / runs, avg_wait, max_wait, errors);
        }
    }
    fclose(f);
    fclose(all);
}

/* ---- experiment B: change the number of processes ---- */
void experiment_process_count() {
    int runs = 500;
    FILE *f = fopen("sweep_n.csv", "w");
    FILE *raw = fopen("sweep_runs.csv", "w");   /* one line for every run */
    fprintf(f, "n,naive_deadlock_pct,banker_deadlock_pct,naive_util,banker_util,banker_denied_per_run,errors\n");
    fprintf(raw, "n,run,seed,policy,deadlock,steps,util,denied,longest_wait,errors\n");
    printf("\n===== PART 2B: number of processes (4 types, 12 each, %d runs) =====\n", runs);

    for (int procs = 2; procs <= 20; procs = procs + 2) {
        int dl_naive = 0, dl_banker = 0, errors = 0;
        double u_naive = 0, u_banker = 0, denied = 0;
        for (int t = 0; t < runs; t++) {
            unsigned int seed = 77 + t * 104729;
            simulate(procs, 4, 12, 0, seed, 0, 0);
            dl_naive += r_deadlock; u_naive += r_util; errors += r_errors;
            fprintf(raw, "%d,%d,%u,naive,%d,%d,%.4f,%d,%d,%d\n", procs, t, seed, r_deadlock, r_steps, r_util, r_denied, r_longest_wait, r_errors);
            simulate(procs, 4, 12, 1, seed, 0, 0);
            dl_banker += r_deadlock; u_banker += r_util; errors += r_errors; denied += r_denied;
            fprintf(raw, "%d,%d,%u,banker,%d,%d,%.4f,%d,%d,%d\n", procs, t, seed, r_deadlock, r_steps, r_util, r_denied, r_longest_wait, r_errors);
        }
        printf("n=%2d  deadlock naive %5.1f%% banker %4.1f%%   util naive %4.1f%% banker %4.1f%%   denied/run %5.1f   errors %d\n",
               procs, 100.0 * dl_naive / runs, 100.0 * dl_banker / runs, 100 * u_naive / runs, 100 * u_banker / runs,
               denied / runs, errors);
        fprintf(f, "%d,%.1f,%.1f,%.1f,%.1f,%.2f,%d\n", procs, 100.0 * dl_naive / runs, 100.0 * dl_banker / runs,
                100 * u_naive / runs, 100 * u_banker / runs, denied / runs, errors);
    }
    fclose(f);
    fclose(raw);
}

/* ---- experiment C: unsafe state vs deadlock ---- */
void experiment_unsafe() {
    int runs = 1000;
    int early[5] = {0, 25, 50, 75, 100};
    FILE *f = fopen("unsafe_vs_deadlock.csv", "w");
    FILE *raw = fopen("unsafe_runs.csv", "w");   /* one line for every pair of runs */
    fprintf(f, "early_pct,went_unsafe_pct,deadlock_pct,unsafe_but_finished_pct,banker_denied_per_run\n");
    fprintf(raw, "early_pct,run,seed,naive_unsafe,naive_deadlock,naive_steps,banker_deadlock,banker_denied,banker_steps\n");
    printf("\n===== PART 2C: unsafe state vs deadlock (10 proc, 4 types, naive, %d runs) =====\n", runs);

    for (int k = 0; k < 5; k++) {
        int unsafe = 0, deadlock = 0, unsafe_ok = 0;
        double denied = 0;
        for (int t = 0; t < runs; t++) {
            unsigned int seed = 9001 + t * 7919;
            simulate(10, 4, 12, 0, seed, early[k], 0);
            unsafe += r_unsafe;
            deadlock += r_deadlock;
            if (r_unsafe == 1 && r_deadlock == 0) unsafe_ok++;
            int n_unsafe = r_unsafe, n_dead = r_deadlock, n_steps = r_steps;
            simulate(10, 4, 12, 1, seed, early[k], 0);
            denied += r_denied;
            fprintf(raw, "%d,%d,%u,%d,%d,%d,%d,%d,%d\n", early[k], t, seed, n_unsafe, n_dead, n_steps, r_deadlock, r_denied, r_steps);
        }
        double ok_pct = 0;
        if (unsafe > 0) ok_pct = 100.0 * unsafe_ok / unsafe;
        printf("finish early %3d%%: went unsafe %5.1f%%  deadlock %5.1f%%  unsafe but finished %5.1f%%  banker denied/run %.1f\n",
               early[k], 100.0 * unsafe / runs, 100.0 * deadlock / runs, ok_pct, denied / runs);
        fprintf(f, "%d,%.1f,%.1f,%.1f,%.2f\n", early[k], 100.0 * unsafe / runs, 100.0 * deadlock / runs, ok_pct, denied / runs);
    }
    fclose(f);
    fclose(raw);
}

/* ---- experiment D: one run, step by step ---- */
void experiment_trace() {
    double naive_trace[1000];
    int naive_steps = 0;
    unsigned int seed = 0;

    for (int t = 0; t < 1000; t++) {        /* find a run where naive gets stuck */
        simulate(10, 4, 12, 0, 1000 + t * 7919, 0, 1);
        if (r_deadlock == 1 && r_steps > 600 && r_steps < 760) {
            seed = 1000 + t * 7919;
            break;
        }
    }
    naive_steps = r_steps;
    for (int s = 0; s < 1000; s++) naive_trace[s] = trace[s];
    simulate(10, 4, 12, 1, seed, 0, 1);

    FILE *f = fopen("trace.csv", "w");
    fprintf(f, "step,naive_util,banker_util\n");
    for (int s = 0; s < 1000; s++) {
        double a = naive_trace[naive_steps - 1];
        if (s < naive_steps) a = naive_trace[s];
        double b = 0;
        if (s < r_steps) b = trace[s];
        fprintf(f, "%d,%.4f,%.4f\n", s + 1, a, b);
    }
    fclose(f);
    printf("\n===== PART 2D: one run (seed %u): naive got stuck, banker finished in %d steps =====\n", seed, r_steps);
}

/* ---- experiment E: how long does one safe-state check take? ---- */
void experiment_time() {
    int sizes[5] = {4, 8, 16, 32, 64};
    FILE *f = fopen("timing.csv", "w");
    FILE *raw = fopen("timing_runs.csv", "w");   /* every single measurement */
    fprintf(f, "n,m,us_per_check\n");
    fprintf(raw, "n,m,measurement,checks,safe_answers,us_per_check\n");
    printf("\n===== PART 2E: time of one safe-state check (4 resource types) =====\n");

    for (int k = 0; k < 5; k++) {
        n = sizes[k];
        m = 4;
        /* hard case: only the last process can finish first,
           so the check has to go through the list many times */
        for (int j = 0; j < m; j++) available[j] = 1;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                allocation[i][j] = 1;
                maximum[i][j] = 1 + (n - i);
            }
        }
        calculate_need();

        /* 200 measurements; in each one we time many checks in a row,
           because one check is too fast for clock() */
        int repeat = 2000000 / (n * n);
        double sum_us = 0;
        for (int k2 = 0; k2 < 200; k2++) {
            int safe_count = 0;
            clock_t start = clock();
            for (int r = 0; r < repeat; r++) safe_count += is_safe();
            double one = 1000000.0 * (clock() - start) / CLOCKS_PER_SEC / repeat;
            fprintf(raw, "%d,%d,%d,%d,%d,%.4f\n", n, m, k2 + 1, repeat, safe_count, one);
            sum_us = sum_us + one;
        }
        double us = sum_us / 200;
        printf("n=%2d: %.3f microseconds per check (average of 200 measurements)\n", n, us);
        fprintf(f, "%d,%d,%.4f\n", n, m, us);
    }
    fclose(f);
    fclose(raw);
}

/* =============== PART 3: real data (Google cluster trace) =============== */
/*
 * google_tasks.csv = 43,021 real tasks from Google's cluster trace
 * (clusterdata-2011-2, files task_events and task_usage, part 00000).
 * For every task we know what it ASKED for and what it really USED.
 *   asked for (memory request, disk request) -> max   (declared in advance)
 *   really used (peak memory, peak disk)     -> the real need
 * CPU is not used: CPU can be taken away (preempted), so it does not
 * fit the Banker's algorithm, which is for resources that cannot be
 * taken back.
 * Values in the trace are fractions of the biggest machine, so we turn
 * them into whole units:
 *   1 memory unit = 0.001 of a machine's memory
 *   1 disk unit   = 0.00001 of a machine's disk
 * A group = n tasks that arrived one after another in the trace.
 * The machine gets load% of what the group declared in total
 * (but at least the biggest single max, so every task can finish alone).
 */
#define MAX_TASKS 50000
#define MEM_UNIT 0.001
#define DISK_UNIT 0.00001

int g_count = 0;
double g_mem_req[MAX_TASKS], g_disk_req[MAX_TASKS];
double g_mem_used[MAX_TASKS], g_disk_used[MAX_TASKS];

int to_units(double x, double unit) {
    double v = x / unit;
    int u = (int)v;
    if (v - u > 0.000001) u++;      /* round up */
    if (u < 1) u = 1;
    return u;
}

int load_google(const char *file) {
    FILE *f = fopen(file, "r");
    if (f == NULL) return 0;
    char header[512];
    if (fgets(header, sizeof(header), f) == NULL) {   /* skip the first line */
        fclose(f);
        return 0;
    }
    long long job, time;
    int task, prio;
    double cpu_r, mem_r, disk_r, cpu_u, mem_u, disk_u;
    while (g_count < MAX_TASKS &&
           fscanf(f, "%lld,%d,%d,%lld,%lf,%lf,%lf,%lf,%lf,%lf", &job, &task, &prio, &time,
                  &cpu_r, &mem_r, &disk_r, &cpu_u, &mem_u, &disk_u) == 10) {
        g_mem_req[g_count] = mem_r;
        g_disk_req[g_count] = disk_r;
        g_mem_used[g_count] = mem_u;
        g_disk_used[g_count] = disk_u;
        g_count++;
    }
    fclose(f);
    return g_count;
}

/* start of a run with REAL tasks first .. first+procs-1
   worst = 1 -> pretend every task really uses its whole max */
void setup_google(int first, int procs, int load, unsigned int seed, int worst) {
    n = procs;
    m = 2;
    srand(seed);
    int sum[2] = {0, 0}, biggest[2] = {0, 0};
    for (int i = 0; i < n; i++) {
        int t = first + i;
        double mem_real = g_mem_used[t], disk_real = g_disk_used[t];
        if (mem_real > g_mem_req[t]) mem_real = g_mem_req[t];      /* never more than declared */
        if (disk_real > g_disk_req[t]) disk_real = g_disk_req[t];
        maximum[i][0] = to_units(g_mem_req[t], MEM_UNIT);
        maximum[i][1] = to_units(g_disk_req[t], DISK_UNIT);
        real_need[i][0] = to_units(mem_real, MEM_UNIT);
        real_need[i][1] = to_units(disk_real, DISK_UNIT);
        if (worst == 1) {
            real_need[i][0] = maximum[i][0];
            real_need[i][1] = maximum[i][1];
        }
        for (int j = 0; j < m; j++) {
            allocation[i][j] = 0;
            sum[j] = sum[j] + maximum[i][j];
            if (maximum[i][j] > biggest[j]) biggest[j] = maximum[i][j];
        }
    }
    for (int j = 0; j < m; j++) {
        total_units[j] = sum[j] * load / 100;
        if (total_units[j] < biggest[j]) total_units[j] = biggest[j];
        available[j] = total_units[j];
    }
    calculate_need();
}

void describe_google() {
    double mem_share = 0, disk_share = 0;
    int mem_less = 0;
    for (int t = 0; t < g_count; t++) {
        double a = g_mem_used[t] / g_mem_req[t], b = g_disk_used[t] / g_disk_req[t];
        if (a > 1) a = 1;
        if (b > 1) b = 1;
        mem_share = mem_share + a;
        disk_share = disk_share + b;
        if (g_mem_used[t] < g_mem_req[t]) mem_less++;
    }
    printf("Real tasks loaded: %d\n", g_count);
    printf("On average a task really used %.1f%% of the memory and %.1f%% of the disk it asked for\n",
           100 * mem_share / g_count, 100 * disk_share / g_count);
    printf("%.1f%% of tasks used less memory than they declared\n", 100.0 * mem_less / g_count);
}

/* ---- experiment 3A: real tasks, machine size from 40% to 80% ---- */
void experiment_google_load() {
    int procs = 10;
    int groups = g_count / procs;
    int loads[5] = {40, 50, 60, 70, 80};
    FILE *f = fopen("google_load.csv", "w");
    FILE *raw = fopen("google_runs.csv", "w");
    fprintf(f, "load_pct,groups,naive_deadlock_pct,banker_deadlock_pct,naive_unsafe_pct,naive_util,banker_util,banker_denied_per_run,errors\n");
    fprintf(raw, "load_pct,group,first_task,seed,policy,deadlock,went_unsafe,steps,util,denied,longest_wait,errors\n");
    printf("\n===== PART 3A: real Google tasks, %d per group, %d groups, both allocators =====\n", procs, groups);
    printf("machine size = %% of what the group declared\n");

    for (int k = 0; k < 5; k++) {
        int dl_naive = 0, dl_banker = 0, unsafe = 0, errors = 0;
        double u_naive = 0, u_banker = 0, denied = 0;
        for (int g = 0; g < groups; g++) {
            unsigned int seed = 5000 + g * 7919;
            for (int b = 0; b <= 1; b++) {
                setup_google(g * procs, procs, loads[k], seed, 0);
                run_simulation(b, 0);
                fprintf(raw, "%d,%d,%d,%u,%s,%d,%d,%d,%.4f,%d,%d,%d\n", loads[k], g, g * procs, seed,
                        b ? "banker" : "naive", r_deadlock, r_unsafe, r_steps, r_util, r_denied, r_longest_wait, r_errors);
                errors += r_errors;
                if (b == 0) { dl_naive += r_deadlock; unsafe += r_unsafe; u_naive += r_util; }
                else { dl_banker += r_deadlock; u_banker += r_util; denied += r_denied; }
            }
        }
        printf("size %d%%: deadlock naive %5.1f%% banker %4.1f%%   naive went unsafe %5.1f%%   util naive %4.1f%% banker %4.1f%%   denied/run %4.1f   errors %d\n",
               loads[k], 100.0 * dl_naive / groups, 100.0 * dl_banker / groups, 100.0 * unsafe / groups,
               100 * u_naive / groups, 100 * u_banker / groups, denied / groups, errors);
        fprintf(f, "%d,%d,%.1f,%.1f,%.1f,%.1f,%.1f,%.2f,%d\n", loads[k], groups, 100.0 * dl_naive / groups,
                100.0 * dl_banker / groups, 100.0 * unsafe / groups, 100 * u_naive / groups, 100 * u_banker / groups,
                denied / groups, errors);
    }
    fclose(f);
    fclose(raw);
}

/* ---- experiment 3B: real tasks, 2 .. 20 tasks in a group ---- */
void experiment_google_count() {
    int groups = 1000;
    FILE *f = fopen("google_sweep_n.csv", "w");
    FILE *raw = fopen("google_sweep_runs.csv", "w");
    fprintf(f, "n,groups,naive_deadlock_pct,banker_deadlock_pct,naive_util,banker_util,banker_denied_per_run,errors\n");
    fprintf(raw, "n,group,first_task,seed,policy,deadlock,steps,util,denied,longest_wait,errors\n");
    printf("\n===== PART 3B: real Google tasks, 2 .. 20 per group, machine size 60%%, %d groups =====\n", groups);

    for (int procs = 2; procs <= 20; procs = procs + 2) {
        int dl_naive = 0, dl_banker = 0, errors = 0;
        double u_naive = 0, u_banker = 0, denied = 0;
        for (int g = 0; g < groups; g++) {
            unsigned int seed = 600 + g * 104729;
            for (int b = 0; b <= 1; b++) {
                setup_google(g * procs, procs, 60, seed, 0);
                run_simulation(b, 0);
                fprintf(raw, "%d,%d,%d,%u,%s,%d,%d,%.4f,%d,%d,%d\n", procs, g, g * procs, seed,
                        b ? "banker" : "naive", r_deadlock, r_steps, r_util, r_denied, r_longest_wait, r_errors);
                errors += r_errors;
                if (b == 0) { dl_naive += r_deadlock; u_naive += r_util; }
                else { dl_banker += r_deadlock; u_banker += r_util; denied += r_denied; }
            }
        }
        printf("n=%2d  deadlock naive %5.1f%% banker %4.1f%%   util naive %4.1f%% banker %4.1f%%   denied/run %5.1f   errors %d\n",
               procs, 100.0 * dl_naive / groups, 100.0 * dl_banker / groups, 100 * u_naive / groups,
               100 * u_banker / groups, denied / groups, errors);
        fprintf(f, "%d,%d,%.1f,%.1f,%.1f,%.1f,%.2f,%d\n", procs, groups, 100.0 * dl_naive / groups,
                100.0 * dl_banker / groups, 100 * u_naive / groups, 100 * u_banker / groups, denied / groups, errors);
    }
    fclose(f);
    fclose(raw);
}

/* ---- experiment 3C: real need vs "everybody uses the whole max" ---- */
void experiment_google_real_vs_worst() {
    int procs = 10;
    int groups = g_count / procs;
    FILE *f = fopen("google_unsafe.csv", "w");
    FILE *raw = fopen("google_unsafe_runs.csv", "w");
    fprintf(f, "need,groups,went_unsafe_pct,deadlock_pct,unsafe_but_finished_pct,banker_denied_per_run\n");
    fprintf(raw, "need,group,first_task,seed,naive_unsafe,naive_deadlock,naive_steps,banker_deadlock,banker_denied,banker_steps\n");
    printf("\n===== PART 3C: real need vs worst case (10 tasks, machine size 60%%, naive, %d groups) =====\n", groups);

    for (int worst = 0; worst <= 1; worst++) {
        int unsafe = 0, deadlock = 0, unsafe_ok = 0;
        double denied = 0;
        for (int g = 0; g < groups; g++) {
            unsigned int seed = 7000 + g * 7919;
            setup_google(g * procs, procs, 60, seed, worst);
            run_simulation(0, 0);
            unsafe += r_unsafe;
            deadlock += r_deadlock;
            if (r_unsafe == 1 && r_deadlock == 0) unsafe_ok++;
            int n_unsafe = r_unsafe, n_dead = r_deadlock, n_steps = r_steps;
            setup_google(g * procs, procs, 60, seed, worst);
            run_simulation(1, 0);
            denied += r_denied;
            fprintf(raw, "%s,%d,%d,%u,%d,%d,%d,%d,%d,%d\n", worst ? "worst_case" : "real", g, g * procs, seed,
                    n_unsafe, n_dead, n_steps, r_deadlock, r_denied, r_steps);
        }
        double ok_pct = 0;
        if (unsafe > 0) ok_pct = 100.0 * unsafe_ok / unsafe;
        printf("%-10s: went unsafe %5.1f%%  deadlock %5.1f%%  unsafe but finished %5.1f%%  banker denied/run %.1f\n",
               worst ? "worst case" : "real need", 100.0 * unsafe / groups, 100.0 * deadlock / groups, ok_pct, denied / groups);
        fprintf(f, "%s,%d,%.1f,%.1f,%.1f,%.2f\n", worst ? "worst_case" : "real", groups, 100.0 * unsafe / groups,
                100.0 * deadlock / groups, ok_pct, denied / groups);
    }
    fclose(f);
    fclose(raw);
}

void part3_real_data() {
    printf("\n===== PART 3: real data =====\n");
    if (load_google("google_tasks.csv") == 0) {
        printf("google_tasks.csv not found - put it in the same folder as banker.exe. Part 3 skipped.\n");
        return;
    }
    describe_google();
    experiment_google_load();
    experiment_google_count();
    experiment_google_real_vs_worst();
}

int main() {
    part1_examples();
    experiment_workloads();
    experiment_process_count();
    experiment_unsafe();
    experiment_trace();
    experiment_time();
    part3_real_data();
    printf("\nDone. Results are also saved as CSV files.\n");
    return 0;
}
