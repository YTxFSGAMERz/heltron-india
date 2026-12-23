import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import ts from "typescript-eslint";
import globals from "globals";

const typescript = [
  "src/commerce/**/*.{ts,tsx}",
  "src/app/**/*.ts",
  "src/app/*/**/page.tsx",
  "src/app/*/layout.tsx",
  "src/app/**/error.tsx",
  "src/components/{ClientLayout,JsonLdSchema}.tsx",
  "src/context/CartContext.tsx",
  "src/data/pincodes.ts",
  "scripts/commerce/**/*.ts",
  "next.config.ts",
];
const scripts = [
  "scripts/commerce/**/*.mjs",
  "scripts/check-firestore.mjs",
  "src/scripts/{test-api,test-seo-architecture}.mjs",
];
export default defineConfig([
  {
    ignores: [
      ".next/**",
      ".tools/**",
      ".work/**",
      "artifacts/**",
      "_legacy-backup/**",
      "public/**",
      "out/**",
      "**/node_modules/**",
      "**/*.js",
      "**/*.cjs",
      "src/app/page.tsx",
    ],
  },
  {
    files: typescript,
    extends: [js.configs.recommended, ...ts.configs.recommended],
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-constant-binary-expression": "error",
    },
  },
  {
    files: scripts,
    extends: [js.configs.recommended],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
    },
  },
]);
