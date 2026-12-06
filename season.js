// ===================== SEASON CONFIG =====================
// The one place to paste your circuits after tape-out.
// Every game and the Season page read from this file.
// Leave cpu empty to play in LOCAL mode (same circuit, simulated in the browser).
window.SEASON = {
  number: 1,
  name: "Opening",
  started: "December 2026",
  clash:  { cpu: "0xe438c515597a446f305ce52d5aa240ca00db2143", id: 12, gates: 72, inputs: 4, outputs: 4 },
  warden: { cpu: "0xe438c515597a446f305ce52d5aa240ca00db2143", id: 13, gates: 50, inputs: 4, outputs: 3 },
  floor:  { cpu: "0xe438c515597a446f305ce52d5aa240ca00db2143", id: 11, gates: 32, inputs: 4, outputs: 2 },
  notes: [
    "All three rules circuits are live on X Layer, on the Darwin processor (#466): One More Floor #11, CLASH #12, WARDEN #13.",
    "CLASH: 5 hearts each. A double KO goes to whoever dealt more damage.",
    "CLASH: Guard blocks a Strike and hits back for 1.",
    "WARDEN: the Warden reads your heavy wind-up and may counter it.",
    "WARDEN: hitting someone mid wind-up is a counter, worth 2 or 3 and a stagger.",
    "ONE MORE FLOOR: diamonds glow, so sneaking won't hide you from a guard's cone while you carry one.",
    "ONE MORE FLOOR: coin purses widen how far guards can hear you walk.",
  ],
};
