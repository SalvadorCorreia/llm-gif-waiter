// Settings for `web-ext lint` and `web-ext build`. An allow-list: everything
// is ignored except what the extension needs at runtime, so a stray file can
// never end up in a published package.
export default {
  ignoreFiles: [
    "**/*",
    "!manifest.json",
    "!LICENSE",
    "!icons",
    "!icons/icon-*.png",
    "!menu",
    "!menu/**",
    "!payload",
    "!payload/**",
    "!core",
    "!core/LICENSE",
    "!core/providers.json",
    "!core/src",
    "!core/src/**",
  ],
};
