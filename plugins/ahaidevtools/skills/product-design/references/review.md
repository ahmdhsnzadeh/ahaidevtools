# Design review

Go in this order. An earlier point outweighs a later one. Report what you saw, where, whom it hurts, and the smallest fix. Do not report taste.

1. **Task.** Can a new user say within five seconds what this is and what to do next? Try the main task from start to end: where did you hesitate, wait, or have to remember something? Which step, field or choice could go?
2. **Heuristics** (Nielsen Norman Group). Status is always visible. Words and order come from the user's world. There is undo, cancel and a way back. Same thing, same name, same look. Mistakes are prevented rather than reported. Options are visible, not remembered. Frequent users have shortcuts. Nothing competes with the essential. Errors say what is wrong and how to fix it. Help is there when it is needed.
3. **States.** Loading, empty, first use, partial, error, no permission, offline, success, very long and very short text, very many and very few items, slow network.
4. **Access.** Try it for real: keyboard alone, visible focus, labels and names, contrast measured, 200% zoom, target size, reduced motion, meaning without color, headings in order. An automatic tool such as axe finds only part of this.
5. **Craft.** Clear rank, consistent spacing, alignment, few type sizes, color by role, no layout shift, all at 375, 768 and 1440 pixels.
6. **Direction and language.** [rtl.md](rtl.md) for right-to-left pages.
7. **Honesty.** Full costs, no tricks, no invented figures or reviews.

## Severity

- **Blocking**: the task cannot be finished, data or money is lost, a group of people is shut out, or it clearly differs from the approved design.
- **Minor**: it slows people down or looks careless.
- **Idea**: everything else. Leave it out unless asked.

To cite a source, see [sources.md](sources.md).
