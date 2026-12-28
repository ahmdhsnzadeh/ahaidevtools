# Interface craft

**[S]** marks a standard: WCAG 2.2 or Core Web Vitals. The rest are sound defaults, and a project's own system overrides them.

## Hierarchy and layout

- One dominant element for each view. Build rank with size, weight, space and position before color.
- Space shows relationship: clearly less inside a group than between groups. Use a 4 or 8 pixel scale and nothing outside it.
- To separate, prefer space, then a subtle background, then a line, then a box. No cards inside cards.
- Align to few edges. Text aligns to the start side. Center only short, standalone pieces.
- Reading width 45 to 75 characters. Do not stretch forms across a wide screen.
- Density follows the job: roomy for reading and buying, compact for all-day panel work.
- Common things stay in common places. Be original in content and brand, not in where the menu is.

## Type

- At most two families and two or three weights. Clear scale steps, for example 12, 14, 16, 20, 24, 32, 40.
- Body text and inputs 16 pixels or more on phones. Below that, iOS zooms in on input focus.
- Line height about 1.5 for text, 1.1 to 1.3 for large headings.
- Numbers in tables: tabular figures, digits lined up.
- The page works at 200% zoom **[S]**. Never disable zoom.

## Color

- Define roles, not shades: surface, text, muted text, border, primary, success, warning, danger. Components use roles only.
- The primary color belongs to the main action. If everything has it, nothing is primary.
- Contrast **[S]**: 4.5:1 for normal text, 3:1 for large text, icons, input borders and focus marks. Measure it, also in dark mode, on hover and on images.
- Color never carries meaning alone: add text, an icon or a shape **[S]**.
- Dark mode has its own values: dark grey surfaces, softened colors, lighter surfaces for higher layers. Set `color-scheme`.

## Controls

- Controls look like controls. A button does something, a link goes somewhere, and the HTML matches.
- Labels say the result: "Save address", not "Submit" or "OK". One action, one name everywhere.
- Targets at least 24 by 24 pixels **[S]**, by default 44 by 44 for touch, with space between neighbours.
- States: rest, hover, focus, pressed, disabled, loading, error. Nothing depends on hover alone.
- Prefer an enabled button that explains what is missing over a disabled one that does not.
- Keyboard focus is visible, never under a sticky header **[S]**, and follows the reading order. Escape closes, and focus returns to where it came from.
- Anything done by dragging can also be done by tapping **[S]**.
- Icons that are not universal have a text label. Icon-only buttons have an accessible name **[S]**.

## Feedback

- Under 0.1 seconds feels instant. After about 1 second show progress. After about 10 seconds show how far it is and allow cancelling.
- Content loads as a skeleton of the final layout, an action as a spinner inside its button. Very short waits show nothing, to avoid flicker.
- Update at once when failure is rare and reversible, and roll back visibly on failure. Never for payments.
- Say what happened next to where it happened. Toasts only for things that may be missed.
- Undo is better than "Are you sure?". Confirm only what cannot be undone, and name the object in the button: "Delete invoice 1042".
- Error text: what happened, why if it helps, what to do now. Keep what was typed. Do not blame.
- Empty states say what will appear here and offer the first action. An empty search result offers a way on.

## Motion

- Motion explains where something came from, what changed, what belongs together. Otherwise leave it out.
- About 100 to 200 ms for small changes, 200 to 400 for larger ones. Ease out when entering, faster when leaving, always interruptible.
- Animate `transform` and `opacity`. Respect `prefers-reduced-motion`. Nothing flashes more than three times a second **[S]**.

## Responsive

- Start with the narrow screen: it forces the priority. Break where the content breaks, not at device names.
- Rearrange, do not just shrink. Tables become lists, or scroll inside their own area with the first column fixed. The page never scrolls sideways at 320 pixels **[S]**.
- On phones: main actions within thumb reach, safe areas respected, the active field never under the keyboard.
- Container queries for components that live in different widths.

## Speed

For at least 75% of visits: largest element within 2.5 s, reaction to input within 200 ms, layout shift at most 0.1 **[S]**. Reserve room for images, ads and late content. Budget fonts and images while designing, not afterwards.

## Words

Write the interface text with the design, not after it: short, concrete, active. The first words carry the meaning. No jokes in errors. Dates, numbers and currency follow the reader's locale.
