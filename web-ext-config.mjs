// Settings for `web-ext lint` and `web-ext build`: only the files the
// extension needs at runtime are linted and packaged.
export default {
  ignoreFiles: [
    "package.json",
    "package-lock.json",
    "eslint.config.js",
    "web-ext-config.mjs",
    "vitest.config.js",
    "test",
    "README.md",
    "CONTRIBUTING.md",
    "node_modules",
    "web-ext-artifacts",
    "icons/base_icon.png",
    "core/.github",
    "core/dev",
    "core/docs",
    "core/e2e",
    "core/scripts",
    "core/test",
    "core/node_modules",
    "core/*.md",
    "core/*.js",
    "core/*.json",
    "!core/providers.json",
  ],
};
