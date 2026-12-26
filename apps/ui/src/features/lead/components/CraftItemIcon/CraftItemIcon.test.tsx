import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CraftItemIconView } from "@/features/lead/components/CraftItemIcon/CraftItemIcon";
import {
  emptyStyleOf,
  fallbackNameOf
} from "@/features/lead/components/CraftItemIcon/CraftItemIcon.utils";

describe("CraftItemIconView", () => {
  test("draws an empty square sized to the item when nothing can stand in", () => {
    const html = renderToStaticMarkup(
      <CraftItemIconView
        view={{
          icon: null,
          size: 28,
          fallbackName: null,
          emptyStyle: emptyStyleOf(28)
        }}
      />
    );

    expect(html).toMatch(
      /<span class="[^"]*"[^>]*style="width:28px;height:28px"><\/span>/
    );
  });
});

describe("CraftItemIcon helpers", () => {
  test("uses the item's own profession first, then the group's", () => {
    expect(fallbackNameOf("Alchemy", "Cooking")).toBe("Alchemy");
    expect(fallbackNameOf(null, "Cooking")).toBe("Cooking");
    expect(fallbackNameOf(null, undefined)).toBeNull();
  });
});
