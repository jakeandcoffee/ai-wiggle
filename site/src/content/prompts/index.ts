// Server-only: importing this from a client component fails the build, so the
// paid prompt text can never be bundled into the browser.
import "server-only";
import atelier from "./atelier";
import ferro from "./ferro";
import nocturne from "./nocturne";
import orbit from "./orbit";

export const prompts: Record<string, string> = { nocturne, atelier, ferro, orbit };
