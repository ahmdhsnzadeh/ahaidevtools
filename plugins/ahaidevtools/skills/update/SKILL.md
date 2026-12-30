---
description: Update AHAIDevTools and this project's setup and documentation.
disable-model-invocation: true
---

Bring this project up to date. Always reply in English, unless the user explicitly asks for another language. Never change product code, and never print secrets.

`SETUP` below means `node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.mjs"`, run from the project.

1. **Plugin.** Compare `version` from `SETUP look` with `npm view ahaidevtools version`. If npm has a newer one, offer to run `npx -y ahaidevtools@<that version> install`. After a yes, run it, say that Claude must be closed and opened again, and that `/ahaidevtools:update` then does the rest. Stop there. If npm cannot be reached, say so and go on.
2. **Not set up yet?** If `config` is null and there is no `.claude/ahdeveloptools.json` or `.claude/devflow.json`, invoke `ahaidevtools:init` instead.
3. **Settings.** Run `SETUP plan --update no`. It keeps the chosen tools. Show every path in `changes`, and the `notes`. If the user wants other tools, add `--tools a,b,c`. If there are changes, ask for confirmation, then run the same command with `apply` instead of `plan`, plus `--plan <id>`. Then run `SETUP step <tool>` for each entry in `steps`.
4. **Documentation.** If `docsPending` is true, invoke `ahaidevtools:init` with the argument `docs`. Otherwise run `node "${CLAUDE_PLUGIN_ROOT}/scripts/scan.mjs"`, compare its map with `AGENTS.md` and `.claude/ahaidevtools/docs/`, and correct only the lines that are no longer true. Read source files only for what the map leaves open.
5. **Report** in a few lines: what changed, where the backup is, and whether Claude must be restarted. Do not commit unless the user says so.
