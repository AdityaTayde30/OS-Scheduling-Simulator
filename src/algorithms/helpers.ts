import {
  GanttBlock,
  ProcessInput,
  ProcessMetrics,
  ProcessState,
  SchedulingAlgorithmId,
  SchedulingResult,
  SchedulingSummary,
  StateSnapshot,
} from "./types";
import { IDLE_COLOR, getProcessColor } from "@/utils/colors";

export interface InternalProcess {
  id: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  color: string;
  originalIndex: number;
  remainingTime: number;
  firstStartTime: number | null;
  completionTime: number | null;
}

export function normalizeProcesses(processes: ProcessInput[]): InternalProcess[] {
  return processes.map((proc, index) => ({
    id: proc.id.trim(),
    arrivalTime: proc.arrivalTime,
    burstTime: proc.burstTime,
    priority: proc.priority,
    color: getProcessColor(index, proc.color),
    originalIndex: index,
    remainingTime: proc.burstTime,
    firstStartTime: null,
    completionTime: null,
  }));
}

export function pushGanttBlock(
  blocks: GanttBlock[],
  processId: string,
  startTime: number,
  endTime: number,
  isIdle: boolean,
  color: string
): void {
  if (endTime <= startTime) return;
  const last = blocks[blocks.length - 1];
  if (last && last.processId === processId && last.isIdle === isIdle && last.endTime === startTime) {
    last.endTime = endTime;
    last.duration = last.endTime - last.startTime;
    return;
  }

  blocks.push({
    id: `${processId}-${startTime}-${endTime}-${blocks.length}`,
    processId,
    startTime,
    endTime,
    duration: endTime - startTime,
    isIdle,
    color: isIdle ? IDLE_COLOR : color,
  });
}

export function pushSnapshot(
  snapshots: StateSnapshot[],
  time: number,
  runningProcessId: string | null,
  readyQueue: string[],
  terminatedIds: string[],
  newIds: string[],
  eventDescription: string
): void {
  const snapshot: StateSnapshot = {
    time,
    runningProcessId,
    readyQueue: [...readyQueue],
    terminatedIds: [...terminatedIds],
    newIds: [...newIds],
    isIdle: runningProcessId === null,
    eventDescription,
  };

  const last = snapshots[snapshots.length - 1];
  if (last && last.time === time) {
    snapshots[snapshots.length - 1] = snapshot;
  } else {
    snapshots.push(snapshot);
  }
}

export function computeMetrics(internalProcesses: InternalProcess[]): ProcessMetrics[] {
  return [...internalProcesses]
    .sort((a, b) => a.originalIndex - b.originalIndex)
    .map((proc) => {
      const firstStartTime = proc.firstStartTime ?? 0;
      const completionTime = proc.completionTime ?? 0;
      const turnaroundTime = completionTime - proc.arrivalTime;
      const waitingTime = turnaroundTime - proc.burstTime;
      const responseTime = firstStartTime - proc.arrivalTime;

      return {
        processId: proc.id,
        arrivalTime: proc.arrivalTime,
        burstTime: proc.burstTime,
        priority: proc.priority,
        color: proc.color,
        firstStartTime,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      };
    });
}

export function computeSummary(
  metrics: ProcessMetrics[],
  ganttChart: GanttBlock[]
): SchedulingSummary {
  const count = metrics.length;
  const totalTime = ganttChart.length > 0 ? ganttChart[ganttChart.length - 1].endTime : 0;
  const totalBurstTime = metrics.reduce((acc, m) => acc + m.burstTime, 0);
  const totalIdleTime = ganttChart
    .filter((b) => b.isIdle)
    .reduce((acc, b) => acc + b.duration, 0);

  const sumWaiting = metrics.reduce((acc, m) => acc + m.waitingTime, 0);
  const sumTurnaround = metrics.reduce((acc, m) => acc + m.turnaroundTime, 0);
  const sumResponse = metrics.reduce((acc, m) => acc + m.responseTime, 0);

  const nonIdleBlocks = ganttChart.filter((b) => !b.isIdle);
  const contextSwitches = Math.max(0, nonIdleBlocks.length - 1);

  return {
    averageWaitingTime: count > 0 ? sumWaiting / count : 0,
    averageTurnaroundTime: count > 0 ? sumTurnaround / count : 0,
    averageResponseTime: count > 0 ? sumResponse / count : 0,
    totalTime,
    totalBurstTime,
    totalIdleTime,
    cpuUtilization: totalTime > 0 ? ((totalTime - totalIdleTime) / totalTime) * 100 : 0,
    throughput: totalTime > 0 ? count / totalTime : 0,
    contextSwitches,
  };
}

