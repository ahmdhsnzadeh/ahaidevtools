---
description: Set up AHAIDevTools in a new or existing project. Asks what to keep, lets the user choose tools, then documents the structure and components. Use when told the project is not set up or its documentation is pending.
---

Set up this project so that later sessions stay inside its structure. Always reply in English, whatever language the user writes in, unless they explicitly ask for another. Write files in English.

Never change product code here. Never print or copy secrets. A script makes every deletion, backup and configuration change. Do not do those by hand.

`SETUP` below means `node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.mjs"`, run from the project.

- Argument `docs`, or `"docs": "pending"` in `.claude/ahaidevtools.json`: go to step 4.
- If `.claude/ahaidevtools.json` exists and its docs are done, the project is already set up. Say that `/ahaidevtools:update` brings it up to date, and go on only if the user wants to start from scratch.
- Otherwise start by telling the user in one sentence what will happen, and that nothing changes before they approve. If they do not want setup, run `SETUP skip` and go on with their request.

## 1. Ask: update the project?

Run `SETUP look`. It lists the AI files, facts about the project, and the tools. Then ask with AskUserQuestion: "Do you want to update the project?"

- **Yes**: remove all existing AI documentation and settings, then set everything up from scratch.
- **No**: keep them, and only add what this plugin needs.

If the project is empty, also ask what will be built and with which stack.

## 2. Recommend tools

Show every tool in a table: name, what it does, and "recommended" with the reason. Then ask: the recommended ones, install all, or choose. For choosing, use multi-select questions with at most four tools each, so that every tool can be picked on its own. Leave out tools with `supported: false`, and say so. If `config.tools` exists and the answer was No, that is the present choice: start from it.

## 3. Install and configure

Run `SETUP plan --update yes|no --tools <all|recommended|none|a,b,c>`. Show the user every path in `changes`, grouped by action, then `kept` and `notes`. `move` means that a file of an earlier version goes to its new place, `to`; `oldBackups` means that the old backups move too. Do not shorten the list of files to remove. On the Yes path, say that any file can be kept: run the plan again with `--keep <path>` for each one.

Ask for confirmation. After a yes, run the same command with `apply` instead of `plan`, plus `--plan <id>`. If it says the project changed, make a new plan and ask again. If files moved from `docs/ai/`, search the rest of the project for `docs/ai/` and offer to correct what still points there.

Then run `SETUP step <tool>` for each entry in `steps`. CodeGraph downloads about 300 MB the first time, so allow ten minutes. If a step fails, say so and continue.

If it is not a git repository, ask before running `git init`, because the checks need git. If `checks` in `.claude/ahaidevtools.json` is not empty, show those commands and ask whether to run them on this computer. After a yes, run `SETUP trust`.

If `docsPending` is false, go to the report. Otherwise continue.

## 4. Learn

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/scan.mjs"`. It prints the stack, folders, components with how often each is used, hooks and API files. It costs far less than exploring by hand, so do not list or search the project again for the same facts.

Then read only what explains the pattern, about 15 files at most:
- the two or three most used shared components, and one typical feature from page to API
- the API client, the state store, the theme or token file, the routing entry
- every AI instruction file that is still there

In an empty project, write short documents from the user's answers. Where the code follows two different patterns, find out which is newer or more common. If that is not clear, ask the user which one counts.

## 5. Find the checks

Look for existing commands for type checking, linting and tests, and run each once.
- Only commands that finish by themselves. No watch mode, no dev server, no suite or build over about two minutes.
- If one already fails, leave it out for now and tell the user. A check that starts out red would block every task.
- If tests, linting or type checking are missing, propose one standard tool. For React, also `eslint-plugin-react-hooks`. Install nothing without a yes.

Show the list and ask whether these commands may run after each change. Write the approved ones to `checks` in `.claude/ahaidevtools.json`, fastest first, for example `["npm run typecheck", "npm run lint", "npm test"]`. With none, leave `[]`. Claude Code asks the user to allow this edit, because the file is protected. If it is refused, do not write it another way: leave the list as it is and show the user the line to add.

## 6. Write

The documents are inside `.claude/`, which Claude Code protects, so it may ask the user before you write there. They can allow it for the whole session. If they refuse, do not write it another way.

Fill in the files that contain the line `<!-- ahaidevtools:pending -->`, and delete that line. Never rewrite a file the user kept. If such a file contradicts the code or the new documents, report it and let the user decide.

Record only what the code shows. Every rule names a real example file. No general advice.

- **`.claude/ahaidevtools/docs/structure.md`**, under 120 lines: what each main folder is for, where a new page, component, hook, API function, type, test and translation goes, the naming rules, the import rules, and what must not be touched.
- **`.claude/ahaidevtools/docs/components.md`**: the shared components: name, path, what it is for, main props or variants. Include those used in two or more files and the whole UI kit. Read the props from the code. Then the shared hooks and helpers. Leave out components that belong to a single page.
- **`.claude/ahaidevtools/docs/api.md`**: the path of one request from screen to server, with the real files, error handling, auth and cache keys. Delete this file if the project calls no API.
- **`AGENTS.md`**, under 80 lines, the only source of project rules: one or two sentences on what the project is and the stack, the install, run and check commands, conventions that cannot be seen quickly in the code (each with an example file), and what not to touch. Keep the marked block as it is.
- **`CLAUDE.md`**: keep the import of `AGENTS.md`, and add only what concerns Claude Code alone.
- **`.claude/rules/components.md`**, when it exists: adjust the pattern to the real folders.

## 7. Check and report

- Every path named in the documents exists. Check with a command, not by eye.
- Run `SETUP finish`. It checks the files. Then, only if the user agreed to every command now in `checks`, run `SETUP trust` to turn them on.
- `git status` shows only the files you announced.

Report in a few lines: what was created and removed, where the backup is and that `/ahaidevtools:restore` brings it back, which tools and checks are active, what is missing, and anything in the code that contradicts itself. Ask the user to look over `AGENTS.md` and `.claude/ahaidevtools/docs/`, because later work relies on them. If the files are in git, remind them that the change also affects their team. Do not commit unless they say so.

If MCP servers were added, tell them to restart Claude Code and approve them. Then go on with the request that started this session, or say how work goes from here: turn on plan mode and describe a task. Planning, building and review then follow by themselves.
