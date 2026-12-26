export const KINDS = [{ id: "bus", label: "Bus" }, { id: "ring", label: "Ring" }, { id: "star", label: "Star" }, { id: "mesh", label: "Mesh" }];

export const INFO = {
  bus: {
    how: "Every device joins one main cable, called the backbone. A message travels both ways along it and reaches every device, but only the device it is addressed to keeps it. Terminators at the ends absorb the signal.",
    good: ["Uses the least cable, so it is cheap", "Easy to add a device to the backbone", "If one device fails, the others carry on"],
    bad: ["If the backbone breaks, the whole network stops", "Gets slower as more devices send, because messages collide", "Less secure, since every device receives every message"],
    use: "Small or temporary networks, and early Ethernet",
  },
  ring: {
    how: "Each device is joined to the next, making a loop. A message goes round in one direction, and each device passes it on until it arrives. Devices take turns to send by passing round a token.",
    good: ["No collisions, because devices take turns", "Steady speed, even when the network is busy", "Needs no switch or server to manage it"],
    bad: ["One broken cable or device stops the whole ring", "Adding a device means stopping the network", "A message may pass through many devices on the way"],
    use: "Older office networks, called token ring",
  },
  star: {
    how: "Each device has its own cable to a central switch. The switch reads the address on each message and sends it only to the right device.",
    good: ["If one cable breaks, only that device is cut off", "Easy to add a device or find a fault", "Fast and more private, since a message goes only where it should"],
    bad: ["If the switch fails, the whole network stops", "The switch costs extra", "Needs more cable than a bus"],
    use: "Homes, schools and offices. It is the most common today",
  },
  mesh: {
    how: "Every device has its own cable to every other device, so a message goes straight there. If a cable breaks, the message goes round through another device. This is a full mesh. A partial mesh leaves some of the cables out.",
    good: ["Very reliable, because there is always another route", "Fast, since cables aren't shared", "Private, because a message goes straight to its receiver"],
    bad: ["Needs far more cable than the others", "Expensive and slow to set up", "Every new device needs a cable to all the others"],
    use: "Where a failure can't be allowed, such as military and emergency networks. Parts of the internet are a partial mesh",
  },
};

// What to tell the student once a message has finished.
export const REASONS = {
  trunk: "The backbone is broken. With no terminator at the break, the signal bounces back and garbles every message, so nobody can use the network.",
  drop: "That device's own cable is broken, so it is cut off. The other devices can still talk to each other.",
  ring: "The ring is broken, so the message and the token can't go all the way round. The whole network stops.",
  ringDevice: "A device in the ring is switched off, so it can't pass the message on. The whole network stops.",
  switch: "The switch has failed. Every message has to go through it, so the whole network stops.",
  mesh: "Every route to that device is broken.",
  receiver: "The device it was sent to is switched off. The other devices can still talk to each other.",
  sender: "The sending device is switched off.",
  detour: "The direct cable is broken, so the message went through another device instead.",
  collision: "Both devices sent at the same time on the shared backbone, and the messages collided. Each one waits for a random time, then sends again. This is called CSMA/CD.",
};
export const TOGETHER = {
  ring: "No collision. Only the device holding the token may send, so the second one waited for its turn.",
  star: "No collision. Each device has its own cable, and the switch handles both messages at once.",
  mesh: "No collision. The two messages used different cables.",
};
