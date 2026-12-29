# Daily use

## A feature, from idea to commit

### 1. Plan

```
/ahaidevtools:plan add a wishlist to the product page
```

Claude looks at the code and the closest existing example, asks what only you can decide, and writes a short spec in `.claude/ahaidevtools/specs/`, which stays on your computer. Claude Code protects the `.claude` folder and may ask before it writes there. You can allow it for the whole session. If the feature has a visible interface and there is no design, it also makes a mockup.

**First approval:** read the summary and approve it, or say what to change.

### 2. Start a new conversation

Use `/clear` in the terminal, or a new session on the same folder in the desktop app. The spec holds everything that is needed, and a clean conversation uses fewer tokens.

### 3. Build

```
/ahaidevtools:build wishlist
```

Claude works through the steps on a separate branch, reuses your components, and asks when the spec does not fit. Then reviewers look at the result: one at the code, and for visible work one at the running interface at three widths. There are at most two review rounds.

**Second approval:** Claude reports what was built, the result of each check, and what it could not verify. It commits only after your yes, and asks again before it pushes.

### When you do not need a plan

For a small change to one or two files, ask directly. The automatic checks still run.

## What goes to git

Each feature is one commit with the code, its tests and the lines of `.claude/ahaidevtools/docs/` that really changed. Specs, mockups, backups, screenshots and local settings never go to git: setup adds them to `.gitignore` once. You can delete finished specs from `.claude/ahaidevtools/specs/` at any time.

## Keeping the documentation current

`/ahaidevtools:build` updates the lines it affects. After large changes made in another way:

```
/ahaidevtools:init refresh
```

## Automatic checks

`.claude/ahaidevtools.json` lists the commands:

```json
{
  "version": 1,
  "checks": ["npm run typecheck", "npm run lint", "npm test"],
  "docs": "done"
}
```

They run when Claude wants to finish and code has changed since the last check. If one fails, Claude sees the output and fixes the cause. After three failed attempts it stops, and you see that the work is **not verified**.

- **You agree once.** The commands come from the repository, so Claude asks before it uses a new or changed list on your computer. Until then they do not run, and you are told so.
- **They need git.** Without a git repository, no checks run.
- **They must finish by themselves.** No watch mode and no development server. Each command may take up to five minutes.
- Changes to Markdown files, specs and `.claude/` do not start them.

Edit the list by hand at any time. An empty list, `[]`, turns the checks off.

## Skills

Claude loads a skill when the task needs it. You can also ask for one by name.

| Skill | For |
|---|---|
| `/ahaidevtools:product-design` | Designing, building and reviewing screens, forms, tables, dashboards, shops and right-to-left interfaces |
| `/ahaidevtools:frontend-rules` | React, Next.js and TypeScript code |
| `/ahaidevtools:persian-writing` | Persian text, and Persian documents in Word, PDF, HTML and more |

A skill that you leave out in setup stays installed, but Claude may not use it in that project.

## Language of the conversation

Claude always replies in English, whatever language you write in. To get another language, ask for it in the conversation, for example "reply in German". Text for your product and documents stays in the language the task needs.

## Using less of your plan

- Start a new conversation between planning and building.
- Ask directly for small changes.
- Choose only the tools you use. Each server and plugin adds text to every session.
- Keep `AGENTS.md` short. Claude reads it in every session.
