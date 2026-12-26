import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LeaveCommunityView } from "@/features/you/components/LeaveCommunity/LeaveCommunity";
import { COPY } from "@/features/you/components/LeaveCommunity/LeaveCommunity.constants";

describe("LeaveCommunityView", () => {
  test("asks before leaving and offers to stay", () => {
    const html = renderToStaticMarkup(
      <LeaveCommunityView
        view={{
          title: "Leave Forever?",
          isPending: false,
          onLeave: () => undefined,
          onClose: () => undefined
        }}
      />
    );

    expect(html).toContain("Leave Forever?");
    expect(html).toContain(COPY.leaveButton);
    expect(html).toContain(COPY.stay);
  });
});
