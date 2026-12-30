---
description: How to plan a change to this project. Use whenever plan mode is on and the request changes the project.
user-invocable: false
---

Write a plan that another session, on a smaller model, can build from without seeing this conversation. Do not write product code. Always reply in English, whatever language the user writes in, unless they explicitly ask for another. Write the plan in English.

If the task changes a user flow or is still vague, load `ahaidevtools:product-design` before step 1.

## 1. Look

Read `structure.md` and `components.md` in `.claude/ahaidevtools/docs/` first, when they exist. Then find the code this task touches and the closest existing example to follow. Read only what the plan depends on. Do not send subagents for this unless the codebase is large and unfamiliar.

For a small, clear change to one or two files, the plan is a few lines: what changes, where, and how to check it. Skip the rest of this page.

## 2. Ask

Use AskUserQuestion for decisions that would change the result and that the code cannot answer. Put them in one round where possible, with your recommendation first. Do not ask about things that have an obvious default. State those defaults in the plan.

## 3. Design, only for visible UI

- **A design exists** (Figma link, image, mockup): read it once and record in the plan what the builder needs: layout, spacing, colors as project tokens, every state, and behaviour at each width. Keep the link.
- **No design exists**: load `ahaidevtools:product-design` and describe the design in the plan: a text sketch of the layout, the tokens and components, the states and the widths. Plan mode allows no other files. If it has to be seen to be judged, make a mockup the first step, and say that the user approves it before the next one.

## 4. Write the plan

Use the plan file that Claude Code names. It is the spec that the builder and the reviewers read.

```markdown
# <Title>
UI: yes | no
Sensitive: yes | no

## Goal
One or two sentences.

## Decisions
What was chosen, and why when it is not obvious.

## Design
Omit when UI is no.

## Steps
1. Ordered steps. Each names its files and can be checked by itself.

## Reuse
Existing components, hooks and API functions to use, with paths. Each new shared one, and why nothing existing fits.

## Acceptance
- [ ] Statements that can be tested, including error and empty cases.

## Out of scope

Build this with the `ahaidevtools:build` skill.
```

Keep the last line in every plan, also a short one: it still works when the conversation was cleared.

Set `Sensitive: yes` when the task touches sign-in, permissions, payments, personal data, file upload, raw HTML, or secrets.

Keep it under about 80 lines. If it needs more, split the task and say in which order to build the parts.

## 5. Approval

Call ExitPlanMode. That is where the user approves the plan or asks for changes, so do not ask for approval in another way. After the approval, build at once.
