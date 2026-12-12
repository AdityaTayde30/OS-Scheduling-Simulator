# System Architecture — OS Scheduling Simulator

## Overview

The **OS Scheduling Simulator** follows a modular three-layer client-side architecture designed for deterministic accuracy, high testability, and smooth interactive visualization.

## Architecture Diagram (Mermaid)

```mermaid
flowchart TB
    subgraph UI["Presentation Layer (React 19 + Next.js + Tailwind CSS)"]
        SB["Sidebar Navigation & Sample Presets"]
        AS["AlgorithmSelector (FCFS, SJF/SRTF, Priority, RR + Quantum)"]
        PI["ProcessInputPanel (Add / Inline Edit / Remove / Validate)"]
        GC["Interactive GanttChart (Playback Scrubber & Tooltips)"]
        PT["ProcessExecutionTimeline (Per-Process Swimlanes)"]
        PS["ProcessStateVisualizer (NEW -> READY -> RUNNING -> TERMINATED)"]
        MT["MetricsTable & CSV Export"]
        AC["AlgorithmComparison (Recharts Grouped Bar Charts & Matrix)"]
        AG["AlgorithmGuide (Formulas & Theory)"]
    end

    subgraph ENGINE["Scheduling Core Engine (TypeScript — src/algorithms)"]
        IDX["index.ts (runSchedulingAlgorithm / compareAllAlgorithms)"]
        FCFS["fcfs.ts (Non-Preemptive FIFO)"]
        SJF["sjf.ts (SJF NP & SRTF Preemptive)"]
        PRIO["priority.ts (Priority NP & Preemptive)"]
        RR["roundRobin.ts (Time-Sliced FIFO Ready Queue)"]
        HLP["helpers.ts (Gantt Merging, Metrics, Snapshots, State Timeline)"]
    end

    subgraph UTILS["Utilities & Validation (src/utils)"]
        VAL["validation.ts (Input Sanitization & Bounds Checks)"]
        PRE["presets.ts (Textbook & Edge-Case Sample Workloads)"]
        FMT["formatters.ts (Metric Formatting & CSV Generation)"]
        CLR["colors.ts (Deterministic Process Palette)"]
    end

    UI --> IDX
    PI --> VAL
    SB --> PRE
    MT --> FMT
    IDX --> FCFS
    IDX --> SJF
    IDX --> PRIO
    IDX --> RR
    FCFS --> HLP
    SJF --> HLP
    PRIO --> HLP
    RR --> HLP
    FCFS --> VAL
    SJF --> VAL
    PRIO --> VAL
    RR --> VAL
    HLP --> CLR
```

## Layer Responsibilities

1. **Presentation Layer (`src/components/`, `src/app/`)**:
   - Manages interactive state (`processes`, `algorithm`, `timeQuantum`, `currentTime`, `isPlaying`).
   - Synchronizes the Gantt playhead, per-process swimlanes, and 4-state PCB diagram at every timestamp `t`.
   - Renders comparative charts via **Recharts** and supports CSV export.
2. **Scheduling Core Engine (`src/algorithms/`)**:
   - Pure, framework-agnostic TypeScript modules (`fcfs.ts`, `sjf.ts`, `priority.ts`, `roundRobin.ts`).
   - Produces deterministic `SchedulingResult` objects containing `ganttChart`, `metrics`, `summary`, and `snapshots`.
   - Tested directly in Node via **Vitest** (`tests/*.test.ts`).
3. **Utilities & Validation (`src/utils/`)**:
   - Enforces strict integer constraints (`arrivalTime >= 0`, `burstTime >= 1`, `priority >= 0`, `timeQuantum >= 1`, unique non-empty Process IDs).
   - Provides educational presets and CSV serialization.
