---
description: How to build an approved plan. Use right after a plan is approved, or when the user asks to build a saved one.
user-invocable: false
---

Always reply in English, whatever language the user writes in, unless they explicitly ask for another.

The plan is the one just approved. Plans are saved in `.claude/ahaidevtools/specs/`, which git ignores, so list it with `ls`; in a git worktree look in the main checkout, the first path of `git worktree list`. If it is not clear which plan is meant, ask.

## 1. Prepare

- Run `git status`. If there are unrelated uncommitted changes, ask what to do with them.
- On the default branch, create a branch for this work. Note the starting commit: the reviewer needs it.

## 2. Build

**Who builds.** Follow what you were told when the plan was approved. If you were told nothing: a Sonnet model builds here. Another model gives the building to `ahaidevtools:builder` in one call, with the path of the plan and anything decided since, and does not build or re-read the code itself. When it comes back with a question, ask the user, then continue the same agent. A plan of one or two small files is always built here.

- Work through the steps in order. Do not split them over several agents.
- Load `ahaidevtools:frontend-rules` before the first edit of React or TypeScript code, and `ahaidevtools:product-design` for `UI: yes` without a finished design. Load nothing else unless a step needs it.
- Stay inside the structure in `.claude/ahaidevtools/docs/structure.md`, and reuse what `components.md` beside it lists. A new shared component that the plan does not name needs the user's yes.
- Save every screenshot in `.claude/ahaidevtools/screenshots/`, and a mockup beside the plan, never beside the code. If `git check-ignore .claude/ahaidevtools/screenshots/x` prints nothing, first add `.claude/ahaidevtools/screenshots/` and `.claude/ahaidevtools/specs/` to `.gitignore`. Never ignore the whole `.claude/ahaidevtools/` folder: the documents in it belong in git.
- Claude Code protects `.claude/`, so it may ask the user before you write there. If they refuse, do not write it another way.
- Add no dependency, abstraction or feature that the plan does not ask for.
- Write tests for the acceptance items that contain logic, if the project has a test setup.
- After each step run only the checks that concern it. The full set runs by itself when you finish.
- If the plan is wrong or impossible at some point, stop and ask. Do not redesign it quietly.

## 3. Review, only when it pays

First run every command in `.claude/ahaidevtools.json` and fix failures.

- `ahaidevtools:code-reviewer`: when the plan says `Sensitive: yes`, or the change has logic in more than two files. For anything smaller, read your own diff once.
- `ahaidevtools:ui-reviewer`: when the plan says `UI: yes` and the change is more than wording or one small style. Start the app first and pass its URL and the pages to look at.

Start them together, each with the path of the plan and the starting commit. Judge each finding yourself. Fix those that are real and break correctness, security or the plan. Skip matters of taste.

Only if you fixed a blocking finding, send the same reviewer the list of fixes and ask it to check those and nothing else. There is no third round. Whatever is still open goes to the user as a question.

## 4. Hand over

If this work added, moved or removed a shared component, hook, folder or API function, update that line in `.claude/ahaidevtools/docs/`. Otherwise leave the documentation alone.

Stop any server you started and report briefly:

- what was built, and any departure from the plan
- each acceptance item and check, with its real result
- findings fixed, and findings skipped with the reason
- anything not verified, said plainly
- for UI, where the screenshots are

Then ask whether to commit. Do not commit, push or open a merge request before the user says yes, also in auto mode. After a yes, make one commit with only the files of this work: code, tests and the `.claude/ahaidevtools/docs/` lines it changed. Never add plans, mockups, screenshots, handoffs or backups, and write no summary files. Ask separately before pushing or opening a merge request.
