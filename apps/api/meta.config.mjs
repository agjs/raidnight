import { defineConfig } from "@boring-stack-pkg/lint-meta";

// Repo checks for the server. The agent index (AGENTS.md) sits at the repository root, so it is checked there.
// Tests mirror the source tree under tests/ (test-conventions/test-file-mirrors-source enforces the mapping), not
// next to each file, so logic-has-test cannot see them.
export default defineConfig({
  rules: {
    "agent-index": { off: "AGENTS.md is at the repository root; the root meta config checks it." },
    "documented-settings": {
      settings: [{ file: "src/config/env/schema.ts", pattern: "^  ([A-Z_]+):" }],
      documentation: ["../../.env.example"],
    },
    "logic-has-test": {
      off: "Tests mirror src/ under tests/; test-conventions/test-file-mirrors-source enforces the mapping.",
    },
  },
});
