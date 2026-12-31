import { expect, test } from "bun:test";

import type { IStartOptions } from "@/lib/raid/Raid.types";

import {
  buildLengthOption,
  buildRaidOption,
  keepOrPickStartTime,
  lengthNote,
  pickStartTime,
  raidSizeLine,
  submitLabel
} from "@/components/core/StartRaidDialog/StartRaidDialog.utils";

const options: IStartOptions = {
  pool: 10,
  size: 20,
  rows: [
    { start: 1, free: 9, filled: true, taken: "Onyxia" },
    { start: 2, free: 0, filled: false, taken: null },
    { start: 3, free: 4, filled: false, taken: "" }
  ],
  quarters: []
};

test("picks the first open time with room, else any open time", () => {
  expect(pickStartTime(options)).toBe(3);
  expect(pickStartTime({ ...options, rows: options.rows.slice(0, 2) })).toBe(2);
  expect(
    pickStartTime({ ...options, rows: options.rows.slice(0, 1) })
  ).toBeNull();
});

test("keeps the leader's time only while it is open", () => {
  expect(keepOrPickStartTime(2, options)).toBe(2);
  expect(keepOrPickStartTime(1, options)).toBe(3);
  expect(keepOrPickStartTime(null, options)).toBe(3);
});

test("words the dialog", () => {
  expect(submitLabel(true, "Sunday")).toBe("Create it: Sunday");
  expect(submitLabel(true, null)).toBe("Pick a time");
  expect(submitLabel(false, "Sunday")).toBe("Pick a raid");
  expect(lengthNote(null)).toBe(
    "Players see the start time and keep about 3 hours free."
  );
  expect(lengthNote(3)).toBe("Players see the start and the end: 3 hours.");
  expect(raidSizeLine(20, 1)).toBe("20 players · 1 boss");
  expect(raidSizeLine(40, 8)).toBe("40 players · 8 bosses");
});

test("builds a raid choice", () => {
  const picked: string[] = [];
  const raid = { key: "onyxia", name: "Onyxia", size: 40, bosses: 1 };
  const option = buildRaidOption(raid, "onyxia", (key) => picked.push(key));

  expect(option.isOn).toBe(true);
  expect(option.heroSrc).toBe("/hero-onyxia.jpg");
  expect(buildRaidOption(raid, null, (key) => picked.push(key)).isOn).toBe(
    false
  );
  option.onSelect();
  expect(picked).toEqual(["onyxia"]);
});

test("builds a length choice", () => {
  const picked: (number | null)[] = [];
  const option = buildLengthOption("Not sure", null, null, (hours) =>
    picked.push(hours)
  );

  const other = buildLengthOption("2h", 2, 3, (h) => picked.push(h));

  expect(option.isOn).toBe(true);
  expect(other.isOn).toBe(false);
  option.onSelect();
  expect(picked).toEqual([null]);
});
