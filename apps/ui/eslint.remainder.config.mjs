// Runs after Oxlint (.oxlintrc.json) in `bun run lint`. It holds the rules Oxlint cannot run: the custom
// @boring-stack-pkg plugins, JSON and JSONC linting, react-refresh, sonarjs, eslint-comments, and the core rules
// Oxlint reports differently here. The full policy is eslint.config.mjs; change a rule in both files.
import pluginCodeFlow from "@boring-stack-pkg/eslint-plugin-code-flow";
import pluginCommentHygiene from "@boring-stack-pkg/eslint-plugin-comment-hygiene";
import pluginEnvAccess from "@boring-stack-pkg/eslint-plugin-env-access";
import pluginModuleBoundaries from "@boring-stack-pkg/eslint-plugin-module-boundaries";
import pluginRCA from "@boring-stack-pkg/eslint-plugin-react-component-architecture";
import pluginRequestSecurity from "@boring-stack-pkg/eslint-plugin-request-security";
import pluginStructuredLogging from "@boring-stack-pkg/eslint-plugin-structured-logging";
import pluginTanstackQueryCache from "@boring-stack-pkg/eslint-plugin-tanstack-query-cache";
import pluginTestConventions from "@boring-stack-pkg/eslint-plugin-test-conventions";
import pluginEslintComments from "@eslint-community/eslint-plugin-eslint-comments";
import pluginJson from "@eslint/json";
import pluginReact from "eslint-plugin-react";
import pluginReactRefresh from "eslint-plugin-react-refresh";
import pluginSonarjs from "eslint-plugin-sonarjs";
import tseslint from "typescript-eslint";

const NOW_SELECTOR =
  "CallExpression[callee.type='MemberExpression'][callee.property.name='toISOString'][callee.object.type='NewExpression'][callee.object.callee.name='Date'][callee.object.arguments.length=0]";
const NOW_MESSAGE =
  "Use now() from @/lib/time/now instead of new Date().toISOString().";

// Raw controls live only in src/components/ui; everywhere else uses the primitives built on them.
const RAW_CONTROL_SELECTOR =
  "JSXOpeningElement[name.type='JSXIdentifier'][name.name=/^(button|input|textarea|select|table|thead|tbody|tr|th|td|label)$/]";
const RAW_CONTROL_MESSAGE =
  "Use the primitive from @/components/ui (Button, Input, Textarea, Field, Label, Table...) instead of a raw element.";
// The closed primitives: their looks are a finite set of variants, so nothing restyles them from a call site.
const CLOSED_PRIMITIVE_SELECTOR =
  "JSXOpeningElement[name.name=/^(Button|LinkButton|NavButton|Tabs|Tab|TabLink|TabCount|Seg|SegButton|Chip|Row|RowLink|RowBox|RowText|RowName|RowMeta|Tile|TileBox|TileImage|Field|FieldGroup|FieldHint|Label|Input|Textarea|Search|SearchInput|SelectTrigger|SelectMenu|SelectOption|Switch|Card|Cap|Sub|SectionTitle|SectionCount|Toolbar|ToolbarTools|Cluster|Menu|Table|TableHead|TableBody|TableRow|TableHeaderCell|TableCell|TableNote|SetRow|SetRowLabel|SetText|SetName|SetHint|Who|WhoName|WhoLine|Icon|RoleIcon|Empty|Frame|Dialog|DrawerHead|DrawerFoot)$/] > JSXAttribute[name.name=/^(className|style)$/]";
const CLOSED_PRIMITIVE_MESSAGE =
  "This primitive takes no className or style: pick a variant or size, and let the parent place it.";
// A primitive's class helpers stay inside src/components/ui: outside it a look is a component with a variant.
const VARIANTS_IMPORT_SELECTOR =
  "ImportDeclaration[source.value=/components\\/ui\\//] > ImportSpecifier[imported.name=/Variants$/]";
