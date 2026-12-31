import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RemovedListView } from "@/features/raid/components/RemovedList/RemovedList";

const noop = () => undefined;

describe("RemovedListView", () => {
  test("shows nothing while nobody is removed", () => {
    expect(
      renderToStaticMarkup(<RemovedListView heading='Removed · 0' rows={[]} />)
    ).toBe("");
  });

  test("lists each removed player with the reason and the way back in", () => {
    const html = renderToStaticMarkup(
      <RemovedListView
        heading='Removed · 1'
        rows={[
          {
            id: "c1",
            to: null,
            name: "Quill",
            cls: "Warlock",
            line: "Removed by Vexa · Too many healers",
            onAddBack: noop
          }
        ]}
      />
    );

    expect(html).toContain("Removed · 1");
    expect(html).toContain("Quill");
    expect(html).toContain("Removed by Vexa · Too many healers");
    expect(html).toContain("Add back to the raid</button>");
  });
});
