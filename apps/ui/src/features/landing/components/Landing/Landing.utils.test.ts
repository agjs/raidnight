import { describe, expect, test } from "bun:test";

import {
  LANDING_COPY,
  LANDING_CREED,
  LANDING_STEPS
} from "@/features/landing/components/Landing/Landing.constants";
import {
  buildCreed,
  buildSteps,
  isDirectSignIn
} from "@/features/landing/components/Landing/Landing.utils";

describe("buildSteps", () => {
  test("numbers each step from one with its picture", () => {
    const steps = buildSteps();

    expect(steps).toHaveLength(LANDING_STEPS.length);
    expect(steps[0]).toMatchObject({
      art: "/step-1.jpg",
      label: `${LANDING_COPY.stepLabel} 1`,
      title: LANDING_STEPS[0].title
    });
    expect(steps[1]?.art).toBe("/step-2.jpg");
  });
});

describe("buildCreed", () => {
  test("keys each item by its title", () => {
    const creed = buildCreed();

    expect(creed.map((item) => item.key)).toEqual(
      LANDING_CREED.map((item) => item.title)
    );
    expect(creed.map((item) => item.icon)).toEqual(
      LANDING_CREED.map((item) => item.icon)
    );
  });
});

describe("isDirectSignIn", () => {
  test("is direct only with no sample users", () => {
    expect(isDirectSignIn(0)).toBe(true);
    expect(isDirectSignIn(2)).toBe(false);
    expect(isDirectSignIn(undefined)).toBe(false);
  });
});
