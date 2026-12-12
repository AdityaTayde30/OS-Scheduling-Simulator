import { SchedulingResult } from "@/algorithms/types";

export function formatMetric(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "0.00";
  return Number.isInteger(value) ? `${value}.00` : value.toFixed(decimals);
}

export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return "0.0%";
  return `${value.toFixed(decimals)}%`;
}

export function exportResultAsCsv(result: SchedulingResult): string {
  const headers = [
    "Algorithm",
    "Process ID",
    "Arrival Time",
    "Burst Time",
    "Priority",
    "First Start Time",
    "Completion Time",
    "Turnaround Time",
    "Waiting Time",
    "Response Time",
  ];

  const rows = result.metrics.map((m) => [
    result.algorithmName,
    m.processId,
    m.arrivalTime,
    m.burstTime,
    m.priority,
    m.firstStartTime,
    m.completionTime,
    m.turnaroundTime,
    m.waitingTime,
    m.responseTime,
  ]);

  const summaryRows = [
    [],
    ["Summary Metric", "Value"],
    ["Average Waiting Time", result.summary.averageWaitingTime.toFixed(2)],
    ["Average Turnaround Time", result.summary.averageTurnaroundTime.toFixed(2)],
    ["Average Response Time", result.summary.averageResponseTime.toFixed(2)],
    ["CPU Utilization (%)", result.summary.cpuUtilization.toFixed(2)],
    ["Throughput (proc/unit)", result.summary.throughput.toFixed(4)],
    ["Context Switches", result.summary.contextSwitches],
    ["Total Execution Time", result.summary.totalTime],
    ["Total Idle Time", result.summary.totalIdleTime],
  ];

  return [headers, ...rows, ...summaryRows]
    .map((row) => row.map((cell) => `"${String(cell)}"`).join(","))
    .join("\n");
}
