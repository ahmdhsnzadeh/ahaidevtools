# Commands

## In the terminal

Every command works with `npx ahaidevtools` and with `pnpm dlx ahaidevtools`. Add `@latest` to be sure of the newest version.

| Command | What it does |
|---|---|
| (none) | Installs or updates the plugin, then sets up this project |
| `install` | Only installs or updates the plugin |
| `setup` | Only sets up this project |
| `update` | Updates the plugin and this project, and keeps your files and tools |
| `backup` | Saves the AI files, documentation and plans of this project |
| `restore [id]` | Brings back the files from a backup. Without an id, the newest one |
| `backups` | Lists the backups in this project |
| `check` | Shows whether everything is in place |
| `uninstall` | Removes the plugin from Claude. Project files stay |

### Options

| Option | What it does |
|---|---|
| `--update yes\|no` | Answers "Do you want to update the project?" |
| `--tools LIST` | `recommended`, `all`, `none`, or [names](tools.md) separated by commas |
| `--keep PATH` | With `--update yes`: keeps this file or folder. Can be used several times |
| `--yes`, `-y` | Confirms without asking |
| `--dry-run` | Shows the list of changes and stops |
| `--help`, `-h` | Shows the help |
| `--version`, `-v` | Shows the version |

### Examples

See what a fresh start would remove, without changing anything:

```bash
npx ahaidevtools setup --update yes --dry-run
```

Start from scratch, but keep the Cursor rules:

```bash
npx ahaidevtools setup --update yes --keep .cursor --tools recommended --yes
```

Choose exactly two tools:

```bash
npx ahaidevtools setup --update no --tools product-design,codegraph --yes
```

Without a terminal to ask in, setup needs `--update` and `--yes`. It never guesses.

The exit code is 0 when everything went well and 1 when it did not.

### The newest version

`install`, `setup`, `update`, `check` and the command without a name look whether npm has a newer version. If so, they say it and ask whether to continue with that one. Without a terminal they only say it. Set `AHAIDEVTOOLS_NO_VERSION_CHECK=1` to turn this off.

## In Claude

| Command | What it does |
|---|---|
| `/ahaidevtools:init` | Sets up the project |
| `/ahaidevtools:update` | Updates the plugin, the project's setup and its documentation |
| `/ahaidevtools:backup` | Saves the AI files, documentation and plans of this project. Not the code, because git keeps that |
| `/ahaidevtools:restore` | Shows the backups and brings one back |
| `/ahaidevtools:handoff` | Writes a handoff of this session, to [continue somewhere else](usage.md#continue-somewhere-else) |

Planning and building have no command. They follow [Claude's own modes](usage.md#a-feature-from-idea-to-commit).

## `.claude/ahaidevtools.json`

| Field | Meaning |
|---|---|
| `checks` | Commands that run before Claude may finish. `[]` turns them off |
| `docs` | `pending` until the documentation is written, then `done` |
| `tools` | The tools chosen in setup. Change them with setup, not by hand |
| `version` | Format of this file |

## Where things are on your computer

| Path | What |
|---|---|
| `~/.claude/ahaidevtools/` | The plugin's files, and your answers about checks |
| `~/.claude/settings.json` | Turns the plugin on. A backup is made beside it when setup changes it |

If you use `CLAUDE_CONFIG_DIR`, that folder is used in place of `~/.claude`.
