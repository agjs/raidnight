import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { WeekStanding } from "@/features/raid/components/WeekStanding/WeekStanding";
import { useStandingClass } from "@/features/raid/components/WeekStanding/WeekStanding.hooks";

describe("useStandingClass", () => {
  test("adds the tone to the calendar's standing class", () => {
    expect(useStandingClass("g").split(" ")).toContain("[&_i]:bg-ok");
    expect(useStandingClass("r").split(" ")).toContain("[&_i]:bg-bad");
    expect(useStandingClass("").split(" ")).toContain("[&_i]:bg-dim");
  });
});

describe("WeekStanding", () => {
  test("shows the dot and the words", () => {
    expect(
      renderToStaticMarkup(
        <WeekStanding standing={{ tone: "r", text: "You are out" }} />
      )
    ).toMatch(
      /^<em class="[^"]*\[&amp;_i\]:bg-bad[^"]*"><i><\/i>You are out<\/em>$/
    );
  });
});
