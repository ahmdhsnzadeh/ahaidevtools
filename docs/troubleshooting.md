# Problems

Start with this. It names what is missing and how to fix it:

```bash
npx ahaidevtools check
```

## The commands do not appear in Claude

- Close Claude completely, also from the tray or menu bar, and open it again.
- In the desktop app, use a **Local** session. Plugins on your computer do not load in cloud or WSL sessions.
- With WSL, install inside WSL as well, because it has its own home folder.

## The commands appear twice

A copy that you uploaded is on your claude.ai account. Remove it there on the Plugins page.

## npx starts an old version

```bash
npx ahaidevtools@latest install
```

Then restart Claude.

## pnpm starts an old version

`pnpm dlx` reuses its saved copy for about a day, even with `@latest`. This command gets a new one:

```bash
pnpm --config.dlxCacheMaxAge=0 dlx ahaidevtools@latest
```

The first line shows the version.

## pnpm warns about a very new version

pnpm can hold back versions that were published recently. Wait a day, or use `npx`.

## Setup says a file is not valid

Correct or rename the file that it names, then run setup again. Nothing was changed.

## Setup says the project changed after you approved

A file changed between the list and your confirmation. Run setup again and look at the new list.

## A server such as CodeGraph or Playwright does not start

- Restart Claude and approve the server when it asks.
- The first start downloads files and can take some minutes.
- Playwright needs Google Chrome.

## An extra plugin was not installed

ponytail, taste-skill and TypeScript navigation need the `claude` command. In the desktop app, add them with the **+** button, under Plugins.

## Specs from an earlier version are still in git

Before 1.2.0 they were in `specs/`. Run setup again and answer **No**: it adds `specs/` to `.gitignore` when the folder holds only specs, mockups and screenshots. If they were already committed, this takes them out of git and keeps the files on your computer:

```bash
git rm -r --cached specs
```

Then commit. Check the folder first if you also keep your own files in it.

## The checks do not run

- The project must be a git repository.
- You must have agreed to the commands on this computer. Claude asks at the start of a session.
- `checks` in `.claude/ahaidevtools.json` must not be empty.

## "This work is NOT verified"

A check failed three times in a row, or nobody on this computer has agreed to the checks. Run the named command yourself to see the reason.

## Claude keeps suggesting setup in a project

Tell Claude that you do not want setup here. It remembers this for the project.

## I want everything back as it was

```bash
npx ahaidevtools restore
```

```bash
npx ahaidevtools uninstall
```

Run them in this order. The first is for the project, the second for this computer.

## Still not working

[Open an issue](https://github.com/ahmdhsnzadeh/ahaidevtools/issues/new) with your operating system, the output of `npx ahaidevtools check`, and what you did. Remove private paths and names first.
