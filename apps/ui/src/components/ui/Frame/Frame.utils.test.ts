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
  expect(frameShown("late", "Mage", true, true)).toBe("late");
  expect(frameShown(undefined, "Mage", true, true)).toBe("Mage");
  expect(frameShown(undefined, "Mage", false, true)).toBe("you");
  expect(frameShown(undefined, "Mage", false, false)).toBe("");
});

test("joins the frame's state classes", () => {
  const states = [
    FRAME_CLASS.you,
    "border-dashed",
    "outline-brass",
    "cursor-grabbing"
  ];
  const all = pickClassName(true, true, true, true).split(" ");
  const none = pickClassName(false, false, false, false).split(" ");

  expect(all).toEqual(expect.arrayContaining(["uf", "w-full"]));
  expect(all).toEqual(expect.arrayContaining(states));
  expect(none).toEqual(expect.arrayContaining(["uf", "w-full"]));
  expect(none.filter((name) => states.includes(name))).toEqual([]);
  expect(plainClassName(true, true).split(" ")).toEqual(
    expect.arrayContaining(["uf", FRAME_CLASS.you, "border-dashed"])
  );
  expect(
    plainClassName(false, false)
      .split(" ")
      .filter((name) => states.includes(name))
  ).toEqual([]);
});
