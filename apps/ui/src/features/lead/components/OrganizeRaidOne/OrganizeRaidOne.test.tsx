import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { OrganizeRaidOneView } from "@/features/lead/components/OrganizeRaidOne/OrganizeRaidOne";

describe("OrganizeRaidOneView", () => {
  test("renders nothing when no raid is chosen", () => {
    expect(renderToStaticMarkup(<OrganizeRaidOneView view={null} />)).toBe("");
  });
});
