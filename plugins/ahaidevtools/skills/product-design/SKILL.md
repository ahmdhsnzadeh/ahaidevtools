---
description: UI/UX design. Use to design, redesign or critique screens, flows, forms, dashboards or right-to-left UI, or to build UI that has no design. Not for code-only or wording changes.
user-invocable: false
---

# Product design

Good design here means that a real person finishes a real task, sooner and with fewer mistakes. Looks serve that.

## Which source wins

1. What the user asked for
2. The approved design (Figma, image, mockup): build it faithfully. Raise problems, do not redesign quietly.
3. The project's design system, tokens and components
4. This skill
5. Taste

`taste-skill`, when installed, is only for public marketing pages and portfolios with **no** approved design. For panels, dashboards, admin screens, forms and checkout this skill decides, even if taste-skill offers itself. Never use it to reinterpret a Figma file.

## Read only what the task needs

| Task | File |
|---|---|
| New feature, unclear request, whole flow | [product.md](references/product.md) |
| Any screen: layout, type, color, controls, feedback, motion | [interface.md](references/interface.md) |
| Forms, sign-in | [forms.md](references/forms.md) |
| Search, filters, tables, admin panels, dashboards | [data.md](references/data.md) |
| Product pages, cart, checkout, payment | [shop.md](references/shop.md) |
| AI features, notifications, permission requests | [ai-and-permissions.md](references/ai-and-permissions.md) |
| Persian, Arabic or other right-to-left interface | [rtl.md](references/rtl.md) |
| Critique or final check | [review.md](references/review.md) |

A small change to an existing screen needs only steps 6 and 7.

## Way of working

1. **Frame.** Before drawing, write four lines: who, in which situation, what they want to finish, how we will know it worked. If an answer would change the design and you cannot find it, ask. Mark guesses as guesses.
2. **Flow before screens.** List the steps from entry to done, with the way back, failure and return visit. Remove every step, field and decision that is not needed. A removed screen beats a beautiful one.
3. **Priority.** One main question and one main action for each screen. Rank the content. What is third in rank must not look first.
4. **Structure.** Lay it out in grey: groups, order, alignment. If the hierarchy fails without color, color will not save it.
5. **Look.** Existing project: use its tokens and components, and invent nothing. New project: settle type scale, spacing scale, color roles, corner radius and one recognisable idea from the subject itself, and record them as tokens. Avoid the generic machine look: purple gradients, three equal cards with icons, everything centered, glass and glow, emoji as icons, a small capitalised label over every heading, invented numbers and testimonials.
6. **Every state.** Loading, empty, first use, partial, error, no permission, offline, success, very long and very short content, very many and very few items. Only the happy state is not finished.
7. **See it.** Look at 375, 768 and 1440 pixels, with the keyboard alone, with real text in the real language. Then go through [review.md](references/review.md) and fix what you find.

## Making a mockup

In plan mode, describe the design in the plan. When a mockup is a step of the plan, draw one self-contained HTML file at `.claude/ahaidevtools/specs/<short-name>.mockup.html`, with no build step. Use the project's real token values and realistic content. Show the main screen at phone and desktop width, and the states that matter below it. Offer one direction with its reason, and two only if the choice is truly open.

## Explaining a choice

Give the reason in one line, in terms of the person or the evidence. Say whether it is a standard, a research finding, or your judgement. Never invent a study or a percentage.
