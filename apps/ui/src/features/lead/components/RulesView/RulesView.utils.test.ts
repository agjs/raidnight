import { describe, expect, test } from "bun:test";

import {
  keyedNodes,
  ruleNodeKey
} from "@/features/lead/components/RulesView/RulesView.utils";

describe("rulesView utils", () => {
  test("keys a node by its content", () => {
    expect(ruleNodeKey({ type: "paragraph" })).toBe('{"type":"paragraph"}');
  });

  test("keeps twin siblings apart", () => {
    expect(keyedNodes(["a", "b", "a"])).toEqual([
      { key: '"a"#0', node: "a" },
      { key: '"b"#0', node: "b" },
      { key: '"a"#1', node: "a" }
    ]);
    expect(keyedNodes([])).toEqual([]);
  });
});
