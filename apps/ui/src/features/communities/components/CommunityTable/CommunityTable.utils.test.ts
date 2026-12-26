import { describe, expect, test } from "bun:test";

import {
  aboutClassOf,
  isEnterKey,
  stopRowClick
} from "@/features/communities/components/CommunityTable/CommunityTable.utils";

describe("stopRowClick", () => {
  test("stops the click from reaching the row", () => {
    let stopped = 0;
    const event = {
      stopPropagation: (): void => {
        stopped += 1;
      }
    };

    stopRowClick(event);

    expect(stopped).toBe(1);
  });
});

describe("aboutClassOf", () => {
  test("classes only a muted description", () => {
    expect(aboutClassOf(true)).toBe("max-w-[520px] line-clamp-1");
    expect(aboutClassOf(false)).toBeUndefined();
  });
});

describe("isEnterKey", () => {
  test("accepts Enter only", () => {
    expect(isEnterKey("Enter")).toBe(true);
    expect(isEnterKey(" ")).toBe(false);
  });
});
