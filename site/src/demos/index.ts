import type { ComponentType } from "react";
import Atelier from "./Atelier";
import Ferro from "./Ferro";
import Nocturne from "./Nocturne";
import Orbit from "./Orbit";

// slug -> live demo component. Add new templates here and in lib/templates.ts.
export const demos: Record<string, ComponentType> = {
  nocturne: Nocturne,
  atelier: Atelier,
  ferro: Ferro,
  orbit: Orbit,
};
