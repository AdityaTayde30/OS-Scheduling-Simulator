"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Cpu,
  Menu,
  Sparkles,
} from "lucide-react";
import {
  ALGORITHM_METADATA,
  ProcessInput,
  SchedulingAlgorithmId,
  SchedulingResult,
  runSchedulingAlgorithm,
} from "@/algorithms";
import { SAMPLE_PRESETS, SamplePreset } from "@/utils/presets";
import { validateProcesses, validateTimeQuantum } from "@/utils/validation";
import { Sidebar, NavTab } from "./Sidebar";
import { AlgorithmSelector } from "./AlgorithmSelector";
import { ProcessInputPanel } from "./ProcessInputPanel";
import { KpiSummaryCards } from "./KpiSummaryCards";
import { GanttChart } from "./GanttChart";
import { MetricsTable } from "./MetricsTable";
import { ProcessExecutionTimeline } from "./ProcessExecutionTimeline";
import { ProcessStateVisualizer } from "./ProcessStateVisualizer";
import { AlgorithmComparison } from "./AlgorithmComparison";
import { AlgorithmGuide } from "./AlgorithmGuide";

export function SimulatorDashboard() {
  const defaultPreset = SAMPLE_PRESETS[0];

  const [activeTab, setActiveTab] = useState<NavTab>("simulator");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [processes, setProcesses] = useState<ProcessInput[]>(
    defaultPreset.processes
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(
    defaultPreset.id
  );
  const [algorithm, setAlgorithm] = useState<SchedulingAlgorithmId>("sjf-p");
  const [timeQuantum, setTimeQuantum] = useState<number>(
    defaultPreset.recommendedQuantum
  );

  // Playback state for Gantt & Process State Visualization
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);

  const validation = useMemo(() => {
    const procCheck = validateProcesses(processes);
    const qCheck = validateTimeQuantum(timeQuantum);
    return {
      valid: procCheck.valid && qCheck.valid,
      errors: [...procCheck.errors, ...qCheck.errors],
    };
  }, [processes, timeQuantum]);

  const simulationResult: SchedulingResult | null = useMemo(() => {
    if (!validation.valid) return null;
    try {
      return runSchedulingAlgorithm(algorithm, processes, timeQuantum);
    } catch {
      return null;
    }
  }, [algorithm, processes, timeQuantum, validation.valid]);

  // Clamp currentTime if totalTime shrinks
  useEffect(() => {
    if (!simulationResult) {
      setCurrentTime(0);
      setIsPlaying(false);
      return;
    }
    if (currentTime > simulationResult.summary.totalTime) {
      setCurrentTime(simulationResult.summary.totalTime);
      setIsPlaying(false);
    }
  }, [simulationResult, currentTime]);

  // Animated playback loop
  useEffect(() => {
    if (!isPlaying || !simulationResult) return;
    const totalTime = simulationResult.summary.totalTime;
    if (currentTime >= totalTime) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= totalTime) {
          setIsPlaying(false);
          return totalTime;
        }
        return prev + 1;
      });
    }, Math.round(700 / playbackSpeed));

    return () => window.clearInterval(timer);
  }, [isPlaying, playbackSpeed, simulationResult, currentTime]);

  const handleLoadPreset = (preset: SamplePreset) => {
    setProcesses(preset.processes);
    setTimeQuantum(preset.recommendedQuantum);
    setActivePresetId(preset.id);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const handleAddProcess = (proc: ProcessInput) => {
    setProcesses((prev) => [...prev, proc]);
    setActivePresetId(null);
    setIsPlaying(false);
  };

  const handleUpdateProcess = (index: number, updated: ProcessInput) => {
    setProcesses((prev) => prev.map((p, i) => (i === index ? updated : p)));
    setActivePresetId(null);
    setIsPlaying(false);
  };

  const handleRemoveProcess = (id: string) => {
    setProcesses((prev) => prev.filter((p) => p.id !== id));
    setActivePresetId(null);
    setIsPlaying(false);
  };

  const handleClearAll = () => {
    setProcesses([]);
    setActivePresetId(null);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (!simulationResult) return;
    if (currentTime >= simulationResult.summary.totalTime) {
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleResetPlayback = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleTimeChange = (t: number) => {
    setIsPlaying(false);
    setCurrentTime(t);
  };

  const algoMeta = ALGORITHM_METADATA[algorithm];

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#070b14]">
      {/* Ambient Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-blue-600/15 blur-[130px]" />
        <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-purple-600/15 blur-[130px]" />
      </div>

      {/* Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeAlgorithm={algorithm}
        processCount={processes.length}
        activePresetId={activePresetId}
        onLoadPreset={handleLoadPreset}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Main Dashboard Area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/10 bg-[#070b14]/85 px-4 py-3.5 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  OS Scheduling Simulator
                </h1>
                <span className="hidden rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300 ring-1 ring-indigo-400/30 sm:inline-flex">
                  {algoMeta.shortName}
                </span>
              </div>
              <p className="hidden text-xs text-slate-400 sm:block">
                Interactive CPU Scheduling Workbench for Computer Science Students
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeTab !== "compare" && (
              <button
                type="button"
                onClick={() => setActiveTab("compare")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/30 bg-gradient-to-r from-blue-600/20 to-purple-600/20 px-3 py-1.5 text-xs font-semibold text-purple-100 transition hover:border-purple-400/60 hover:brightness-110"
              >
                <BarChart3 className="h-3.5 w-3.5 text-purple-300" />
                <span className="hidden sm:inline">Compare All</span>
              </button>
            )}
            {activeTab !== "simulator" && (
              <button
                type="button"
                onClick={() => setActiveTab("simulator")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-600/20 px-3 py-1.5 text-xs font-semibold text-blue-100 transition hover:bg-blue-600/30"
              >
                <Cpu className="h-3.5 w-3.5 text-blue-300" />
                <span>Workbench</span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 sm:p-6">
          {/* Validation Warning Banner if empty or invalid */}
          {!validation.valid && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <h3 className="text-sm font-semibold text-amber-200">
                    Simulation Paused — Valid Input Required
                  </h3>
                  <p className="mt-0.5 text-xs text-amber-100/80">
                    {validation.errors[0]}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleLoadPreset(defaultPreset)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-3.5 py-2 text-xs font-semibold text-white shadow transition hover:brightness-110"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Load Sample Processes
              </button>
            </div>
          )}

          {activeTab === "simulator" && (
            <div className="space-y-6">
              <AlgorithmSelector
                algorithm={algorithm}
                onSelectAlgorithm={(id) => {
                  setAlgorithm(id);
                  setCurrentTime(0);
                  setIsPlaying(false);
                }}
                timeQuantum={timeQuantum}
                onChangeQuantum={(q) => {
                  setTimeQuantum(q);
                  setCurrentTime(0);
                  setIsPlaying(false);
                }}
              />

              <ProcessInputPanel
                processes={processes}
                onAddProcess={handleAddProcess}
                onUpdateProcess={handleUpdateProcess}
                onRemoveProcess={handleRemoveProcess}
                onClearAll={handleClearAll}
                onResetDefault={() => handleLoadPreset(defaultPreset)}
              />

              {simulationResult && (
                <>
                  <KpiSummaryCards summary={simulationResult.summary} />

                  <GanttChart
                    result={simulationResult}
                    currentTime={currentTime}
                    isPlaying={isPlaying}
                    playbackSpeed={playbackSpeed}
                    onTogglePlay={handleTogglePlay}
                    onResetPlayback={handleResetPlayback}
                    onTimeChange={handleTimeChange}
                    onChangeSpeed={setPlaybackSpeed}
                  />

                  <ProcessExecutionTimeline
                    result={simulationResult}
                    currentTime={currentTime}
                    onTimeChange={handleTimeChange}
                  />

                  <MetricsTable result={simulationResult} />
                </>
              )}
            </div>
          )}

          {activeTab === "states" && simulationResult && (
            <div className="space-y-6">
              <GanttChart
                result={simulationResult}
                currentTime={currentTime}
                isPlaying={isPlaying}
                playbackSpeed={playbackSpeed}
                onTogglePlay={handleTogglePlay}
                onResetPlayback={handleResetPlayback}
                onTimeChange={handleTimeChange}
                onChangeSpeed={setPlaybackSpeed}
              />

              <ProcessStateVisualizer
                result={simulationResult}
                currentTime={currentTime}
                onTimeChange={handleTimeChange}
              />

              <ProcessExecutionTimeline
                result={simulationResult}
                currentTime={currentTime}
                onTimeChange={handleTimeChange}
              />
            </div>
          )}

          {activeTab === "compare" && simulationResult && (
            <AlgorithmComparison
              processes={processes}
              timeQuantum={timeQuantum}
              onChangeQuantum={setTimeQuantum}
              onInspectAlgorithm={(id) => {
                setAlgorithm(id);
                setCurrentTime(0);
                setIsPlaying(false);
                setActiveTab("simulator");
              }}
            />
          )}

          {activeTab === "guide" && (
            <AlgorithmGuide
              onTryAlgorithm={(id) => {
                setAlgorithm(id);
                setCurrentTime(0);
                setIsPlaying(false);
                setActiveTab("simulator");
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
