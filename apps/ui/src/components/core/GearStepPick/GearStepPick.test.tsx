import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import GearStepPick from "@/components/core/GearStepPick/GearStepPick";

const STEPS = [
  {
    name: "Dungeon blues",
    score: 720,
    about: "All rares, item level 58 and up"
  },
  {
    name: "0.5 set or equal",
    score: 780,
    about: "Best dungeon gear, with some epics"
  }
];

const noop = () => undefined;

const render = (value: number | null) =>
  renderToStaticMarkup(
    <GearStepPick steps={STEPS} value={value} onChange={noop} />
  );

describe("GearStepPick", () => {
  test("offers none and every step by name, never a number to type", () => {
    const html = render(null);

    expect(html).toContain(">None</button>");
    expect(html).toContain(">Dungeon blues</button>");
    expect(html).toContain(">0.5 set or equal</button>");
    expect(html).not.toContain("<input");
    expect(html).toContain("Anyone can sign up.");
  });

  test("marks the chosen step and says what it means", () => {
    const html = render(780);

    expect(html).toMatch(/aria-checked="true"[^>]*>0\.5 set or equal/);
    expect(html).toContain(
      "Best dungeon gear, with some epics · gear score 780"
    );
  });
});
