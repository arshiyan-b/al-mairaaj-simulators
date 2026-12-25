// Distances and sizes in the scene are stylized: at true scale the planets
// would be invisible specks. Order, relative speed and axial tilt are real.
// `speed` is orbital speed relative to Earth (1 Earth year = 2π seconds at 1x).
// The figures in `stats` are the real ones (NASA planetary fact sheets).
export const PLANETS = [
  {
    name: "Mercury", color: "#a89f97", size: 0.38, distance: 4, speed: 4.15, tilt: 0.001,
    fact: "The smallest planet and closest to the Sun. With almost no atmosphere to hold heat, it swings from 430 °C by day to -180 °C at night.",
    stats: { diameter: "4,879 km", distance: "57.9 million km", day: "58.6 Earth days", year: "88 Earth days", moons: "None" },
  },
  {
    name: "Venus", color: "#e8c39e", size: 0.7, distance: 5.6, speed: 1.62, tilt: 3.1,
    fact: "The hottest planet, because of a runaway greenhouse effect. It spins backwards, and one spin takes longer than its year.",
    stats: { diameter: "12,104 km", distance: "108.2 million km", day: "243 Earth days", year: "224.7 Earth days", moons: "None" },
  },
  {
    name: "Earth", color: "#4b8fe0", size: 0.75, distance: 7.4, speed: 1, tilt: 0.41,
    fact: "The only known planet with life, thanks to liquid water and a protective atmosphere. Its tilt gives us the seasons.",
    stats: { diameter: "12,756 km", distance: "149.6 million km", day: "23.9 hours", year: "365.2 days", moons: "1" },
  },
  {
    name: "Mars", color: "#d0603a", size: 0.5, distance: 9.2, speed: 0.53, tilt: 0.44,
    fact: "The Red Planet, named for its iron oxide dust. Home to Olympus Mons, the largest volcano in the solar system.",
    stats: { diameter: "6,792 km", distance: "228 million km", day: "24.6 hours", year: "687 Earth days", moons: "2" },
  },
  {
    name: "Jupiter", color: "#d8a878", size: 1.9, distance: 14, speed: 0.084, tilt: 0.05,
    fact: "A gas giant more massive than all the other planets combined. The Great Red Spot is a storm wider than Earth.",
    stats: { diameter: "142,984 km", distance: "778.5 million km", day: "9.9 hours", year: "11.9 Earth years", moons: "More than 90" },
  },
  {
    name: "Saturn", color: "#e3c88f", size: 1.6, distance: 19.5, speed: 0.034, tilt: 0.47,
    fact: "Famous for its spectacular rings, made mostly of ice and rock. Saturn is less dense than water.",
    stats: { diameter: "120,536 km", distance: "1,432 million km", day: "10.7 hours", year: "29.4 Earth years", moons: "More than 270" },
  },
  {
    name: "Uranus", color: "#a6e3e0", size: 1.1, distance: 24.5, speed: 0.012, tilt: 1.71,
    fact: "Rotates on its side, probably after a massive collision early in its history.",
    stats: { diameter: "51,118 km", distance: "2,867 million km", day: "17.2 hours", year: "84 Earth years", moons: "At least 28" },
  },
  {
    name: "Neptune", color: "#5b86e0", size: 1.05, distance: 28.5, speed: 0.006, tilt: 0.49,
    fact: "The windiest planet, with storms reaching over 2,000 km/h.",
    stats: { diameter: "49,528 km", distance: "4,515 million km", day: "16.1 hours", year: "165 Earth years", moons: "At least 16" },
  },
];

export const STAT_LABELS = {
  diameter: "Diameter",
  distance: "Distance from Sun",
  day: "One full spin",
  year: "One orbit of the Sun",
  moons: "Moons",
};
