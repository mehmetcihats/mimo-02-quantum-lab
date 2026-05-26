export type GateName = "H" | "X" | "Y" | "Z" | "S" | "T" | "CNOT";

export interface GateOp {
  id: string;
  gate: GateName;
  qubit: number;       // target qubit
  control?: number;    // control qubit for CNOT
  step: number;        // column index
}

export interface Circuit {
  numQubits: number;
  ops: GateOp[];
}

export interface Complex {
  re: number;
  im: number;
}
