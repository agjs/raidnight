import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ClassIcon } from "@/components/core/ClassIcon/ClassIcon";
import { classSpritePosition } from "@/components/core/ClassIcon/ClassIcon.utils";

test("the first class sits at the top left of the sheet", () => {
  expect(classSpritePosition("Warrior")).toBe("0% 0%");
});

test("the last class sits at the bottom right", () => {
  expect(classSpritePosition("Druid")).toBe("100% 100%");
});

test("a row starts a new line of the sheet", () => {
  expect(classSpritePosition("Mage")).toBe("0% 100%");
});

test("renders a hidden emblem with its size and position", () => {
  const html = renderToStaticMarkup(<ClassIcon cls='Hunter' size={40} />);

  expect(html).toContain('class="class-icon ');
  expect(html).toContain('aria-hidden="true"');
  expect(html).toContain("width:40px");
  expect(html).toContain("background-position:100% 0%");
});
