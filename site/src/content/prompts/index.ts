// Server-only: importing this from a client component fails the build, so the
// paid prompt text can never be bundled into the browser.
import "server-only";
import atelier from "./atelier";
import aurel from "./aurel";
import chapters from "./chapters";
import ferro from "./ferro";
import flow from "./flow";
import halune from "./halune";
import nocturne from "./nocturne";
import orbit from "./orbit";
import shatter from "./shatter";

export const prompts: Record<string, string> = { nocturne, atelier, ferro, orbit, aurel, shatter, flow, chapters, halune };
