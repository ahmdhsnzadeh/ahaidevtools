# Daily use

## A feature, from idea to commit

### 1. Plan

Turn on Claude's plan mode: type `/plan` in front of the task, press Shift+Tab, or choose **Plan** in the desktop app. Then describe what you want.

Claude looks at the code and the closest existing example, asks what only you can decide, and shows a short plan. If the feature has a visible interface and there is no design, the plan describes one. When it has to be seen first, a mockup is the first step.

**First approval:** approve the plan, or say what to change. Plans are saved in `.claude/ahaidevtools/specs/`, which stays on your computer.

### 2. Build

This starts by itself after your approval. Choose auto mode there if you do not want to confirm each edit. If you leave plan mode by hand, say that it may start.

Claude works through the steps on a separate branch, reuses your components, and asks when the plan does not fit. A change with logic in several files, or a sensitive one, is reviewed by a code reviewer. A visible change is also looked at in the running app at three widths. Small changes skip both. There are at most two review rounds.

**Second approval:** Claude reports what was built, the result of each check, and what it could not verify. It commits only after your yes, also in auto mode, and asks again before it pushes.

### When you do not need a plan

For a small change to one or two files, ask directly. The automatic checks still run.

## Which model does what

| Part | Terminal | Desktop app |
|---|---|---|
| Plan mode | Opus | the model in the model menu. If it is not Opus, Claude gives the planning to an Opus agent |
| Building | Sonnet | Sonnet: the session's own model, or the builder agent when you chose another one |
| Reviewers | Sonnet | Sonnet |
| Everything else | Sonnet | the model in the model menu |
| Automatic checks | none | none |

In the terminal this is Claude Code's own setting `opusplan`. Setup writes it to `.claude/settings.local.json`, only for you and only in this project. A model that the project already names stays, and so does one that you choose with `/model`. To turn it off, set `"model"` there to the one you want.

The desktop app starts each session with the model from its menu, which wins over that setting. So there the plugin uses agents. **Opus in the menu is the simplest choice:** it plans itself, and gives the building to Sonnet.

## Continue somewhere else

```
/ahaidevtools:handoff
```

This writes one file in `.claude/ahaidevtools/handoffs/`: the goal, the state, the decisions, the changed files, the steps that are left and how to continue. Any person or AI tool can use it, also without this plugin. Git ignores the file, so send or copy it yourself. It does not contain your code: push or copy that too.

## What goes to git

Each feature is one commit with the code, its tests and the lines of `.claude/ahaidevtools/docs/` that really changed. Plans, mockups, handoffs, backups, screenshots and local settings never go to git: setup adds them to `.gitignore` once. You can delete finished plans from `.claude/ahaidevtools/specs/` at any time.

## Keeping the documentation current

Building updates the lines it affects. After large changes made in another way:

```
/ahaidevtools:update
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

Claude loads a skill when the task needs it. You can also ask for one in your own words.

| Skill | For |
|---|---|
| `product-design` | Designing and reviewing screens, forms, tables, dashboards, shops and right-to-left interfaces |
| `frontend-rules` | React, Next.js and TypeScript code |
| `persian-writing` | Persian text, and Persian documents in Word, PDF, HTML and more |

A skill that you leave out in setup stays installed, but Claude may not use it in that project.

## Language of the conversation

Claude always replies in English, whatever language you write in. To get another language, ask for it in the conversation, for example "reply in German". Text for your product and documents stays in the language the task needs.

## Using less of your plan

The plugin does this by itself:

- At the start of a session Claude gets one line for each tool you chose, saying what it is for, and the rule to use nothing just in case.
- Skills, reviewers and agents are used only when the task is large enough for them.
- Backup, restore, update and handoff cost nothing until you use them.

You can help:

- Ask directly for small changes, without plan mode.
- Start a new conversation for a new task.
- Choose only the tools you use. Each server and plugin adds text to every session.
- Keep `AGENTS.md` short. Claude reads it in every session.
