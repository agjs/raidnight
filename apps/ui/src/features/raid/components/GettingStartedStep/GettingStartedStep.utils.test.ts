import { describe, expect, test } from "bun:test";

import { showsMeter } from "@/features/raid/components/GettingStartedStep/GettingStartedStep.utils";

const step = { title: "Invite", text: "", done: false, meterWidth: "30%" };

describe("showsMeter", () => {
  test("shows only for an open step with a width", () => {
    expect(showsMeter(step)).toBe(true);
    expect(showsMeter({ ...step, done: true })).toBe(false);
    expect(showsMeter({ ...step, meterWidth: null })).toBe(false);
  });
});
