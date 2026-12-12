import { AlgorithmMetadata, SchedulingAlgorithmId } from "./types";

export const ALGORITHM_METADATA: Record<SchedulingAlgorithmId, AlgorithmMetadata> = {
  fcfs: {
    id: "fcfs",
    name: "First Come First Serve (FCFS)",
    shortName: "FCFS",
    category: "FCFS",
    isPreemptive: false,
    supportsQuantum: false,
    usesPriority: false,
    timeComplexity: "O(N log N)",
    summary:
      "The simplest CPU scheduling policy. Processes are executed in the exact chronological order they arrive in the Ready Queue (FIFO).",
    howItWorks: [
      "Sort incoming processes by Arrival Time (input order breaks ties).",
      "If the CPU is free when a process arrives, dispatch it immediately; otherwise append it to the FIFO ready queue.",
      "Once a process starts on the CPU, it runs uninterrupted until completion (non-preemptive).",
      "If the ready queue becomes empty while future processes remain, the CPU stays IDLE until the next arrival.",
    ],
    pros: [
      "Zero starvation — every process eventually gets the CPU.",
      "Simple to understand, implement, and debug with minimal overhead.",
    ],
    cons: [
      "Convoy Effect: a long CPU-bound process blocks shorter processes behind it.",
      "Often produces high average waiting time compared to SJF.",
    ],
    bestUseCase: "Batch systems where throughput and simplicity matter more than interactive response time.",
  },
  "sjf-np": {
    id: "sjf-np",
    name: "Shortest Job First (SJF - Non-Preemptive)",
    shortName: "SJF (NP)",
    category: "SJF",
    isPreemptive: false,
    supportsQuantum: false,
    usesPriority: false,
    timeComplexity: "O(N²)",
    summary:
      "Selects the ready process with the smallest total CPU burst time whenever the CPU becomes free, running it to completion.",
    howItWorks: [
      "Maintain the set of arrived, uncompleted processes at the current simulation time.",
      "Select the process with the smallest Burst Time (earlier arrival breaks ties).",
      "Execute the selected process completely without interruption.",
      "Advance time to the next arrival (emitting IDLE) if no process is currently ready.",
    ],
    pros: [
      "Provably optimal average waiting time among all non-preemptive algorithms.",
      "Eliminates convoy delays for short tasks that have already arrived.",
    ],
    cons: [
      "Starvation risk for long-burst processes under continuous short arrivals.",
      "Requires knowing or predicting future CPU burst lengths in advance.",
    ],
    bestUseCase: "Batch job queues where job durations are known or accurately estimated via exponential averaging.",
  },
  "sjf-p": {
    id: "sjf-p",
    name: "Shortest Remaining Time First (SRTF)",
    shortName: "SRTF (P)",
    category: "SJF",
    isPreemptive: true,
    supportsQuantum: false,
    usesPriority: false,
    timeComplexity: "O(N²)",
    summary:
      "The preemptive variant of SJF. Whenever a new process arrives with a burst shorter than the running process's remaining time, the CPU preempts immediately.",
    howItWorks: [
      "At every arrival or completion event, inspect all processes with arrivalTime <= currentTime and remainingTime > 0.",
      "Dispatch the process with the smallest remaining execution time.",
      "If a newly arriving process has strictly smaller remaining time than the current process, preempt the running process and switch.",
      "Repeat until all processes finish.",
    ],
    pros: [
      "Globally optimal average waiting time across all scheduling algorithms (preemptive & non-preemptive).",
      "Very fast response and turnaround times for short interactive bursts.",
    ],
    cons: [
      "Higher context-switch overhead than non-preemptive SJF.",
      "Severe starvation risk for long jobs if short jobs keep arriving.",
    ],
    bestUseCase: "Environments prioritizing minimal average wait time when burst estimates are reliable.",
  },
  "priority-np": {
    id: "priority-np",
    name: "Priority Scheduling (Non-Preemptive)",
    shortName: "Priority (NP)",
    category: "Priority",
    isPreemptive: false,
    supportsQuantum: false,
    usesPriority: true,
    timeComplexity: "O(N²)",
    summary:
      "Assigns each process a priority integer (1 = Highest Priority). When the CPU is free, the highest-priority ready process runs to completion.",
    howItWorks: [
      "At current time, gather all arrived processes in the ready pool.",
      "Pick the process with the lowest priority number (e.g., Priority 1 beats Priority 3).",
      "Break priority ties using earlier arrival time, then input order.",
      "Run the chosen process until completion without interruption.",
    ],
    pros: [
      "Guarantees critical or latency-sensitive tasks run before background tasks.",
      "Lower context-switching overhead than preemptive priority.",
    ],
    cons: [
      "Indefinite blocking (starvation) for low-priority processes (mitigated in real OSes using Aging).",
      "A high-priority arrival must still wait for the current process to finish.",
    ],
    bestUseCase: "Real-time or tiered workloads where task importance varies significantly.",
  },
  "priority-p": {
    id: "priority-p",
    name: "Priority Scheduling (Preemptive)",
    shortName: "Priority (P)",
    category: "Priority",
    isPreemptive: true,
    supportsQuantum: false,
    usesPriority: true,
    timeComplexity: "O(N²)",
    summary:
      "Immediately preempts the currently executing process if a newly arrived process has a strictly higher priority (lower priority number).",
    howItWorks: [
      "Monitor process arrivals continuously alongside remaining execution times.",
      "Always run the arrived process with the lowest numeric priority value.",
      "If an arriving process has strictly higher priority than the running process, preempt immediately.",
      "Return the preempted process to the ready pool with its remaining burst preserved.",
    ],
    pros: [
      "Near-instant response time for urgent, high-priority interrupts or system tasks.",
      "Strict enforcement of priority hierarchy at every time instant.",
    ],
    cons: [
      "Starvation for low-priority processes without an aging mechanism.",
      "More context switches and potential priority inversion issues.",
    ],
    bestUseCase: "Real-time operating systems (RTOS) and kernel-level task dispatchers.",
  },
  rr: {
    id: "rr",
    name: "Round Robin (RR)",
    shortName: "Round Robin",
    category: "Round Robin",
    isPreemptive: true,
    supportsQuantum: true,
    usesPriority: false,
    timeComplexity: "O(N + totalTime / q)",
    summary:
      "Designed for time-sharing systems. Each ready process gets a fixed CPU Time Quantum (q) in circular FIFO order before being preempted.",
    howItWorks: [
      "Maintain a strict FIFO ready queue of arrived processes.",
      "Pop the front process and execute it for at most Time Quantum (q) units.",
      "Any new processes that arrive up to the end of the slice are enqueued first.",
      "If the running process still has remaining burst > 0, append it to the back of the ready queue.",
    ],
    pros: [
      "Fair CPU sharing with zero starvation.",
      "Excellent average response time for interactive multi-user systems.",
    ],
    cons: [
      "Performance depends heavily on choosing the right Time Quantum (too small = high context-switch overhead; too large = degrades to FCFS).",
      "Typically higher average turnaround/waiting time than SJF/SRTF.",
    ],
    bestUseCase: "Interactive desktop and multi-user time-sharing operating systems.",
  },
};

export const ALGORITHM_LIST: AlgorithmMetadata[] = Object.values(ALGORITHM_METADATA);
