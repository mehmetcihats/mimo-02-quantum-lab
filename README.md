# 02 — Quantum Lab

A quantum circuit simulator with a real complex-amplitude state vector. Place gates on a grid,
watch the 2^n amplitudes update live, sample measurements as a histogram, and inspect each
qubit's reduced state on a Bloch sphere.

## What's interesting

- **Hand-rolled complex-number kernel** in `lib/quantum.ts`: state-vector init, single-qubit gate
  application via bitmask iteration, and CNOT as a controlled bit-flip permutation.
- **Bloch sphere from the density matrix.** For each qubit, the reduced 1-qubit density matrix is
  computed by tracing out the rest, then projected to (x, y, z) Bloch coordinates and rendered in
  pure SVG with an oblique projection.
- **Presets:** Bell state, GHZ, uniform superposition — recreate them gate-by-gate or click a chip.
- **Sampling.** A weighted-cumulative-distribution sampler measures the state vector to produce
  shot histograms that converge to the Born-rule probabilities.

## Gates supported

H, X, Y, Z, S, T, and CNOT (with click-to-pick control).
