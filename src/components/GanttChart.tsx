"use client";

import React, { useState } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Timer,
} from "lucide-react";
import { GanttBlock, SchedulingResult } from "@/algorithms/types";

interface GanttChartProps {
  result: SchedulingResult;
  currentTime: number;
  isPlaying: boolean;
  playbackSpeed: number;
  onTogglePlay: () => void;
  onResetPlayback: () => void;
  onTimeChange: (time: number) => void;
  onChangeSpeed: (speed: number) => void;
}

export function GanttChart({
  result,
  currentTime,
  isPlaying,
  playbackSpeed,
  onTogglePlay,
  onResetPlayback,
  onTimeChange,
  onChangeSpeed,
}: GanttChartProps) {
  const [hoveredBlock, setHoveredBlock] = useState<GanttBlock | null>(null);
  const totalTime = result.summary.totalTime;

  const activeBlock = result.ganttChart.find(
    (b) => b.startTime <= currentTime && currentTime < b.endTime
  );

  // Collect unique boundary ticks so axis labels don't overlap on dense timelines
  const rawTicks = Array.from(
    new Set([
      0,
      ...result.ganttChart.map((b) => b.endTime),
    ])
  ).sort((a, b) => a - b);

  const playheadPercent = totalTime > 0 ? (currentTime / totalTime) * 100 : 0;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
      {/* Header & Playback Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 md:flex-row md:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Timer className="h-4 w-4 text-purple-400" />
            Interactive Gantt Chart
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Click any block or scrub the timeline to inspect CPU dispatch at time{" "}
            <span className="font-mono text-indigo-300">t = {currentTime}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onResetPlayback}
            title="Reset to t=0"
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onTimeChange(Math.max(0, currentTime - 1))}
            title="Step Back 1 Unit"
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                {currentTime >= totalTime ? "Replay" : "Simulate"}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => onTimeChange(Math.min(totalTime, currentTime + 1))}
            title="Step Forward 1 Unit"
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>

          <div className="ml-1 inline-flex rounded-lg border border-white/10 bg-slate-900/90 p-0.5">
            {[1, 2].map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onChangeSpeed(spd)}
                className={`rounded-md px-2 py-1 font-mono text-[11px] font-medium transition ${
                  playbackSpeed === spd
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Gantt Bar Canvas */}
      <div className="mt-6 overflow-x-auto pb-2">
        <div className="min-w-[540px] px-2">
          <div className="relative h-16 w-full overflow-visible rounded-xl border border-white/10 bg-slate-950/80 p-1">
            <div className="relative flex h-full w-full overflow-hidden rounded-lg">
              {result.ganttChart.map((block) => {
                const widthPct = totalTime > 0 ? (block.duration / totalTime) * 100 : 0;
                const isCurrent = activeBlock?.id === block.id;
                const isPastOrPresent = block.startTime <= currentTime;

                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => onTimeChange(block.startTime)}
                    onMouseEnter={() => setHoveredBlock(block)}
                    onMouseLeave={() => setHoveredBlock(null)}
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: block.isIdle ? undefined : block.color,
                    }}
                    className={`group relative flex h-full flex-col items-center justify-center border-r border-slate-950/60 text-center transition-all duration-300 last:border-r-0 ${
                      block.isIdle ? "idle-stripes text-slate-300" : "text-white"
                    } ${
                      isCurrent
                        ? "z-10 ring-2 ring-white brightness-110"
                        : isPastOrPresent
                        ? "opacity-95 hover:brightness-110"
                        : "opacity-45 hover:opacity-80"
                    }`}
                  >
                    <span className="truncate px-1 font-mono text-xs font-bold drop-shadow-sm">
                      {block.processId}
                    </span>
                    {widthPct >= 6 && (
                      <span className="font-mono text-[10px] opacity-85">
                        {block.duration}u
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Animated Playhead Marker */}
            <div
              style={{ left: `${playheadPercent}%` }}
              className="pointer-events-none absolute -top-2 -bottom-2 z-20 w-0.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)] transition-all duration-200"
            >
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-md bg-gradient-to-r from-blue-500 to-purple-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow">
                {currentTime}
              </div>
            </div>
          </div>

          {/* Time Ticks */}
          <div className="relative mt-2 h-5 w-full">
            {rawTicks.map((tick, idx) => {
              const leftPct = totalTime > 0 ? (tick / totalTime) * 100 : 0;
              // Skip crowded intermediate labels if gap from previous is tiny (< 2.5%)
              const prevTick = idx > 0 ? rawTicks[idx - 1] : null;
              const prevPct =
                prevTick !== null && totalTime > 0 ? (prevTick / totalTime) * 100 : -10;
              const isLast = idx === rawTicks.length - 1;
              if (!isLast && idx !== 0 && leftPct - prevPct < 2.6) {
                return null;
              }

              return (
                <span
                  key={tick}
                  style={{ left: `${leftPct}%` }}
                  className={`absolute font-mono text-[11px] text-slate-400 ${
                    idx === 0
                      ? "translate-x-0"
                      : isLast
                      ? "-translate-x-full"
                      : "-translate-x-1/2"
                  }`}
                >
                  {tick}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Time Scrubber + Inspector Strip */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <span className="font-mono text-xs text-slate-400">0</span>
          <input
            type="range"
            min={0}
            max={totalTime}
            step={1}
            value={currentTime}
            onChange={(e) => onTimeChange(Number(e.target.value))}
            aria-label="Simulation Time Scrubber"
            className="h-2 flex-1 cursor-pointer accent-indigo-500"
          />
          <span className="font-mono text-xs text-slate-400">{totalTime}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {hoveredBlock ? (
            <span className="rounded-lg border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-1 font-mono text-indigo-200">
              Hover: {hoveredBlock.processId} [{hoveredBlock.startTime} →{" "}
              {hoveredBlock.endTime}] ({hoveredBlock.duration}u)
            </span>
          ) : activeBlock ? (
            <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-slate-200">
              Active @ t={currentTime}:{" "}
              <strong className="text-white">{activeBlock.processId}</strong> [
              {activeBlock.startTime} → {activeBlock.endTime}]
            </span>
          ) : (
            <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-emerald-300">
              Execution Complete @ t={totalTime}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
