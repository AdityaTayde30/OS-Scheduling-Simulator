import { GanttBlock, ProcessInput, SchedulingResult, StateSnapshot } from "./types";
import {
  finalizeResult,
  normalizeProcesses,
  pushGanttBlock,
  pushSnapshot,
} from "./helpers";
import { assertValidSimulationInputs } from "@/utils/validation";
import { IDLE_COLOR } from "@/utils/colors";

/**
 * First Come First Serve (FCFS) - Non-Preemptive Scheduling
 * Executes processes strictly in order of arrival time (FIFO).
 * Tie-breaker: original input order.
 */
export function scheduleFCFS(processes: ProcessInput[]): SchedulingResult {
  assertValidSimulationInputs(processes);

  const normalized = normalizeProcesses(processes);
  const queue = [...normalized].sort((a, b) =>
    a.arrivalTime !== b.arrivalTime
      ? a.arrivalTime - b.arrivalTime
      : a.originalIndex - b.originalIndex
  );

  const ganttChart: GanttBlock[] = [];
  const snapshots: StateSnapshot[] = [];
  const terminatedIds: string[] = [];

  let currentTime = 0;

  for (let i = 0; i < queue.length; i++) {
    const proc = queue[i];

    if (currentTime < proc.arrivalTime) {
      const readyBeforeIdle = queue
        .slice(i)
        .filter((p) => p.arrivalTime <= currentTime)
        .map((p) => p.id);
      const newBeforeIdle = queue
        .slice(i)
        .filter((p) => p.arrivalTime > currentTime)
        .map((p) => p.id);

      pushSnapshot(
        snapshots,
        currentTime,
        null,
        readyBeforeIdle,
        terminatedIds,
        newBeforeIdle,
        `t=${currentTime}: Ready queue empty. CPU enters IDLE until t=${proc.arrivalTime}.`
      );
      pushGanttBlock(ganttChart, "IDLE", currentTime, proc.arrivalTime, true, IDLE_COLOR);
      currentTime = proc.arrivalTime;
    }

    proc.firstStartTime = currentTime;
    const readyAtDispatch = queue
      .slice(i + 1)
      .filter((p) => p.arrivalTime <= currentTime)
      .map((p) => p.id);
    const newAtDispatch = queue
      .slice(i + 1)
      .filter((p) => p.arrivalTime > currentTime)
      .map((p) => p.id);

    pushSnapshot(
      snapshots,
      currentTime,
      proc.id,
      readyAtDispatch,
      terminatedIds,
      newAtDispatch,
      `t=${currentTime}: Dispatched ${proc.id} (Burst=${proc.burstTime}) via FCFS.`
    );

    const endTime = currentTime + proc.burstTime;
    pushGanttBlock(ganttChart, proc.id, currentTime, endTime, false, proc.color);
    proc.remainingTime = 0;
    proc.completionTime = endTime;
    currentTime = endTime;
    terminatedIds.push(proc.id);
  }

  pushSnapshot(
    snapshots,
    currentTime,
    null,
    [],
    terminatedIds,
    [],
    `t=${currentTime}: All processes completed under FCFS.`
  );

  return finalizeResult(
    "fcfs",
    "First Come First Serve (FCFS)",
    false,
    normalized,
    ganttChart,
    snapshots
  );
}
