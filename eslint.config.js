import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist", "node_modules", "storybook-static"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    files: ["vite.config.ts", "vitest.config.ts", "playwright.config.ts", "e2e/**/*.ts", ".storybook/**/*.ts"],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: [
      "src/server/**/*.ts",
      "src/lib/aws/dynamodb.ts",
      "src/features/dashboard/services/dashboard.server.ts",
    ],
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "src/server/**",
      "src/lib/aws/dynamodb.ts",
      "src/features/dashboard/services/dashboard.server.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/lib/aws/dynamodb",
                "**/lib/aws/dynamodb.ts",
                "**/dashboard.server",
                "**/dashboard.server.ts",
                "**/*.server",
                "**/*.server.ts",
              ],
              message: "Server-only modules must not be imported by client code.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "**/*.stories.tsx",
      "**/*.test.tsx",
      "src/features/**/hooks/**",
      "src/features/**/services/**",
      "src/features/**/schemas/**",
      "src/features/**/utils/**",
      "src/features/**/index.ts",
      "src/providers/**",
    ],
    extends: [reactRefresh.configs.vite],
  },
  {
    files: ["src/app/products-context.tsx"],
    rules: {
      "react-refresh/only-export-components": [
        "error",
        { allowExportNames: ["useProducts"] },
      ],
    },
  },
]);
