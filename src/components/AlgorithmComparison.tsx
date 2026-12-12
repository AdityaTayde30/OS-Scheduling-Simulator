"use client";

import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, BarChart3, Clock, Eye, Repeat, Sparkles } from "lucide-react";
import {
  ALGORITHM_METADATA,
  ProcessInput,
  SchedulingAlgorithmId,
  compareAllAlgorithms,
} from "@/algorithms";
import { formatMetric, formatPercent } from "@/utils/formatters";

interface AlgorithmComparisonProps {
  processes: ProcessInput[];
  timeQuantum: number;
  onChangeQuantum: (q: number) => void;
  onInspectAlgorithm: (id: SchedulingAlgorithmId) => void;
}

export function AlgorithmComparison({
  processes,
  timeQuantum,
  onChangeQuantum,
  onInspectAlgorithm,
}: AlgorithmComparisonProps) {
  const results = useMemo(
    () => compareAllAlgorithms(processes, timeQuantum),
    [processes, timeQuantum]
  );

  const chartData = useMemo(
    () =>
      results.map((r) => ({
        name:
          r.algorithm === "rr"
            ? `RR (q=${timeQuantum})`
            : ALGORITHM_METADATA[r.algorithm].shortName,
        avgWaiting: Number(r.summary.averageWaitingTime.toFixed(2)),
        avgTurnaround: Number(r.summary.averageTurnaroundTime.toFixed(2)),
        avgResponse: Number(r.summary.averageResponseTime.toFixed(2)),
        contextSwitches: r.summary.contextSwitches,
        cpuUtilization: Number(r.summary.cpuUtilization.toFixed(1)),
      })),
    [results, timeQuantum]
  );

  const bestWait = useMemo(
    () =>
      results.reduce((best, curr) =>
        curr.summary.averageWaitingTime < best.summary.averageWaitingTime
          ? curr
          : best
      ),
    [results]
  );

  const bestTurnaround = useMemo(
    () =>
      results.reduce((best, curr) =>
        curr.summary.averageTurnaroundTime < best.summary.averageTurnaroundTime
          ? curr
          : best
      ),
    [results]
  );

  const bestResponse = useMemo(
    () =>
      results.reduce((best, curr) =>
        curr.summary.averageResponseTime < best.summary.averageResponseTime
          ? curr
          : best
      ),
    [results]
  );

  return (
    <div className="space-y-6">
      {/* Header & Quantum Control */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <BarChart3 className="h-5 w-5 text-purple-400" />
            All-Algorithm Benchmark Comparison
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Evaluates all 6 scheduling policies simultaneously on your current{" "}
            <span className="font-mono text-slate-200">{processes.length}</span>{" "}
            processes.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2">
          <Clock className="h-4 w-4 text-purple-400" />
          <label
            htmlFor="compare-quantum"
            className="text-xs font-medium text-slate-300"
          >
            RR Quantum (q):
          </label>
          <input
            id="compare-quantum"
            type="number"
            min={1}
            max={100}
            value={timeQuantum}
            onChange={(e) => {
              const val = Number.parseInt(e.target.value, 10);
              if (!Number.isNaN(val) && val >= 1) onChangeQuantum(val);
            }}
            className="w-16 rounded-lg border border-white/15 bg-slate-950 px-2 py-1 text-center font-mono text-xs font-semibold text-white outline-none focus:border-purple-400"
          />
        </div>
      </div>

      {/* Best Performers Highlight Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            title: "Lowest Avg Waiting Time",
            winner: bestWait,
            value: `${formatMetric(bestWait.summary.averageWaitingTime)} u`,
            badge: "Optimal Wait",
            gradient: "from-blue-600/20 to-indigo-600/10 border-blue-500/30",
          },
          {
            title: "Lowest Avg Turnaround Time",
            winner: bestTurnaround,
            value: `${formatMetric(bestTurnaround.summary.averageTurnaroundTime)} u`,
            badge: "Fastest Completion",
            gradient: "from-indigo-600/20 to-purple-600/10 border-indigo-500/30",
          },
          {
            title: "Lowest Avg Response Time",
            winner: bestResponse,
            value: `${formatMetric(bestResponse.summary.averageResponseTime)} u`,
            badge: "Best Interactivity",
            gradient: "from-purple-600/20 to-pink-600/10 border-purple-500/30",
          },
        ].map((item) => (
          <div
            key={item.title}
            className={`rounded-2xl border bg-gradient-to-br p-4 shadow-lg ${item.gradient}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">
                {item.title}
              </span>
              <Award className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-base font-bold text-white">
                {ALGORITHM_METADATA[item.winner.algorithm].shortName}
              </span>
              <span className="font-mono text-lg font-bold text-blue-300">
                {item.value}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
              <Sparkles className="h-3 w-3 text-purple-400" />
              <span>{item.badge}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recharts Visualizations */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Waiting, Turnaround & Response Times Chart */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
          <h3 className="text-sm font-semibold text-white">
            Time Performance Comparison (Lower is Better)
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Average Waiting, Turnaround, and Response times in CPU time units
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -10, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="avgWaiting"
                  name="Avg Waiting"
                  fill="#3b82f6"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="avgTurnaround"
                  name="Avg Turnaround"
                  fill="#8b5cf6"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="avgResponse"
                  name="Avg Response"
                  fill="#06b6d4"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Context Switches Chart */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Repeat className="h-4 w-4 text-amber-400" />
            Context Switches Overhead
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Total CPU context switches incurred by preemption and time slicing
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -10, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="contextSwitches"
                  name="Context Switches"
                  fill="#f59e0b"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
        <h3 className="text-sm font-semibold text-white">
          Detailed Comparison Matrix
        </h3>
        <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/90 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3">Algorithm</th>
                <th className="px-3 py-3">Mode</th>
                <th className="px-3 py-3 text-right">Avg Wait</th>
                <th className="px-3 py-3 text-right">Avg Turnaround</th>
                <th className="px-3 py-3 text-right">Avg Response</th>
                <th className="px-3 py-3 text-right">CPU Util</th>
                <th className="px-3 py-3 text-right">Throughput</th>
                <th className="px-3 py-3 text-right">Switches</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {results.map((r) => {
                const isBestWait = r.algorithm === bestWait.algorithm;
                return (
                  <tr
                    key={r.algorithm}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-3 font-medium text-white">
                      <div className="flex items-center gap-2">
                        <span>{r.algorithmName}</span>
                        {isBestWait && (
                          <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                            Best Wait
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${
                          r.isPreemptive
                            ? "bg-purple-500/15 text-purple-300"
                            : "bg-blue-500/15 text-blue-300"
                        }`}
                      >
                        {r.isPreemptive ? "Preemptive" : "Non-Preemptive"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold text-blue-300">
                      {formatMetric(r.summary.averageWaitingTime)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold text-indigo-300">
                      {formatMetric(r.summary.averageTurnaroundTime)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold text-purple-300">
                      {formatMetric(r.summary.averageResponseTime)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-emerald-300">
                      {formatPercent(r.summary.cpuUtilization)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-slate-300">
                      {r.summary.throughput.toFixed(3)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-amber-300">
                      {r.summary.contextSwitches}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onInspectAlgorithm(r.algorithm)}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-200 transition hover:bg-indigo-500/25"
                      >
                        <Eye className="h-3 w-3" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
