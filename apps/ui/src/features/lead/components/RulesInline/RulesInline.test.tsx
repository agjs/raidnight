import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RulesInline } from "@/features/lead/components/RulesInline/RulesInline";

describe("RulesInline", () => {
  test("draws a line break", () => {
    expect(
      renderToStaticMarkup(<RulesInline inline={{ type: "hardBreak" }} />)
    ).toBe("<br/>");
  });

  test("draws plain text in a span", () => {
    expect(
      renderToStaticMarkup(
        <RulesInline inline={{ type: "text", text: "Be on time" }} />
      )
    ).toBe("<span>Be on time</span>");
  });
});
