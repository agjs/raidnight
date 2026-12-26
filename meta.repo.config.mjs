import { defineConfig } from "@boring-stack-pkg/lint-meta";

// Repository-wide checks, run from the repository root: `node_modules/.bin/lint-meta --config meta.repo.config.mjs`.
// The per-app checks are apps/api/meta.config.mjs and apps/ui/meta.config.mjs.
export default defineConfig({
  rules: {
    "agent-index": { file: "AGENTS.md", lines: 60 },
    "actions-pinned": {},
    "cancel-stated": {},
    "commands-in-ci": { commands: ["bun run --cwd apps/api check", "bun run --cwd apps/ui check", "./check.sh"] },
    "documented-settings": { settings: [], documentation: [] },
    "exact-versions": { files: ["apps/api/package.json", "apps/ui/package.json", "package.json"] },
    "generated-files": { files: {} },
    "helpers-have-one-home": { files: [], helpers: {} },
    "images-pinned": { dockerfiles: ["Dockerfile"] },
    "job-timeouts": {},
    "links-exist": { files: ["README.md", "AGENTS.md", "CONTRIBUTING.md", "docs/**/*.md"], ignore: [] },
    "logic-has-test": { off: "Checked per app (apps/api/meta.config.mjs, apps/ui/meta.config.mjs)." },
    "no-hidden-files": { files: ["apps/api/src", "apps/ui/src"] },
    "no-outside-values-in-scripts": {},
    "no-suppression-comments": { files: ["apps/api/src/**/*.ts", "apps/api/tests/**/*.ts", "apps/ui/src/**/*.ts", "apps/ui/src/**/*.tsx", "apps/addon/**/*.lua"], ignore: [] },
    "one-library-per-job": { groups: [] },
    "one-runtime-version": { dockerfiles: ["Dockerfile"] },
    "runner-pinned": {},
    "skipped-tests-tracked": { files: ["apps/api/tests/**/*.ts", "apps/ui/src/**/*.test.ts"], lines: 0 },
    "workflow-permissions": {},
    "lint-plugins-used": { off: "Checked per app (apps/api/eslint.config.mjs, apps/ui/eslint.config.mjs)." },
    "compiler-settings": { off: "Compiler settings are checked by each app's typecheck." },
  },
});
