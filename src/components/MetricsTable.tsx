"use client";

import React from "react";
import { Download, Table2 } from "lucide-react";
import { SchedulingResult } from "@/algorithms/types";
import { exportResultAsCsv, formatMetric } from "@/utils/formatters";

interface MetricsTableProps {
  result: SchedulingResult;
}

export function MetricsTable({ result }: MetricsTableProps) {
  const handleExportCsv = () => {
    const csv = exportResultAsCsv(result);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `os-scheduling-${result.algorithm}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Table2 className="h-4 w-4 text-blue-400" />
            Process Scheduling Metrics
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            TAT = Completion - Arrival | WT = Turnaround - Burst | RT = First Start - Arrival
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/20"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-slate-900/90 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">Process</th>
              <th className="px-3 py-3 text-right">Arrival</th>
              <th className="px-3 py-3 text-right">Burst</th>
              <th className="px-3 py-3 text-right">Priority</th>
              <th className="px-3 py-3 text-right">First Start</th>
              <th className="px-3 py-3 text-right">Completion</th>
              <th className="px-3 py-3 text-right text-indigo-300">Turnaround</th>
              <th className="px-3 py-3 text-right text-blue-300">Waiting</th>
              <th className="px-4 py-3 text-right text-purple-300">Response</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-mono">
            {result.metrics.map((m) => (
              <tr
                key={m.processId}
                className="transition-colors hover:bg-white/[0.03]"
              >
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: m.color }}
                    />
                    <span className="font-semibold text-white">{m.processId}</span>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-right text-slate-300">{m.arrivalTime}</td>
                <td className="px-3 py-2.5 text-right text-slate-300">{m.burstTime}</td>
                <td className="px-3 py-2.5 text-right text-slate-300">{m.priority}</td>
                <td className="px-3 py-2.5 text-right text-slate-300">
                  {m.firstStartTime}
                </td>
                <td className="px-3 py-2.5 text-right text-slate-200">
                  {m.completionTime}
                </td>
                <td className="px-3 py-2.5 text-right font-semibold text-indigo-300">
                  {m.turnaroundTime}
                </td>
                <td className="px-3 py-2.5 text-right font-semibold text-blue-300">
                  {m.waitingTime}
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-purple-300">
                  {m.responseTime}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-white/15 bg-gradient-to-r from-blue-950/40 via-indigo-950/40 to-purple-950/40 font-mono font-semibold text-white">
              <td className="px-4 py-3 font-sans text-xs uppercase tracking-wider text-slate-300">
                Averages
              </td>
              <td className="px-3 py-3 text-right text-slate-500">—</td>
              <td className="px-3 py-3 text-right text-slate-300">
                Σ {result.summary.totalBurstTime}
              </td>
              <td className="px-3 py-3 text-right text-slate-500">—</td>
              <td className="px-3 py-3 text-right text-slate-500">—</td>
              <td className="px-3 py-3 text-right text-slate-300">
                {result.summary.totalTime}
              </td>
              <td className="px-3 py-3 text-right text-indigo-300">
                {formatMetric(result.summary.averageTurnaroundTime)}
              </td>
              <td className="px-3 py-3 text-right text-blue-300">
                {formatMetric(result.summary.averageWaitingTime)}
              </td>
              <td className="px-4 py-3 text-right text-purple-300">
                {formatMetric(result.summary.averageResponseTime)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
