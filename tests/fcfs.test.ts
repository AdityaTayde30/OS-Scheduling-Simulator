import { describe, it, expect } from "vitest";
import { scheduleFCFS } from "../src/algorithms/fcfs";
import { ProcessInput } from "../src/algorithms/types";

describe("FCFS Scheduling Algorithm", () => {
  it("executes processes in input order when all arrive at t=0", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 0, burstTime: 5, priority: 2 },
      { id: "P2", arrivalTime: 0, burstTime: 3, priority: 1 },
      { id: "P3", arrivalTime: 0, burstTime: 2, priority: 3 },
    ];

    const result = scheduleFCFS(processes);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P1", 0, 5],
      ["P2", 5, 8],
      ["P3", 8, 10],
    ]);

    expect(result.metrics.map((m) => m.waitingTime)).toEqual([0, 5, 8]);
    expect(result.metrics.map((m) => m.turnaroundTime)).toEqual([5, 8, 10]);
    expect(result.metrics.map((m) => m.responseTime)).toEqual([0, 5, 8]);
    expect(result.summary.averageWaitingTime).toBeCloseTo(13 / 3, 5);
    expect(result.summary.averageTurnaroundTime).toBeCloseTo(23 / 3, 5);
    expect(result.summary.totalIdleTime).toBe(0);
    expect(result.summary.cpuUtilization).toBe(100);
  });

  it("handles different arrival times and unsorted input", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 2, burstTime: 4, priority: 1 },
      { id: "P2", arrivalTime: 0, burstTime: 3, priority: 2 },
      { id: "P3", arrivalTime: 1, burstTime: 2, priority: 3 },
    ];

    const result = scheduleFCFS(processes);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P2", 0, 3],
      ["P3", 3, 5],
      ["P1", 5, 9],
    ]);

    const p1 = result.metrics.find((m) => m.processId === "P1")!;
    const p2 = result.metrics.find((m) => m.processId === "P2")!;
    const p3 = result.metrics.find((m) => m.processId === "P3")!;

    expect(p2.completionTime).toBe(3);
    expect(p3.completionTime).toBe(5);
    expect(p1.completionTime).toBe(9);
    expect(p1.waitingTime).toBe(3);
    expect(p3.waitingTime).toBe(2);
    expect(p2.waitingTime).toBe(0);
  });

  it("accounts for CPU idle gaps at start and between processes", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 2, burstTime: 3, priority: 1 },
      { id: "P2", arrivalTime: 8, burstTime: 4, priority: 2 },
    ];

    const result = scheduleFCFS(processes);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime, b.isIdle])).toEqual([
      ["IDLE", 0, 2, true],
      ["P1", 2, 5, false],
      ["IDLE", 5, 8, true],
      ["P2", 8, 12, false],
    ]);
    expect(result.summary.totalTime).toBe(12);
    expect(result.summary.totalIdleTime).toBe(5);
    expect(result.summary.cpuUtilization).toBeCloseTo((7 / 12) * 100, 4);
  });
});
