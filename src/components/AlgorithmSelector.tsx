"use client";

import React from "react";
import { Clock, Cpu, ShieldAlert, Zap } from "lucide-react";
import { SchedulingAlgorithmId } from "@/algorithms/types";
import { ALGORITHM_METADATA } from "@/algorithms/metadata";

interface AlgorithmSelectorProps {
  algorithm: SchedulingAlgorithmId;
  onSelectAlgorithm: (id: SchedulingAlgorithmId) => void;
  timeQuantum: number;
  onChangeQuantum: (q: number) => void;
}

type Family = "fcfs" | "sjf" | "priority" | "rr";

function getFamily(id: SchedulingAlgorithmId): Family {
  if (id === "fcfs") return "fcfs";
  if (id === "sjf-np" || id === "sjf-p") return "sjf";
  if (id === "priority-np" || id === "priority-p") return "priority";
  return "rr";
}

export function AlgorithmSelector({
  algorithm,
  onSelectAlgorithm,
  timeQuantum,
  onChangeQuantum,
}: AlgorithmSelectorProps) {
  const family = getFamily(algorithm);
  const meta = ALGORITHM_METADATA[algorithm];
  const supportsPreemptionToggle = family === "sjf" || family === "priority";

  const handleFamilyClick = (nextFamily: Family) => {
    if (nextFamily === "fcfs") onSelectAlgorithm("fcfs");
    else if (nextFamily === "sjf") onSelectAlgorithm(meta.isPreemptive ? "sjf-p" : "sjf-np");
    else if (nextFamily === "priority")
      onSelectAlgorithm(meta.isPreemptive ? "priority-p" : "priority-np");
    else onSelectAlgorithm("rr");
  };

  const handlePreemptionChange = (preemptive: boolean) => {
    if (family === "sjf") {
      onSelectAlgorithm(preemptive ? "sjf-p" : "sjf-np");
    } else if (family === "priority") {
      onSelectAlgorithm(preemptive ? "priority-p" : "priority-np");
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Cpu className="h-4 w-4 text-blue-400" />
            Scheduling Algorithm
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">{meta.summary}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              meta.isPreemptive
                ? "bg-purple-500/15 text-purple-300 ring-1 ring-purple-500/30"
                : "bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30"
            }`}
          >
            <Zap className="h-3 w-3" />
            {meta.isPreemptive ? "Preemptive" : "Non-Preemptive"}
          </span>
        </div>
      </div>

      {/* 4 Algorithm Family Cards */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          {
            id: "fcfs" as Family,
            title: "FCFS",
            desc: "First Come First Serve",
            badge: "FIFO",
          },
          {
            id: "sjf" as Family,
            title: "SJF / SRTF",
            desc: "Shortest Job First",
            badge: "Optimal Wait",
          },
          {
            id: "priority" as Family,
            title: "Priority",
            desc: "Rank-Based Dispatch",
            badge: "1 = Highest",
          },
          {
            id: "rr" as Family,
            title: "Round Robin",
            desc: "Time-Sliced Fair CPU",
            badge: `q = ${timeQuantum}`,
          },
        ].map((item) => {
          const active = family === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleFamilyClick(item.id)}
              className={`group rounded-xl border p-3 text-left transition-all duration-200 ${
                active
                  ? "border-indigo-400/50 bg-gradient-to-br from-blue-600/20 via-indigo-600/15 to-purple-600/25 shadow-lg shadow-indigo-500/10"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm font-semibold ${
                    active ? "text-white" : "text-slate-200"
                  }`}
                >
                  {item.title}
                </span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                    active
                      ? "bg-indigo-500/30 text-indigo-200"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {item.badge}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">{item.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Mode Controls: Preemptive Toggle OR Round Robin Time Quantum */}
      <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        {supportsPreemptionToggle ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-slate-300">
              Execution Mode:
            </span>
            <div className="inline-flex rounded-xl border border-white/10 bg-slate-900/90 p-1">
              <button
                type="button"
                onClick={() => handlePreemptionChange(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  !meta.isPreemptive
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Non-Preemptive
              </button>
              <button
                type="button"
                onClick={() => handlePreemptionChange(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  meta.isPreemptive
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Preemptive {family === "sjf" ? "(SRTF)" : ""}
              </button>
            </div>
          </div>
        ) : family === "fcfs" ? (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldAlert className="h-3.5 w-3.5 text-blue-400" />
            <span>FCFS is strictly non-preemptive by definition.</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <label
              htmlFor="rr-quantum-input"
              className="flex items-center gap-2 text-xs font-medium text-slate-200"
            >
              <Clock className="h-3.5 w-3.5 text-purple-400" />
              Time Quantum (q):
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={1}
                max={10}
                value={Math.min(10, Math.max(1, timeQuantum))}
                onChange={(e) => onChangeQuantum(Number(e.target.value))}
                className="h-1.5 w-28 cursor-pointer accent-purple-500"
                aria-label="Round Robin Time Quantum Slider"
              />
              <input
                id="rr-quantum-input"
                type="number"
                min={1}
                max={100}
                value={timeQuantum}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  if (!Number.isNaN(val) && val >= 1) {
                    onChangeQuantum(val);
                  }
                }}
                className="w-16 rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1 text-center font-mono text-xs font-semibold text-white outline-none focus:border-purple-400"
              />
            </div>
          </div>
        )}

        <div className="text-[11px] text-slate-400">
          Time Complexity:{" "}
          <span className="font-mono text-indigo-300">{meta.timeComplexity}</span>
        </div>
      </div>
    </div>
  );
}
