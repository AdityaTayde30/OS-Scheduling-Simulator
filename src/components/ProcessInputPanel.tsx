"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, Plus, RotateCcw, Trash2 } from "lucide-react";
import { ProcessInput } from "@/algorithms/types";
import { validateSingleProcess } from "@/utils/validation";
import { getProcessColor } from "@/utils/colors";

interface ProcessInputPanelProps {
  processes: ProcessInput[];
  onAddProcess: (process: ProcessInput) => void;
  onUpdateProcess: (index: number, updated: ProcessInput) => void;
  onRemoveProcess: (id: string) => void;
  onClearAll: () => void;
  onResetDefault: () => void;
}

function getNextProcessId(processes: ProcessInput[]): string {
  let num = processes.length + 1;
  const existing = new Set(processes.map((p) => p.id.trim().toUpperCase()));
  while (existing.has(`P${num}`)) {
    num++;
  }
  return `P${num}`;
}

export function ProcessInputPanel({
  processes,
  onAddProcess,
  onUpdateProcess,
  onRemoveProcess,
  onClearAll,
  onResetDefault,
}: ProcessInputPanelProps) {
  const [pid, setPid] = useState(() => getNextProcessId(processes));
  const [arrivalTime, setArrivalTime] = useState("0");
  const [burstTime, setBurstTime] = useState("4");
  const [priority, setPriority] = useState("2");
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    setPid(getNextProcessId(processes));
  }, [processes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedArrival = Number(arrivalTime);
    const parsedBurst = Number(burstTime);
    const parsedPriority = Number(priority);

    const candidate: ProcessInput = {
      id: pid.trim(),
      arrivalTime: parsedArrival,
      burstTime: parsedBurst,
      priority: parsedPriority,
      color: getProcessColor(processes.length),
    };

    const validation = validateSingleProcess(
      candidate,
      processes.map((p) => p.id)
    );

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors([]);
    onAddProcess(candidate);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">
            Process Queue Configuration
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Add, edit, or remove processes. Priority uses 1 = Highest Priority.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5 text-blue-400" />
            Reset Sample
          </button>
          <button
            type="button"
            onClick={onClearAll}
            disabled={processes.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        </div>
      </div>

      {/* Add Process Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-3.5 sm:grid-cols-5 sm:items-end"
      >
        <div>
          <label
            htmlFor="input-pid"
            className="mb-1 block text-[11px] font-medium text-slate-400"
          >
            Process ID
          </label>
          <input
            id="input-pid"
            type="text"
            maxLength={16}
            value={pid}
            onChange={(e) => setPid(e.target.value)}
            placeholder="e.g. P6"
            className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 font-mono text-xs text-white outline-none transition focus:border-blue-400"
          />
        </div>

        <div>
          <label
            htmlFor="input-arrival"
            className="mb-1 block text-[11px] font-medium text-slate-400"
          >
            Arrival Time
          </label>
          <input
            id="input-arrival"
            type="number"
            min={0}
            step={1}
            value={arrivalTime}
            onChange={(e) => setArrivalTime(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 font-mono text-xs text-white outline-none transition focus:border-blue-400"
          />
        </div>

        <div>
          <label
            htmlFor="input-burst"
            className="mb-1 block text-[11px] font-medium text-slate-400"
          >
            Burst Time
          </label>
          <input
            id="input-burst"
            type="number"
            min={1}
            step={1}
            value={burstTime}
            onChange={(e) => setBurstTime(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 font-mono text-xs text-white outline-none transition focus:border-blue-400"
          />
        </div>

        <div>
          <label
            htmlFor="input-priority"
            className="mb-1 block text-[11px] font-medium text-slate-400"
          >
            Priority (1=High)
          </label>
          <input
            id="input-priority"
            type="number"
            min={0}
            step={1}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 font-mono text-xs text-white outline-none transition focus:border-blue-400"
          />
        </div>

        <button
          type="submit"
          className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110 active:scale-[0.98] sm:col-span-1"
        >
          <Plus className="h-4 w-4" />
          Add Process
        </button>
      </form>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <ul className="space-y-0.5">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Process Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
        {processes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <p className="text-sm font-medium text-slate-300">
              No processes in the queue
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Add a process above or click &ldquo;Reset Sample&rdquo; to load a preset workload.
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/90 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-4 py-2.5">Process</th>
                <th className="px-4 py-2.5">Arrival Time</th>
                <th className="px-4 py-2.5">Burst Time</th>
                <th className="px-4 py-2.5">Priority</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {processes.map((proc, index) => (
                <tr
                  key={proc.id}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3 w-3 rounded-full ring-2 ring-white/15"
                        style={{
                          backgroundColor: getProcessColor(index, proc.color),
                        }}
                      />
                      <span className="font-mono font-semibold text-white">
                        {proc.id}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      aria-label={`${proc.id} Arrival Time`}
                      value={proc.arrivalTime}
                      onChange={(e) => {
                        const val = Number.parseInt(e.target.value, 10);
                        if (!Number.isNaN(val) && val >= 0) {
                          onUpdateProcess(index, { ...proc, arrivalTime: val });
                        }
                      }}
                      className="w-20 rounded-md border border-white/10 bg-slate-950/70 px-2 py-1 font-mono text-xs text-slate-200 outline-none focus:border-blue-400"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      min={1}
                      step={1}
                      aria-label={`${proc.id} Burst Time`}
                      value={proc.burstTime}
                      onChange={(e) => {
                        const val = Number.parseInt(e.target.value, 10);
                        if (!Number.isNaN(val) && val >= 1) {
                          onUpdateProcess(index, { ...proc, burstTime: val });
                        }
                      }}
                      className="w-20 rounded-md border border-white/10 bg-slate-950/70 px-2 py-1 font-mono text-xs text-slate-200 outline-none focus:border-blue-400"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      aria-label={`${proc.id} Priority`}
                      value={proc.priority}
                      onChange={(e) => {
                        const val = Number.parseInt(e.target.value, 10);
                        if (!Number.isNaN(val) && val >= 0) {
                          onUpdateProcess(index, { ...proc, priority: val });
                        }
                      }}
                      className="w-20 rounded-md border border-white/10 bg-slate-950/70 px-2 py-1 font-mono text-xs text-slate-200 outline-none focus:border-blue-400"
                    />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onRemoveProcess(proc.id)}
                      aria-label={`Remove process ${proc.id}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Remove</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
