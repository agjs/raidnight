// Staged files only, run from the repository root by .husky/pre-commit. Each command changes into its app, so the
// same configs as the gates apply: Oxlint, the ESLint remainder, then Prettier. lint-staged starts no shell, so `sh -c`.
// A commit that touches only files Oxlint ignores (the generated API types) has nothing to lint, which is no error.
import { relative, resolve } from "node:path";

const ROOT = import.meta.dirname;

function inside(app, files) {
  const base = resolve(ROOT, "apps", app);

  return files.map((file) => `'${relative(base, file)}'`).join(" ");
}

function appCommands(app, files) {
  const list = inside(app, files);

  return [
    `sh -c "cd apps/${app} && bunx oxlint --no-error-on-unmatched-pattern --type-aware ${list}"`,
    `sh -c "cd apps/${app} && bunx eslint -c eslint.remainder.config.mjs ${list}"`,
    `sh -c "cd apps/${app} && bunx prettier --check ${list}"`,
  ];
}

export default {
  "apps/api/**/*.ts": (files) => appCommands("api", files),
  "apps/ui/**/*.{ts,tsx,mjs,json}": (files) => appCommands("ui", files),
  "apps/addon/**/*.lua": () => ["sh apps/addon/check.sh"],
};
