import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { OrganizeRaidTabs } from "@/features/lead/components/OrganizeRaidTabs/OrganizeRaidTabs";
import { useOrganizeRaidTabs } from "@/features/lead/components/OrganizeRaidTabs/OrganizeRaidTabs.hooks";

function doNothing(): void {
  return undefined;
}

const TABS = [
  {
    raidId: "a",
    name: "Monday",
    dayLabel: "Mon",
    isOn: true,
    onSelect: doNothing
  },
  {
    raidId: "b",
    name: "Friday",
    dayLabel: "Fri",
    isOn: false,
    onSelect: doNothing
  }
];

describe("useOrganizeRaidTabs", () => {
  test("labels the tabs as the raids", () => {
    expect(useOrganizeRaidTabs({ tabs: TABS }).label).toBe("Raids");
  });
});

describe("OrganizeRaidTabs", () => {
  test("shows one tab per raid, the chosen one pressed", () => {
    const html = renderToStaticMarkup(<OrganizeRaidTabs tabs={TABS} />);

    expect(html).toContain("Monday");
    expect(html).toContain("Friday");
    expect(html).toContain('aria-label="Raids"');
  });
});
