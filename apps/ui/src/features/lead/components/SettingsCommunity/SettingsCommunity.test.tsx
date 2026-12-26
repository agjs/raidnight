import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsCommunityView } from "@/features/lead/components/SettingsCommunity/SettingsCommunity";

describe("SettingsCommunityView", () => {
  test("renders nothing until the community page has loaded", () => {
    expect(
      renderToStaticMarkup(<SettingsCommunityView view={undefined} />)
    ).toBe("");
  });
});
