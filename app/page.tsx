"use client";

import { useEffect, useMemo, useState } from "react";
import type { Circuit, GateName, GateOp } from "@/lib/types";
import { load, save } from "@/lib/storage";
import { blochOfQubit, maxStep, nextOpId, probabilities, simulate } from "@/lib/quantum";
import CircuitGrid from "@/components/CircuitGrid";
import Bloch from "@/components/Bloch";
import Histogram from "@/components/Histogram";

const STORAGE_KEY = "quantum-lab-v1";

const PRESETS: Record<string, Circuit> = {
  empty: { numQubits: 3, ops: [] },
  bell: {
    numQubits: 2,
    ops: [
      { id: "p1", gate: "H", qubit: 0, step: 0 },
      { id: "p2", gate: "CNOT", qubit: 1, control: 0, step: 1 },
    ],
  },
  ghz: {
    numQubits: 3,
    ops: [
      { id: "g1", gate: "H", qubit: 0, step: 0 },
      { id: "g2", gate: "CNOT", qubit: 1, control: 0, step: 1 },
      { id: "g3", gate: "CNOT", qubit: 2, control: 1, step: 2 },
    ],
  },
  superpose: {
    numQubits: 3,
    ops: [
      { id: "s1", gate: "H", qubit: 0, step: 0 },
      { id: "s2", gate: "H", qubit: 1, step: 0 },
      { id: "s3", gate: "H", qubit: 2, step: 0 },
    ],
  },
};

const GATES: GateName[] = ["H", "X", "Y", "Z", "S", "T", "CNOT"];

interface MeasureRecord { outcome: number; }

export default function Page() {
  const [circuit, setCircuit] = useState<Circuit>(PRESETS.bell);
  const [selectedGate, setSelectedGate] = useState<GateName>("H");
  const [pendingControl, setPendingControl] = useState<number | null>(null);
  const [shots, setShots] = useState<MeasureRecord[]>([]);

  useEffect(() => {
    const c = load<Circuit | null>(STORAGE_KEY, null);
    if (c) setCircuit(c);
  }, []);

  useEffect(() => {
    save(STORAGE_KEY, circuit);
  }, [circuit]);

  const state = useMemo(() => simulate(circuit), [circuit]);
  const probs = useMemo(() => probabilities(state), [state]);

  const handleCellClick = (qubit: number, step: number) => {
    if (selectedGate === "CNOT") {
      if (pendingControl === null) {
        setPendingControl(qubit);
        return;
      }
      if (pendingControl === qubit) {
        setPendingControl(null);
        return;
      }
      // place CNOT at the chosen step on the same column
      const op: GateOp = {
        id: nextOpId(),
        gate: "CNOT",
        control: pendingControl,
        qubit,
        step,
      };
      setCircuit((c) => ({ ...c, ops: [...c.ops, op] }));
      setPendingControl(null);
      return;
    }
    const op: GateOp = { id: nextOpId(), gate: selectedGate, qubit, step };
    setCircuit((c) => ({ ...c, ops: [...c.ops, op] }));
  };

  const handleRemove = (id: string) => {
    setCircuit((c) => ({ ...c, ops: c.ops.filter((o) => o.id !== id) }));
  };

  const setNumQubits = (n: number) => {
    setCircuit((c) => ({
      numQubits: n,
      ops: c.ops.filter((o) => o.qubit < n && (o.control === undefined || o.control < n)),
    }));
  };

  const measure = (count: number) => {
    const cum: number[] = [];
    let running = 0;
    for (const p of probs) {
      running += p;
      cum.push(running);
    }
    const out: MeasureRecord[] = [];
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      const idx = cum.findIndex((c) => c >= r);
      out.push({ outcome: idx === -1 ? probs.length - 1 : idx });
    }
    setShots((s) => [...s, ...out].slice(-1000));
  };

  const histShots = useMemo(() => {
    const counts = new Array(1 << circuit.numQubits).fill(0);
    for (const r of shots) counts[r.outcome] = (counts[r.outcome] || 0) + 1;
    const total = Math.max(1, shots.length);
    return counts.map((c) => c / total);
  }, [shots, circuit.numQubits]);

  const blochs = Array.from({ length: circuit.numQubits }, (_, q) => ({
    q,
    ...blochOfQubit(state, q, circuit.numQubits),
  }));

  return (
    <main className="mx-auto max-w-6xl p-6 space-y-6">
      <header className="flex items-baseline justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Quantum Lab</h1>
          <p className="text-sm text-slate-400">
            Build a circuit. Watch the state vector. {(1 << circuit.numQubits)} amplitudes computed live.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <label className="text-slate-400">qubits</label>
          <select
            value={circuit.numQubits}
            onChange={(e) => setNumQubits(Number(e.target.value))}
            className="tool-input w-20"
          >
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          {Object.keys(PRESETS).map((k) => (
            <button key={k} onClick={() => { setCircuit(PRESETS[k]); setShots([]); }} className="tool-btn-ghost">
              {k}
            </button>
          ))}
        </div>
      </header>

      <section className="tool-card space-y-3">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs text-slate-400 mr-1">gate</span>
          {GATES.map((g) => (
            <button
              key={g}
              onClick={() => { setSelectedGate(g); setPendingControl(null); }}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedGate === g ? "bg-teal-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {g}
            </button>
          ))}
          {pendingControl !== null && (
            <span className="text-xs text-amber-400">control = q{pendingControl} · click target</span>
          )}
          <button
            onClick={() => setCircuit((c) => ({ ...c, ops: [] }))}
            className="tool-btn-ghost ml-auto"
          >
            clear
          </button>
        </div>
        <CircuitGrid
          circuit={circuit}
          steps={maxStep(circuit.ops) + 3}
          onCellClick={handleCellClick}
          onRemove={handleRemove}
          selectedGate={selectedGate}
          pendingControl={pendingControl}
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="tool-card space-y-3">
          <h2 className="text-sm font-semibold text-slate-200">State amplitudes</h2>
          <Histogram probs={probs} numQubits={circuit.numQubits} />
        </section>
        <section className="tool-card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">Measurement</h2>
            <div className="flex gap-2">
              <button onClick={() => measure(1)} className="tool-btn-ghost">+1</button>
              <button onClick={() => measure(100)} className="tool-btn-ghost">+100</button>
              <button onClick={() => measure(1000)} className="tool-btn">+1000</button>
              <button onClick={() => setShots([])} className="tool-btn-ghost">reset</button>
            </div>
          </div>
          <p className="text-xs text-slate-500">{shots.length} shots</p>
          <Histogram probs={histShots} numQubits={circuit.numQubits} />
        </section>
      </div>

      <section className="tool-card">
        <h2 className="text-sm font-semibold text-slate-200 mb-3">Bloch spheres (reduced single-qubit states)</h2>
        <div className="flex flex-wrap gap-4">
          {blochs.map((b) => (
            <Bloch key={b.q} x={b.x} y={b.y} z={b.z} label={`q${b.q}`} />
          ))}
        </div>
      </section>
    </main>
  );
}
