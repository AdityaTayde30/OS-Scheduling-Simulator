import { describe, it, expect } from "vitest";
import { scheduleSJF } from "../src/algorithms/sjf";
import { ProcessInput } from "../src/algorithms/types";

describe("SJF & SRTF Scheduling Algorithms", () => {
  const textbookSet: ProcessInput[] = [
    { id: "P1", arrivalTime: 0, burstTime: 7, priority: 1 },
    { id: "P2", arrivalTime: 2, burstTime: 4, priority: 1 },
    { id: "P3", arrivalTime: 4, burstTime: 1, priority: 1 },
    { id: "P4", arrivalTime: 5, burstTime: 4, priority: 1 },
  ];

  it("correctly runs Non-Preemptive SJF with different arrival and burst times", () => {
    const result = scheduleSJF(textbookSet, false);

    expect(result.isPreemptive).toBe(false);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P1", 0, 7],
      ["P3", 7, 8],
      ["P2", 8, 12],
      ["P4", 12, 16],
    ]);

    expect(result.metrics.map((m) => m.waitingTime)).toEqual([0, 6, 3, 7]);
    expect(result.metrics.map((m) => m.turnaroundTime)).toEqual([7, 10, 4, 11]);
    expect(result.summary.averageWaitingTime).toBeCloseTo(4.0, 5);
    expect(result.summary.averageTurnaroundTime).toBeCloseTo(8.0, 5);
    expect(result.summary.contextSwitches).toBe(3);
  });

  it("correctly runs Preemptive SJF (SRTF) with mid-execution preemptions", () => {
    const result = scheduleSJF(textbookSet, true);

    expect(result.isPreemptive).toBe(true);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P1", 0, 2],
      ["P2", 2, 4],
      ["P3", 4, 5],
      ["P2", 5, 7],
      ["P4", 7, 11],
      ["P1", 11, 16],
    ]);

    expect(result.metrics.map((m) => m.completionTime)).toEqual([16, 7, 5, 11]);
    expect(result.metrics.map((m) => m.waitingTime)).toEqual([9, 1, 0, 2]);
    expect(result.metrics.map((m) => m.responseTime)).toEqual([0, 0, 0, 2]);
    expect(result.summary.averageWaitingTime).toBeCloseTo(3.0, 5);
    expect(result.summary.averageTurnaroundTime).toBeCloseTo(7.0, 5);
    expect(result.summary.contextSwitches).toBe(5);
  });

  it("breaks equal burst/remaining time ties by earlier arrival without unnecessary preemption", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 0, burstTime: 4, priority: 1 },
      { id: "P2", arrivalTime: 2, burstTime: 2, priority: 1 },
    ];
    // At t=2, P1 remaining=2, P2 burst=2 -> P1 keeps CPU (arrived earlier)
    const result = scheduleSJF(processes, true);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P1", 0, 4],
      ["P2", 4, 6],
    ]);
    expect(result.summary.contextSwitches).toBe(1);
  });

  it("handles CPU idle time in both SJF and SRTF", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 3, burstTime: 4, priority: 1 },
      { id: "P2", arrivalTime: 10, burstTime: 2, priority: 1 },
    ];

    for (const preemptive of [false, true]) {
      const result = scheduleSJF(processes, preemptive);
      expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime, b.isIdle])).toEqual([
        ["IDLE", 0, 3, true],
        ["P1", 3, 7, false],
        ["IDLE", 7, 10, true],
        ["P2", 10, 12, false],
      ]);
      expect(result.summary.totalIdleTime).toBe(6);
      expect(result.summary.cpuUtilization).toBeCloseTo(50, 5);
    }
  });
});
