export const PARTS = [
  { id: "disc", name: "Disc", role: "Stores the data", at: [-0.95, 0.42, 0.75], text: "A 12 cm plastic disc with a very thin reflective layer. The data is a pattern of microscopic pits and lands along one long spiral track." },
  { id: "laser", name: "Laser and lens", role: "Read and write the data", at: [0, 0.35, 0.95], text: "A laser shines up through a lens that focuses it on the track. A light sensor in the same unit measures the light that reflects back. Nothing touches the disc, so playing it doesn't wear it out." },
  { id: "rails", name: "Rails and motor", role: "Move the laser", at: [0.75, 0.1, 1.35], text: "Slide the laser in a straight line from the centre of the disc towards the edge, so it can follow the spiral track or jump to another part of it." },
  { id: "spindle", name: "Spindle and motor", role: "Spin the disc", at: [0, 0.5, -0.05], text: "Grips the disc by its centre hole and spins it. On a music CD it slows down as the laser moves outwards, so the track passes the laser at a steady speed." },
  { id: "tray", name: "Tray", role: "Holds the disc", at: [-1.45, 0.2, 1.6], text: "Slides out to take the disc and lowers it onto the spindle. Because discs can be taken out, optical storage is called removable storage." },
  { id: "board", name: "Circuit board", role: "Controls the drive", at: [1.2, -0.45, 1.7], text: "Runs the motors, keeps the laser focused on the track, turns the reflected light into 1s and 0s, and corrects errors caused by dust and small scratches." },
];

// Dimensions are in micrometres (µm), wavelengths in nm. `spot` is the width
// of the focused laser, 1.22 x wavelength / numerical aperture of the lens.
export const FORMATS = {
  cd: { label: "CD", laser: "Infrared, 780 nm", nm: 780, na: 0.45, pitch: 1.6, pit: 0.83, width: 0.5, capacity: "700 MB", bytes: 0.7e9, colour: "#c23b3b", use: "Music, and small files" },
  dvd: { label: "DVD", laser: "Red, 650 nm", nm: 650, na: 0.6, pitch: 0.74, pit: 0.4, width: 0.32, capacity: "4.7 GB", bytes: 4.7e9, colour: "#ff5a3c", use: "Films and software" },
  bluray: { label: "Blu-ray", laser: "Blue-violet, 405 nm", nm: 405, na: 0.85, pitch: 0.32, pit: 0.15, width: 0.13, capacity: "25 GB", bytes: 25e9, colour: "#7d6bff", use: "HD films and large backups" },
};
export const spotSize = ({ nm, na }) => (1.22 * nm) / 1000 / na;

// Playing a music CD: the track always passes the laser at about 1.3 m/s.
export const R_START = 25, R_END = 58; // mm
export const SPEED = 1.3;
export const radiusAt = (part) => R_START + part * (R_END - R_START);
export const rpmAt = (part) => (60 * SPEED) / (2 * Math.PI * (radiusAt(part) / 1000));

export const bitsOf = (char) => char.charCodeAt(0).toString(2).padStart(8, "0").slice(-8).split("").map(Number);
/** Which stretches are pits: the surface switches at every 1, and stays the same for a 0. */
export function levelsOf(bits) {
  let pit = false;
  return bits.map((b) => (b ? (pit = !pit) : pit));
}

export const LAYERS = [
  { id: "label", name: "Printed label", text: "Ink on the top. The laser never sees it." },
  { id: "lacquer", name: "Protective lacquer", text: "A thin coat that seals the metal. On a CD it is the only thing covering the data from above, so a scratch on the label side can destroy it." },
  { id: "metal", name: "Reflective layer", text: "Aluminium less than a ten-thousandth of a millimetre thick. It coats the pits and lands and reflects the laser." },
  { id: "plastic", name: "Clear plastic", text: "Polycarbonate, about 1.2 mm thick on a CD. The pits are pressed into its top surface, and the laser shines up through it. Small scratches here are out of focus." },
];
