import { ProcessInput } from "@/algorithms/types";
import { getProcessColor } from "./colors";

export interface SamplePreset {
  id: string;
  name: string;
  description: string;
  recommendedQuantum: number;
  processes: ProcessInput[];
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "textbook-standard",
    name: "Textbook Standard (5 Processes)",
    description:
      "Classic balanced workload with staggered arrivals and varied burst times. Great for comparing all 6 variants.",
    recommendedQuantum: 2,
    processes: [
      { id: "P1", arrivalTime: 0, burstTime: 6, priority: 3, color: getProcessColor(0) },
      { id: "P2", arrivalTime: 1, burstTime: 4, priority: 1, color: getProcessColor(1) },
      { id: "P3", arrivalTime: 2, burstTime: 8, priority: 4, color: getProcessColor(2) },
      { id: "P4", arrivalTime: 3, burstTime: 2, priority: 2, color: getProcessColor(3) },
      { id: "P5", arrivalTime: 5, burstTime: 3, priority: 5, color: getProcessColor(4) },
    ],
  },
  {
    id: "convoy-effect",
    name: "Convoy Effect Demo",
    description:
      "Demonstrates FCFS convoy effect where one long CPU-bound job delays multiple short jobs arriving right after it.",
    recommendedQuantum: 2,
    processes: [
      { id: "P1", arrivalTime: 0, burstTime: 14, priority: 4, color: getProcessColor(0) },
      { id: "P2", arrivalTime: 1, burstTime: 2, priority: 2, color: getProcessColor(1) },
      { id: "P3", arrivalTime: 2, burstTime: 1, priority: 1, color: getProcessColor(2) },
      { id: "P4", arrivalTime: 3, burstTime: 2, priority: 3, color: getProcessColor(3) },
    ],
  },
  {
    id: "idle-gap",
    name: "CPU Idle Time & Staggered",
    description:
      "Includes arrival gaps that force the CPU into an IDLE state between bursts, testing idle-time accounting.",
    recommendedQuantum: 3,
    processes: [
      { id: "P1", arrivalTime: 2, burstTime: 3, priority: 2, color: getProcessColor(0) },
      { id: "P2", arrivalTime: 7, burstTime: 5, priority: 1, color: getProcessColor(1) },
      { id: "P3", arrivalTime: 8, burstTime: 2, priority: 3, color: getProcessColor(2) },
      { id: "P4", arrivalTime: 16, burstTime: 4, priority: 2, color: getProcessColor(3) },
    ],
  },
  {
    id: "priority-preemption",
    name: "Priority Preemption Showcase",
    description:
      "Higher-priority (lower number) processes arrive mid-execution to trigger clear preemptions and response differences.",
    recommendedQuantum: 2,
    processes: [
      { id: "P1", arrivalTime: 0, burstTime: 7, priority: 4, color: getProcessColor(0) },
      { id: "P2", arrivalTime: 2, burstTime: 4, priority: 2, color: getProcessColor(1) },
      { id: "P3", arrivalTime: 4, burstTime: 2, priority: 1, color: getProcessColor(2) },
      { id: "P4", arrivalTime: 5, burstTime: 3, priority: 3, color: getProcessColor(3) },
      { id: "P5", arrivalTime: 7, burstTime: 2, priority: 1, color: getProcessColor(4) },
    ],
  },
];
