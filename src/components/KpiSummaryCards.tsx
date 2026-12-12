"use client";

import React from "react";
import { Activity, Clock, Cpu, Gauge, Hourglass, Repeat } from "lucide-react";
import { SchedulingSummary } from "@/algorithms/types";
import { formatMetric, formatPercent } from "@/utils/formatters";

interface KpiSummaryCardsProps {
  summary: SchedulingSummary;
}

export function KpiSummaryCards({ summary }: KpiSummaryCardsProps) {
  const cards = [
    {
      label: "Avg Waiting Time",
      value: `${formatMetric(summary.averageWaitingTime)} u`,
      formula: "Mean(TAT - Burst)",
      icon: Hourglass,
      accent: "from-blue-500/20 to-indigo-500/10 border-blue-500/25 text-blue-400",
    },
    {
      label: "Avg Turnaround Time",
      value: `${formatMetric(summary.averageTurnaroundTime)} u`,
      formula: "Mean(Completion - Arrival)",
      icon: Clock,
      accent: "from-indigo-500/20 to-purple-500/10 border-indigo-500/25 text-indigo-400",
    },
    {
      label: "Avg Response Time",
      value: `${formatMetric(summary.averageResponseTime)} u`,
      formula: "Mean(FirstStart - Arrival)",
      icon: Activity,
      accent: "from-purple-500/20 to-pink-500/10 border-purple-500/25 text-purple-400",
    },
    {
      label: "CPU Utilization",
      value: formatPercent(summary.cpuUtilization),
      formula: `Idle: ${summary.totalIdleTime}u / Total: ${summary.totalTime}u`,
      icon: Cpu,
      accent: "from-emerald-500/20 to-teal-500/10 border-emerald-500/25 text-emerald-400",
    },
    {
      label: "Throughput",
      value: `${summary.throughput.toFixed(3)} p/u`,
      formula: "Processes / Total Time",
      icon: Gauge,
      accent: "from-cyan-500/20 to-blue-500/10 border-cyan-500/25 text-cyan-400",
    },
    {
      label: "Context Switches",
      value: `${summary.contextSwitches}`,
      formula: `Burst Sum: ${summary.totalBurstTime}u`,
      icon: Repeat,
      accent: "from-amber-500/20 to-orange-500/10 border-amber-500/25 text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d1322]/90 p-4 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-400">
                {card.label}
              </span>
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-lg border bg-gradient-to-br ${card.accent}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 font-mono text-xl font-bold tracking-tight text-white">
              {card.value}
            </div>
            <div className="mt-1 truncate text-[10px] text-slate-500">
              {card.formula}
            </div>
          </div>
        );
      })}
    </div>
  );
}
