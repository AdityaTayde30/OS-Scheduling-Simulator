import { ProcessInput, SchedulingAlgorithmId, SchedulingResult } from "./types";
import { scheduleFCFS } from "./fcfs";
import { scheduleSJF } from "./sjf";
import { schedulePriority } from "./priority";
import { scheduleRoundRobin } from "./roundRobin";
import { ALGORITHM_LIST, ALGORITHM_METADATA } from "./metadata";
import { getSystemStateAtTime } from "./helpers";

export * from "./types";
export {
  scheduleFCFS,
  scheduleSJF,
  schedulePriority,
  scheduleRoundRobin,
  ALGORITHM_LIST,
  ALGORITHM_METADATA,
  getSystemStateAtTime,
};

export function runSchedulingAlgorithm(
  algorithm: SchedulingAlgorithmId,
  processes: ProcessInput[],
  timeQuantum = 2
): SchedulingResult {
  switch (algorithm) {
    case "fcfs":
      return scheduleFCFS(processes);
    case "sjf-np":
      return scheduleSJF(processes, false);
    case "sjf-p":
      return scheduleSJF(processes, true);
    case "priority-np":
      return schedulePriority(processes, false);
    case "priority-p":
      return schedulePriority(processes, true);
    case "rr":
      return scheduleRoundRobin(processes, timeQuantum);
    default: {
      const exhaustiveCheck: never = algorithm;
      throw new Error(`Unsupported scheduling algorithm: ${exhaustiveCheck}`);
    }
  }
}

export function compareAllAlgorithms(
  processes: ProcessInput[],
  timeQuantum = 2
): SchedulingResult[] {
  const order: SchedulingAlgorithmId[] = [
    "fcfs",
    "sjf-np",
    "sjf-p",
    "priority-np",
    "priority-p",
    "rr",
  ];
  return order.map((algoId) => runSchedulingAlgorithm(algoId, processes, timeQuantum));
}
