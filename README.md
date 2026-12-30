# AHAIDevTools

[![npm](https://img.shields.io/npm/v/ahaidevtools)](https://www.npmjs.com/package/ahaidevtools)
[![CI](https://github.com/ahmdhsnzadeh/ahaidevtools/actions/workflows/ci.yml/badge.svg)](https://github.com/ahmdhsnzadeh/ahaidevtools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/npm/l/ahaidevtools)](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/LICENSE)

A Claude Code plugin for building features inside the structure your project already has. It learns the project once. After that you only use Claude's own modes: plan mode plans with Opus, and after your approval Sonnet builds, checks and reviews.

It works in new and existing projects, in the terminal and in the Claude desktop app, on Windows, macOS and Linux.

**[راهنمای فارسی](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.fa.md)** · [Documentation](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/README.md) · [Changelog](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/CHANGELOG.md) · [Report a problem](https://github.com/ahmdhsnzadeh/ahaidevtools/issues)

**Contents:** [What you get](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.md#what-you-get) · [Install](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.md#install) · [Set up a project](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.md#set-up-a-project) · [Example](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.md#example-a-feature-from-idea-to-commit) · [More examples](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.md#more-examples) · [Git and teams](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.md#git-teams-and-other-computers) · [Commands](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.md#commands) · [Problems](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.md#problems)

## What you get

- **Setup that asks first.** Start from scratch or keep what you have, choose each tool, and see every file before it changes. Everything removed is backed up.
- **Project documentation for Claude.** Structure, shared components and API calls, so new code goes where it belongs and existing components are reused.
- **Planning and building without commands.** Turn on plan mode and describe the task. Opus plans, you approve, Sonnet builds, and separate reviewers look at larger changes.
- **Only what the task needs.** Claude is told what each chosen tool is for, so a small change does not load skills, servers or reviewers.
- **Handoff.** One command writes everything needed to continue the work in another session, tool or computer.
- **Automatic checks.** Your own type check, lint and tests run before Claude may say it is finished.
- **Skills** for UI/UX design, React and TypeScript, and Persian writing with right-to-left layout.
- **Optional tools**: CodeGraph, Playwright, Figma, shadcn/ui, Tailwind CSS docs, TypeScript navigation, ponytail and taste-skill.

## Install

You need [Node.js](https://nodejs.org) 22 or newer, [Git](https://git-scm.com), and Claude Code or the Claude desktop app.

**1. Open a terminal in your project folder and run one of these:**

```bash
npx ahaidevtools@latest
```

```bash
pnpm dlx ahaidevtools@latest
```

This installs the plugin on this computer, then sets up the project.

**2. Close Claude completely and open it again.** The terminal and the desktop app share their settings, so one installation is enough for both.

**3. Check the result:**

```bash
npx ahaidevtools@latest check
```

Do not add the package to your project with `npm install`. It is a setup command, not a library.

## Set up a project

Do this once per project, in the terminal with the command above, or in Claude:

```
/ahaidevtools:init
```

| Question | Your choice |
|---|---|
| Do you want to update the project? | **No** keeps your AI files and only adds what is needed. **Yes** removes the old AI documentation and settings, after a backup, and starts from scratch. If you are not sure, choose **No** |
| Which tools do you want? | The recommended ones are ticked. In the terminal: arrow keys to move, Space to tick, Enter to continue |
| Make these changes? | Read the list of files, then confirm. Source code is never touched |

Then Claude reads your code and writes `AGENTS.md` and `.claude/ahaidevtools/docs/`. Read them and correct what is wrong, because later work relies on them. Commit the new files.

## Example: a feature from idea to commit

Commands that start with `/` go in the message box in Claude, not in the terminal. In the desktop app, use a **Local** session on your project folder.

### 1. Plan

Turn on plan mode: type `/plan` in front of the task, press Shift+Tab, or choose **Plan** in the desktop app. Then describe the task:

```
Signed-in customers can save products from the product page
and see them on a wishlist page. Use the existing product card.
```

Opus looks at your code and asks what only you can decide, for example whether guests can save products too. Then it shows a short plan. **Approve it, or say what to change.** No feature code is written yet.

A shortened plan:

```markdown
# Wishlist
UI: yes

## Goal
Signed-in customers can save products and find them again.

## Steps
1. Add the wishlist API functions in src/api/wishlist.ts
2. Add a save button to ProductCard
3. Add the wishlist page and its route

## Acceptance
- [ ] A saved product is still there after a reload
- [ ] An empty wishlist shows a link to the shop
```

### 2. Approve, and it builds

Choose auto mode when you approve. The build starts by itself on Sonnet: on a separate branch, step by step, with your checks, and with a review when the change is large or sensitive enough.

### 3. Try it and approve

Claude reports what it built, the result of each check, and what it could not verify. **It commits only after your yes, and asks again before it pushes.**

## More examples

A small change needs no plan. Just ask:

```
Change the "Buy" button to "Add to cart" on the product page.
```

Build from a Figma design, with the Figma tool chosen in setup. In plan mode, with your own link in place of the example:

```
Build the checkout page from https://www.figma.com/design/...
```

Review a screen, a component or a text. Claude picks the right skill itself:

```
Review the checkout page and list its problems.
```

```
Correct the Persian text on the login page.
```

Continue the work in another session, another AI tool or on another computer:

```
/ahaidevtools:handoff
```

Update the plugin and the project documentation, for example after large changes:

```
/ahaidevtools:update
```

Choose which commands must pass before Claude may finish, in `.claude/ahaidevtools.json`:

```json
{
  "version": 1,
  "checks": ["npm run typecheck", "npm run lint", "npm test"],
  "docs": "done"
}
```

Claude asks once on each computer before it runs them.

## Git, teams and other computers

| Goes to git | Stays on your computer |
|---|---|
| `AGENTS.md`, `CLAUDE.md`, `.claude/ahaidevtools/docs/` | The plugin itself |
| `.mcp.json`, and the shared settings in `.claude/` | `.claude/settings.local.json` |
| `.gitignore`, with the lines that setup adds | Specs, mockups, screenshots and backups, also in `.claude/ahaidevtools/` |

On another computer, or for a teammate, the project is already set up. Only install the plugin:

```bash
npx ahaidevtools@latest install
```

Then restart Claude. If the project uses CodeGraph or extra plugins such as ponytail, run `/ahaidevtools:update` once there, so that they are installed too.

## Commands

In Claude there are five. Planning and building need none.

| Command | What it does |
|---|---|
| `/ahaidevtools:init` | Set up a project |
| `/ahaidevtools:update` | Update the plugin, the setup and the documentation |
| `/ahaidevtools:backup` | Save the AI files, documentation and plans. Code is not in it, because git keeps that |
| `/ahaidevtools:restore` | Bring back a backup |
| `/ahaidevtools:handoff` | Write a handoff of this session, to continue somewhere else |

In the terminal, each one also works with `pnpm dlx` in place of `npx`.

| Command | What it does |
|---|---|
| `npx ahaidevtools` | Install or update the plugin, then set up this project |
| `npx ahaidevtools@latest install` | Install or update the plugin only |
| `npx ahaidevtools setup` | Set up this project only |
| `npx ahaidevtools update` | Update the plugin and this project, and keep your choices |
| `npx ahaidevtools backup` | Save the AI files, documentation and plans of this project |
| `npx ahaidevtools check` | Show what is missing and how to fix it |
| `npx ahaidevtools backups` | List the backups in this project |
| `npx ahaidevtools restore` | Bring back the files from a backup |
| `npx ahaidevtools uninstall` | Remove the plugin. Project files stay |

See what setup would do, without changing anything:

```bash
npx ahaidevtools setup --update no --dry-run
```

Without questions, for example in a script:

```bash
npx ahaidevtools --update no --tools recommended --yes
```

All options are in the [command reference](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/commands.md).

## Problems

| Problem | Solution |
|---|---|
| The commands do not appear in Claude | Close Claude completely and open it again. In the desktop app, use a **Local** session |
| pnpm starts an old version | pnpm holds new versions back for a day. Use `npx ahaidevtools@latest`, or `pnpm --config.minimumReleaseAge=0 --config.dlxCacheMaxAge=0 dlx ahaidevtools@latest` |
| The desktop app plans or builds on another model | See [models](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/usage.md#which-model-does-what) |
| The checks do not run | The project must be a git repository, and you must have agreed to the checks |
| You want everything back as it was | First `npx ahaidevtools restore`, then `npx ahaidevtools uninstall` |

More on the [problems page](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/troubleshooting.md).

## Documentation

| Page | About |
|---|---|
| [Setup](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/setup.md) | The three questions, what is created and removed, backups |
| [Daily use](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/usage.md) | Planning, building, models, handoff, automatic checks, skills |
| [Tools](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/tools.md) | Every optional tool, its cost and when to choose it |
| [Commands](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/commands.md) | All commands, options and settings |
| [Problems](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/troubleshooting.md) | What to do when something does not work |
| [Security and privacy](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/SECURITY.md) | What runs on your computer, and what leaves it |
| [Contributing](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/CONTRIBUTING.md) | How the project is built, tested and released |

## Coming from version 1

The plan and build commands are gone: use plan mode. Install the new version, restart Claude, then run `/ahaidevtools:update` once in each project. That turns on the switch between Opus and Sonnet.

## Coming from AHDevelopTools

`npx ahaidevtools@latest install` replaces it. Then run `/ahaidevtools:update` once in each project to move the old settings.

## License

MIT. The Persian writing skill and its fonts are by others and have their own licenses, listed in their folder.
