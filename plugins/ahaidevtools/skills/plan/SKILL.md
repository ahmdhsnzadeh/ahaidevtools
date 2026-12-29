---
description: Turn a task into a short approved spec, including the UI design when there is none.
argument-hint: <task, or an existing spec file plus the change>
disable-model-invocation: true
model: opus
---

Task: $ARGUMENTS

Produce a spec that another session can build from without seeing this conversation. Do not write product code. Always reply in English, whatever language the user writes in, unless they explicitly ask for another. Write the spec in English.

If the task changes a user flow or is still vague, load `ahaidevtools:product-design` before step 1.

If the task names an existing spec in `.claude/ahaidevtools/specs/`, revise that file and set its status back to `draft`. If this project still has `.ahaidevtools/`, `docs/ai/` or its specs in `specs/`, from before 1.3.0, use the files there and suggest `/ahaidevtools:init` with the answer No, which moves them.

## 1. Look

Read `structure.md` and `components.md` in `.claude/ahaidevtools/docs/` first, when they exist. Then find the code this task touches and the closest existing example to follow. Read only what the plan depends on. Do not send subagents for this unless the codebase is large and unfamiliar.

If the task is a small, clear change to one or two files, say that it needs no spec and suggest asking for it directly. Stop there.

## 2. Ask

Use AskUserQuestion for decisions that would change the result and that the code cannot answer. Put them in one round where possible, with your recommendation first. Do not ask about things that have an obvious default. State those defaults in the spec.

## 3. Design, only for visible UI

- **A design exists** (Figma link, image, mockup): read it once and record in the spec what the builder needs: layout, spacing, colors as project tokens, every state, and behaviour at each width. Keep the link.
- **No design exists**: load the `ahaidevtools:product-design` skill, make a mockup as it describes, and get it approved together with the spec.

## 4. Write `.claude/ahaidevtools/specs/<short-name>.md`

Specs and mockups are working files for this computer and stay out of git. If `git check-ignore .claude/ahaidevtools/specs/x` prints nothing, first add the line `.claude/ahaidevtools/specs/` to `.gitignore`. Never ignore the whole `.claude/ahaidevtools/` folder: the documents in it belong in git.

Claude Code protects `.claude/`, so it may ask the user before you write there. They can allow it for the whole session. If they refuse, do not write it another way: show the spec in the conversation and ask what to do.

```markdown
# <Title>
Status: draft
UI: yes | no
Sensitive: yes | no

## Goal
One or two sentences.

## Decisions
What was chosen, and why when it is not obvious.

## Design
Link or mockup path, plus states and widths. Omit when UI is no.

## Steps
1. Ordered steps. Each names its files and can be checked by itself.

## Reuse
Existing components, hooks and API functions to use, with paths. Each new shared one, and why nothing existing fits.

## Acceptance
- [ ] Statements that can be tested, including error and empty cases.

## Out of scope
```

Set `Sensitive: yes` when the task touches sign-in, permissions, payments, personal data, file upload, raw HTML, or secrets.

Keep it under about 80 lines. If it needs more, split the task into several specs and say in which order to build them.

## 5. First approval

Show the user a short summary: the goal, the main decisions, the steps, and anything risky. Then use AskUserQuestion to ask whether to approve or change it. Apply changes and ask again.

Only after they approve, set `Status: approved`. Then tell them to start a clean session (`/clear` in the terminal, a new session on the same folder in the desktop app), followed by `/ahaidevtools:build <short-name>`. The clean session keeps token use low. Do not start building here.
