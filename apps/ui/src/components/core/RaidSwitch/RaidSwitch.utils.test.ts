import { expect, test } from "bun:test";

import type { IRaidRef } from "@/lib/raid/Raid.types";

import { describeRaidWhen } from "@/components/core/RaidSwitch/RaidSwitch.utils";

const raid: IRaidRef = {
  raidId: "1",
  name: "Onyxia",
  key: "onyxia",
  status: "confirmed",
  date: "2026-12-27",
  start: "20:00",
  finished: false
};

test("says when the raid starts and whether it is proposed", () => {
  expect(describeRaidWhen(raid)).toMatch(/^Sunday,? 27 December, 20:00$/);
  expect(describeRaidWhen({ ...raid, status: "proposed" })).toEndWith(
    ", 20:00 · proposed"
  );
});
