import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { PriorityFormView } from "@/features/lead/components/PriorityForm/PriorityForm";
import type { IPriorityFormView } from "@/features/lead/components/PriorityForm/PriorityForm.types";
import {
  aboutTextOf,
  namesText,
  optionalNumber,
  presetIconOf,
  valueTextOf
} from "@/features/lead/components/PriorityForm/PriorityForm.utils";

const NOOP = () => undefined;

const VIEW: IPriorityFormView = {
  raidName: "Karazhan",
  introText: "25 spots. Pick a preset, or tune the factors and save your own.",
  presets: [
    {
      key: "balanced",
      name: "Balanced",
      about: "Fair to all",
      icon: "priorities",
      isOn: true,
      isDefault: true,
      onPick: NOOP
    }
  ],
  isCustom: false,
  presetActions: {
    hasCurrent: true,
    canMakeDefault: false,
    makeDefaultLabel: "",
    onMakeDefault: NOOP,
    canDelete: false,
    deleteLabel: "Delete this preset",
    onDelete: NOOP,
    onSaveAsPreset: NOOP
  },
  factors: [
    {
      key: "gear",
      label: "Gear",
      about: "Gear score",
      valueText: "Not used",
      isOff: true,
      lessLabel: "Less: Gear",
      moreLabel: "More: Gear",
      onLess: NOOP,
      onMore: NOOP
    }
  ],
  minimums: {
    gearSteps: [
      {
        name: "Dungeon blues",
        score: 720,
        about: "All rares, item level 58 and up"
      }
    ],
    gearMin: null,
    noShowsText: "2",
    waitSpots: 1,
    waitMax: 10,
    onGearMinChange: NOOP,
    onNoShowsChange: NOOP,
    onWaitSpotsChange: NOOP
  },
  minimumsLine:
    "The leader keeps at least 1 spots per raid for whoever has waited longest.",
  result: {
    hasAnyone: false,
    raidName: "Karazhan",
    comesInCount: 0,
    comesInText: "nobody",
    benchedCount: 0,
    benchedText: "nobody",
    compared: "",
    onUse: NOOP
  },
  isNaming: false,
  onOpenNaming: NOOP,
  onCloseNaming: NOOP,
  onSavePreset: NOOP
};

describe("PriorityFormView", () => {
  test("shows the raid, the preset marked as the default, and the empty result", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <PriorityFormView view={VIEW} />
      </QueryClientProvider>
    );

    expect(html).toContain("Balanced");
    expect(html).toContain("Default");
    expect(html).toContain("Result for Karazhan");
    expect(html).toContain("Nobody has signed up yet.");
    expect(html).toContain("Not used");
  });
});

describe("PriorityForm helpers", () => {
  test("lists up to four names, then how many more", () => {
    expect(namesText([])).toBe("nobody");
    expect(namesText(["Ada", "Bo"])).toBe("Ada, Bo");
    expect(namesText(["A", "B", "C", "D", "E", "F"])).toBe(
      "A, B, C, D and 2 more"
    );
  });

  test("reads an empty minimum as off and a number as a number", () => {
    expect(optionalNumber("")).toBeNull();
    expect(optionalNumber("3")).toBe(3);
    expect(valueTextOf(0)).toBe("Not used");
    expect(valueTextOf(4)).toBe("4");
  });

  test("gives each preset its icon and a line for a preset of your own", () => {
    expect(presetIconOf("sweaty")).toBe("crown");
    expect(presetIconOf("mine")).toBe("star");
    expect(aboutTextOf("")).toBe("Your own preset.");
  });
});
