# Setup

Run this in the project folder:

```bash
npx ahaidevtools
```

It installs the plugin on this computer, then sets up the project. If the plugin is already installed, you can also do the setup inside Claude, in the terminal or the desktop app, with `/ahaidevtools:init`. Both use the same engine and give the same files.

Nothing in the project changes before you confirm the list of files. Source code is never touched. Setup refuses to run in your home folder or at the root of a drive.

## Step 1: Do you want to update the project?

**Yes** removes the existing AI documentation and settings and starts from scratch. **No** keeps them and only adds what the plugin needs.

### What Yes removes

Files and folders that belong to AI coding tools, for example:

- Claude: `CLAUDE.md`, `CLAUDE.local.md`, `.claude/`, `.mcp.json`
- Shared: `AGENTS.md`, `.agents/`, `docs/ai/`
- Cursor, Windsurf, Copilot, Gemini, Codex, Cline, Roo, Kiro, Aider and similar tools: their instruction files and folders

You see every file by name and can keep any of them. All of them are backed up first.

### What Yes never removes

- Source code, and any other file that is not on the list
- Your plans, handoffs, screenshots and backups in `.claude/ahaidevtools/`
- `.claude/worktrees/`, because it holds working copies of your code
- AI files inside folders such as `templates/`, `examples/` or `tests/`, because they are probably part of your product
- Anything in a separate git repository inside the project

### What No does

- `AGENTS.md` and `CLAUDE.md` keep your text. The plugin's part goes between `<!-- ahaidevtools:start -->` and `<!-- ahaidevtools:end -->`.
- `.mcp.json` and the files in `.claude/` keep your entries. A server with the same name as one of ours stays as you wrote it.
- Existing pages in `.claude/ahaidevtools/docs/` stay. The folders of earlier versions move there.

If a file is damaged, for example `.mcp.json` with invalid JSON, setup stops before it changes anything and names the file.

## Step 2: Choose the tools

Every tool is listed, and the recommended ones are ticked. Move with the arrow keys, press Space to tick or untick a tool, or `a` for all of them, and press Enter to continue. [Tools](tools.md) describes each one.

To change your choice later, run setup again and answer **No**. Your present choice is already ticked. Tools you take away are removed from the project's settings.

## Step 3: Install and configure

After your confirmation, setup makes the backup, writes the files and installs what the tools need. If one tool fails, the rest still works, and setup says what happened.

Then Claude reads your code and writes the documentation. Terminal setup offers to open Claude for this. Otherwise it continues with your first request in Claude. This part uses your Claude plan.

Finally:

1. Close Claude completely and open it again.
2. If you chose servers such as CodeGraph or Playwright, approve them when Claude asks.
3. Read `AGENTS.md` and `.claude/ahaidevtools/docs/`. Later work relies on them.
4. Commit the new files if your team should share them.

## Files that setup creates

| File | For | Share in git |
|---|---|---|
| `AGENTS.md` | The project's rules, for every AI tool | yes |
| `CLAUDE.md` | Imports `AGENTS.md` | yes |
| `.claude/ahaidevtools/docs/structure.md` | What each folder is for, and where new files go | yes |
| `.claude/ahaidevtools/docs/components.md` | Shared components, hooks and helpers | yes |
| `.claude/ahaidevtools/docs/api.md` | How the project calls its API. Removed when there is none | yes |
| `.claude/ahaidevtools.json` | The checks and the chosen tools | yes |
| `.claude/settings.json` | Skills that are off in this project | yes |
| `.claude/rules/components.md` | Reminds Claude to reuse components | yes |
| `.mcp.json` | The chosen servers | yes |
| `.claude/settings.local.json` | Opus in plan mode and Sonnet for the rest, where plans are saved, and extra plugins. Only for you | no |
| `.gitignore` | A few lines that keep plans, backups and local files out of git | yes |
| `.claude/ahaidevtools/specs/` | Plans and mockups, made later in plan mode | no, git ignores it |
| `.claude/ahaidevtools/handoffs/` | Handoffs, made by `/ahaidevtools:handoff` | no, git ignores it |
| `.claude/ahaidevtools/screenshots/`, `.claude/ahaidevtools/playwright/` | Pictures and working files from the interface review | no, git ignores them |
| `.claude/ahaidevtools/backups/` | Backups | no, git ignores it |

Which of them appear depends on the tools you choose.

`AGENTS.md`, `CLAUDE.md` and `.mcp.json` are in the main folder, because AI tools look for them there. If you choose CodeGraph, its index is in `.codegraph/`: CodeGraph does not accept a place inside another folder. Git ignores it.

## Backups and restoring

Each setup that changes files first saves the old ones in `.claude/ahaidevtools/backups/`, in a folder named after the date and time (UTC).

```bash
npx ahaidevtools restore
```

This shows what will happen, asks, brings the old files back, and removes the files that setup created. The present files are saved first, so a restore can be undone. For an older backup:

```bash
npx ahaidevtools backups
```

```bash
npx ahaidevtools restore 20261228-055454
```

A restore does not remove the CodeGraph index. Delete the `.codegraph/` folder yourself if you no longer want it.

The backup can contain private settings. Do not share it. Delete the folder when you no longer need it.

To save the present state yourself, for example before you change your AI files by hand, use `/ahaidevtools:backup` or:

```bash
npx ahaidevtools backup
```

This holds the AI files, the documentation and the plans. Source code is not in it, because git keeps that.

## Running setup again

`npx ahaidevtools update` or `/ahaidevtools:update` does it without the first question, and keeps your files and tools. It is safe. When everything is in place, setup changes nothing and makes no backup.

## Projects from before 1.3.0

The plugin used to have its own folders in the main folder of the project. Run `/ahaidevtools:update` once. It shows the list, makes a backup and moves everything into `.claude/ahaidevtools/`. It also corrects the paths in `AGENTS.md`, `CLAUDE.md` and `.gitignore`. Commit the result. `npx ahaidevtools restore` brings the old places back.

## Existing AHDevelopTools projects

Run `/ahaidevtools:update` once. The checks from `.claude/ahdeveloptools.json` move to `.claude/ahaidevtools.json`, and finished documentation stays as it is.
