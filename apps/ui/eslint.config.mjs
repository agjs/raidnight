// Full lint policy. `bun run lint` runs Oxlint, then eslint.remainder.config.mjs for the rules Oxlint cannot run.
// Keep the two files in step. Rules are error or off only. No inline eslint-disable.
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
import pluginJs from "@eslint/js";
import pluginJson from "@eslint/json";
import configPrettier from "eslint-config-prettier";
import pluginImport from "eslint-plugin-import";
import pluginJsxA11y from "eslint-plugin-jsx-a11y";
import pluginPromise from "eslint-plugin-promise";
import pluginReact from "eslint-plugin-react";
import pluginReactHooks from "eslint-plugin-react-hooks";
import pluginReactRefresh from "eslint-plugin-react-refresh";
import pluginSonarjs from "eslint-plugin-sonarjs";
import pluginUnicorn from "eslint-plugin-unicorn";
import tseslint from "typescript-eslint";

// There is no i18n catalogue in this app, so no i18n-keys rule runs. Hardcoded
// JSX text is caught by react-component-architecture/no-untranslated-jsx-text.
const CONSOLE_FREE_GLOBALS = {
  window: "readonly",
  document: "readonly",
  navigator: "readonly",
  fetch: "readonly",
  localStorage: "readonly",
  sessionStorage: "readonly",
  ImportMeta: "readonly"
};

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

