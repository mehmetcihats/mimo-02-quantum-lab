"use client";

interface Props {
  probs: number[];
  numQubits: number;
}

export default function Histogram({ probs, numQubits }: Props) {
  const max = Math.max(...probs, 0.001);
  return (
    <div className="space-y-1">
      {probs.map((p, i) => {
        if (p < 1e-6) return null;
        const bin = i.toString(2).padStart(numQubits, "0");
        return (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span className="font-mono text-slate-400 w-16">|{bin}⟩</span>
            <div className="flex-1 bg-slate-800 rounded h-3 overflow-hidden">
              <div
                className="h-full bg-teal-500"
                style={{ width: `${(p / max) * 100}%` }}
              />
            </div>
            <span className="font-mono text-slate-300 w-16 text-right">{(p * 100).toFixed(2)}%</span>
          </div>
        );
      })}
      {probs.every((p) => p < 1e-6) && (
        <div className="text-slate-500 text-sm">no amplitude</div>
      )}
    </div>
  );
}
