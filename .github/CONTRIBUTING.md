# Contributing

## Where does my change belong?

- **Site detection and supported sites** live in the core engine,
  [llm-wait-injector](https://github.com/SalvadorCorreia/llm-wait-injector).
  Report and fix them there; see its CONTRIBUTING.md. This repository picks
  the changes up through the `core/` submodule.
- **The GIF, the popup and the settings page** live here.

## Workflow

```bash
git submodule update --init
npm ci
npm run check
```

- Keep each pull request, and each commit, to one logical change. Every
  commit should pass `npm run check`.
- Write commit messages in the
  [Conventional Commits](https://www.conventionalcommits.org/) style this
  repository uses: `feat(settings): ...`, `fix(payload): ...`, `ci: ...`,
  `docs: ...`.
- Add or update tests in `test/` with behaviour changes to the payload.
- If you update the `core/` submodule, run `npm run sync-manifest` and commit
  the manifest in the same commit.
- `webExt.ignoreFiles` in `package.json` is an allow-list: only the files it
  names with `!` are packaged. Add new runtime files outside `menu/` and
  `payload/` there.
