import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidInfo } from "@/lib/raid/Raid.types";

import RaidPageDialogs from "@/features/raid/components/RaidPageDialogs/RaidPageDialogs";
import { hasRaidStarted } from "@/features/raid/components/RaidPageDialogs/RaidPageDialogs.utils";

const noop = () => undefined;
const raid: IRaidInfo = {
  id: "r1",
  key: "bwl",
  name: "Test raid",
  size: 20,
  date: "2026-01-02",
  start: "19:00",
  end: null,
  status: "confirmed",
  settled: false,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Lead",
  guideUrl: null,
  requires: []
};

describe("RaidPageDialogs", () => {
  test("renders no dialog while both are closed", () => {
    expect(
      renderToStaticMarkup(
        <RaidPageDialogs
          raid={raid}
          plan={{
            raid,
            fillSummary: "",
            bosses: [],
            players: [],
            bench: [],
            holds: [],
            yourStanding: "free"
          }}
          isSplitOpen={false}
          onCloseSplit={noop}
          played={false}
          isCantOpen={false}
          onCloseCant={noop}
          isEndOpen={false}
          onCloseEnd={noop}
          live={false}
          isCallOpen={false}
          onCloseCall={noop}
          isContinueOpen={false}
          onCloseContinue={noop}
          isAddonOpen={false}
          onCloseAddon={noop}
          onReportSaved={noop}
        />
      )
    ).toBe("");
  });

  test("starts at the set time of a confirmed raid, or once played", () => {
    const late = Date.parse("2027-01-01T00:00:00Z");
    const early = Date.parse("2025-01-01T00:00:00Z");

    expect(hasRaidStarted(raid, false, late)).toBe(true);
    expect(hasRaidStarted(raid, false, early)).toBe(false);
    expect(hasRaidStarted(raid, true, early)).toBe(true);
    expect(hasRaidStarted({ ...raid, status: "proposed" }, false, late)).toBe(
      false
    );
  });
});
