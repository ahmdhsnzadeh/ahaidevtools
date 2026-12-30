# Changelog

## 2.0.0

**Planning and building without commands**
- Turn on Claude's own plan mode and describe the task. Opus plans. After your approval the build starts by itself on Sonnet. The commands for planning and building are gone.
- In the terminal, setup turns on Claude Code's `opusplan` setting for the project. The desktop app uses the model from its own menu, so there a Sonnet agent builds when you chose Opus.
- Plans are Claude Code's own plan files, saved in `.claude/ahaidevtools/specs/`.

**Only what the task needs**
- Claude is told what each chosen tool is for, and to use nothing just in case.
- Reviewers look only at larger, sensitive or visible changes. Skill descriptions are shorter.

**Five commands in Claude**
- `/ahaidevtools:init`, and new: `/ahaidevtools:update`, `/ahaidevtools:backup`, `/ahaidevtools:restore` and `/ahaidevtools:handoff`. A handoff holds everything needed to continue the work in another session, tool or computer.
- The skills for design, front-end and Persian are no longer in the menu. Claude loads them when needed.

**Terminal**
- New commands `update` and `backup`. `restore` without an id takes the newest backup, also one that you made yourself.
- The command says when npm has a newer version and offers to continue with it. pnpm holds new versions back for a day, so `pnpm dlx ahaidevtools@latest` could start an old one without a word. The advice for that in the documentation was incomplete and is corrected.

**In existing projects:** install this version, restart Claude, and run `/ahaidevtools:update` once.

## 1.3.0

**One folder**
- Everything the plugin makes in a project is in `.claude/ahaidevtools/`: the project's documents, specs, mockups, screenshots and backups. Before, it used `docs/ai/`, `.ahaidevtools/`, `.ahaidevtools-backup/` and `specs/` in the main folder.
- Git gets only `.claude/ahaidevtools/docs/`. Setup keeps the other folders in it out of git, and says so if your `.gitignore` hides the documents.
- To move an existing project, run setup and answer **No**. It makes a backup, moves the files and corrects the paths. `restore` brings everything back.
- Playwright's own files go to `.claude/ahaidevtools/playwright/`.

Claude Code protects the `.claude` folder, so it may ask before Claude writes a spec there. You can allow it for the session.

## 1.2.3

- Claude always replies in English, whatever language you write in, unless you ask for another. Text for your product stays in its own language.

## 1.2.2

Only the documentation changed: a full guide to installing and using the plugin, with examples, on GitHub and npm. The plugin works as in 1.2.1.

## 1.2.1

- Setup also ignores the `specs/` folder of earlier versions, if it holds only specs, mockups and screenshots. A folder with your own tests or documents is left alone.
- Screenshots from building and reviewing go to `.ahaidevtools/screenshots/`, which git ignores.

## 1.2.0

**Less in git**
- Specs and mockups are in `.ahaidevtools/specs/`, which git ignores. Before, they were in `specs/`.
- Setup adds plans, backups, local settings and the working folders of CodeGraph and Playwright to `.gitignore`, once.
- Each feature is one commit with only code, tests and the documentation lines that changed.

**Changed**
- `/ahaidevtools:build` takes just the name: `/ahaidevtools:build wishlist`. Specs in the old folder still work.

## 1.1.0

**New terminal screens**
- Questions are answered with the arrow keys and Enter instead of typed words.
- Tools, and the files to remove, are lists: Space ticks or unticks, Enter continues.
- The plan is shown in a box with colours for what is removed, replaced, changed and created.
- Slow steps show progress.
- When files would be removed, "No" is selected first, so Enter alone never removes anything.

**Changed**
- The npm package now has one dependency, `@clack/prompts`, with a fixed version. The plugin inside Claude still has none.

## 1.0.1

**Documentation**
- Complete guides for setup, daily use, tools, commands and problems, and a complete guide in Persian.
- Pages about security and privacy, and about contributing.

**Changed**
- The npm page, the plugin and the GitHub repository link to each other.
- New versions are tested and published from GitHub, with npm's proof of where the package was built.

The plugin itself works as in 1.0.0.

## 1.0.0

First version on npm, under the new name AHAIDevTools (before: AHDevelopTools).

**New**
- `npx ahaidevtools` and `pnpm dlx ahaidevtools`: install, interactive setup, check, backup, restore, uninstall.
- Setup asks whether to start from scratch or to keep what exists, and lets you choose each tool.
- CodeGraph as an optional tool, with its statistics and update check off.
- Setup is offered in empty projects too.
- Checks from a repository run only after you agree to them once on your computer.

**Changed**
- Figma and Playwright are chosen for each project instead of loading everywhere. Playwright has a fixed version.
- The UI/UX skill loads 21 to 23% less for typical screens. All earlier rules are kept.
- taste-skill is limited to marketing pages, because its newer version also offers itself for dashboards.
- TypeScript navigation is now really offered by setup. Before, only the README mentioned it.

**Fixed**
- The installer no longer registers a temporary folder, and no longer saves a new settings backup when nothing changes.
- Missing font licenses and version number added. A compiled Python file removed.
