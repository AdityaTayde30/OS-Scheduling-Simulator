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
 * Lower priority number indicates higher scheduling priority (e.g., 1 > 2 > 3).
 * Tie-breakers: earlier arrivalTime, then original input order.
 */
function comparePriority(a: InternalProcess, b: InternalProcess): number {
  if (a.priority !== b.priority) return a.priority - b.priority;
  if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
  return a.originalIndex - b.originalIndex;
}

/**
 * Priority Scheduling - Non-Preemptive & Preemptive
 */
export function schedulePriority(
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
      .sort(comparePriority);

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
        `t=${currentTime}: Ready queue empty. CPU IDLE until t=${nextArrival}.`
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
          ? `Preempted ${lastRunningId}; dispatched higher-priority ${selected.id} (P=${selected.priority})`
          : `Dispatched ${selected.id} (Priority=${selected.priority})`;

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
      preemptive ? "Preemptive Priority" : "Non-Preemptive Priority"
    }.`
  );

  return finalizeResult(
    preemptive ? "priority-p" : "priority-np",
    preemptive ? "Priority Scheduling (Preemptive)" : "Priority Scheduling (Non-Preemptive)",
    preemptive,
    normalized,
    ganttChart,
    snapshots
  );
}
