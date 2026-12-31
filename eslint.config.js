import js from "@eslint/js";
import globals from "globals";

export default [
  {
    // core/ is linted in its own repository.
    ignores: ["node_modules/", "web-ext-artifacts/", "core/"],
  },
  js.configs.recommended,
  {
    // Extension code: classic scripts that share globals through `window`.
    files: ["menu/**/*.js", "payload/**/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        ...globals.browser,
        ...globals.webextensions,
      },
    },
    rules: {
      // Payload hooks keep their documented parameters; prefix unused ones.
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["*.config.js", "web-ext-config.mjs", "test/**/*.js"],
    languageOptions: {
      sourceType: "module",
      globals: {
        ...globals.node,
      },
    },
  },
];
