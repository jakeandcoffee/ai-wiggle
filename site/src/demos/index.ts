import type { ComponentType } from "react";
import Atelier from "./Atelier";
import Chapters from "./Chapters";
import Flow from "./Flow";
import Halune from "./Halune";
import Shatter from "./Shatter";
import Aurel from "./Aurel";
import Ferro from "./Ferro";
import Nocturne from "./Nocturne";
import Orbit from "./Orbit";

// slug -> live demo component. Add new items here and in lib/catalog.ts.
export const demos: Record<string, ComponentType> = {
  nocturne: Nocturne,
  atelier: Atelier,
  ferro: Ferro,
  orbit: Orbit,
  aurel: Aurel,
  shatter: Shatter,
  flow: Flow,
  chapters: Chapters,
  halune: Halune,
};
