"use client";

import React from "react";
import { BookOpen, CheckCircle2, Play, Sigma, XCircle } from "lucide-react";
import { ALGORITHM_LIST, SchedulingAlgorithmId } from "@/algorithms";

interface AlgorithmGuideProps {
  onTryAlgorithm: (id: SchedulingAlgorithmId) => void;
}

export function AlgorithmGuide({ onTryAlgorithm }: AlgorithmGuideProps) {
  return (
    <div className="space-y-6">
      {/* Core OS Formulas */}
      <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Sigma className="h-5 w-5 text-blue-400" />
          <h2 className="text-lg font-semibold text-white">
            Core CPU Scheduling Formulas
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Standard definitions used throughout Operating Systems coursework (Silberschatz / Tanenbaum).
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Turnaround Time (TAT)",
              formula: "TAT = Completion Time - Arrival Time",
              desc: "Total elapsed time from process submission to completion.",
            },
            {
              title: "Waiting Time (WT)",
              formula: "WT = Turnaround Time - Burst Time",
              desc: "Total time spent waiting inside the Ready Queue.",
            },
            {
              title: "Response Time (RT)",
              formula: "RT = First CPU Start - Arrival Time",
              desc: "Latency from arrival until the process first receives the CPU.",
            },
            {
              title: "CPU Utilization",
              formula: "Util = ((Total - Idle) / Total) × 100%",
              desc: "Percentage of total simulation time where the CPU was busy.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-white/10 bg-slate-900/70 p-4"
            >
              <div className="text-xs font-semibold text-indigo-300">
                {item.title}
              </div>
              <div className="mt-2 rounded-lg bg-slate-950/90 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-blue-200">
                {item.formula}
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Algorithm Deep-Dive Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {ALGORITHM_LIST.map((algo) => (
          <div
            key={algo.id}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md"
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-semibold text-white">
                    <BookOpen className="h-4 w-4 text-purple-400" />
                    {algo.name}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        algo.isPreemptive
                          ? "bg-purple-500/15 text-purple-300"
                          : "bg-blue-500/15 text-blue-300"
                      }`}
                    >
                      {algo.isPreemptive ? "Preemptive" : "Non-Preemptive"}
                    </span>
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {algo.timeComplexity}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onTryAlgorithm(algo.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-1.5 text-xs font-semibold text-white shadow transition hover:brightness-110"
                >
                  <Play className="h-3 w-3" />
                  Try in Simulator
                </button>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {algo.summary}
              </p>

              <div className="mt-4">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  How It Works
                </h4>
                <ol className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {algo.howItWorks.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-mono text-indigo-400">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Advantages
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[11px] text-slate-300">
                    {algo.pros.map((pro, i) => (
                      <li key={i}>• {pro}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    Limitations
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[11px] text-slate-300">
                    {algo.cons.map((con, i) => (
                      <li key={i}>• {con}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-white/10 pt-3 text-[11px] text-slate-400">
              <span className="font-semibold text-slate-200">Best Use Case: </span>
              {algo.bestUseCase}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
