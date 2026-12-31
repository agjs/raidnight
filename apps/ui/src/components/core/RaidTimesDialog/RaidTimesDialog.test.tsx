import { describe, expect, test } from "bun:test";

import { COPY } from "@/components/core/RaidTimesDialog/RaidTimesDialog.constants";
import { useRaidTimesTitleId } from "@/components/core/RaidTimesDialog/RaidTimesDialog.hooks";

describe("RaidTimesDialog", () => {
  test("is named by its heading", () => {
    expect(useRaidTimesTitleId()).toBe("times-title");
    expect(COPY.title).toBe("My availability");
  });
});
