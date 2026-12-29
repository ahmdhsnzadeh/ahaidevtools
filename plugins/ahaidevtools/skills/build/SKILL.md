---
description: Build an approved spec, run the checks, get it reviewed, and hand it over for final approval.
argument-hint: <spec name>
disable-model-invocation: true
model: sonnet
---

Spec: $ARGUMENTS

Always reply in English, whatever language the user writes in, unless they explicitly ask for another. A name such as `wishlist` means `.claude/ahaidevtools/specs/wishlist.md`. Git ignores that folder, so list it with `ls`, and in a git worktree look in the main checkout, the first path of `git worktree list`. If this project still has `.ahaidevtools/`, `docs/ai/` or its specs in `specs/`, from before 1.3.0, use the files there and suggest `/ahaidevtools:init` with the answer No, which moves them. If no spec was named, list the approved ones and ask which. If its status is not `approved`, say so and stop.

## 1. Prepare

- Read the spec and the files it names.
- Run `git status`. If there are unrelated uncommitted changes, ask what to do with them.
- On the default branch, create a branch for this work. Note the starting commit: the reviewers need it.

## 2. Build

- Work through the steps in order, in this conversation. Do not hand them to subagents.
- For front-end code, load `ahaidevtools:frontend-rules` before the first edit. For `UI: yes` without a Figma design, also load `ahaidevtools:product-design`.
- Stay inside the structure in `.claude/ahaidevtools/docs/structure.md`, and reuse what `components.md` beside it lists. A new shared component that the spec does not name needs the user's yes.
- Save every screenshot in `.claude/ahaidevtools/screenshots/`, never beside the code or the spec. If `git check-ignore .claude/ahaidevtools/screenshots/x` prints nothing, first add the line `.claude/ahaidevtools/screenshots/` to `.gitignore`. Never ignore the whole `.claude/ahaidevtools/` folder: the documents in it belong in git.
- Claude Code protects `.claude/`, so it may ask the user before you write there. They can allow it for the whole session. If they refuse, do not write it another way.
- Add no dependency, abstraction or feature that the spec does not ask for.
- Write tests for the acceptance items that contain logic, if the project has a test setup.
- After each step run only the checks that concern it. The full set runs by itself when you finish.
- If the spec is wrong or impossible at some point, stop and ask. Do not redesign it quietly.

## 3. Review, at most two rounds

First run every command in `.claude/ahaidevtools.json` and fix failures, so that reviewers do not spend time on what a tool can find.

**Round 1.** Start these together, giving each the spec path and the starting commit:
- `ahaidevtools:code-reviewer`, always
- `ahaidevtools:ui-reviewer`, only when the spec says `UI: yes`. Start the app first and pass its URL and the pages to look at.

Judge each finding yourself. Fix those that are real and break correctness, security or the spec. Skip matters of taste.

**Round 2**, only if you fixed a blocking finding. Send the same reviewer the list of fixed findings and ask it to check those and nothing else.

There is no round 3. Whatever is still open goes to the user as a question.

## 4. Second approval

If this work added, moved or removed a shared component, hook, folder or API function, update that line in `.claude/ahaidevtools/docs/`. Otherwise leave the documentation alone.

Tick the acceptance items that you have evidence for, then stop any server you started and report briefly:

- what was built, and any departure from the spec
- each check, with its real result
- findings fixed, and findings skipped with the reason
- anything not verified, said plainly
- for UI, where the screenshots are

Then ask whether to commit. Do not commit, push or open a merge request before the user says yes. After a yes, make one commit with only the files of this work: code, tests and the `.claude/ahaidevtools/docs/` lines it changed. Never add specs, mockups, screenshots, reports or backups, and write no summary files. Set the spec to `Status: done`, and ask separately before pushing or opening a merge request.
