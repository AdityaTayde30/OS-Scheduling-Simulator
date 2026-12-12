import { describe, it, expect } from "vitest";
import { schedulePriority } from "../src/algorithms/priority";
import { ProcessInput } from "../src/algorithms/types";

describe("Priority Scheduling Algorithms (Non-Preemptive & Preemptive)", () => {
  const processes: ProcessInput[] = [
    { id: "P1", arrivalTime: 0, burstTime: 4, priority: 3 },
    { id: "P2", arrivalTime: 1, burstTime: 3, priority: 1 },
    { id: "P3", arrivalTime: 2, burstTime: 5, priority: 4 },
    { id: "P4", arrivalTime: 3, burstTime: 2, priority: 2 },
  ];

  it("correctly runs Non-Preemptive Priority Scheduling (lower number = higher priority)", () => {
    const result = schedulePriority(processes, false);

    expect(result.isPreemptive).toBe(false);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P1", 0, 4],
      ["P2", 4, 7],
      ["P4", 7, 9],
      ["P3", 9, 14],
    ]);

    expect(result.metrics.map((m) => m.completionTime)).toEqual([4, 7, 14, 9]);
    expect(result.metrics.map((m) => m.waitingTime)).toEqual([0, 3, 7, 4]);
    expect(result.summary.averageWaitingTime).toBeCloseTo(3.5, 5);
  });

  it("correctly preempts lower-priority processes when higher-priority arrives", () => {
    const result = schedulePriority(processes, true);

    expect(result.isPreemptive).toBe(true);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P1", 0, 1],
      ["P2", 1, 4],
      ["P4", 4, 6],
      ["P1", 6, 9],
      ["P3", 9, 14],
    ]);

    expect(result.metrics.map((m) => m.completionTime)).toEqual([9, 4, 14, 6]);
    expect(result.metrics.map((m) => m.waitingTime)).toEqual([5, 0, 7, 1]);
    expect(result.metrics.map((m) => m.responseTime)).toEqual([0, 0, 7, 1]);
    expect(result.summary.averageWaitingTime).toBeCloseTo(3.25, 5);
    expect(result.summary.contextSwitches).toBe(4);
  });

  it("breaks equal priority ties by arrival time then input order", () => {
    const tieSet: ProcessInput[] = [
      { id: "P1", arrivalTime: 0, burstTime: 3, priority: 2 },
      { id: "P2", arrivalTime: 0, burstTime: 2, priority: 2 },
      { id: "P3", arrivalTime: 1, burstTime: 2, priority: 2 },
    ];
    const result = schedulePriority(tieSet, true);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P1", 0, 3],
      ["P2", 3, 5],
      ["P3", 5, 7],
    ]);
  });

  it("handles CPU idle gaps in Priority Scheduling", () => {
    const idleSet: ProcessInput[] = [
      { id: "P1", arrivalTime: 4, burstTime: 2, priority: 2 },
      { id: "P2", arrivalTime: 9, burstTime: 3, priority: 1 },
    ];
    const result = schedulePriority(idleSet, true);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime, b.isIdle])).toEqual([
      ["IDLE", 0, 4, true],
      ["P1", 4, 6, false],
      ["IDLE", 6, 9, true],
      ["P2", 9, 12, false],
    ]);
    expect(result.summary.totalIdleTime).toBe(7);
  });
});
