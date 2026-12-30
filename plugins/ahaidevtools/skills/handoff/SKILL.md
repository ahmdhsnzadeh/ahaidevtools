---
description: Write a handoff of this session's work, to continue it somewhere else.
argument-hint: "[what to focus on]"
disable-model-invocation: true
---

Focus: $ARGUMENTS

Write one Markdown file from which a person or any AI tool can continue this work, without this conversation, this plugin or this computer. Write it in English unless the user asks for another language.

Use what you know from this session. Run only `git status --short`, `git diff --stat`, `git branch --show-current` and `git log --oneline -5` to get the facts right. Do not explore the project again.

Save it as `.claude/ahaidevtools/handoffs/<yyyy-mm-dd>-<short-name>.md`. If `git check-ignore .claude/ahaidevtools/handoffs/x` prints nothing, first add the line `.claude/ahaidevtools/handoffs/` to `.gitignore`. Claude Code may ask the user before you write there. If they refuse, show the text in the conversation instead.

```markdown
# Handoff: <task>
Date, project, branch, last commit, and whether there are uncommitted changes

## Goal
What the user wants, and how we know it is finished.

## State
Done, in progress, not started. For each check: the command and its real result, or "not run".

## Decisions
What was chosen and why, what was tried and did not work, and what the user ruled out.

## Files
Each changed or important file, relative to the project, with one line on its part.

## The plan
The steps that are left, in full. Do not point to a plan file: it is not in git.

## Open questions and risks

## Continue
How to install, run and check the project, then the very next step.
```

Leave out empty sections. Keep it under about 120 lines, with facts instead of a story of the conversation. Never include passwords, keys, tokens or private data: name the variable, not its value. Say plainly what is not verified.

Then give the user the path and a one-line prompt to start with elsewhere. If there are uncommitted or unpushed changes, say that the handoff does not contain the code, so it has to be pushed or copied too.
