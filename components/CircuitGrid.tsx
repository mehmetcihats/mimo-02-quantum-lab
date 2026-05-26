"use client";

import type { Circuit, GateName, GateOp } from "@/lib/types";

interface Props {
  circuit: Circuit;
  steps: number;
  onCellClick: (qubit: number, step: number) => void;
  onRemove: (id: string) => void;
  selectedGate: GateName;
  pendingControl: number | null;
}

const GATE_COLORS: Record<GateName, string> = {
  H: "bg-teal-500 text-slate-950",
  X: "bg-rose-500 text-slate-50",
  Y: "bg-amber-500 text-slate-950",
  Z: "bg-indigo-500 text-slate-50",
  S: "bg-violet-500 text-slate-50",
  T: "bg-fuchsia-500 text-slate-50",
  CNOT: "bg-slate-200 text-slate-950",
};

export default function CircuitGrid({ circuit, steps, onCellClick, onRemove, selectedGate, pendingControl }: Props) {
  const cellW = 44;
  const cellH = 44;

  // index ops by qubit/step
  const cell: Record<string, GateOp> = {};
  for (const op of circuit.ops) cell[`${op.qubit}-${op.step}`] = op;

  const gridSteps = Math.max(steps, 6);

  return (
    <div className="overflow-x-auto">
      <div className="inline-block min-w-full">
        {Array.from({ length: circuit.numQubits }, (_, q) => (
          <div key={q} className="flex items-center" style={{ height: cellH + 6 }}>
            <div className="w-12 text-xs text-slate-400 font-mono pr-2 text-right">q{q}</div>
            <div className="relative flex" style={{ height: cellH }}>
              {/* wire */}
              <div
                className="absolute top-1/2 left-0 h-px bg-slate-700"
                style={{ width: gridSteps * cellW }}
              />
              {Array.from({ length: gridSteps }, (_, s) => {
                const op = cell[`${q}-${s}`];
                const isPendingControl = pendingControl === q && selectedGate === "CNOT";
                return (
                  <button
                    key={s}
                    onClick={() => (op ? onRemove(op.id) : onCellClick(q, s))}
                    className={`relative flex items-center justify-center border border-slate-800 hover:border-teal-500/40 transition-colors`}
                    style={{ width: cellW, height: cellH }}
                    aria-label={op ? `remove ${op.gate}` : `place ${selectedGate} at q${q} step ${s}`}
                  >
                    {op && op.gate === "CNOT" && op.control === q ? (
                      <span className="w-3 h-3 rounded-full bg-slate-100 z-10" />
                    ) : op && op.gate === "CNOT" ? (
                      <span className="w-5 h-5 rounded-full border-2 border-slate-100 relative z-10">
                        <span className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-100 -translate-x-1/2" />
                        <span className="absolute top-1/2 left-0 right-0 h-px bg-slate-100 -translate-y-1/2" />
                      </span>
                    ) : op ? (
                      <span className={`w-8 h-8 rounded-md grid place-items-center text-xs font-semibold z-10 ${GATE_COLORS[op.gate]}`}>
                        {op.gate}
                      </span>
                    ) : isPendingControl ? (
                      <span className="text-[10px] text-amber-400 z-10">ctrl?</span>
                    ) : null}
                  </button>
                );
              })}
              {/* CNOT vertical lines */}
              {circuit.ops
                .filter((o) => o.gate === "CNOT" && o.control !== undefined && (o.qubit === q || o.control === q))
                .map((o) => {
                  if (o.control === undefined) return null;
                  if (q !== Math.min(o.qubit, o.control)) return null;
                  const top = cellH / 2;
                  const height = Math.abs(o.qubit - o.control) * (cellH + 6);
                  return (
                    <div
                      key={`v-${o.id}`}
                      className="absolute w-px bg-slate-100/70 pointer-events-none"
                      style={{ left: o.step * cellW + cellW / 2, top, height }}
                    />
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
