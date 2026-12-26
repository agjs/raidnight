import { expect, test } from "bun:test";

import { TRIGGER_CLASS } from "@/components/ui/DateTimeFields/DateTimeFields.constants";
import {
  instantOf,
  isFutureTime,
  monthTitle,
  panelPlacement,
  triggerClass,
  triggerText
} from "@/components/ui/DateTimeFields/DateTimeFields.utils";

test("marks the trigger empty when nothing is picked", () => {
  expect(triggerClass("button", undefined)).toBe(TRIGGER_CLASS.button);
  expect(triggerClass("field", "").split(" ")).toContain("pt-7");
  expect(triggerClass("field", "x")).toBe(TRIGGER_CLASS.field);
  expect(triggerText(undefined)).toBe("Pick a date and time");
  expect(triggerText("")).toBe("Pick a date and time");
  expect(triggerText("Sun 27")).toBe("Sun 27");
});

test("titles the month and places the panel", () => {
  expect(monthTitle(new Date(2027, 2, 15))).toBe("March 2027");
  expect(panelPlacement("end")).toBe("bottom-end");
  expect(panelPlacement("start")).toBe("bottom-start");
});

test("only times to come can be picked", () => {
  expect(isFutureTime(new Date(0))).toBe(false);
  expect(isFutureTime(new Date(Date.now() + 60_000))).toBe(true);
});

test("turns a picked date into an instant", () => {
  expect(instantOf(new Date(5000))).toBe(5000);
  expect(instantOf(null)).toBeNull();
});
