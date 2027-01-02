import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CommunityRaids } from "@/features/communities/components/CommunityRaids/CommunityRaids";

test("a full raid says so, and a community without raids says that", () => {
  const full = renderToStaticMarkup(
    <CommunityRaids
      upcoming={[
        {
          name: "Hyjal Summit",
          startsAt: "2027-01-05T12:00:00.000Z",
          needed: []
        }
      ]}
      recent={[]}
    />
  );

  expect(full).toContain("Full");
  expect(full).toContain("No raid has been played yet.");
});
