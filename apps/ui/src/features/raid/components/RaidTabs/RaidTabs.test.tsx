import type { ReactNode } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

import RaidTabs from "@/features/raid/components/RaidTabs/RaidTabs";

/** The markup without class names: these tests are about what is shown, not how it is styled. */
function renderToStaticMarkup(node: ReactNode): string {
  return renderMarkup(node).replace(/ class="[^"]*"/g, "");
}

const noop = () => undefined;

describe("RaidTabs", () => {
  test("selects the open tab and counts the reserves", () => {
    const html = renderToStaticMarkup(
      <RaidTabs
        label='Raid sections'
        tab='loot'
        picks={1}
        limit={2}
        hasRecord={false}
        hasAttendance={false}
        onSelect={noop}
      />
    ).replaceAll("<!-- -->", "");

    expect(html).toContain('aria-selected="true"');
    expect(html).toContain("<span>1 of 2</span>");
    expect(html).not.toContain("Attendance");
    expect(html).not.toContain("Record");
  });

  test("offers the record once the raid has one", () => {
    const html = renderToStaticMarkup(
      <RaidTabs
        label='Raid sections'
        tab='record'
        picks={0}
        limit={2}
        hasRecord
        hasAttendance={false}
        onSelect={noop}
      />
    );

    expect(html).toContain("Record");
    expect(html).not.toContain("Attendance");
  });
});
