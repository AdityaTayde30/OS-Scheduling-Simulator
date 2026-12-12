"use client";

import React from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  History,
  Layers,
} from "lucide-react";
import { SchedulingResult, getSystemStateAtTime } from "@/algorithms";

interface ProcessStateVisualizerProps {
  result: SchedulingResult;
  currentTime: number;
  onTimeChange: (t: number) => void;
}

export function ProcessStateVisualizer({
  result,
  currentTime,
  onTimeChange,
}: ProcessStateVisualizerProps) {
  const sysState = getSystemStateAtTime(result, currentTime);

  const colorMap = Object.fromEntries(
    result.metrics.map((m) => [m.processId, m.color])
  );

  const renderBadge = (pid: string, highlight = false) => (
    <span
      key={pid}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-all duration-300 ${
        highlight
          ? "border-white/40 bg-white/15 text-white shadow-lg"
          : "border-white/10 bg-slate-900/90 text-slate-200"
      }`}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: colorMap[pid] ?? "#6366f1" }}
      />
      {pid}
    </span>
  );

  return (
    <div className="space-y-5">
      {/* 4-State OS PCB Diagram */}
      <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Layers className="h-4 w-4 text-purple-400" />
              Process State Visualization (at t = {sysState.time})
            </h2>
            <p className="mt-0.5 text-xs text-indigo-300">
              {sysState.eventDescription}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 font-mono text-xs font-semibold ${
              sysState.isComplete
                ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                : sysState.isIdle
                ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                : "bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30"
            }`}
          >
            {sysState.isComplete
              ? "ALL TERMINATED"
              : sysState.isIdle
              ? "CPU IDLE"
              : `EXECUTING ${sysState.runningProcessId}`}
          </span>
        </div>

        {/* 4 State Boxes */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-4">
          {/* NEW */}
          <div className="relative rounded-xl border border-slate-700/60 bg-slate-900/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                1. New
              </span>
              <Clock className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Not yet arrived at t={sysState.time}
            </p>
            <div className="mt-3 flex min-h-[44px] flex-wrap gap-1.5">
              {sysState.newIds.length > 0 ? (
                sysState.newIds.map((id) => renderBadge(id))
              ) : (
                <span className="text-xs italic text-slate-600">None</span>
              )}
            </div>
          </div>

          {/* READY */}
          <div className="relative rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                2. Ready Queue
              </span>
              <ArrowRight className="h-4 w-4 text-amber-400/70" />
            </div>
            <p className="mt-1 text-[11px] text-amber-200/60">
              Waiting in RAM for CPU dispatch
            </p>
            <div className="mt-3 flex min-h-[44px] flex-wrap gap-1.5">
              {sysState.readyQueue.length > 0 ? (
                sysState.readyQueue.map((id) => renderBadge(id))
              ) : (
                <span className="text-xs italic text-slate-600">Queue Empty</span>
              )}
            </div>
          </div>

          {/* RUNNING */}
          <div
            className={`relative rounded-xl border p-4 transition-all ${
              sysState.runningProcessId
                ? "animate-pulse-glow border-indigo-400/60 bg-gradient-to-br from-blue-600/20 to-purple-600/20"
                : "border-slate-700/60 bg-slate-900/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                3. Running (CPU)
              </span>
              <Cpu className="h-4 w-4 text-indigo-400" />
            </div>
            <p className="mt-1 text-[11px] text-indigo-200/70">
              Currently assigned to CPU core
            </p>
            <div className="mt-3 flex min-h-[44px] items-center">
              {sysState.runningProcessId ? (
                renderBadge(sysState.runningProcessId, true)
              ) : (
                <span className="rounded-lg border border-dashed border-slate-700 px-2.5 py-1 font-mono text-xs text-slate-400">
                  {sysState.isComplete ? "CPU Halted" : "CPU IDLE"}
                </span>
              )}
            </div>
          </div>

          {/* TERMINATED */}
          <div className="relative rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                4. Terminated
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-1 text-[11px] text-emerald-200/60">
              Execution completed
            </p>
            <div className="mt-3 flex min-h-[44px] flex-wrap gap-1.5">
              {sysState.terminatedIds.length > 0 ? (
                sysState.terminatedIds.map((id) => renderBadge(id))
              ) : (
                <span className="text-xs italic text-slate-600">None yet</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Event Execution Log */}
      <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-white">
              <History className="h-4 w-4 text-blue-400" />
              Scheduler Dispatch Trace
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Click any scheduling event below to jump the live playhead to that timestamp.
            </p>
          </div>
          <span className="rounded-md bg-slate-800 px-2 py-1 font-mono text-[11px] text-slate-300">
            {result.snapshots.length} Events
          </span>
        </div>

        <div className="mt-4 max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {result.snapshots.map((snap, idx) => {
            const isActive = snap.time === currentTime;
            return (
              <button
                key={`${snap.time}-${idx}`}
                type="button"
                onClick={() => onTimeChange(snap.time)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left text-xs transition ${
                  isActive
                    ? "border-indigo-400/50 bg-indigo-500/15 text-white"
                    : "border-white/5 bg-white/[0.02] text-slate-300 hover:border-white/15 hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="shrink-0 rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-300">
                    t={snap.time}
                  </span>
                  <span className="truncate">{snap.eventDescription}</span>
                </div>
                <div className="hidden shrink-0 items-center gap-2 font-mono text-[11px] text-slate-400 sm:flex">
                  <span>Run: {snap.runningProcessId ?? "IDLE"}</span>
                  <span>|</span>
                  <span>
                    Ready: [{snap.readyQueue.length > 0 ? snap.readyQueue.join(", ") : "∅"}]
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
