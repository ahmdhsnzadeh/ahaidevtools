# AHAIDevTools

[![npm](https://img.shields.io/npm/v/ahaidevtools)](https://www.npmjs.com/package/ahaidevtools)
[![CI](https://github.com/ahmdhsnzadeh/ahaidevtools/actions/workflows/ci.yml/badge.svg)](https://github.com/ahmdhsnzadeh/ahaidevtools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/npm/l/ahaidevtools)](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/LICENSE)

A Claude Code plugin for building features inside the structure your project already has. It learns the project once, then plans, builds and reviews each feature, with two approvals from you and automatic checks.

It works in new and existing projects, in the terminal and in the Claude desktop app, on Windows, macOS and Linux.

**[راهنمای فارسی](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/README.fa.md)** · [Documentation](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/README.md) · [Changelog](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/CHANGELOG.md) · [Report a problem](https://github.com/ahmdhsnzadeh/ahaidevtools/issues)

## Install

You need [Node.js](https://nodejs.org) 22 or newer, [Git](https://git-scm.com), and Claude Code or the Claude desktop app. Open a terminal in your project folder and run one of these:

```bash
npx ahaidevtools
```

```bash
pnpm dlx ahaidevtools
```

This installs the plugin for you on this computer, then sets up the project. Afterwards close Claude completely and open it again.

Do not add the package to your project with `npm install`. It is a setup command, not a library.

## What you get

- **Setup that asks first.** Start from scratch or keep what you have, choose each tool, and see every file before it changes. Everything removed is backed up.
- **Project documentation for Claude.** Structure, shared components and API calls, so new code goes where it belongs and existing components are reused.
- **Plan, build, review.** A short spec that you approve, a build that follows it, and separate reviewers for the code and the interface.
- **Automatic checks.** Your own type check, lint and tests run before Claude may say it is finished.
- **Skills** for UI/UX design, React and TypeScript, and Persian writing with right-to-left layout.
- **Optional tools**: CodeGraph, Playwright, Figma, shadcn/ui, Tailwind CSS docs, TypeScript navigation, ponytail and taste-skill.

## Use

| Step | In Claude | You |
|---|---|---|
| Plan | `/ahaidevtools:plan` and the task | answer questions, **first approval** |
| New conversation | `/clear`, or a new session in the app | |
| Build and review | `/ahaidevtools:build specs/name.md` | **second approval** |

A change to one or two files does not need a plan. Ask for it directly. After large changes, run `/ahaidevtools:init refresh` to update the documentation.

## Commands

| Command | What it does |
|---|---|
| `npx ahaidevtools` | Install or update the plugin, then set up this project |
| `npx ahaidevtools@latest install` | Update the plugin only |
| `npx ahaidevtools setup` | Set up this project only |
| `npx ahaidevtools check` | Show what is missing and how to fix it |
| `npx ahaidevtools restore` | Bring back the files from before setup |
| `npx ahaidevtools uninstall` | Remove the plugin. Project files stay |

Without questions, for example in a script:

```bash
npx ahaidevtools --update no --tools recommended --yes
```

All options are in the [command reference](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/commands.md).

## Documentation

| Page | About |
|---|---|
| [Setup](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/setup.md) | The three questions, what is created and removed, backups |
| [Daily use](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/usage.md) | Planning, building, reviews, automatic checks, skills |
| [Tools](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/tools.md) | Every optional tool, its cost and when to choose it |
| [Commands](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/commands.md) | All commands, options and settings |
| [Problems](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/docs/troubleshooting.md) | What to do when something does not work |
| [Security and privacy](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/SECURITY.md) | What runs on your computer, and what leaves it |
| [Contributing](https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/CONTRIBUTING.md) | How the project is built, tested and released |

## Coming from AHDevelopTools

`npx ahaidevtools@latest install` replaces it. Then run setup once in each project and answer **No** to move the old settings.

## License

MIT. The Persian writing skill and its fonts are by others and have their own licenses, listed in their folder.
