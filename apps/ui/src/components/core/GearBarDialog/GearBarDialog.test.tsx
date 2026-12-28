import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { GearBarDialogView } from "@/components/core/GearBarDialog/GearBarDialog";
import type { IGearBarDialogView } from "@/components/core/GearBarDialog/GearBarDialog.types";

const noop = () => undefined;

const view = (over: Partial<IGearBarDialogView> = {}): IGearBarDialogView => ({
  raidLine: "Onyxia's Lair · Saturday 2 January, 21:00",
  steps: [
    {
      name: "Dungeon blues",
      score: 720,
      about: "All rares, item level 58 and up"
    },
    {
      name: "0.5 set or equal",
      score: 780,
      about: "Best dungeon gear, with some epics"
    },
    {
      name: "Raid-geared",
      score: 900,
      about: "Mostly epics, item level 66 and up"
    }
  ],
  value: 780,
  onChange: noop,
  isSaveDisabled: false,
  onSave: noop,
  onClose: noop,
  ...over
});

describe("GearBarDialogView", () => {
  test("names the raid, offers the steps, and says nobody signed up is dropped", () => {
    const html = renderToStaticMarkup(<GearBarDialogView view={view()} />);

    expect(html).toContain("Gear needed");
    expect(html).toContain("Onyxia&#x27;s Lair · Saturday 2 January, 21:00");
    expect(html).toContain(">Raid-geared</button>");
    expect(html).toContain(
      "Best dungeon gear, with some epics · gear score 780"
    );
    expect(html).toContain("Under it: not signed up, and told why.");
    expect(html).toContain("Nobody already signed up is dropped.");
  });
});
