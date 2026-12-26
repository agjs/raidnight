import { defineConfig } from "@boring-stack-pkg/lint-meta";

// Repo checks for the web app. The agent index (AGENTS.md) and the workflows sit at the repository root and are
// checked there. Tests live next to the code under src/, so logic-has-test applies; there is no database here.
export default defineConfig({
  rules: {
    "agent-index": {
      off: "AGENTS.md is at the repository root; the root meta config checks it."
    }
  }
});
