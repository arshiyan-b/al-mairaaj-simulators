// Runs after the build. Writes dist/simulators.json, the list the main site
// reads when new simulators are added to the student menu.
import { writeFileSync } from "node:fs";
import { SIMULATOR_LIST } from "../src/simulatorRegistry.js";

const SITE = "https://simulators.almairaaj.com";
const list = SIMULATOR_LIST.map(({ uuid, slug, title, subject, blurb, thumb }) => ({ uuid, slug, title, subject, description: blurb, page_path: `${SITE}/${slug}`, thumbnail: SITE + thumb }));
writeFileSync("dist/simulators.json", JSON.stringify(list, null, 1));
console.log(`${list.length} simulators listed`);
