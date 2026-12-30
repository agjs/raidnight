import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import RaidPage from "@/features/raid/components/RaidPage/RaidPage";
import {
  editRoleOf,
  neighbourOf,
  pathOf,
  tabOf
} from "@/features/raid/components/RaidPage/RaidPage.utils";

describe("RaidPage", () => {
  test("renders nothing until the raid is loaded", () => {
    expect(
      renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
          <MemoryRouter>
            <RaidPage />
          </MemoryRouter>
        </QueryClientProvider>
      )
    ).toBe("");
  });

  test("opens attendance only for those who may see it", () => {
    expect(tabOf("attendance", true)).toBe("attendance");
    expect(tabOf("attendance", false)).toBe("lineup");
    expect(tabOf("week", false)).toBe("lineup");
    expect(tabOf(undefined, true)).toBe("lineup");
  });

  test("steps around the raid list and keeps the tab", () => {
    expect(neighbourOf(["a", "b"], "b", -1)).toBe("a");
    expect(pathOf("b", "lineup")).toBe("/raid/b");
    expect(pathOf("b", "loot")).toBe("/raid/b/loot");
  });

  test("lets leaders and helpers edit the line-up", () => {
    expect(editRoleOf("admin")).toBe("leader");
    expect(editRoleOf("helper")).toBe("helper");
    expect(editRoleOf("member")).toBeNull();
  });
});
