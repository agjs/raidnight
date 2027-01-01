import { expect, test } from "bun:test";

import { COMMUNITY_PAGE_COPY } from "@/features/communities/components/CommunityPage/CommunityPage.constants";

test("the large button asks to play, not to fill in a form", () => {
  expect(COMMUNITY_PAGE_COPY.apply).toBe("Apply to play with us");
});