export function finalizeResult(
  algorithm: SchedulingAlgorithmId,
  algorithmName: string,
  isPreemptive: boolean,
  internalProcesses: InternalProcess[],
  ganttChart: GanttBlock[],
  snapshots: StateSnapshot[],
  timeQuantum?: number
): SchedulingResult {
  const metrics = computeMetrics(internalProcesses);
  const summary = computeSummary(metrics, ganttChart);

  return {
    algorithm,
    algorithmName,
    isPreemptive,
    timeQuantum,
    ganttChart,
    metrics,
    summary,
    snapshots,
  };
}

export function getSystemStateAtTime(
  result: SchedulingResult,
  time: number
): {
  time: number;
  runningProcessId: string | null;
  readyQueue: string[];
  terminatedIds: string[];
  newIds: string[];
  processStates: Record<string, ProcessState>;
  isIdle: boolean;
  isComplete: boolean;
  eventDescription: string;
} {
  const clampedTime = Math.max(0, Math.min(time, result.summary.totalTime));
  const isComplete = clampedTime >= result.summary.totalTime && result.summary.totalTime > 0;

  const activeBlock =
    !isComplete
      ? result.ganttChart.find(
          (block) => block.startTime <= clampedTime && clampedTime < block.endTime
        )
      : undefined;

  const runningProcessId = activeBlock && !activeBlock.isIdle ? activeBlock.processId : null;

  const processStates: Record<string, ProcessState> = {};
  const terminatedIds: string[] = [];
  const newIds: string[] = [];
  const rawReadySet = new Set<string>();

  for (const m of result.metrics) {
    if (m.completionTime <= clampedTime) {
      processStates[m.processId] = "TERMINATED";
      terminatedIds.push(m.processId);
    } else if (m.arrivalTime > clampedTime) {
      processStates[m.processId] = "NEW";
      newIds.push(m.processId);
    } else if (m.processId === runningProcessId) {
      processStates[m.processId] = "RUNNING";
    } else {
      processStates[m.processId] = "READY";
      rawReadySet.add(m.processId);
    }
  }

  // Preserve exact ready queue order from the latest snapshot <= clampedTime
  let latestSnapshot: StateSnapshot | undefined;
  for (const snap of result.snapshots) {
    if (snap.time <= clampedTime) {
      latestSnapshot = snap;
    } else {
      break;
    }
  }

  const orderedReady: string[] = [];
  if (latestSnapshot) {
    for (const id of latestSnapshot.readyQueue) {
      if (rawReadySet.has(id)) {
        orderedReady.push(id);
        rawReadySet.delete(id);
      }
    }
  }
  // Append any processes that arrived between latestSnapshot.time and clampedTime
  const remainingReady = Array.from(rawReadySet).sort((a, b) => {
    const ma = result.metrics.find((m) => m.processId === a);
    const mb = result.metrics.find((m) => m.processId === b);
    return (ma?.arrivalTime ?? 0) - (mb?.arrivalTime ?? 0);
  });
  orderedReady.push(...remainingReady);

  let eventDescription = "Simulation ready.";
  if (isComplete) {
    eventDescription = `t=${clampedTime}: All ${result.metrics.length} processes have completed execution.`;
  } else if (latestSnapshot && latestSnapshot.time === clampedTime) {
    eventDescription = latestSnapshot.eventDescription;
  } else if (runningProcessId) {
    eventDescription = `t=${clampedTime}: ${runningProcessId} is executing on CPU.`;
  } else {
    eventDescription = `t=${clampedTime}: CPU is IDLE waiting for next process arrival.`;
  }

  return {
    time: clampedTime,
    runningProcessId,
    readyQueue: orderedReady,
    terminatedIds,
    newIds,
    processStates,
    isIdle: runningProcessId === null && !isComplete,
    isComplete,
    eventDescription,
  };
}
