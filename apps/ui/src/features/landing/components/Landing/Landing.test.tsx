import { describe, expect, test } from "bun:test";

import {
  LANDING_CREED,
  LANDING_STEPS
} from "@/features/landing/components/Landing/Landing.constants";
import {
  buildCreed,
  buildSteps,
  isDirectSignIn
} from "@/features/landing/components/Landing/Landing.utils";

describe("buildSteps", () => {
  test("numbers the step cards from one, each with its own picture", () => {
    const steps = buildSteps();

    expect(steps.map((s) => s.label)).toEqual(["Step 1", "Step 2", "Step 3"]);
    expect(steps.map((s) => s.art)).toEqual([
      "/step-1.jpg",
      "/step-2.jpg",
      "/step-3.jpg"
    ]);
    expect(steps.length).toBe(LANDING_STEPS.length);
  });
});

test("the creed keeps every item in order", () => {
  expect(buildCreed().map((c) => c.title)).toEqual(
    LANDING_CREED.map((c) => c.title)
  );
});

describe("isDirectSignIn", () => {
  test("only a development server with no sample users goes straight to Discord", () => {
    expect(isDirectSignIn(0)).toBe(true);
    expect(isDirectSignIn(2)).toBe(false);
    expect(isDirectSignIn(undefined)).toBe(false);
  });
});
