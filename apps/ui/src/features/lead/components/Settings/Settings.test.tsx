import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsView } from "@/features/lead/components/Settings/Settings";

describe("SettingsView", () => {
  test("renders nothing while the rules are still loading", () => {
    expect(renderToStaticMarkup(<SettingsView view={undefined} />)).toBe("");
  });
});
