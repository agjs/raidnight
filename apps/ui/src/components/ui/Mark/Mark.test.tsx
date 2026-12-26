import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Mark } from "@/components/ui/Mark/Mark";

describe("Mark", () => {
  test("renders the plain mark without a tone", () => {
    expect(renderToStaticMarkup(<Mark>Open</Mark>)).toContain(">Open</span>");
    expect(renderToStaticMarkup(<Mark>Open</Mark>)).toContain("before:bg-warn");
  });

  test("adds the tone's colour to the class", () => {
    expect(renderToStaticMarkup(<Mark tone='g'>You are in</Mark>)).toContain(
      "before:bg-ok"
    );
  });
});
