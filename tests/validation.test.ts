import { describe, it, expect } from "vitest";
import {
  compareAllAlgorithms,
  getSystemStateAtTime,
  runSchedulingAlgorithm,
  scheduleFCFS,
  schedulePriority,
  scheduleRoundRobin,
  scheduleSJF,
} from "../src/algorithms";
import {
  validateProcesses,
  validateSingleProcess,
  validateTimeQuantum,
} from "../src/utils/validation";
import { ProcessInput } from "../src/algorithms/types";

describe("Input Validation, Edge Cases & System State Timeline", () => {
  it("rejects empty process lists in validation and all scheduling algorithms", () => {
    const validation = validateProcesses([]);
    expect(validation.valid).toBe(false);
    expect(validation.errors[0]).toContain("empty");

    expect(() => scheduleFCFS([])).toThrow();
    expect(() => scheduleSJF([], false)).toThrow();
    expect(() => scheduleSJF([], true)).toThrow();
    expect(() => schedulePriority([], false)).toThrow();
    expect(() => schedulePriority([], true)).toThrow();
    expect(() => scheduleRoundRobin([], 2)).toThrow();
  });

  it("rejects negative arrival time, non-positive burst time, and negative priority", () => {
    const invalidProcs: ProcessInput[] = [
      { id: "P1", arrivalTime: -1, burstTime: 4, priority: 1 },
      { id: "P2", arrivalTime: 0, burstTime: 0, priority: 1 },
      { id: "P3", arrivalTime: 1, burstTime: -3, priority: -2 },
    ];

    const res = validateProcesses(invalidProcs);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(4);
    expect(() => runSchedulingAlgorithm("fcfs", invalidProcs)).toThrow();
  });

  it("rejects duplicate Process IDs (case-insensitive) and empty IDs", () => {
    const singleCheck = validateSingleProcess(
      { id: "p1", arrivalTime: 0, burstTime: 3, priority: 1 },
      ["P1"]
    );
    expect(singleCheck.valid).toBe(false);

    const dupes: ProcessInput[] = [
      { id: "P1", arrivalTime: 0, burstTime: 2, priority: 1 },
      { id: "p1", arrivalTime: 1, burstTime: 3, priority: 2 },
    ];
    expect(validateProcesses(dupes).valid).toBe(false);
    expect(() => scheduleSJF(dupes, false)).toThrow(/Duplicate/);

    const blankId: ProcessInput[] = [{ id: "   ", arrivalTime: 0, burstTime: 2, priority: 1 }];
    expect(() => schedulePriority(blankId, false)).toThrow();
  });

  it("rejects NaN, Infinity, and fractional inputs", () => {
    const nonIntegers: ProcessInput[] = [
      { id: "P1", arrivalTime: 0.5, burstTime: Number.NaN, priority: Number.POSITIVE_INFINITY },
    ];
    expect(validateProcesses(nonIntegers).valid).toBe(false);
    expect(() => scheduleFCFS(nonIntegers)).toThrow();
  });

  it("rejects invalid Round Robin time quantum values", () => {
    const validProc: ProcessInput[] = [{ id: "P1", arrivalTime: 0, burstTime: 4, priority: 1 }];

    expect(validateTimeQuantum(0).valid).toBe(false);
    expect(validateTimeQuantum(-2).valid).toBe(false);
    expect(validateTimeQuantum(1.5).valid).toBe(false);
    expect(validateTimeQuantum(Number.NaN).valid).toBe(false);

    expect(() => scheduleRoundRobin(validProc, 0)).toThrow();
    expect(() => scheduleRoundRobin(validProc, -1)).toThrow();
    expect(() => scheduleRoundRobin(validProc, 2.5)).toThrow();
  });

  it("compares all 6 algorithm variants and tracks process states across time", () => {
    const processes: ProcessInput[] = [
      { id: "P1", arrivalTime: 0, burstTime: 6, priority: 3 },
      { id: "P2", arrivalTime: 1, burstTime: 2, priority: 1 },
      { id: "P3", arrivalTime: 2, burstTime: 4, priority: 2 },
    ];

    const comparisons = compareAllAlgorithms(processes, 2);
    expect(comparisons).toHaveLength(6);

    const srtf = comparisons.find((r) => r.algorithm === "sjf-p")!;
    const fcfs = comparisons.find((r) => r.algorithm === "fcfs")!;
    expect(srtf.summary.averageWaitingTime).toBeLessThanOrEqual(fcfs.summary.averageWaitingTime);

    // At t=0: P1 RUNNING, P2 & P3 NEW
    const stateAt0 = getSystemStateAtTime(srtf, 0);
    expect(stateAt0.runningProcessId).toBe("P1");
    expect(stateAt0.processStates["P1"]).toBe("RUNNING");
    expect(stateAt0.processStates["P2"]).toBe("NEW");

    // At t=1: P2 preempts P1 -> P2 RUNNING, P1 READY, P3 NEW
    const stateAt1 = getSystemStateAtTime(srtf, 1);
    expect(stateAt1.runningProcessId).toBe("P2");
    expect(stateAt1.processStates["P1"]).toBe("READY");
    expect(stateAt1.processStates["P2"]).toBe("RUNNING");
    expect(stateAt1.processStates["P3"]).toBe("NEW");

    // At t=totalTime: all TERMINATED
    const stateAtEnd = getSystemStateAtTime(srtf, srtf.summary.totalTime);
    expect(stateAtEnd.isComplete).toBe(true);
    expect(stateAtEnd.terminatedIds).toHaveLength(3);
  });
});
