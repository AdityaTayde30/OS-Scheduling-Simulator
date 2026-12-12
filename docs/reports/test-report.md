# Automated Test Report — OS Scheduling Simulator

- **Test Runner**: Vitest v3.2.7 (`npx vitest run --reporter=verbose`)
- **TypeScript Check**: `npx tsc --noEmit` (0 errors)
- **Production Build & ESLint**: `npm run build` (Passed, 0 errors)
- **Test Files**: 5 passed / 5 total
- **Total Test Cases**: 21 passed / 21 total (0 failed, 0 skipped)
- **Execution Duration**: 584ms

---

## Coverage Matrix by Requirement

| Requirement Category | Covered By | Status |
|---|---|---|
| Different arrival times | `fcfs.test.ts`, `sjf.test.ts`, `priority.test.ts`, `roundRobin.test.ts` | Passed |
| Different burst times | `fcfs.test.ts`, `sjf.test.ts`, `priority.test.ts`, `roundRobin.test.ts` | Passed |
| Priority handling (NP & Preemptive + Ties) | `priority.test.ts` (4 tests) | Passed |
| Round Robin time quantum (`q=1`, `q=2`, `q=10`) | `roundRobin.test.ts` (4 tests) | Passed |
| Empty process lists | `validation.test.ts` | Passed |
| Invalid inputs (negatives, dupes, NaN, bad `q`) | `validation.test.ts` | Passed |
| CPU idle time accounting | `fcfs.test.ts`, `sjf.test.ts`, `priority.test.ts`, `roundRobin.test.ts` | Passed |
| Algorithm comparison & PCB state snapshots | `validation.test.ts` | Passed |

---

## Detailed Test Results

### 1. `tests/fcfs.test.ts` (3/3 Passed)
- `executes processes in input order when all arrive at t=0` — Passed
- `handles different arrival times and unsorted input` — Passed
- `accounts for CPU idle gaps at start and between processes` — Passed

### 2. `tests/sjf.test.ts` (4/4 Passed)
- `correctly runs Non-Preemptive SJF with different arrival and burst times` — Passed
- `correctly runs Preemptive SJF (SRTF) with mid-execution preemptions` — Passed
- `breaks equal burst/remaining time ties by earlier arrival without unnecessary preemption` — Passed
- `handles CPU idle time in both SJF and SRTF` — Passed

### 3. `tests/priority.test.ts` (4/4 Passed)
- `correctly runs Non-Preemptive Priority Scheduling (lower number = higher priority)` — Passed
- `correctly preempts lower-priority processes when higher-priority arrives` — Passed
- `breaks equal priority ties by arrival time then input order` — Passed
- `handles CPU idle gaps in Priority Scheduling` — Passed

### 4. `tests/roundRobin.test.ts` (4/4 Passed)
- `enqueues staggered arrivals before re-queuing the preempted process (q=2)` — Passed
- `handles Time Quantum q=1 with frequent context switches` — Passed
- `behaves identically to FCFS when time quantum >= max burst time` — Passed
- `handles CPU idle time when ready queue empties between arrivals` — Passed

### 5. `tests/validation.test.ts` (6/6 Passed)
- `rejects empty process lists in validation and all scheduling algorithms` — Passed
- `rejects negative arrival time, non-positive burst time, and negative priority` — Passed
- `rejects duplicate Process IDs (case-insensitive) and empty IDs` — Passed
- `rejects NaN, Infinity, and fractional inputs` — Passed
- `rejects invalid Round Robin time quantum values` — Passed
- `compares all 6 algorithm variants and tracks process states across time` — Passed
