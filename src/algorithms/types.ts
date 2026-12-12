export type SchedulingAlgorithmId =
  | "fcfs"
  | "sjf-np"
  | "sjf-p"
  | "priority-np"
  | "priority-p"
  | "rr";

export type ProcessState = "NEW" | "READY" | "RUNNING" | "TERMINATED";

export interface ProcessInput {
  id: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  color?: string;
}

export interface GanttBlock {
  id: string;
  processId: string;
  startTime: number;
  endTime: number;
  duration: number;
  isIdle: boolean;
  color: string;
}

export interface ProcessMetrics {
  processId: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  color: string;
  firstStartTime: number;
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
  responseTime: number;
}

export interface StateSnapshot {
  time: number;
  runningProcessId: string | null;
  readyQueue: string[];
  terminatedIds: string[];
  newIds: string[];
  isIdle: boolean;
  eventDescription: string;
}

export interface SchedulingSummary {
  averageWaitingTime: number;
  averageTurnaroundTime: number;
  averageResponseTime: number;
  totalTime: number;
  totalBurstTime: number;
  totalIdleTime: number;
  cpuUtilization: number;
  throughput: number;
  contextSwitches: number;
}

export interface SchedulingResult {
  algorithm: SchedulingAlgorithmId;
  algorithmName: string;
  isPreemptive: boolean;
  timeQuantum?: number;
  ganttChart: GanttBlock[];
  metrics: ProcessMetrics[];
  summary: SchedulingSummary;
  snapshots: StateSnapshot[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface AlgorithmMetadata {
  id: SchedulingAlgorithmId;
  name: string;
  shortName: string;
  category: "FCFS" | "SJF" | "Priority" | "Round Robin";
  isPreemptive: boolean;
  supportsQuantum: boolean;
  usesPriority: boolean;
  timeComplexity: string;
  summary: string;
  howItWorks: string[];
  pros: string[];
  cons: string[];
  bestUseCase: string;
}
