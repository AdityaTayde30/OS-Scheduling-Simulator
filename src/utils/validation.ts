import { ProcessInput, ValidationResult } from "@/algorithms/types";

export function validateSingleProcess(
  process: ProcessInput,
  existingIds: string[] = []
): ValidationResult {
  const errors: string[] = [];
  const trimmedId = typeof process.id === "string" ? process.id.trim() : "";

  if (!trimmedId) {
    errors.push("Process ID is required and cannot be empty.");
  } else if (trimmedId.length > 16) {
    errors.push("Process ID must be 16 characters or fewer.");
  } else if (existingIds.some((id) => id.trim().toLowerCase() === trimmedId.toLowerCase())) {
    errors.push(`Duplicate Process ID "${trimmedId}" is not allowed.`);
  }

  if (
    typeof process.arrivalTime !== "number" ||
    !Number.isFinite(process.arrivalTime) ||
    !Number.isInteger(process.arrivalTime) ||
    process.arrivalTime < 0
  ) {
    errors.push("Arrival Time must be a non-negative integer (>= 0).");
  }

  if (
    typeof process.burstTime !== "number" ||
    !Number.isFinite(process.burstTime) ||
    !Number.isInteger(process.burstTime) ||
    process.burstTime <= 0
  ) {
    errors.push("Burst Time must be a positive integer (>= 1).");
  }

  if (
    typeof process.priority !== "number" ||
    !Number.isFinite(process.priority) ||
    !Number.isInteger(process.priority) ||
    process.priority < 0
  ) {
    errors.push("Priority must be a non-negative integer (>= 0, lower = higher priority).");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateProcesses(processes: ProcessInput[]): ValidationResult {
  if (!Array.isArray(processes) || processes.length === 0) {
    return {
      valid: false,
      errors: ["Process list cannot be empty. Add at least one process to simulate."],
    };
  }

  const errors: string[] = [];
  const seenIds = new Set<string>();

  processes.forEach((proc, index) => {
    const label = proc.id?.trim() ? `Process "${proc.id.trim()}"` : `Process #${index + 1}`;
    const trimmedId = typeof proc.id === "string" ? proc.id.trim() : "";

    if (!trimmedId) {
      errors.push(`${label}: Process ID is required.`);
    } else {
      const normalized = trimmedId.toLowerCase();
      if (seenIds.has(normalized)) {
        errors.push(`Duplicate Process ID "${trimmedId}" found.`);
      }
      seenIds.add(normalized);
    }

    if (
      typeof proc.arrivalTime !== "number" ||
      !Number.isFinite(proc.arrivalTime) ||
      !Number.isInteger(proc.arrivalTime) ||
      proc.arrivalTime < 0
    ) {
      errors.push(`${label}: Arrival Time must be an integer >= 0.`);
    }

    if (
      typeof proc.burstTime !== "number" ||
      !Number.isFinite(proc.burstTime) ||
      !Number.isInteger(proc.burstTime) ||
      proc.burstTime <= 0
    ) {
      errors.push(`${label}: Burst Time must be an integer >= 1.`);
    }

    if (
      typeof proc.priority !== "number" ||
      !Number.isFinite(proc.priority) ||
      !Number.isInteger(proc.priority) ||
      proc.priority < 0
    ) {
      errors.push(`${label}: Priority must be an integer >= 0.`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateTimeQuantum(timeQuantum: number): ValidationResult {
  if (
    typeof timeQuantum !== "number" ||
    !Number.isFinite(timeQuantum) ||
    !Number.isInteger(timeQuantum) ||
    timeQuantum <= 0
  ) {
    return {
      valid: false,
      errors: ["Round Robin Time Quantum must be a positive integer (>= 1)."],
    };
  }
  return { valid: true, errors: [] };
}

export function assertValidSimulationInputs(
  processes: ProcessInput[],
  timeQuantum?: number
): void {
  const procValidation = validateProcesses(processes);
  if (!procValidation.valid) {
    throw new Error(procValidation.errors.join(" "));
  }
  if (timeQuantum !== undefined) {
    const qValidation = validateTimeQuantum(timeQuantum);
    if (!qValidation.valid) {
      throw new Error(qValidation.errors.join(" "));
    }
  }
}
