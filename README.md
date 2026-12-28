# AHAIDevTools

A Claude Code plugin for building features inside the structure your project already has. It learns the project once, then plans, builds and reviews each feature, with two approvals from you and automatic checks. It works in new and existing projects, in the terminal and in the Claude desktop app.

[راهنمای فارسی](README.fa.md)

## Install

You need [Node.js](https://nodejs.org) 22 or newer, [Git](https://git-scm.com), and Claude Code or the Claude desktop app. Open a terminal in your project folder and run one of these:

```bash
npx ahaidevtools
```

```bash
pnpm dlx ahaidevtools
```

This installs the plugin for you on this computer, then sets up the project. Afterwards close Claude completely and open it again. The desktop app and the terminal share the same settings, so one install serves both.

Questions cannot be asked reliably during `npm install`, because npm hides the output of install scripts and pnpm blocks them. That is why setup is its own command.

## Setup

Setup asks three things, and changes nothing before you confirm the list.

1. **Do you want to update the project?**
   - **Yes** removes the existing AI documentation and settings, for Claude and for other tools such as Cursor or Copilot, then starts from scratch. You see every file and can keep any of them. Everything is backed up first.
   - **No** keeps them, and only adds what the plugin needs. Text is added to `AGENTS.md` and `CLAUDE.md` between two marker lines.
2. **Which tools?** Every tool is listed with the recommended ones ticked. Switch single tools, or install all.
3. **Install and configure.** Then Claude reads your code and writes the project documentation. Terminal setup offers to open Claude for this. Otherwise it continues with your first request in Claude.

Source code is never touched. You can run setup again at any time. Without changes to make, it does nothing.

You can also do the whole setup inside Claude, in the terminal or the desktop app, with `/ahaidevtools:init`.

### What setup creates

| File | For |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | The project's rules. `CLAUDE.md` imports `AGENTS.md` |
| `docs/ai/` | Structure, shared components, and how the API is called |
| `.claude/ahaidevtools.json` | The checks and the chosen tools |
| `.claude/settings.json`, `.claude/rules/` | Skills that are off here, and the component rule |
| `.claude/settings.local.json` | Extra plugins, only for you |
| `.mcp.json` | The chosen servers |

### Tools

| Tool | What it does | Recommended when |
|---|---|---|
| UI/UX design skill | Designs, builds and reviews screens | there is a user interface |
| React and TypeScript rules | House rules for front-end code | React or TypeScript is used |
| Persian writing | Persian text and right-to-left documents | there is Persian text |
| Reuse-components rule | Points Claude to your shared components | there is a user interface |
| [CodeGraph](https://github.com/colbymchenry/codegraph) | Local code index, so Claude reads fewer files | there are 200 code files or more |
| Playwright | Browser for the UI review | there is a user interface |
| Figma | Reads designs | there is a user interface |
| shadcn/ui | Finds and adds components | `components.json` exists |
| Tailwind CSS docs | Searches the documentation | never, a small community project |
| TypeScript code navigation | Finds definitions and usages | TypeScript is used |
| ponytail | Smallest complete change, about 2,000 tokens per session | there is code already |
| taste-skill | Landing pages without a design | never, pick it when you need it |

New, empty projects get the first four. A skill you leave out stays installed with the plugin, but Claude may not use it in that project.

**About CodeGraph:** it is MIT licensed and runs on Windows, macOS and Linux (x64 and arm64). It downloads about 300 MB once, keeps its index in `.codegraph/` in the project, and runs a small background process while you work. Setup pins its version and turns its usage statistics and update check off. The project depends mostly on one maintainer. On WSL, keep the project on the Linux side, not under `/mnt/c`.

### Without questions

```bash
npx ahaidevtools --update no --tools recommended --yes
```

`--tools` takes `recommended`, `all`, `none`, or names such as `codegraph,playwright`. With `--update yes`, add `--keep PATH` for each file or folder to keep. `--dry-run` only shows the list. Use `npx ahaidevtools --help` for the rest.

## Use

| Step | In Claude | You |
|---|---|---|
| Plan | `/ahaidevtools:plan` and the task | answer questions, **first approval** |
| New conversation | `/clear`, or a new session in the app | |
| Build and review | `/ahaidevtools:build specs/name.md` | **second approval** |

A change to one or two files does not need a plan. Ask for it directly.

After large changes run `/ahaidevtools:init refresh` to update the documentation.

### Automatic checks

`.claude/ahaidevtools.json` lists commands such as `npm test`. They run when Claude wants to finish and code has changed. If one fails, Claude goes back and fixes the cause. After three failed attempts it stops and tells you the work is not verified.

These commands come from the repository and run on your computer, so Claude asks you once before using a new or changed list. The checks need a git repository.

## Update

```bash
npx ahaidevtools@latest install
```

Then close Claude completely and open it again. Your projects stay as they are.

**Coming from AHDevelopTools:** the same command replaces it. Commands now start with `/ahaidevtools:`. In each project, run setup once and answer **No** to move the old settings. If you uploaded the old plugin at claude.ai, remove it there on the Plugins page.

## Restore the backup

Each setup that changes files saves the old ones in `.ahaidevtools-backup/` in the project. Git ignores that folder, because it can contain private settings.

```bash
npx ahaidevtools restore
```

It shows the files, asks, brings the old ones back, and removes those that setup created. The present files are saved first, so a restore can be undone too. `npx ahaidevtools backups` lists all backups, and `restore <id>` picks one. Delete the folder when you no longer need it.

## Remove

```bash
npx ahaidevtools uninstall
```

This removes the plugin from Claude on this computer. Project files stay. To take setup back out of a project, run `restore` first.

## Problems

Run `npx ahaidevtools check`. It names what is missing and how to fix it.

- **The commands do not appear:** close Claude completely, also from the tray or menu bar, and open it again. In the desktop app, use a Local session. Local plugins do not load in cloud or WSL sessions.
- **The commands appear twice:** an uploaded copy is on your claude.ai account. Remove it on the Plugins page.
- **A server does not start:** restart Claude and approve it. The first start can be slow because of the download.
- **Extra plugins in the desktop app:** without the `claude` command, setup cannot install ponytail, taste-skill or TypeScript navigation. Add them with the **+** button, under Plugins.

## For maintainers

The rules are text files in `plugins/ahaidevtools`. Tools and their pinned versions are in `scripts/lib/catalog.mjs`, the pinned plugins in `.claude-plugin/marketplace.json`. Set the same version in `package.json` and `plugin.json`.

```bash
npm test
```

```bash
node test/package.mjs npm
```

## License

MIT. The Persian writing skill and its fonts are by others and have their own licenses, listed in its folder.
