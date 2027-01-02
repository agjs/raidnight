import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CommunityWanted } from "@/features/communities/components/CommunityWanted/CommunityWanted";

test("a community that looks for nobody in particular has no such section", () => {
  expect(renderToStaticMarkup(<CommunityWanted recruiting={[]} />)).toBe("");
});

test("only the lists with someone in them are shown", () => {
  const html = renderToStaticMarkup(
    <CommunityWanted
      recruiting={[{ cls: "Druid", group: "tank", level: "wanted" }]}
    />
  );

  expect(html).toContain("Most wanted");
  expect(html).toContain("Druid");
  expect(html).not.toContain("Also welcome");
});
