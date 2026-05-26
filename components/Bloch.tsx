"use client";

interface Props {
  x: number;
  y: number;
  z: number;
  label: string;
}

export default function Bloch({ x, y, z, label }: Props) {
  // Simple oblique projection: (X,Y) screen = (x + 0.4*y, -z + 0.25*y)
  const cx = 80;
  const cy = 80;
  const r = 60;
  const px = cx + (x + 0.4 * y) * r;
  const py = cy - (-z + 0.25 * y) * r;
  return (
    <svg viewBox="0 0 160 160" className="w-40 h-40">
      <ellipse cx={cx} cy={cy} rx={r} ry={r} fill="none" stroke="#334155" strokeWidth={1} />
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.3} fill="none" stroke="#334155" strokeDasharray="2 2" />
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="#1e293b" />
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="#1e293b" />
      <line x1={cx} y1={cy} x2={px} y2={py} stroke="#14b8a6" strokeWidth={2} />
      <circle cx={px} cy={py} r={4} fill="#2dd4bf" />
      <text x={cx} y={cy - r - 4} textAnchor="middle" fontSize={9} fill="#64748b">|0⟩</text>
      <text x={cx} y={cy + r + 12} textAnchor="middle" fontSize={9} fill="#64748b">|1⟩</text>
      <text x={4} y={154} fontSize={10} fill="#94a3b8">{label}</text>
    </svg>
  );
}
