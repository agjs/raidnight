import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import LootNav from "@/features/raid/components/LootNav/LootNav";

const noop = () => undefined;

describe("LootNav", () => {
  test("marks the chosen filter and shows each count", () => {
    const html = renderToStaticMarkup(
      <LootNav
        picked='1 of 2'
        filterItems={[
          {
            key: "bis",
            label: "Best in slot",
            icon: "crown",
            count: 3,
            isOn: true,
            onSelect: noop
          }
        ]}
        kindItems={[
          {
            key: "all",
            label: "All",
            icon: "grid",
            count: 9,
            isOn: false,
            onSelect: noop
          }
        ]}
      />
    );

    expect(html).toContain("[&amp;_.ico]:bg-brass");
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html).toMatch(
      /<button type="button" class="[^"]*\[&amp;_\.ico\]:bg-brass[^"]*" aria-pressed="true">/
    );
    expect(html).toContain("<span>Best in slot</span><i>3</i>");
    expect(html).toMatch(
      /<button type="button" class="(?![^"]*\[&amp;_\.ico\]:bg-brass)[^"]*" aria-pressed="false">/
    );
    expect(html).toContain('aria-label="Kind of item"');
  });
});
