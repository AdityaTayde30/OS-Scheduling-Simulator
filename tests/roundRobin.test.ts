import { describe, it, expect } from "vitest";
import { scheduleRoundRobin } from "../src/algorithms/roundRobin";
import { scheduleFCFS } from "../src/algorithms/fcfs";
import { ProcessInput } from "../src/algorithms/types";

describe("Round Robin Scheduling Algorithm", () => {
  it("enqueues staggered arrivals before re-queuing the preempted process (q=2)", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 0, burstTime: 5, priority: 1 },
      { id: "P2", arrivalTime: 1, burstTime: 3, priority: 1 },
      { id: "P3", arrivalTime: 2, burstTime: 1, priority: 1 },
      { id: "P4", arrivalTime: 3, burstTime: 2, priority: 1 },
    ];

    const result = scheduleRoundRobin(processes, 2);

    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P1", 0, 2],
      ["P2", 2, 4],
      ["P3", 4, 5],
      ["P1", 5, 7],
      ["P4", 7, 9],
      ["P2", 9, 10],
      ["P1", 10, 11],
    ]);

    expect(result.metrics.map((m) => m.completionTime)).toEqual([11, 10, 5, 9]);
    expect(result.metrics.map((m) => m.turnaroundTime)).toEqual([11, 9, 3, 6]);
    expect(result.metrics.map((m) => m.waitingTime)).toEqual([6, 6, 2, 4]);
    expect(result.metrics.map((m) => m.responseTime)).toEqual([0, 1, 2, 4]);
    expect(result.summary.averageWaitingTime).toBeCloseTo(4.5, 5);
  });

  it("handles Time Quantum q=1 with frequent context switches", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 0, burstTime: 3, priority: 1 },
      { id: "P2", arrivalTime: 0, burstTime: 2, priority: 1 },
    ];

    const result = scheduleRoundRobin(processes, 1);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual([
      ["P1", 0, 1],
      ["P2", 1, 2],
      ["P1", 2, 3],
      ["P2", 3, 4],
      ["P1", 4, 5],
    ]);
    expect(result.summary.contextSwitches).toBe(4);
    expect(result.metrics.map((m) => m.completionTime)).toEqual([5, 4]);
  });

  it("behaves identically to FCFS when time quantum >= max burst time", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 0, burstTime: 4, priority: 1 },
      { id: "P2", arrivalTime: 1, burstTime: 3, priority: 2 },
      { id: "P3", arrivalTime: 2, burstTime: 6, priority: 3 },
    ];

    const rrResult = scheduleRoundRobin(processes, 10);
    const fcfsResult = scheduleFCFS(processes);

    expect(rrResult.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])).toEqual(
      fcfsResult.ganttChart.map((b) => [b.processId, b.startTime, b.endTime])
    );
    expect(rrResult.summary.averageWaitingTime).toBeCloseTo(
      fcfsResult.summary.averageWaitingTime,
      5
    );
  });

  it("handles CPU idle time when ready queue empties between arrivals", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 1, burstTime: 3, priority: 1 },
      { id: "P2", arrivalTime: 8, burstTime: 4, priority: 1 },
    ];

    const result = scheduleRoundRobin(processes, 2);
    expect(result.ganttChart.map((b) => [b.processId, b.startTime, b.endTime, b.isIdle])).toEqual([
      ["IDLE", 0, 1, true],
      ["P1", 1, 4, false],
      ["IDLE", 4, 8, true],
      ["P2", 8, 12, false],
    ]);
    expect(result.summary.totalIdleTime).toBe(5);
    expect(result.summary.totalTime).toBe(12);
  });
});
