import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { OrganizeSection } from "@/features/lead/components/OrganizeSection/OrganizeSection";
import { useOrganizeSection } from "@/features/lead/components/OrganizeSection/OrganizeSection.hooks";

describe("useOrganizeSection", () => {
  test("keys each part of the state once", () => {
    const view = useOrganizeSection({
      n: 1,
      title: "When",
      how: null,
      state: [
        { text: "Set", isBold: true },
        { text: " later", isBold: false }
      ]
    });

    expect(view.parts.map((part) => part.part.text)).toEqual(["Set", " later"]);
  });
});

describe("OrganizeSection", () => {
  test("shows the number, title, state and how it works", () => {
    const html = renderToStaticMarkup(
      <OrganizeSection
        n={2}
        title='Who is coming'
        how='Players answer in Discord.'
        state={[{ text: "3 answered", isBold: true }]}
      />
    );

    expect(html).toContain("Who is coming");
    expect(html).toContain("<b>3 answered</b>");
    expect(html).toContain("Players answer in Discord.");
  });
});
