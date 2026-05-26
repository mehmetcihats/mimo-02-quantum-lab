import type { Circuit, Complex, GateName, GateOp } from "./types";

export const c = (re: number, im = 0): Complex => ({ re, im });
export const cAdd = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im });
export const cMul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
export const cAbs2 = (a: Complex): number => a.re * a.re + a.im * a.im;

const SQRT1_2 = 1 / Math.SQRT2;

export const GATES: Record<Exclude<GateName, "CNOT">, [Complex, Complex, Complex, Complex]> = {
  H: [c(SQRT1_2), c(SQRT1_2), c(SQRT1_2), c(-SQRT1_2)],
  X: [c(0), c(1), c(1), c(0)],
  Y: [c(0), c(0, -1), c(0, 1), c(0)],
  Z: [c(1), c(0), c(0), c(-1)],
  S: [c(1), c(0), c(0), c(0, 1)],
  T: [c(1), c(0), c(0), { re: SQRT1_2, im: SQRT1_2 }],
};

export function initState(n: number): Complex[] {
  const dim = 1 << n;
  const s: Complex[] = new Array(dim).fill(0).map(() => c(0));
  s[0] = c(1);
  return s;
}

// Apply a 2x2 gate to qubit q of an n-qubit state.
// Convention: bit i (0 = LSB) corresponds to qubit i.
export function applySingle(
  state: Complex[],
  gate: [Complex, Complex, Complex, Complex],
  q: number
): Complex[] {
  const out = state.slice();
  const mask = 1 << q;
  for (let i = 0; i < state.length; i++) {
    if ((i & mask) === 0) {
      const j = i | mask;
      const a0 = state[i];
      const a1 = state[j];
      out[i] = cAdd(cMul(gate[0], a0), cMul(gate[1], a1));
      out[j] = cAdd(cMul(gate[2], a0), cMul(gate[3], a1));
    }
  }
  return out;
}

// CNOT with control c, target t — flip target bit when control bit is 1
export function applyCNOT(state: Complex[], control: number, target: number): Complex[] {
  if (control === target) return state.slice();
  const out = state.slice();
  const cMask = 1 << control;
  const tMask = 1 << target;
  for (let i = 0; i < state.length; i++) {
    if ((i & cMask) !== 0 && (i & tMask) === 0) {
      const j = i | tMask;
      const a = state[i];
      const b = state[j];
      out[i] = b;
      out[j] = a;
    }
  }
  return out;
}

export function simulate(circuit: Circuit): Complex[] {
  let state = initState(circuit.numQubits);
  // sort ops by step
  const sorted = circuit.ops.slice().sort((a, b) => a.step - b.step);
  for (const op of sorted) {
    if (op.gate === "CNOT") {
      if (op.control !== undefined) state = applyCNOT(state, op.control, op.qubit);
    } else {
      state = applySingle(state, GATES[op.gate], op.qubit);
    }
  }
  return state;
}

export function probabilities(state: Complex[]): number[] {
  return state.map(cAbs2);
}

export function basisLabel(i: number, n: number): string {
  const bin = i.toString(2).padStart(n, "0");
  return `|${bin}⟩`;
}

// Bloch coordinates for the first (q=0) qubit's reduced state
// by tracing out other qubits via probability summation.
export function blochOfQubit(state: Complex[], q: number, n: number): { x: number; y: number; z: number } {
  // Density matrix elements in {|0>,|1>} basis
  let rho00 = 0;
  let rho11 = 0;
  let rho01: Complex = c(0);
  for (let i = 0; i < state.length; i++) {
    const bit = (i >> q) & 1;
    if (bit === 0) {
      const j = i | (1 << q);
      rho00 += cAbs2(state[i]);
      // rho01 = sum over other qubits: <0|psi><psi|1> = state_i * conj(state_j)
      const conj = { re: state[j].re, im: -state[j].im };
      rho01 = cAdd(rho01, cMul(state[i], conj));
    } else {
      rho11 += cAbs2(state[i]);
    }
  }
  // Bloch: x=2 Re(rho01), y=-2 Im(rho01), z = rho00 - rho11
  return { x: 2 * rho01.re, y: -2 * rho01.im, z: rho00 - rho11 };
}

export function nextOpId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export function maxStep(ops: GateOp[]): number {
  return ops.reduce((m, o) => Math.max(m, o.step), -1);
}
