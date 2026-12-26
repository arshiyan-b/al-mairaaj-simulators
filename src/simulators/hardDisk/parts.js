export const PARTS = [
  { id: "platters", name: "Platters", role: "Store the data", at: [-1.45, 0.75, 0.95], text: "Rigid discs of aluminium or glass with a very thin magnetic coating on both sides. Data is stored as tiny magnetised areas, arranged in circular tracks that are divided into sectors." },
  { id: "spindle", name: "Spindle and motor", role: "Spin the platters", at: [-0.75, 1.0, 0], text: "All the platters are fixed to one spindle, so they turn together at a constant speed, commonly 5,400 or 7,200 turns a minute." },
  { id: "heads", name: "Read/write heads", role: "Read and write the data", at: [0.35, 0.95, -0.95], text: "There is one head for each surface. Each contains a tiny electromagnet. The heads float on a cushion of air a few nanometres above the platter and never touch it in normal use." },
  { id: "arm", name: "Actuator arm", role: "Holds the heads", at: [1.1, 0.95, -0.1], text: "Carries the heads across the platters. All the arms move together, so every head is always over the same track number on its own surface." },
  { id: "actuator", name: "Actuator (voice coil)", role: "Moves the arm", at: [2.2, 0.75, 1.1], text: "A coil between strong magnets. Changing the current in the coil swings the arm to the right track, thousands of times a minute if needed." },
  { id: "board", name: "Circuit board", role: "Controls the drive", at: [1.2, -0.75, 1.5], text: "The disk controller. It works out where data is, moves the arm, times the reading and writing, and passes data to and from the computer." },
  { id: "case", name: "Sealed case", role: "Keeps dust out", at: [2.3, 0.35, -1.5], text: "The heads fly so low that one speck of dust could scratch a platter (a head crash), so the drive is assembled in a clean room and sealed." },
];
