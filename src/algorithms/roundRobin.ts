import { GanttBlock, ProcessInput, SchedulingResult, StateSnapshot } from "./types";
import {
  InternalProcess,
  finalizeResult,
  normalizeProcesses,
  pushGanttBlock,
  pushSnapshot,
} from "./helpers";
import { assertValidSimulationInputs } from "@/utils/validation";
import { IDLE_COLOR } from "@/utils/colors";

/**
 * Round Robin (RR) - Preemptive Time-Sliced Scheduling
 * Enqueues newly arriving processes into the FIFO ready queue before re-enqueuing
 * the preempted process whose time quantum just expired.
 */
export function scheduleRoundRobin(
  processes: ProcessInput[],
  timeQuantum: number
): SchedulingResult {
  assertValidSimulationInputs(processes, timeQuantum);

  const normalized = normalizeProcesses(processes);
  const arrivalOrder = [...normalized].sort((a, b) =>
    a.arrivalTime !== b.arrivalTime
      ? a.arrivalTime - b.arrivalTime
      : a.originalIndex - b.originalIndex
  );

  const ganttChart: GanttBlock[] = [];
  const snapshots: StateSnapshot[] = [];
  const terminatedIds: string[] = [];
  const readyQueue: InternalProcess[] = [];

  let nextArrivalIdx = 0;
  let currentTime = 0;
  let completedCount = 0;

  const enqueueArrivals = (upToTime: number) => {
    while (
      nextArrivalIdx < arrivalOrder.length &&
      arrivalOrder[nextArrivalIdx].arrivalTime <= upToTime
    ) {
      readyQueue.push(arrivalOrder[nextArrivalIdx]);
      nextArrivalIdx++;
    }
  };

  enqueueArrivals(currentTime);

  while (completedCount < normalized.length) {
    if (readyQueue.length === 0) {
      const nextArrival = arrivalOrder[nextArrivalIdx].arrivalTime;
      const newIds = arrivalOrder.slice(nextArrivalIdx).map((p) => p.id);

      pushSnapshot(
        snapshots,
        currentTime,
        null,
        [],
        terminatedIds,
        newIds,
        `t=${currentTime}: Ready queue empty. CPU IDLE until t=${nextArrival}.`
      );

      pushGanttBlock(ganttChart, "IDLE", currentTime, nextArrival, true, IDLE_COLOR);
      currentTime = nextArrival;
      enqueueArrivals(currentTime);
      continue;
    }

    const proc = readyQueue.shift()!;
    if (proc.firstStartTime === null) {
      proc.firstStartTime = currentTime;
    }

    const execTime = Math.min(timeQuantum, proc.remainingTime);
    const endTime = currentTime + execTime;
    const newIds = arrivalOrder.slice(nextArrivalIdx).map((p) => p.id);

    pushSnapshot(
      snapshots,
      currentTime,
      proc.id,
      readyQueue.map((p) => p.id),
      terminatedIds,
      newIds,
      `t=${currentTime}: Dispatched ${proc.id} for ${execTime}u (Remaining=${proc.remainingTime}, q=${timeQuantum}).`
    );

    pushGanttBlock(ganttChart, proc.id, currentTime, endTime, false, proc.color);
    proc.remainingTime -= execTime;
    currentTime = endTime;

    // Newly arrived processes up to `currentTime` enter the ready queue before `proc` is re-queued
    enqueueArrivals(currentTime);

    if (proc.remainingTime > 0) {
      readyQueue.push(proc);
    } else {
      proc.completionTime = currentTime;
      completedCount++;
      terminatedIds.push(proc.id);
    }
  }

  pushSnapshot(
    snapshots,
    currentTime,
    null,
    [],
    terminatedIds,
    [],
    `t=${currentTime}: All processes completed under Round Robin (q=${timeQuantum}).`
  );

  return finalizeResult(
    "rr",
    `Round Robin (q=${timeQuantum})`,
    true,
    normalized,
    ganttChart,
    snapshots,
    timeQuantum
  );
}
