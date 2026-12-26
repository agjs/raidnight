import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import { GettingStartedStep } from "@/features/raid/components/GettingStartedStep/GettingStartedStep";
import type { IGettingStartedStepView } from "@/features/raid/components/GettingStartedStep/GettingStartedStep.types";
import { showsMeter } from "@/features/raid/components/GettingStartedStep/GettingStartedStep.utils";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const OPEN: IGettingStartedStepView = {
  title: "Plan a raid",
  text: "Pick the raid and the time.",
  done: false,
  meterWidth: null
};

describe("GettingStartedStep", () => {
  test("shows the title and text", () => {
    const html = renderToStaticMarkup(<GettingStartedStep step={OPEN} />);

    expect(html).toContain("<b>Plan a raid</b>");
    expect(html).toContain("<small>Pick the raid and the time.</small>");
  });

  test("marks a done step and drops its progress bar", () => {
    const html = renderMarkup(
      <GettingStartedStep step={{ ...OPEN, done: true, meterWidth: "40%" }} />
    );

    expect(html).toContain("bg-brass");
    expect(html).not.toContain("width:40%");
  });

  test("draws the progress bar at the given width", () => {
    const html = renderToStaticMarkup(
      <GettingStartedStep step={{ ...OPEN, meterWidth: "40%" }} />
    );

    expect(html).toContain('style="width:40%"');
  });
});

describe("showsMeter", () => {
  test("is shown only for an open step with a width", () => {
    expect(showsMeter({ ...OPEN, meterWidth: "40%" })).toBe(true);
    expect(showsMeter({ ...OPEN, meterWidth: null })).toBe(false);
    expect(showsMeter({ ...OPEN, done: true, meterWidth: "40%" })).toBe(false);
  });
});
