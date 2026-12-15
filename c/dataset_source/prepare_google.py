# Builds google_tasks.csv from two original files of the Google cluster trace (clusterdata-2011-2):
#   task_events/part-00000-of-00500.csv.gz  -> what each task ASKED for (CPU, memory, disk request)
#   task_usage/part-00000-of-00500.csv.gz   -> what each task really USED (peak CPU, peak memory, disk)
# One row = one real task that was submitted, ran and finished normally.
import csv, gzip, sys
events, usage = sys.argv[1], sys.argv[2]

req, finished = {}, set()
with gzip.open(events, "rt") as f:
    for r in csv.reader(f):
        key = (r[2], r[3])                       # job ID, task index
        if r[5] == "0" and r[9] and r[10] and r[11] and key not in req:   # SUBMIT with requests
            req[key] = (float(r[9]), float(r[10]), float(r[11]), r[8], r[0])
        if r[5] == "4":                          # FINISH (normal end)
            finished.add(key)

use = {}
with gzip.open(usage, "rt") as f:
    for r in csv.reader(f):
        key = (r[2], r[3])
        if key not in req or not r[13] or not r[10] or not r[12]:
            continue
        cpu, mem, disk = float(r[13]), float(r[10]), float(r[12])
        old = use.get(key, (0, 0, 0))
        use[key] = (max(old[0], cpu), max(old[1], mem), max(old[2], disk))

out = csv.writer(open("google_tasks.csv", "w", newline=""))
out.writerow(["job_id", "task_index", "priority", "submit_time_us",
              "cpu_request", "mem_request", "disk_request",
              "cpu_used_max", "mem_used_max", "disk_used_max"])
rows = 0
for key in sorted(req, key=lambda k: (int(req[k][4]), int(k[0]), int(k[1]))):   # in order of arrival
    if key in finished and key in use:
        c, m, d, prio, t = req[key]
        if c > 0 and m > 0 and d > 0:
            u = use[key]
            out.writerow([key[0], key[1], prio, t, c, m, d, u[0], u[1], u[2]])
            rows += 1
print("tasks with request:", len(req), " finished:", len(finished), " written:", rows)