const VARIANTS_IMPORT_MESSAGE =
  "Use the primitive itself (LinkButton, RowLink, Card, Toolbar...) with a variant: a *Variants class helper is not imported outside src/components/ui.";
const TS_FILES = [
  "src/**/*.{ts,tsx}",
  "scripts/**/*.ts",
  ".storybook/**/*.{ts,tsx}"
];

export default [
  {
    ignores: [
      "dist",
      "storybook-static",
      "node_modules",
      "coverage",
      ".eslintcache",
      "src/lib/api/schema.d.ts",
      "**/*.d.ts",
      "*.config.{js,mjs,cjs}",
      "vite.config.ts",
      "bun.lock"
    ]
  },

  {
    files: ["**/*.json"],
    ignores: ["node_modules/**", "dist/**", "coverage/**", "package-lock.json"],
    language: "json/json",
    plugins: { json: pluginJson },
    rules: {
      "json/no-duplicate-keys": "error",
      "json/no-empty-keys": "error",
      "json/no-unsafe-values": "error",
      "json/no-unnormalized-keys": "error",
      "json/top-level-interop": "error"
    }
  },

  {
    files: ["tsconfig.json", "tsconfig.*.json", "**/*.jsonc"],
    language: "json/jsonc",
    plugins: { json: pluginJson },
    rules: {
      "json/no-duplicate-keys": "error",
      "json/no-empty-keys": "error"
    }
  },

  {
    files: TS_FILES,
    languageOptions: {
      parser: tseslint.parser,
      sourceType: "module",
      parserOptions: {
        project: "./tsconfig.json",
        tsconfigRootDir: import.meta.dirname
      }
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      "code-flow": pluginCodeFlow,
      "comment-hygiene": pluginCommentHygiene,
      "eslint-comments": pluginEslintComments,
      react: pluginReact,
      "react-refresh": pluginReactRefresh,
      sonarjs: pluginSonarjs,
      "structured-logging": pluginStructuredLogging,
      "env-access": pluginEnvAccess,
      "module-boundaries": pluginModuleBoundaries,
      "test-conventions": pluginTestConventions,
      "react-component-architecture": pluginRCA,
      "request-security": pluginRequestSecurity,
      "tanstack-query-cache": pluginTanstackQueryCache
    },
    rules: {
      "nonblock-statement-body-position": ["error", "below"],
      "no-restricted-globals": [
        "error",
        {
          name: "fetch",
          message:
            "Use the typed API client (`@/lib/api/client`) instead of raw fetch."
        }
      ],
      "no-restricted-syntax": [
        "error",
        { selector: NOW_SELECTOR, message: NOW_MESSAGE }
      ],
      "code-flow/prefer-early-return": "error",
      "code-flow/no-template-trim-empty-ternary": "error",
      "request-security/external-call-needs-timeout": "error",
      "request-security/no-account-from-request": "error",
      "request-security/no-rate-limit-key-from-header": "error",
      "request-security/no-unsafe-csv": "error",
      "request-security/no-unsafe-sql": "error",
      "request-security/no-unsafe-url": "error",
      "request-security/no-unverified-jwt-decode": "error",
      "request-security/request-spread-first": "error",
      "tanstack-query-cache/prefix-query-key-must-use-set-queries-data":
        "error",
      "code-flow/no-bare-date-now": [
        "error",
        { allowedPaths: ["src/lib/time/"] }
      ],
      "comment-hygiene/no-historical-comments": "error",
      "comment-hygiene/no-narration-comments": "error",
      "comment-hygiene/no-pr-reference-comments": "error",
      "eslint-comments/no-use": ["error", { allow: [] }],
      "multiline-comment-style": ["error", "starred-block"],
      "consistent-return": "error",
      "padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "import", next: "*" },
        { blankLine: "any", prev: "import", next: "import" },
        { blankLine: "always", prev: "*", next: "return" },
        { blankLine: "always", prev: "*", next: "throw" },
        { blankLine: "always", prev: ["const", "let", "var"], next: "*" },
        {
          blankLine: "any",
          prev: ["const", "let", "var"],
          next: ["const", "let", "var"]
        },
        { blankLine: "always", prev: "block-like", next: "*" },
        { blankLine: "always", prev: "*", next: "block-like" }
      ],
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" }
      ],
      "@typescript-eslint/no-meaningless-void-operator": "error",
      "@typescript-eslint/no-unsafe-class-instance-assignment": "error",
      "@typescript-eslint/no-unused-expressions": "error",
      "react-refresh/only-export-components": [
        "error",
        { allowConstantExport: true }
      ],
      "react/jsx-uses-vars": "error",
      "sonarjs/cognitive-complexity": ["error", 20],
      "structured-logging/require-event-field": "error",
      "structured-logging/mask-pii-fields": "error",
      "structured-logging/no-error-stringify": "error",
      "structured-logging/typed-event-names": [
        "error",
        {
          eventNamesModule: "src/lib/logger/logger.events.ts",
          eventNamesExport: "LOG_EVENTS"
        }
      ],
      "env-access/no-direct-process-env": "error",
      "env-access/env-var-must-have-schema-entry": "error",
      "env-access/no-process-exit": "error",
      "module-boundaries/single-semantic-module": [
        "error",
        { allow: [], ignorePrivateDeclarations: true }
      ],
      "test-conventions/no-focused-tests": "error",
      "test-conventions/no-direct-db-in-tests": "error",
      "react-component-architecture/classnames-required": "error",
      "react-component-architecture/classnames-import-name": "error",
      "react-component-architecture/no-dark-mode-classes": "error",
      "react-component-architecture/no-inline-jsx-functions": "error",
      "react-component-architecture/interface-prefix-i": "error",
      "react-component-architecture/package-json-exact-deps": "error",
      "react-component-architecture/forwardref-display-name": "error",
      "react-component-architecture/react-import-named": "error",
      "react-component-architecture/index-must-reexport-default": "error",
      "react-component-architecture/component-folder-structure": [
        "error",
        {
          requiredSiblings: [
            "<Name>.hooks.ts",
            "<Name>.types.ts",
            "<Name>.test.tsx",
            "index.ts"
          ]
        }
      ],
      "react-component-architecture/no-state-in-component-body": "error",
      "react-component-architecture/no-jsx-computation": "error",
      "react-component-architecture/props-must-be-visual": "error",
      "react-component-architecture/no-untranslated-jsx-text": "error",
      "react-component-architecture/query-keys-must-be-constant": "error",
      "react-component-architecture/max-hooks-per-file": [
        "error",
        { threshold: 4 }
      ],
      "react-component-architecture/no-cross-feature-imports": [
        "error",
        { allowSiblingTypes: true, allowList: [] }
      ]
    }
  },

  {
    files: [
      "src/app/**/*.tsx",
      "src/components/global/**/*.tsx",
      "src/lib/**/*.tsx"
    ],
    rules: {
      "react-component-architecture/component-folder-structure": "off",
      "react-component-architecture/no-state-in-component-body": "off",
      "module-boundaries/single-semantic-module": "off"
    }
  },

  {
    files: ["src/**/*.queries.ts"],
    plugins: { "tanstack-query-cache": pluginTanstackQueryCache },
    rules: {
      "tanstack-query-cache/prefix-query-key-must-use-set-queries-data": "error"
    }
  },

  {
    files: ["src/**/*.hooks.ts"],
    plugins: { "module-boundaries": pluginModuleBoundaries },
    rules: {
      "module-boundaries/single-semantic-module": [
        "error",
        {
          allow: [
            ["type", "hook"],
            ["function", "hook"],
            ["type", "function", "hook"]
          ]
        }
      ]
    }
  },

  {
    files: ["src/**/*.store.ts"],
    plugins: { "module-boundaries": pluginModuleBoundaries },
    rules: { "module-boundaries/single-semantic-module": "off" }
  },

  {
    files: ["src/lib/env/**/*.ts"],
    plugins: { "env-access": pluginEnvAccess },
    rules: { "env-access/no-direct-process-env": "off" }
  },

  {
    files: ["src/**/*.tsx"],
    ignores: ["src/components/ui/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: NOW_SELECTOR, message: NOW_MESSAGE },
        { selector: RAW_CONTROL_SELECTOR, message: RAW_CONTROL_MESSAGE },
        {
          selector: CLOSED_PRIMITIVE_SELECTOR,
          message: CLOSED_PRIMITIVE_MESSAGE
        },
        {
          selector: VARIANTS_IMPORT_SELECTOR,
          message: VARIANTS_IMPORT_MESSAGE
        }
      ]
    }
  },

  {
    files: ["src/**/*.ts"],
    ignores: ["src/components/ui/**", "src/lib/time/**/*.ts", "**/*.d.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: NOW_SELECTOR, message: NOW_MESSAGE },
        {
          selector: VARIANTS_IMPORT_SELECTOR,
          message: VARIANTS_IMPORT_MESSAGE
        }
      ]
    }
  },

  {
    files: ["src/components/ui/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: NOW_SELECTOR, message: NOW_MESSAGE },
        {
          selector: CLOSED_PRIMITIVE_SELECTOR,
          message: CLOSED_PRIMITIVE_MESSAGE
        }
      ]
    }
  },

  // A story shows the primitives the way a screen uses them, so the screens' rules hold in it although it sits in
  // src/components/ui: no raw control, no restyled primitive.
  {
    files: ["src/components/ui/**/*.stories.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: NOW_SELECTOR, message: NOW_MESSAGE },
        { selector: RAW_CONTROL_SELECTOR, message: RAW_CONTROL_MESSAGE },
        {
          selector: CLOSED_PRIMITIVE_SELECTOR,
          message: CLOSED_PRIMITIVE_MESSAGE
        },
        {
          selector: VARIANTS_IMPORT_SELECTOR,
          message: VARIANTS_IMPORT_MESSAGE
        }
      ]
    }
  },

  // Storybook's file shape is a `meta` constant, the story objects and the small components they render, in one
  // file. Splitting them would fight the tool, so the one-kind-per-module rule is off for stories and its config.
  {
    files: ["src/**/*.stories.tsx", ".storybook/**/*.{ts,tsx}"],
    plugins: { "module-boundaries": pluginModuleBoundaries },
    rules: {
      "module-boundaries/single-semantic-module": "off"
    }
  },

  {
    files: ["src/lib/time/**/*.ts"],
    rules: { "no-restricted-syntax": "off" }
  },

  {
    files: ["src/**/*.test.{ts,tsx}"],
    plugins: {
      "structured-logging": pluginStructuredLogging,
      "module-boundaries": pluginModuleBoundaries,
      "code-flow": pluginCodeFlow
    },
    rules: {
      "structured-logging/require-event-field": "off",
      "structured-logging/mask-pii-fields": "off",
      "structured-logging/typed-event-names": "off",
      "@typescript-eslint/consistent-type-assertions": "off", // eslint-meta-allow-assertion-exemption: tests construct partial mocks across the type boundary
      "sonarjs/cognitive-complexity": "off",
      "module-boundaries/single-semantic-module": "off",
      "code-flow/no-bare-date-now": "off"
    }
  },

  {
    files: ["scripts/**/*.ts"],
    plugins: {
      "structured-logging": pluginStructuredLogging,
      "env-access": pluginEnvAccess,
      "module-boundaries": pluginModuleBoundaries
    },
    rules: {
      "structured-logging/require-event-field": "off",
      "structured-logging/typed-event-names": "off",
      "env-access/no-direct-process-env": "off",
      "no-restricted-globals": "off",
      "module-boundaries/single-semantic-module": "off"
    }
  },
  {
    files: TS_FILES,
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error"
    }
  }
];
