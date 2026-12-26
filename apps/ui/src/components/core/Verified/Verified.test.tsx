import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Verified } from "@/components/core/Verified/Verified";

describe("Verified", () => {
  test("is the tick with its explanation and a screen reader label", () => {
    const html = renderToStaticMarkup(<Verified />);

    expect(html).toContain(
      'title="Verified with Battle.net: this character is on the player&#x27;s own account"'
    );
    expect(html).toContain(">Verified</span>");
  });
});
