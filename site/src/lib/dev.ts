import type { PlanId } from "./config";

// Dev-only tools. `next dev` sets NODE_ENV to "development"; `next build` / `next start`
// and every deployment use "production", so none of this can affect real customers.
export const isDev = process.env.NODE_ENV === "development";

// Cookie that makes the signed-in account act as a different plan (dev only).
export const DEV_PLAN_COOKIE = "aw_dev_plan";
export const DEV_PLANS: PlanId[] = ["free", "monthly", "yearly", "lifetime"];

export function parseDevPlan(value: string | undefined): PlanId | null {
  return value && (DEV_PLANS as string[]).includes(value) ? (value as PlanId) : null;
}
