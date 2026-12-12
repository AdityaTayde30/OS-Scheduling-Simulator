"use client";

import React from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Cpu,
  Layers,
  Sparkles,
  X,
} from "lucide-react";
import { SAMPLE_PRESETS, SamplePreset } from "@/utils/presets";
import { SchedulingAlgorithmId } from "@/algorithms/types";
import { ALGORITHM_METADATA } from "@/algorithms/metadata";

export type NavTab = "simulator" | "states" | "compare" | "guide";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  activeAlgorithm: SchedulingAlgorithmId;
  processCount: number;
  activePresetId: string | null;
  onLoadPreset: (preset: SamplePreset) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "simulator",
    label: "Simulator Workbench",
    subtitle: "Processes, Gantt & Metrics",
    icon: Cpu,
  },
  {
    id: "states",
    label: "States & Timeline",
    subtitle: "PCB Lifecycle & Ready Queue",
    icon: Activity,
  },
  {
    id: "compare",
    label: "Compare Algorithms",
    subtitle: "Side-by-Side Benchmarks",
    icon: BarChart3,
  },
  {
    id: "guide",
    label: "Algorithm Guide",
    subtitle: "Theory, Formulas & Trade-offs",
    icon: BookOpen,
  },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  activeAlgorithm,
  processCount,
  activePresetId,
  onLoadPreset,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const algoMeta = ALGORITHM_METADATA[activeAlgorithm];

  const handleNav = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-[#0a0f1c]/95 backdrop-blur-xl transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/25">
              <Cpu className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-sm font-bold tracking-tight text-transparent">
                OS Scheduling
              </h1>
              <p className="text-xs font-medium text-slate-400">
                CPU Simulator v1.0
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          <div>
            <p className="mb-2.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Workspace
            </p>
            <div className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600/25 via-indigo-600/20 to-purple-600/25 text-white ring-1 ring-indigo-400/40 shadow-md shadow-indigo-500/10"
                        : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        isActive
                          ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white"
                          : "bg-slate-800/80 text-slate-400 group-hover:bg-slate-800 group-hover:text-slate-200"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{item.label}</div>
                      <div className="truncate text-[11px] text-slate-500">
                        {item.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sample Presets Quick Loader */}
          <div>
            <div className="mb-2.5 flex items-center justify-between px-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Sample Workloads
              </p>
              <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            </div>
            <div className="space-y-1.5">
              {SAMPLE_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onLoadPreset(preset);
                      onCloseMobile();
                    }}
                    className={`w-full rounded-xl border px-3 py-2 text-left transition-all duration-200 ${
                      isSelected
                        ? "border-purple-500/40 bg-purple-500/10 text-purple-100"
                        : "border-white/5 bg-white/[0.02] text-slate-300 hover:border-white/15 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium">
                        {preset.name}
                      </span>
                      <span className="shrink-0 rounded-md bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                        {preset.processes.length}P
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Active Configuration Status Footer */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl border border-white/10 bg-gradient-to-br from-slate-900/90 to-indigo-950/40 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
              <Layers className="h-3.5 w-3.5" />
              <span>Active Policy</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-white">
              {algoMeta.shortName}
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
              <span>{algoMeta.isPreemptive ? "Preemptive" : "Non-Preemptive"}</span>
              <span className="font-mono text-blue-300">{processCount} Processes</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
