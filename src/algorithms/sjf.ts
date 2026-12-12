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

function compareSJF(a: InternalProcess, b: InternalProcess, preemptive: boolean): number {
  const metricA = preemptive ? a.remainingTime : a.burstTime;
  const metricB = preemptive ? b.remainingTime : b.burstTime;
  if (metricA !== metricB) return metricA - metricB;
  if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
  return a.originalIndex - b.originalIndex;
}

/**
 * Shortest Job First (SJF) - Non-Preemptive & Preemptive (SRTF)
 */
export function scheduleSJF(
  processes: ProcessInput[],
  preemptive = false
): SchedulingResult {
  assertValidSimulationInputs(processes);

  const normalized = normalizeProcesses(processes);
  const ganttChart: GanttBlock[] = [];
  const snapshots: StateSnapshot[] = [];
  const terminatedIds: string[] = [];

  let currentTime = 0;
  let completedCount = 0;
  let lastRunningId: string | null = null;

  while (completedCount < normalized.length) {
    const uncompleted = normalized.filter((p) => p.remainingTime > 0);
    const available = uncompleted
      .filter((p) => p.arrivalTime <= currentTime)
      .sort((a, b) => compareSJF(a, b, preemptive));

    if (available.length === 0) {
      const nextArrival = Math.min(...uncompleted.map((p) => p.arrivalTime));
      const newIds = uncompleted.map((p) => p.id);

      pushSnapshot(
        snapshots,
        currentTime,
        null,
        [],
        terminatedIds,
        newIds,
        `t=${currentTime}: No arrived jobs in ready queue. CPU IDLE until t=${nextArrival}.`
      );

      pushGanttBlock(ganttChart, "IDLE", currentTime, nextArrival, true, IDLE_COLOR);
      currentTime = nextArrival;
      lastRunningId = null;
      continue;
    }

    const selected = available[0];
    const readyQueue = available.slice(1).map((p) => p.id);
    const newIds = uncompleted
      .filter((p) => p.arrivalTime > currentTime)
      .map((p) => p.id);

    if (selected.firstStartTime === null) {
      selected.firstStartTime = currentTime;
    }

    if (selected.id !== lastRunningId) {
      const reason =
        lastRunningId !== null && preemptive
          ? `Preempted ${lastRunningId}; dispatched ${selected.id} (Remaining=${selected.remainingTime})`
          : `Dispatched ${selected.id} (${preemptive ? "Remaining" : "Burst"}=${
              preemptive ? selected.remainingTime : selected.burstTime
            })`;

      pushSnapshot(
        snapshots,
        currentTime,
        selected.id,
        readyQueue,
        terminatedIds,
        newIds,
        `t=${currentTime}: ${reason}.`
      );
      lastRunningId = selected.id;
    }

    if (!preemptive) {
      const endTime = currentTime + selected.burstTime;
      pushGanttBlock(ganttChart, selected.id, currentTime, endTime, false, selected.color);
      selected.remainingTime = 0;
      selected.completionTime = endTime;
      currentTime = endTime;
      completedCount++;
      terminatedIds.push(selected.id);
      lastRunningId = null;
    } else {
      const futureArrivals = uncompleted
        .filter((p) => p.arrivalTime > currentTime)
        .map((p) => p.arrivalTime);
      const nextArrival =
        futureArrivals.length > 0 ? Math.min(...futureArrivals) : Infinity;

      const step = Math.min(selected.remainingTime, nextArrival - currentTime);
      const endTime = currentTime + step;

      pushGanttBlock(ganttChart, selected.id, currentTime, endTime, false, selected.color);
      selected.remainingTime -= step;
      currentTime = endTime;

      if (selected.remainingTime === 0) {
        selected.completionTime = currentTime;
        completedCount++;
        terminatedIds.push(selected.id);
        lastRunningId = null;
      }
    }
  }

  pushSnapshot(
    snapshots,
    currentTime,
    null,
    [],
    terminatedIds,
    [],
    `t=${currentTime}: All processes completed under ${
      preemptive ? "SRTF (Preemptive SJF)" : "SJF (Non-Preemptive)"
    }.`
  );

  return finalizeResult(
    preemptive ? "sjf-p" : "sjf-np",
    preemptive ? "Shortest Remaining Time First (SRTF)" : "Shortest Job First (SJF)",
    preemptive,
    normalized,
    ganttChart,
    snapshots
  );
}
