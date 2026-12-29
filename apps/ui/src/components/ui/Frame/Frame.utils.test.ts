import { expect, test } from "bun:test";

import { FRAME_CLASS } from "@/components/ui/Frame/Frame.constants";
import {
  frameShown,
  frameStyle,
  pickClassName,
  plainClassName
} from "@/components/ui/Frame/Frame.utils";

test("sets the class colours, none when sitting out", () => {
  expect(frameStyle("Priest", false)).toEqual(
    Object.fromEntries([
      ["--c", "#e8e8e8"],
      ["--t", "#111"]
    ])
  );
  expect(frameStyle("Mage", true)).toBeUndefined();
  expect(frameStyle("Warrior", false)).toEqual(
    Object.fromEntries([["--c", "#C69B6D"]])
  );
});

test("shows the note, else the class when out, else you", () => {
  const state = { out: false, you: false, tentative: false };

  expect(frameShown("late", "Mage", { ...state, out: true })).toBe("late");
  expect(frameShown(undefined, "Mage", { ...state, out: true })).toBe("Mage");
  expect(frameShown(undefined, "Mage", { ...state, you: true })).toBe("you");
  expect(
    frameShown(undefined, "Mage", { ...state, you: true, tentative: true })
  ).toBe("tentative");
  expect(frameShown(undefined, "Mage", state)).toBe("");
});

test("joins the frame's state classes", () => {
  const states = [
    FRAME_CLASS.you,
    "border-dashed",
    "outline-brass",
    "cursor-grabbing"
  ];
  const on = { you: true, out: true, tentative: false };
  const off = { you: false, out: false, tentative: false };
  const all = pickClassName(on, true, true).split(" ");
  const none = pickClassName(off, false, false).split(" ");

  expect(all).toEqual(expect.arrayContaining(["uf", "w-full"]));
  expect(all).toEqual(expect.arrayContaining(states));
  expect(none).toEqual(expect.arrayContaining(["uf", "w-full"]));
  expect(none.filter((name) => states.includes(name))).toEqual([]);
  expect(plainClassName(on).split(" ")).toEqual(
    expect.arrayContaining(["uf", FRAME_CLASS.you, "border-dashed"])
  );
  expect(
    plainClassName(off)
      .split(" ")
      .filter((name) => states.includes(name))
  ).toEqual([]);
});

test("a tentative frame is pale with a dashed edge, and loses neither when sitting out", () => {
  const maybe = { you: false, out: false, tentative: true };

  expect(plainClassName(maybe).split(" ")).toEqual(
    expect.arrayContaining(["border-dashed"])
  );
  expect(plainClassName(maybe)).not.toContain(FRAME_CLASS.fill);
  expect(pickClassName(maybe, false, false)).not.toContain(FRAME_CLASS.fill);
  expect(plainClassName({ ...maybe, out: true })).toContain(FRAME_CLASS.out);
});
