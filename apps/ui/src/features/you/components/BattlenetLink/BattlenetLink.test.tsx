import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { BattlenetLink } from "@/features/you/components/BattlenetLink/BattlenetLink";
import { COPY } from "@/features/you/components/BattlenetLink/BattlenetLink.constants";

describe("BattlenetLink", () => {
  test("offers to verify while no character is verified", () => {
    const html = renderToStaticMarkup(
      <BattlenetLink allVerified={false} any={false} />
    );

    expect(html).toContain(COPY.verify);
    expect(html).not.toContain('aria-busy="true"');
  });

  test("offers to check again once a character is verified", () => {
    const html = renderToStaticMarkup(<BattlenetLink allVerified any />);

    expect(html).toContain(COPY.checkAgain);
  });
});
