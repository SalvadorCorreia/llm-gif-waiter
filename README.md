# llm-gif-waiter

A browser extension that shows a customizable GIF on LLM chat sites (ChatGPT,
Claude, Gemini and others) while a response is being generated. Built on the
[llm-wait-injector](https://github.com/SalvadorCorreia/llm-wait-injector)
engine, included as a Git submodule in `core/`.

## Installation

1. Clone this repository and fetch the core engine:

   ```bash
   git clone https://github.com/SalvadorCorreia/llm-gif-waiter.git
   cd llm-gif-waiter
   git submodule update --init
   ```

2. Load it in your browser:
   - **Chrome/Edge:** open `chrome://extensions/`, enable "Developer mode",
     click "Load unpacked" and select the repository folder.
   - **Firefox** (140 or newer): open `about:debugging#/runtime/this-firefox`,
     click "Load Temporary Add-on" and select `manifest.json`.

The supported sites are listed in
[the core's `providers.json`](https://github.com/SalvadorCorreia/llm-wait-injector/blob/main/providers.json).

## Settings

The toolbar popup shows how much time you have spent waiting for responses,
and lets you turn the extension on or off and switch dark mode. Its button
opens the full settings page, where you can:

- pick one or more GIFs from the gallery, or add any direct GIF link;
- randomize between the selected GIFs, cycling every few seconds;
- drag and resize the GIF on the page, and keep one layout per site
  ("Provider-Specific Layouts") or one for all of them;
- lock the GIF's size;
- turn individual sites on or off ("Active Providers").

Everything is stored locally in your browser; the extension sends no data
anywhere. GIFs are loaded from the addresses you pick.

## Development

```bash
npm ci
npm run check    # manifest sync, ESLint, Prettier, unit tests, web-ext lint
npm run build    # package the extension into web-ext-artifacts/
```

- `payload/` is the GIF shown on the chat sites; `menu/` holds the popup and
  the settings page.
- Never edit the core's `content_scripts` entry in `manifest.json` by hand.
  After updating `core/`, run `npm run sync-manifest`.
- Use promise-based extension APIs, not callbacks: Firefox's `browser.*`
  namespace does not accept callbacks.

Detection problems on a site (the GIF not appearing, or not going away)
belong to the core engine: please report them in
[llm-wait-injector](https://github.com/SalvadorCorreia/llm-wait-injector/issues).
See [CONTRIBUTING.md](CONTRIBUTING.md) for everything else.

### Continuous integration and releases

CI runs `npm run check` and `npm run build` on every push and pull request.
Pushing a tag that matches the manifest version (for example `v1.0.0`)
publishes the packaged extension as a GitHub release. Dependabot proposes core
updates as pull requests.

`npm audit` currently reports advisories in `web-ext`'s own dependencies. They
are denial-of-service issues in HTML parsing, reachable only while `web-ext`
lints this repository's own files, and nothing from them ships in the
extension. No `web-ext` release fixes them yet.

## License

[MIT](LICENSE)
