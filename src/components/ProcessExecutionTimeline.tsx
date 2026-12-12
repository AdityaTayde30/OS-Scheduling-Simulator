"use client";

import React from "react";
import { GanttChartSquare } from "lucide-react";
import { ProcessMetrics, SchedulingResult } from "@/algorithms/types";

interface ProcessExecutionTimelineProps {
  result: SchedulingResult;
  currentTime: number;
  onTimeChange: (t: number) => void;
}

interface TimelineSegment {
  start: number;
  end: number;
  status: "NEW" | "READY" | "RUNNING" | "TERMINATED";
}

function buildProcessSegments(
  metric: ProcessMetrics,
  result: SchedulingResult
): TimelineSegment[] {
  const totalTime = result.summary.totalTime;
  const segments: TimelineSegment[] = [];

  if (metric.arrivalTime > 0) {
    segments.push({ start: 0, end: metric.arrivalTime, status: "NEW" });
  }

  const runBlocks = result.ganttChart.filter(
    (b) => !b.isIdle && b.processId === metric.processId
  );

  let cursor = metric.arrivalTime;
  for (const block of runBlocks) {
    if (block.startTime > cursor) {
      segments.push({ start: cursor, end: block.startTime, status: "READY" });
    }
    segments.push({
      start: block.startTime,
      end: block.endTime,
      status: "RUNNING",
    });
    cursor = block.endTime;
  }

  if (cursor < metric.completionTime) {
    segments.push({ start: cursor, end: metric.completionTime, status: "READY" });
  }

  if (metric.completionTime < totalTime) {
    segments.push({
      start: metric.completionTime,
      end: totalTime,
      status: "TERMINATED",
    });
  }

  return segments;
}

export function ProcessExecutionTimeline({
  result,
  currentTime,
  onTimeChange,
}: ProcessExecutionTimelineProps) {
  const totalTime = result.summary.totalTime;
  const playheadPct = totalTime > 0 ? (currentTime / totalTime) * 100 : 0;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <GanttChartSquare className="h-4 w-4 text-indigo-400" />
            Process Execution Timeline
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Per-process swimlanes showing arrival, ready-queue waiting, CPU bursts, and completion.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-800 ring-1 ring-white/10" />
            New
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/35 ring-1 ring-amber-400/50" />
            Ready (Waiting)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-gradient-to-r from-blue-500 to-purple-500" />
            Running
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/20 ring-1 ring-emerald-500/40" />
            Terminated
          </span>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[540px] space-y-2.5">
          {result.metrics.map((metric) => {
            const segments = buildProcessSegments(metric, result);
            return (
              <div key={metric.processId} className="flex items-center gap-3">
                <div className="flex w-20 shrink-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: metric.color }}
                  />
                  <span className="font-mono text-xs font-semibold text-white">
                    {metric.processId}
                  </span>
                </div>

                <div className="relative h-8 flex-1 overflow-hidden rounded-lg border border-white/10 bg-slate-950/70">
                  <div className="flex h-full w-full">
                    {segments.map((seg, idx) => {
                      const widthPct =
                        totalTime > 0 ? ((seg.end - seg.start) / totalTime) * 100 : 0;
                      return (
                        <button
                          key={`${metric.processId}-${idx}`}
                          type="button"
                          onClick={() => onTimeChange(seg.start)}
                          title={`${metric.processId}: ${seg.status} [${seg.start} → ${seg.end}]`}
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor:
                              seg.status === "RUNNING" ? metric.color : undefined,
                          }}
                          className={`flex h-full items-center justify-center border-r border-slate-950/40 font-mono text-[10px] transition hover:brightness-125 last:border-r-0 ${
                            seg.status === "NEW"
                              ? "bg-slate-900/60 text-slate-600"
                              : seg.status === "READY"
                              ? "bg-amber-500/25 text-amber-200"
                              : seg.status === "RUNNING"
                              ? "font-semibold text-white"
                              : "bg-emerald-500/15 text-emerald-300/70"
                          }`}
                        >
                          {widthPct >= 8 && seg.status === "RUNNING"
                            ? `${seg.end - seg.start}u`
                            : widthPct >= 10 && seg.status === "READY"
                            ? "Wait"
                            : ""}
                        </button>
                      );
                    })}
                  </div>

                  {/* Playhead */}
                  <div
                    style={{ left: `${playheadPct}%` }}
                    className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white/90 transition-all duration-200"
                  />
                </div>

                <div className="w-24 shrink-0 text-right font-mono text-[11px] text-slate-400">
                  WT:{metric.waitingTime} | TAT:{metric.turnaroundTime}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