export default tseslint.config(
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
    files: ["src/**/*.{ts,tsx}", "scripts/**/*.ts", ".storybook/**/*.{ts,tsx}"],
    extends: [
      pluginJs.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      configPrettier
    ],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: 2023,
        sourceType: "module",
        ecmaFeatures: { jsx: true },
        project: "./tsconfig.json",
        tsconfigRootDir: import.meta.dirname
      },
      globals: CONSOLE_FREE_GLOBALS
    },
    settings: {
      react: { version: "19.2" },
      "import/resolver": {
        typescript: { project: "./tsconfig.json" }
      }
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      react: pluginReact,
      "react-hooks": pluginReactHooks,
      "react-refresh": pluginReactRefresh,
      "jsx-a11y": pluginJsxA11y,
      import: pluginImport,
      promise: pluginPromise,
      sonarjs: pluginSonarjs,
      unicorn: pluginUnicorn,
      "code-flow": pluginCodeFlow,
      "comment-hygiene": pluginCommentHygiene,
      "env-access": pluginEnvAccess,
      "eslint-comments": pluginEslintComments,
      "module-boundaries": pluginModuleBoundaries,
      "structured-logging": pluginStructuredLogging,
      "test-conventions": pluginTestConventions,
      "react-component-architecture": pluginRCA,
      "request-security": pluginRequestSecurity,
      "tanstack-query-cache": pluginTanstackQueryCache
    },
    rules: {
      curly: ["error", "all"],
      "nonblock-statement-body-position": ["error", "below"],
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
      "no-restricted-syntax": [
        "error",
        { selector: NOW_SELECTOR, message: NOW_MESSAGE }
      ],
      eqeqeq: ["error", "always", { null: "ignore" }],
      "consistent-return": "error",
      "no-implicit-coercion": [
        "error",
        {
          boolean: true,
          number: true,
          string: true,
          disallowTemplateShorthand: true
        }
      ],
      "default-case": "error",
      "default-case-last": "error",
      "no-useless-concat": "error",
      "prefer-template": "error",
      "no-nested-ternary": "error",
      "no-unneeded-ternary": "error",
      "no-lonely-if": "error",
      "no-useless-rename": "error",
      "object-shorthand": ["error", "always"],
      "prefer-object-spread": "error",
      "no-useless-return": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" }
      ],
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

      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" }
      ],
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/no-unsafe-argument": "error",

      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/require-await": "error",
      "@typescript-eslint/return-await": ["error", "in-try-catch"],

      "@typescript-eslint/strict-boolean-expressions": [
        "error",
        {
          allowNullableObject: true,
          allowString: false,
          allowNumber: false,
          allowNullableBoolean: true
        }
      ],
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/no-unsafe-enum-comparison": "error",
      "@typescript-eslint/prefer-nullish-coalescing": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }
      ],

      "@typescript-eslint/naming-convention": [
        "error",
        { selector: "interface", format: ["PascalCase"], prefix: ["I"] },
        { selector: "typeAlias", format: ["PascalCase"] },
        {
          selector: "variable",
          modifiers: ["const", "global"],
          format: ["UPPER_CASE", "PascalCase", "camelCase"]
        },
        { selector: "function", format: ["camelCase", "PascalCase"] }
      ],

      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "react/jsx-no-bind": [
        "error",
        {
          allowArrowFunctions: false,
          allowBind: false,
          allowFunctions: false,
          ignoreRefs: true,
          ignoreDOMComponents: false
        }
      ],
      "react/jsx-uses-react": "off",
      "react/jsx-uses-vars": "error",
      "react/jsx-key": "error",
      "react/no-array-index-key": "error",
      "react/self-closing-comp": "error",
      "react/jsx-pascal-case": "error",
      "react/no-unknown-property": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "react-refresh/only-export-components": [
        "error",
        { allowConstantExport: true }
      ],

      "jsx-a11y/alt-text": "error",
      "jsx-a11y/anchor-has-content": "error",
      "jsx-a11y/anchor-is-valid": "error",
      "jsx-a11y/aria-props": "error",
      "jsx-a11y/aria-role": "error",
      "jsx-a11y/aria-unsupported-elements": "error",
      "jsx-a11y/click-events-have-key-events": "error",
      "jsx-a11y/heading-has-content": "error",
      "jsx-a11y/img-redundant-alt": "error",
      "jsx-a11y/interactive-supports-focus": "error",
      "jsx-a11y/label-has-associated-control": "error",
      "jsx-a11y/no-noninteractive-element-interactions": "error",
      "jsx-a11y/no-redundant-roles": "error",
      "jsx-a11y/no-static-element-interactions": "error",
      "jsx-a11y/role-has-required-aria-props": "error",
      "jsx-a11y/role-supports-aria-props": "error",

      "import/no-duplicates": "error",
      "import/no-self-import": "error",
      "import/no-cycle": "error",
      "import/no-useless-path-segments": "error",

      "promise/no-return-wrap": "error",
      "promise/param-names": "error",
      "promise/catch-or-return": "error",
      "sonarjs/cognitive-complexity": ["error", 20],
      "sonarjs/no-duplicate-string": "off",
      "unicorn/prefer-node-protocol": "error",
      "unicorn/no-useless-undefined": "off",
      "unicorn/prevent-abbreviations": "off",
      "unicorn/filename-case": [
        "error",
        { cases: { camelCase: true, pascalCase: true, kebabCase: true } }
      ],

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

      "no-console": "error",
      "no-restricted-globals": [
        "error",
        {
          name: "fetch",
          message:
            "Use the typed API client (`@/lib/api/client`) instead of raw fetch."
        }
      ],

      "react-component-architecture/classnames-required": "error",
      "react-component-architecture/classnames-import-name": "error",
      "react-component-architecture/no-dark-mode-classes": "error",
      "react-component-architecture/no-inline-jsx-functions": "error",
      "react-component-architecture/interface-prefix-i": "error",
      "react-component-architecture/package-json-exact-deps": "error",
      "react-component-architecture/forwardref-display-name": "error",
      "react-component-architecture/stories-require-default-export": "error",
      "react-component-architecture/react-import-named": "error",
      "react-component-architecture/index-must-reexport-default": "error",
      "react-component-architecture/component-folder-structure": [
        "error",
        // A story is required per primitive folder (see Stories.test.ts), not per component file.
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
    files: ["src/**/*.tsx"],
    ignores: ["src/**/*.test.tsx", "src/app/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@tanstack/react-query",
              message:
                "Server-state hooks belong in *.queries.ts and are consumed from *.hooks.ts. Components only read the result via props or hooks."
            },
            {
              name: "axios",
              message: "Use @/lib/api/client (typed fetch wrapper) instead."
            }
          ],
          patterns: [
            {
              group: ["**/*.queries", "**/*.store"],
              message:
                "Components must not import queries or stores directly. Compose them in *.hooks.ts and pass values down."
            }
          ]
        }
      ]
    }
  },

  {
    files: ["src/**/*.schemas.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "react",
                "react-*",
                "@tanstack/*",
                "zustand",
                "@/components/*",
                "@/features/*",
                "@/hooks/*",
                "@/lib/api/*"
              ],
              message: "Schema files may only import `zod` and shared types."
            }
          ]
        }
      ]
    }
  },

  {
    files: ["src/**/*.constants.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/*"],
              message:
                "Constants files contain only literal values — no imports."
            }
          ]
        }
      ]
    }
  },

  {
    files: ["src/**/*.queries.ts"],
    plugins: { "tanstack-query-cache": pluginTanstackQueryCache },
    rules: {
      "tanstack-query-cache/prefix-query-key-must-use-set-queries-data":
        "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/components/*", "react-dom"],
              message:
                "Queries are a pure data layer — no JSX, no component imports."
            }
          ]
        }
      ]
    }
  },

  {
    files: ["src/**/*.hooks.ts"],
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
    rules: { "module-boundaries/single-semantic-module": "off" }
  },

  {
    files: ["src/lib/env/**/*.ts"],
    rules: { "env-access/no-direct-process-env": "off" }
  },

  {
    files: ["src/lib/logger/logger.ts", "src/lib/logger/logger.utils.ts"],
    rules: { "no-console": "off" }
  },

  {
    files: ["src/lib/time/**/*.ts"],
    rules: { "no-restricted-syntax": "off" }
  },

  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/lib/time/**/*.ts", "src/lib/api/schema.d.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: NOW_SELECTOR, message: NOW_MESSAGE }
      ]
    }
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
    rules: {
      "module-boundaries/single-semantic-module": "off"
    }
  },

  {
    files: ["src/**/*.test.{ts,tsx}"],
    plugins: {
      "structured-logging": pluginStructuredLogging,
      "@typescript-eslint": tseslint.plugin,
      react: pluginReact,
      sonarjs: pluginSonarjs,
      "module-boundaries": pluginModuleBoundaries,
      "code-flow": pluginCodeFlow
    },
    rules: {
      "structured-logging/require-event-field": "off",
      "structured-logging/mask-pii-fields": "off",
      "structured-logging/typed-event-names": "off",
      "react-hooks/rules-of-hooks": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/consistent-type-assertions": "off", // eslint-meta-allow-assertion-exemption: tests construct partial mocks across the type boundary
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "react/jsx-no-bind": "off",
      "sonarjs/cognitive-complexity": "off",
      "module-boundaries/single-semantic-module": "off",
      "code-flow/no-bare-date-now": "off",
      "no-console": "off"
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
    files: ["src/**/*.{ts,tsx}", "scripts/**/*.ts", ".storybook/**/*.{ts,tsx}"],
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error"
    }
  }
);
