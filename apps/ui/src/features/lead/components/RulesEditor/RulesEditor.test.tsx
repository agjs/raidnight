import { describe, expect, test } from "bun:test";

import { COPY } from "@/features/lead/components/RulesEditor/RulesEditor.constants";
import {
  emptyRulesDoc,
  hasNode,
  isRulesDoc
} from "@/features/lead/components/RulesEditor/RulesEditor.utils";

describe("isRulesDoc", () => {
  test("accepts a document read back from the editor", () => {
    expect(isRulesDoc(emptyRulesDoc())).toBe(true);
  });

  test("rejects anything that is not a document", () => {
    expect(isRulesDoc(null)).toBe(false);
    expect(isRulesDoc("doc")).toBe(false);
    expect(isRulesDoc({ type: "paragraph" })).toBe(false);
  });
});

describe("hasNode", () => {
  test("is false for an empty slot", () => {
    expect(hasNode(null)).toBe(false);
    expect(hasNode(undefined)).toBe(false);
  });

  test("is true when an action is given", () => {
    expect(hasNode("Save")).toBe(true);
  });
});

describe("copy", () => {
  test("names the toolbar", () => {
    expect(COPY.toolbar).toBe("Text tools");
  });
});
