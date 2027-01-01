import { describe, expect, test } from "bun:test";

import { toJoinRequests } from "@/features/lead/Lead.roster.utils";

const request = {
  id: "r1",
  userId: "u1",
  name: "quill",
  realName: null,
  message: "Holy priest, Tuesdays",
  messageDoc: null,
  groups: [],
  weekdays: [],
  characterId: null,
  createdAt: "2026-12-01T18:00:00.000Z"
};

describe("toJoinRequests", () => {
  test("names each character's class the way the web does", () => {
    expect(
      toJoinRequests([
        {
          ...request,
          characters: [
            { id: "c1", firstName: "Quill", cls: "priest", spec: "holy" }
          ]
        }
      ])
    ).toEqual([
      {
        ...request,
        characters: [
          { id: "c1", firstName: "Quill", cls: "Priest", spec: "holy" }
        ]
      }
    ]);
  });

  test("refuses a class the web does not know", () => {
    expect(() =>
      toJoinRequests([
        {
          ...request,
          characters: [
            { id: "c1", firstName: "Quill", cls: "bard", spec: "lute" }
          ]
        }
      ])
    ).toThrow();
  });
});
