import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidRef } from "@/lib/raid/Raid.types";

import { RaidSwitchView } from "@/components/core/RaidSwitch/RaidSwitch";
import type { IRaidSwitchView } from "@/components/core/RaidSwitch/RaidSwitch.types";
import { describeRaidWhen } from "@/components/core/RaidSwitch/RaidSwitch.utils";

const RAID: IRaidRef = {
  raidId: "r1",
  name: "Karazhan",
  key: "kara",
  status: "proposed",
  date: "2027-01-04",
  start: "20:00",
  finished: false
};

const VIEW: IRaidSwitchView = {
  name: "Karazhan",
  isSwitchable: true,
  isOpen: true,
  boxRef: { current: null },
  options: [
    {
      raidId: "r1",
      name: "Karazhan",
      subline: "x",
      isOn: true,
      onSelect: () => undefined
    }
  ],
  onToggle: () => undefined
};

describe("describeRaidWhen", () => {
  test("marks a proposed raid", () => {
    expect(describeRaidWhen(RAID)).toMatch(/ · proposed$/);
  });

  test("leaves a confirmed raid unmarked", () => {
    expect(describeRaidWhen({ ...RAID, status: "confirmed" })).not.toContain(
      "proposed"
    );
  });
});

describe("RaidSwitchView", () => {
  test("renders only the name when there is nothing to switch", () => {
    const html = renderToStaticMarkup(
      <RaidSwitchView view={{ ...VIEW, isSwitchable: false, isOpen: false }} />
    );

    expect(html).toBe("Karazhan");
  });

  test("renders the open list with the current raid selected", () => {
    const html = renderToStaticMarkup(<RaidSwitchView view={VIEW} />);

    expect(html).toContain('role="listbox"');
    expect(html).toContain('aria-selected="true"');
  });

  test("renders nothing without a raid", () => {
    expect(renderToStaticMarkup(<RaidSwitchView view={null} />)).toBe("");
  });
});
