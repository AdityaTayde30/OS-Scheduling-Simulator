# OS Scheduling Simulator

A complete, interactive **Operating System CPU Scheduling Simulator** built for computer science students using **Next.js**, **TypeScript**, **Tailwind CSS**, **React**, and **Recharts**.

Designed with a modern dark-themed analytics dashboard, blue-purple gradients, animated Gantt chart playback, per-process execution swimlanes, live 4-state PCB visualization (`NEW` → `READY` → `RUNNING` → `TERMINATED`), and side-by-side multi-algorithm benchmarks.

---

## Features

- **Process Queue Management**: Add, inline-edit, and remove processes with Process ID, Arrival Time, Burst Time, and Priority (`1 = Highest`).
- **4 Core Algorithms (6 Variants)**:
  1. **First Come First Serve (FCFS)** — Non-Preemptive
  2. **Shortest Job First (SJF)** — Non-Preemptive & Preemptive (**SRTF**)
  3. **Priority Scheduling** — Non-Preemptive & Preemptive
  4. **Round Robin (RR)** — Preemptive with configurable Time Quantum ($q \ge 1$)
- **Interactive Gantt Chart**:
  - Play, Pause, Step Forward/Backward, Speed Toggle (`1x` / `2x`), and Time Scrubber
  - Clickable process execution blocks, hover tooltips, and hatched `IDLE` CPU gap markers
- **Process Execution Timeline & State Visualizer**:
  - Per-process horizontal swimlanes showing `New`, `Ready (Waiting)`, `Running`, and `Terminated` intervals
  - Live 4-state PCB state diagram, Ready Queue FIFO inspector, and clickable dispatch trace
- **Complete Scheduling Metrics & CSV Export**:
  - Waiting Time (`WT`), Turnaround Time (`TAT`), Response Time (`RT`), First Start, Completion Time
  - Average WT, Average TAT, Average RT, CPU Utilization %, Throughput, and Context Switches
  - One-click CSV report export
- **All-Algorithm Comparison Dashboard**:
  - Runs all 6 variants simultaneously on the active workload
  - Interactive **Recharts** grouped bar charts + winner highlights + comparison matrix
- **Educational Sample Presets & Theory Guide**:
  - Includes 4 curated presets (*Textbook Standard*, *Convoy Effect Demo*, *CPU Idle Time & Staggered*, *Priority Preemption Showcase*)

---

## Screenshots

### 1. Simulator Workbench (Gantt Chart, Timeline & Metrics)
![Simulator Workbench](docs/screenshots/01-simulator-workbench.png)

### 2. Process States & Execution Timeline
![States and Timeline](docs/screenshots/02-states-and-timeline.png)

### 3. All-Algorithm Benchmark Comparison (Recharts)
![Algorithm Comparison](docs/screenshots/03-algorithm-comparison.png)

### 4. Algorithm Theory Guide
![Algorithm Guide](docs/screenshots/04-algorithm-guide.png)

### 5. Mobile Responsive Layout
![Mobile Responsive](docs/screenshots/05-mobile-responsive.png)

---

## Architecture & Documentation

- **System Architecture Diagram**: [docs/diagrams/system-architecture.svg](docs/diagrams/system-architecture.svg) | [docs/diagrams/system-architecture.md](docs/diagrams/system-architecture.md)
- **Algorithm Flowcharts**: [docs/diagrams/algorithm-flowcharts.md](docs/diagrams/algorithm-flowcharts.md)
- **Algorithm Explanations**: [docs/algorithm-explanations.md](docs/algorithm-explanations.md)
- **Automated Test Report**: [docs/reports/test-report.md](docs/reports/test-report.md)

![System Architecture](docs/diagrams/system-architecture.svg)

---

## Project Structure

```text
os-scheduling-simulator/
├── src/
│   ├── algorithms/
│   │   ├── fcfs.ts            # First Come First Serve
│   │   ├── sjf.ts             # SJF (Non-Preemptive) & SRTF (Preemptive)
│   │   ├── priority.ts        # Priority Scheduling (NP & Preemptive)
│   │   ├── roundRobin.ts      # Round Robin with Time Quantum
│   │   ├── helpers.ts         # Shared Gantt, metrics & state timeline engine
│   │   ├── metadata.ts        # Algorithm theory, formulas & complexities
│   │   ├── types.ts           # TypeScript interfaces
│   │   └── index.ts           # Unified entry points & comparison runner
│   ├── app/
│   │   ├── globals.css        # Dark theme, animations & custom styles
│   │   ├── layout.tsx         # Root layout & Google fonts
│   │   └── page.tsx           # Application entry page
│   ├── components/
│   │   ├── AlgorithmComparison.tsx
│   │   ├── AlgorithmGuide.tsx
│   │   ├── AlgorithmSelector.tsx
│   │   ├── GanttChart.tsx
│   │   ├── KpiSummaryCards.tsx
│   │   ├── MetricsTable.tsx
│   │   ├── ProcessExecutionTimeline.tsx
│   │   ├── ProcessInputPanel.tsx
│   │   ├── ProcessStateVisualizer.tsx
│   │   ├── Sidebar.tsx
│   │   └── SimulatorDashboard.tsx
│   └── utils/
│       ├── colors.ts          # Deterministic process color palette
│       ├── formatters.ts      # Numeric formatters & CSV export
│       ├── presets.ts         # Educational sample workloads
│       └── validation.ts      # Strict input & quantum validation
├── tests/
│   ├── fcfs.test.ts
│   ├── sjf.test.ts
│   ├── priority.test.ts
│   ├── roundRobin.test.ts
│   └── validation.test.ts
├── docs/
│   ├── diagrams/
│   │   ├── algorithm-flowcharts.md
│   │   ├── system-architecture.md
│   │   └── system-architecture.svg
│   ├── reports/
│   │   └── test-report.md
│   ├── screenshots/
│   └── algorithm-explanations.md
├── public/
│   └── cpu-icon.svg
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

---

## Installation & Execution

### Prerequisites
- **Node.js** >= 18.18 (tested on Node v24.21.0)
- **npm** >= 9

### 1. Install Dependencies
```bash
cd os-scheduling-simulator
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build & Start
```bash
npm run build
npm run start
```

### 4. Run Automated Tests & Typechecks
```bash
npm test
npx tsc --noEmit
npm run lint
```

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5
- **UI & Styling**: React 19, Tailwind CSS v4, Lucide Icons
- **Charts**: Recharts
- **Testing**: Vitest
