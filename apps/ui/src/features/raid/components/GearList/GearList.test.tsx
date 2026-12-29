import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { GearListView } from "@/features/raid/components/GearList/GearList";

const noop = () => undefined;

describe("GearListView", () => {
  test("shows nothing while nobody is under the bar", () => {
    expect(
      renderToStaticMarkup(
        <GearListView heading='Under the gear bar · 0' rows={[]} />
      )
    ).toBe("");
  });

  test("a player who asked can be let in; one who is signed up can be removed", () => {
    const html = renderToStaticMarkup(
      <GearListView
        heading='Under the gear bar · 2'
        rows={[
          {
            id: "c1",
            to: null,
            name: "Mirel",
            cls: "Rogue",
            line: "Gear score 762 · asked to join",
            isSignedUp: false,
            onLetIn: noop,
            onRemove: noop
          },
          {
            id: "c2",
            to: null,
            name: "Nyx",
            cls: "Warrior",
            line: "Gear score 757 · signed up",
            isSignedUp: true,
            onLetIn: noop,
            onRemove: noop
          }
        ]}
      />
    );

    expect(html).toContain("Under the gear bar · 2");
    expect(html).toContain("Gear score 762 · asked to join");
    expect(html).toContain("Let them in anyway</button>");
    expect(html).toContain("Gear score 757 · signed up");
    expect(html).toContain("Remove from raid</button>");
    expect(html.match(/Let them in anyway/g)?.length).toBe(1);
  });
});
