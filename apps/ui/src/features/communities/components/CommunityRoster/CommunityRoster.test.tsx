import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CommunityRoster } from "@/features/communities/components/CommunityRoster/CommunityRoster";

test("each role shows its classes, or that nobody plays it yet", () => {
  const html = renderToStaticMarkup(
    <CommunityRoster roster={[{ cls: "Mage", group: "damage", players: 4 }]} />
  );

  expect(html).toContain("Mage");
  expect(html.split("Nobody yet.")).toHaveLength(3);
});
