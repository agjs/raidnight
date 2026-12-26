import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { OrganizeReady } from "@/features/lead/components/OrganizeReady/OrganizeReady";

describe("OrganizeReady", () => {
  test("shows the step and no rows while nobody is signed up", () => {
    const html = renderToStaticMarkup(
      <OrganizeReady
        view={{
          state: [{ text: "Nobody yet", isBold: false }],
          how: null,
          rows: [],
          hasRows: false
        }}
      />
    );

    expect(html).toContain("Nobody yet");
    expect(html).not.toContain("min-w-0 flex-1 text-[13.5px]");
  });
});
