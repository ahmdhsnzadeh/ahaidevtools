# Contributing

Bug reports and ideas are welcome as [issues](https://github.com/ahmdhsnzadeh/ahaidevtools/issues). For a larger change, open an issue first.

## Where things are

| Path | What |
|---|---|
| `bin/` | The `ahaidevtools` command: questions, install, check, uninstall |
| `plugins/ahaidevtools/skills/` | The commands and skills, as text for Claude |
| `plugins/ahaidevtools/agents/` | The builder and the two reviewers |
| `plugins/ahaidevtools/hooks/` | When the checks run, and when planning and building start |
| `plugins/ahaidevtools/scripts/modes.mjs` | Starts planning and building from Claude's modes |
| `plugins/ahaidevtools/scripts/lib/engine.mjs` | Setup: plan, apply, backup, restore |
| `plugins/ahaidevtools/scripts/lib/catalog.mjs` | The tools and their versions. To add a tool, add an entry here |
| `.claude-plugin/marketplace.json` | The plugins by other authors, with their fixed commits |
| `test/` | The tests |

The plugin uses Node.js 22 without any dependencies. Please keep it that way. Only the terminal screens (`bin/ui.mjs`) use a package, `@clack/prompts`. Run `npm ci` once before the tests.

## Test

```bash
npm test
```

```bash
node test/package.mjs npm
```

The second command packs the package, installs it in a temporary folder and tries every step. Use `pnpm` in place of `npm` to test that too. The tests use their own settings folder and do not touch your Claude settings.

To try your copy in Claude:

```bash
claude --plugin-dir plugins/ahaidevtools
```

GitHub runs all tests on Windows, macOS and Linux for every push.

## Writing for Claude

The skills are read by a model and paid for in tokens. Use short, direct sentences, say each rule once, and move details that only some tasks need to a file in `references/`.

`skills/persian-writing` is a copy of another project. Its source is in `SOURCE.txt`. Change it there, not here, except for the description at the top.

## Release

1. Set the same version in `package.json` and `plugins/ahaidevtools/.claude-plugin/plugin.json`, and describe it in `CHANGELOG.md`.
2. Push to `main` and wait for the tests.
3. Push a tag with the same version, for example `v1.0.1`.

The tag starts `.github/workflows/release.yml`. It tests everything again, publishes to npm, and creates the release on GitHub. It uses npm's trusted publishing, so no token is stored anywhere.
