---
description: Bring back this project's AI files from a backup.
argument-hint: "[backup id]"
disable-model-invocation: true
---

Backup: $ARGUMENTS

`SETUP` below means `node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.mjs"`, run from the project. Always reply in English, unless the user explicitly asks for another language.

1. If no backup was named, run `SETUP backups`. With one, take it. With more, ask which, newest first, with the date and the reason: `setup` is from before a setup, `manual` was made on request, `before-restore` is from before a restore. With none, say so and stop.
2. Run `SETUP preview-restore <id>`. Show every file that comes back and every file that is removed, and ask for confirmation.
3. After a yes, run `SETUP restore <id>`. Report any `problems`. Say that the state from before is saved as `safety`, and that Claude must be restarted when settings or servers changed.

Never restore by hand.
