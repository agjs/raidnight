import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { DateTimeField } from "@/components/ui/DateTimeFields/DateTimeFields";
import {
  instantOf,
  isFutureTime,
  monthTitle,
  panelPlacement,
  triggerClass,
  triggerText,
  triggerTextClass
} from "@/components/ui/DateTimeFields/DateTimeFields.utils";

const noop = (): void => undefined;

test("only the form's field changes while nothing is picked", () => {
  expect(triggerClass("button", undefined)).toBe(
    triggerClass("button", "Mon 1 Jan")
  );
  expect(triggerClass("field", "")).toContain("pt-7");
  expect(triggerClass("field", "Mon 1 Jan")).not.toContain("pt-7");
});

test("the field's text is muted until a date is picked", () => {
  expect(triggerTextClass(undefined)).toBe("text-muted");
  expect(triggerTextClass("")).toBe("text-muted");
  expect(triggerTextClass("Mon 1 Jan")).toBeUndefined();
});

test("the trigger shows the placeholder when nothing is picked", () => {
  expect(triggerText(undefined)).toBe("Pick a date and time");
  expect(triggerText("Mon 1 Jan")).toBe("Mon 1 Jan");
});

test("the heading names the month and year in English", () => {
  expect(monthTitle(new Date(2027, 2, 1))).toBe("March 2027");
});

test("a time in the past cannot be picked", () => {
  expect(isFutureTime(new Date(Date.now() - 60_000))).toBe(false);
  expect(isFutureTime(new Date(Date.now() + 60_000))).toBe(true);
});

test("the panel opens under the field, and the value is an instant or null", () => {
  expect(panelPlacement("end")).toBe("bottom-end");
  expect(panelPlacement("start")).toBe("bottom-start");
  expect(instantOf(null)).toBeNull();
  expect(instantOf(new Date(1000))).toBe(1000);
});

test("renders the field with its trigger", () => {
  const html = renderToStaticMarkup(
    <DateTimeField value={null} onChange={noop} />
  );

  expect(html).toContain('<span class="relative block ');
  expect(html).toContain(
    '<span class="text-muted">Pick a date and time</span>'
  );
  expect(html).toContain('aria-label="Date and time"');
  expect(html).toContain("Pick a date and time");
});
