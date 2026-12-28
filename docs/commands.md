# Commands

## In the terminal

Every command works with `npx ahaidevtools` and with `pnpm dlx ahaidevtools`. Add `@latest` to be sure of the newest version.

| Command | What it does |
|---|---|
| (none) | Installs or updates the plugin, then sets up this project |
| `install` | Only installs or updates the plugin |
| `setup` | Only sets up this project |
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

## In Claude

| Command | What it does |
|---|---|
| `/ahaidevtools:init` | Sets up the project |
| `/ahaidevtools:init docs` | Writes the project documentation after setup |
| `/ahaidevtools:init refresh` | Updates the documentation |
| `/ahaidevtools:plan <task>` | Writes a spec for your approval |
| `/ahaidevtools:build specs/<name>.md` | Builds, checks and reviews an approved spec |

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
