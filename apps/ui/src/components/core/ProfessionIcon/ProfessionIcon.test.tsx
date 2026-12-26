import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ProfessionIcon } from "@/components/core/ProfessionIcon/ProfessionIcon";
import { professionSlot } from "@/components/core/ProfessionIcon/ProfessionIcon.utils";

describe("professionSlot", () => {
  test("finds a profession's place on the sheet", () => {
    expect(professionSlot("Alchemy")).toBe(0);
    expect(professionSlot("Fishing")).toBe(12);
  });

  test("shows the first picture for a name the sheet does not have", () => {
    expect(professionSlot("Archaeology")).toBe(0);
  });
});

describe("ProfessionIcon", () => {
  test("places the picture at its slot and gives it the size", () => {
    const html = renderToStaticMarkup(
      <ProfessionIcon name='Mining' size={24} />
    );

    expect(html).toContain("bg-[url(/profession-icons.png)]");
    expect(html).toContain("width:24px;height:24px");
  });
});
