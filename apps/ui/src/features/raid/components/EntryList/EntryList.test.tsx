import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { EntryListView } from "@/features/raid/components/EntryList/EntryList";

describe("EntryListView", () => {
  test("shows nothing while everyone can enter", () => {
    expect(
      renderToStaticMarkup(
        <EntryListView heading='Cannot enter yet · 0' groups={[]} />
      )
    ).toBe("");
  });

  test("names the players on one line for each kind", () => {
    const html = renderToStaticMarkup(
      <EntryListView
        heading='Cannot enter yet · 3'
        groups={[
          {
            label: "Not attuned",
            players: [
              { id: "c1", name: "Mirel", to: null },
              { id: "c2", name: "Nyx", to: null }
            ]
          },
          {
            label: "Not checked yet",
            players: [{ id: "c3", name: "Alder", to: null }]
          }
        ]}
      />
    );

    expect(html).toContain("Cannot enter yet · 3");
    expect(html).toContain("Mirel, Nyx");
    expect(html).toContain("Not checked yet");
    expect(html).toContain("Alder");
  });
});
