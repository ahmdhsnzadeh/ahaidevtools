# UI/UX rule map

Every rule of the original `product-design` skill, and where it is now. Made while rewriting it for version 1.0.0: rules were matched by wording, and every weak match was checked by eye.

| # | Original place | Rule | Now |
|---|---|---|---|
| 1 | SKILL.md, Product design | Good design here means that a real person finishes a real task, sooner and with fewer mistakes. | SKILL.md:7 |
| 2 | SKILL.md, Product design | Looks serve that. | SKILL.md:7 |
| 3 | SKILL.md, Which source wins | What the user asked for | SKILL.md:11 |
| 4 | SKILL.md, Which source wins | The approved design (Figma, image, mockup): build it faithfully. | SKILL.md:12 |
| 5 | SKILL.md, Which source wins | Raise problems, do not redesign quietly. | SKILL.md:12 |
| 6 | SKILL.md, Which source wins | The project's design system, tokens and components | SKILL.md:13 |
| 7 | SKILL.md, Which source wins | If the `taste-skill` plugin is installed, use it only for public marketing pages and portfolios that have **no** approved design. | SKILL.md:17 |
| 8 | SKILL.md, Which source wins | Not for panels, admin screens, forms or checkout, and never to reinterpret a Figma file. | SKILL.md:17 |
| 9 | SKILL.md, Read only what the task needs | / Task / File / | SKILL.md:21 |
| 10 | SKILL.md, Read only what the task needs | / New feature, unclear request, whole flow / [product.md](references/product.md) / | SKILL.md:23 |
| 11 | SKILL.md, Read only what the task needs | / Any screen: layout, type, color, states, motion / [interface.md](references/interface.md) / | SKILL.md:24 |
| 12 | SKILL.md, Read only what the task needs | / Forms, login, search, tables, dashboards, shop, checkout, AI features / [patterns.md](references/patterns.md) / | SKILL.md:26 |
| 13 | SKILL.md, Read only what the task needs | / Persian, Arabic or other right-to-left interface / [rtl.md](references/rtl.md) / | SKILL.md:29 |
| 14 | SKILL.md, Read only what the task needs | / Critique or final check / [review.md](references/review.md) / | SKILL.md:30 |
| 15 | SKILL.md, Way of working | Frame.** Write four lines before drawing: who, in which situation, what they want to finish, how we will know it worked. | SKILL.md:36 |
| 16 | SKILL.md, Way of working | If the answer to one would change the design and you cannot find it, ask. | SKILL.md:36 |
| 17 | SKILL.md, Way of working | Mark guesses as guesses. | SKILL.md:36 |
| 18 | SKILL.md, Way of working | Flow before screens.** List the steps from entry to done, including the way back, failure and return visit. | SKILL.md:37 |
| 19 | SKILL.md, Way of working | Remove every step, field and decision that is not needed. | SKILL.md:37 |
| 20 | SKILL.md, Way of working | A removed screen beats a beautiful one. | SKILL.md:37 |
| 21 | SKILL.md, Way of working | Priority.** Each screen has one main question and one main action. | SKILL.md:38 |
| 22 | SKILL.md, Way of working | Rank the content. | SKILL.md:38 |
| 23 | SKILL.md, Way of working | What is third in rank must not look first. | SKILL.md:38 |
| 24 | SKILL.md, Way of working | Structure.** Lay it out in grey first: groups, order, alignment. | SKILL.md:39 |
| 25 | SKILL.md, Way of working | If the hierarchy does not work without color, color will not save it. | SKILL.md:39 |
| 26 | SKILL.md, Way of working | Look.** Existing project: use its tokens and components, and invent nothing. | SKILL.md:40 |
| 27 | SKILL.md, Way of working | New project: settle type scale, spacing scale, color roles, corner radius and one recognisable idea taken from the subject itself, and record them as tokens. | SKILL.md:40 |
| 28 | SKILL.md, Way of working | Avoid the generic machine look: purple gradients, three equal cards with icons, everything centered, glass and glow, emoji as icons, a small capitalised label over every heading, invented numbers and testimonials. | SKILL.md:40 |
| 29 | SKILL.md, Way of working | Every state.** Loading, empty, first use, partial, error, no permission, offline, success, and very long or very short content. | SKILL.md:41 |
| 30 | SKILL.md, Way of working | A design with only the happy state is not finished. | SKILL.md:41 |
| 31 | SKILL.md, Way of working | See it.** Look at it at 375, 768 and 1440 pixels, with the keyboard alone, and with real text in the real language. | SKILL.md:42 |
| 32 | SKILL.md, Way of working | Then go through [review.md](references/review.md) and fix what you find. | SKILL.md:42 |
| 33 | SKILL.md, Making a mockup | For the plan stage, draw one self-contained HTML file at `.claude/ahaidevtools/specs/<short-name>.mockup.html`, with no build step. | SKILL.md:46 |
| 34 | SKILL.md, Making a mockup | Use the project's real token values and realistic content. | SKILL.md:46 |
| 35 | SKILL.md, Making a mockup | Show the main screen at phone and desktop width, and the states that matter below it. | SKILL.md:46 |
| 36 | SKILL.md, Making a mockup | Offer one direction with its reason. | SKILL.md:46 |
| 37 | SKILL.md, Making a mockup | Offer two only if the choice is truly open. | SKILL.md:46 |
| 38 | SKILL.md, When explaining a choice | Name the reason in terms of the person or the evidence, in one line. | SKILL.md:50 |
| 39 | SKILL.md, When explaining a choice | Say whether it is a standard, a research finding, or your judgement. | SKILL.md:50 |
| 40 | SKILL.md, When explaining a choice | Never invent a study or a percentage. | SKILL.md:50 |
| 41 | references/product.md, Understand the problem | A request for a feature is usually a solution. | references/product.md:5 |
| 42 | references/product.md, Understand the problem | Find the problem under it: what do people do today, and where does it hurt? | references/product.md:5 |
| 43 | references/product.md, Understand the problem | Write it as a situation: | SKILL.md:36 |
| 44 | references/product.md, Understand the problem | When [situation], I want to [action], so I can [result].* | references/product.md:6 |
| 45 | references/product.md, Understand the problem | Separate what is known (data, support messages, what the user said), what is assumed, and what is unknown. | references/product.md:7 |
| 46 | references/product.md, Understand the problem | The riskiest assumption is tested first. | references/product.md:7 |
| 47 | references/product.md, Understand the problem | Ask for evidence that exists: analytics, search terms, complaints, recordings. | references/product.md:8 |
| 48 | references/product.md, Understand the problem | Do not make up personas or numbers. | references/product.md:8 |
| 49 | references/product.md, Decide | Smallest version that solves the whole problem for one kind of user, rather than half a solution for everyone. | references/product.md:12 |
| 50 | references/product.md, Decide | Compare options by value to the user, confidence in that value, and effort. | references/product.md:13 |
| 51 | references/product.md, Decide | Say what will not be built. | references/product.md:13 |
| 52 | references/product.md, Decide | For each decision, ask how hard it is to undo. | references/product.md:14 |
| 53 | references/product.md, Decide | Easy to undo: decide quickly. | references/product.md:14 |
| 54 | references/product.md, Decide | Hard to undo (data model, prices, permissions, names in links): slow down. | references/product.md:14 |
| 55 | references/product.md, Measure | One success measure close to the task: completion rate, time to finish, error rate, or return within a week. | references/product.md:18 |
| 56 | references/product.md, Measure | One guardrail that must not get worse, such as support requests, refunds or page speed. | references/product.md:19 |
| 57 | references/product.md, Measure | Say which event records each one. | references/product.md:20 |
| 58 | references/product.md, Measure | If nothing can be measured, name the observation that would show success. | references/product.md:20 |
| 59 | references/product.md, Shape the flow | Start from the result and walk backwards. | references/product.md:24 |
| 60 | references/product.md, Shape the flow | What is the least we must know to deliver it? | references/product.md:24 |
| 61 | references/product.md, Shape the flow | Give value before asking for something. | references/product.md:25 |
| 62 | references/product.md, Shape the flow | Registration, permissions and settings come when their benefit is visible. | references/product.md:25 |
| 63 | references/product.md, Shape the flow | Keep a default for each choice, the one most people want, and make it safe. | references/product.md:26 |
| 64 | references/product.md, Shape the flow | Show the few common options and put the rest one level deeper. | references/product.md:27 |
| 65 | references/product.md, Shape the flow | Do not hide what people need often. | references/product.md:27 |
| 66 | references/product.md, Shape the flow | Do not make people remember anything from one step to the next. | references/product.md:28 |
| 67 | references/product.md, Shape the flow | Carry it along. | references/product.md:28 |
| 68 | references/product.md, Shape the flow | Every step has a way back without losing work. | references/product.md:29 |
| 69 | references/product.md, Shape the flow | Leaving and returning continues where they stopped. | references/product.md:29 |
| 70 | references/product.md, Shape the flow | Use the words of the users, not of the database or the organization. | references/product.md:30 |
| 71 | references/product.md, Fair design | Never: preselected paid extras, costs revealed at the end, a decline button that shames, cancelling harder than joining, false scarcity or countdowns, ads that look like content. | references/product.md:34 |
| 72 | references/product.md, Fair design | If the request asks for one, say what it costs in trust, and offer an honest alternative. | references/product.md:34 |
| 73 | references/product.md, Checks with people | Before building something large, watch about five people from the target group try the main task on a mockup. | references/product.md:38 |
| 74 | references/product.md, Checks with people | Give them the goal, not the steps, and stay quiet. | references/product.md:38 |
| 75 | references/product.md, Checks with people | A design review by an AI finds breaches of known rules. | references/product.md:38 |
| 76 | references/product.md, Checks with people | It does not replace this. | references/product.md:38 |
| 77 | references/interface.md, Interface craft | Numbers marked **[standard]** come from WCAG 2.2 or Core Web Vitals. | references/interface.md:3 |
| 78 | references/interface.md, Interface craft | The others are sound defaults, and a project's own system overrides them. | references/interface.md:3 |
| 79 | references/interface.md, Hierarchy and layout | One dominant element for each view. | references/interface.md:7 |
| 80 | references/interface.md, Hierarchy and layout | Build rank with size, weight, space and position before color. | references/interface.md:7 |
| 81 | references/interface.md, Hierarchy and layout | Space shows relationship: inside a group clearly less than between groups. | references/interface.md:8 |
| 82 | references/interface.md, Hierarchy and layout | Use a 4 or 8 pixel scale and no values outside it. | references/interface.md:8 |
| 83 | references/interface.md, Hierarchy and layout | Prefer space, then a subtle background, then a line, then a box. | references/interface.md:9 |
| 84 | references/interface.md, Hierarchy and layout | Do not put cards inside cards. | references/interface.md:9 |
| 85 | references/interface.md, Hierarchy and layout | Align to few edges. | references/interface.md:10 |
| 86 | references/interface.md, Hierarchy and layout | Text aligns to the start side. | references/interface.md:10 |
| 87 | references/interface.md, Hierarchy and layout | Center only short, standalone pieces. | references/interface.md:10 |
| 88 | references/interface.md, Hierarchy and layout | Reading width 45 to 75 characters. | references/interface.md:11 |
| 89 | references/interface.md, Hierarchy and layout | Do not stretch forms across a wide screen. | references/interface.md:11 |
| 90 | references/interface.md, Hierarchy and layout | Density follows the job: roomy for reading and buying, compact for people who work in a panel all day. | references/interface.md:12 |
| 91 | references/interface.md, Hierarchy and layout | Common things stay in common places. | references/interface.md:13 |
| 92 | references/interface.md, Hierarchy and layout | Be original in the content and the brand, not in where the menu is. | references/interface.md:13 |
| 93 | references/interface.md, Type | Two families at most, two or three weights. | references/interface.md:17 |
| 94 | references/interface.md, Type | A scale with clear steps, for example 12, 14, 16, 20, 24, 32, 40. | references/interface.md:17 |
| 95 | references/interface.md, Type | Body text 16 pixels or more on phones. | references/interface.md:18 |
| 96 | references/interface.md, Type | Inputs also 16 or more, or iOS zooms in on focus. | references/interface.md:18 |
| 97 | references/interface.md, Type | Line height about 1.5 for text and 1.1 to 1.3 for large headings. | references/interface.md:19 |
| 98 | references/interface.md, Type | Numbers in tables use tabular figures and align so that digits line up. | references/interface.md:20 |
| 99 | references/interface.md, Type | Allow text to grow: the page works at 200% zoom **[standard]**. | references/interface.md:21 |
| 100 | references/interface.md, Type | Never disable zoom. | references/interface.md:21 |
| 101 | references/interface.md, Color | Define roles, not shades: surface, text, muted text, border, primary, success, warning, danger. | references/interface.md:25 |
| 102 | references/interface.md, Color | Components use roles only. | references/interface.md:25 |
| 103 | references/interface.md, Color | The primary color belongs to the main action. | references/interface.md:26 |
| 104 | references/interface.md, Color | If everything has it, nothing is primary. | references/interface.md:26 |
| 105 | references/interface.md, Color | Contrast **[standard]**: 4.5:1 for normal text, 3:1 for large text, icons, input borders and focus marks. | references/interface.md:27 |
| 106 | references/interface.md, Color | Measure it, also in dark mode, on hover, and on images. | references/interface.md:27 |
| 107 | references/interface.md, Color | Color never carries meaning alone. | references/interface.md:28 |
| 108 | references/interface.md, Color | Add text, an icon or a shape **[standard]**. | references/interface.md:28 |
| 109 | references/interface.md, Color | Dark mode is its own set of values: dark grey surfaces, softened colors, lighter surfaces for higher layers. | references/interface.md:29 |
| 110 | references/interface.md, Color | Set `color-scheme`. | references/interface.md:29 |
| 111 | references/interface.md, Controls | Controls look like controls. | references/interface.md:33 |
| 112 | references/interface.md, Controls | A button does something, a link goes somewhere, and the HTML matches. | references/interface.md:33 |
| 113 | references/interface.md, Controls | Labels say the result: | references/interface.md:34 |
| 114 | references/interface.md, Controls | "Save address", not "Submit" or "OK". | references/interface.md:34 |
| 115 | references/interface.md, Controls | The same action has the same name everywhere. | references/interface.md:34 |
| 116 | references/interface.md, Controls | Target size at least 24 by 24 pixels **[standard]**, and 44 by 44 for touch as a default. | references/interface.md:35 |
| 117 | references/interface.md, Controls | Leave space between neighbours. | references/interface.md:35 |
| 118 | references/interface.md, Controls | Each control has rest, hover, focus, pressed, disabled, loading and error states. | references/interface.md:36 |
| 119 | references/interface.md, Controls | Nothing depends on hover alone. | references/interface.md:36 |
| 120 | references/interface.md, Controls | Prefer an enabled button that explains what is missing over a disabled one that does not. | references/interface.md:37 |
| 121 | references/interface.md, Controls | Visible keyboard focus, never hidden under a sticky header **[standard]**. | references/interface.md:38 |
| 122 | references/interface.md, Controls | Order follows the reading order. | references/interface.md:38 |
| 123 | references/interface.md, Controls | Escape closes, and focus returns to where it came from. | references/interface.md:38 |
| 124 | references/interface.md, Controls | Anything done by dragging can also be done by tapping **[standard]**. | references/interface.md:39 |
| 125 | references/interface.md, Controls | Icons that are not universal have a text label. | references/interface.md:40 |
| 126 | references/interface.md, Controls | Icon-only buttons have an accessible name **[standard]**. | references/interface.md:40 |
| 127 | references/interface.md, Feedback | Under 0.1 seconds feels instant. | references/interface.md:44 |
| 128 | references/interface.md, Feedback | After about 1 second show progress. | references/interface.md:44 |
| 129 | references/interface.md, Feedback | After about 10 seconds show how far it is and allow cancelling. | references/interface.md:44 |
| 130 | references/interface.md, Feedback | Use a skeleton with the final layout for content, and a spinner inside the button for an action. | references/interface.md:45 |
| 131 | references/interface.md, Feedback | Nothing at all for very short waits, to avoid flicker. | references/interface.md:45 |
| 132 | references/interface.md, Feedback | Update at once when failure is rare and reversible, and roll back visibly on failure. | references/interface.md:46 |
| 133 | references/interface.md, Feedback | Never for payments. | references/interface.md:46 |
| 134 | references/interface.md, Feedback | Say what happened next to where it happened. | references/interface.md:47 |
| 135 | references/interface.md, Feedback | Use toasts only for things that may be missed. | references/interface.md:47 |
| 136 | references/interface.md, Feedback | Undo is better than "Are you sure?". | references/interface.md:48 |
| 137 | references/interface.md, Feedback | Confirm only what cannot be undone, and name the object in the button: | references/interface.md:48 |
| 138 | references/interface.md, Feedback | "Delete invoice 1042". | references/interface.md:48 |
| 139 | references/interface.md, Feedback | Error text: what happened, why if it helps, what to do now. | references/interface.md:49 |
| 140 | references/interface.md, Feedback | Keep what was typed. | references/interface.md:49 |
| 141 | references/interface.md, Feedback | Do not blame. | references/interface.md:49 |
| 142 | references/interface.md, Feedback | Empty states say what will appear here and offer the first action. | references/interface.md:50 |
| 143 | references/interface.md, Feedback | An empty search result offers a way on. | references/interface.md:50 |
| 144 | references/interface.md, Motion | Motion explains: where something came from, what changed, what belongs together. | references/interface.md:54 |
| 145 | references/interface.md, Motion | Otherwise leave it out. | references/interface.md:54 |
| 146 | references/interface.md, Motion | About 100 to 200 ms for small changes and 200 to 400 for larger ones. | references/interface.md:55 |
| 147 | references/interface.md, Motion | Ease out when entering, faster when leaving. | references/interface.md:55 |
| 148 | references/interface.md, Motion | It can be interrupted. | references/interface.md:55 |
| 149 | references/interface.md, Motion | Animate `transform` and `opacity`. | references/interface.md:56 |
| 150 | references/interface.md, Motion | Respect `prefers-reduced-motion`. | references/interface.md:56 |
| 151 | references/interface.md, Motion | Nothing flashes more than three times in a second **[standard]**. | references/interface.md:56 |
| 152 | references/interface.md, Responsive | Start with the narrow screen. | references/interface.md:60 |
| 153 | references/interface.md, Responsive | It forces the priority. | references/interface.md:60 |
| 154 | references/interface.md, Responsive | Break where the content breaks, not at device names. | references/interface.md:60 |
| 155 | references/interface.md, Responsive | Rearrange, do not just shrink. | references/interface.md:61 |
| 156 | references/interface.md, Responsive | Tables become lists or scroll inside their own area with the first column fixed. | references/interface.md:61 |
| 157 | references/interface.md, Responsive | The page itself never scrolls sideways at 320 pixels **[standard]**. | references/interface.md:61 |
| 158 | references/interface.md, Responsive | Main actions within thumb reach on phones. | references/interface.md:62 |
| 159 | references/interface.md, Responsive | Respect safe areas. | references/interface.md:62 |
| 160 | references/interface.md, Responsive | The keyboard must not cover the active field. | references/interface.md:62 |
| 161 | references/interface.md, Responsive | Use container queries for components that live in different widths. | references/interface.md:63 |
| 162 | references/interface.md, Speed is part of the design | Good for at least 75% of visits: largest element within 2.5 s, reaction to input within 200 ms, layout shift of at most 0.1 **[standard]**. | references/interface.md:67 |
| 163 | references/interface.md, Speed is part of the design | Reserve room for images, ads and late content. | references/interface.md:67 |
| 164 | references/interface.md, Speed is part of the design | Budget fonts and images while designing, not afterwards. | references/interface.md:67 |
| 165 | references/interface.md, Words | Write the interface text with the design, not after it. | references/interface.md:71 |
| 166 | references/interface.md, Words | Short, concrete, in the active voice. | references/interface.md:71 |
| 167 | references/interface.md, Words | The first words carry the meaning. | references/interface.md:71 |
| 168 | references/interface.md, Words | No jokes in errors. | references/interface.md:71 |
| 169 | references/interface.md, Words | Dates, numbers and currency follow the reader's locale. | references/interface.md:71 |
| 170 | references/patterns.md, Forms | Ask only for what this step needs. | references/forms.md:7 |
| 171 | references/patterns.md, Forms | For each field: what happens if we do not ask? | references/forms.md:7 |
| 172 | references/patterns.md, Forms | The label is always visible above the field, and a placeholder is never the label. | references/forms.md:8 |
| 173 | references/patterns.md, Forms | Mark both required and optional fields. | references/forms.md:9 |
| 174 | references/patterns.md, Forms | Baymard's tests found people miss required fields when only the optional ones are marked. | references/forms.md:9 |
| 175 | references/patterns.md, Forms | Field width hints at the length of the answer. | references/forms.md:10 |
| 176 | references/patterns.md, Forms | Correct `type`, `inputmode` and `autocomplete`. | references/forms.md:10 |
| 177 | references/patterns.md, Forms | Allow pasting. | references/forms.md:10 |
| 178 | references/patterns.md, Forms | Accept any reasonable format (spaces, dashes, Persian or Latin digits) and clean it up in code. | references/forms.md:11 |
| 179 | references/patterns.md, Forms | Check when leaving a field, not on the first letter. | references/forms.md:12 |
| 180 | references/patterns.md, Forms | After an error, check again while typing, so it disappears as soon as it is fixed. | references/forms.md:12 |
| 181 | references/patterns.md, Forms | The message sits next to its field, is linked to it for screen readers, and names the exact problem: | references/forms.md:13 |
| 182 | references/patterns.md, Forms | "The card number is 2 digits short", not "Invalid value". | references/forms.md:13 |
| 183 | references/patterns.md, Forms | On submit, focus the first error. | references/forms.md:14 |
| 184 | references/patterns.md, Forms | Never clear what was entered. | references/forms.md:14 |
| 185 | references/patterns.md, Forms | Do not ask for the same thing twice in one process [WCAG 2.2]. | references/forms.md:15 |
| 186 | references/patterns.md, Forms | Long forms: steps with names, saved progress. | references/forms.md:15 |
| 187 | references/patterns.md, Sign-in | Allow password managers and pasting. | references/forms.md:19 |
| 188 | references/patterns.md, Sign-in | No puzzle or memory test without an alternative [WCAG 2.2]. | references/forms.md:19 |
| 189 | references/patterns.md, Sign-in | One-time code: one field with `autocomplete="one-time-code"`, numeric keyboard, a countdown for resending, and a way to correct the number. | references/forms.md:20 |
| 190 | references/patterns.md, Sign-in | The same message for an unknown account and a wrong password. | references/forms.md:21 |
| 191 | references/patterns.md, Sign-in | After signing in, return to where they were. | references/forms.md:21 |
| 192 | references/patterns.md, Search, filters, lists | Keep the search text and the filters visible above the results, in the link, and removable one by one. | references/data.md:5 |
| 193 | references/patterns.md, Search, filters, lists | Show the number of results. | references/data.md:6 |
| 194 | references/patterns.md, Search, filters, lists | Tolerate typing errors, and in Persian, different forms of ی and ک and the half-space. | references/data.md:6 |
| 195 | references/patterns.md, Search, filters, lists | "Load more" or pages when people compare or come back. | references/data.md:7 |
| 196 | references/patterns.md, Search, filters, lists | Endless scrolling only for browsing without a goal. | references/data.md:7 |
| 197 | references/patterns.md, Search, filters, lists | Going back returns to the same place. | references/data.md:7 |
| 198 | references/patterns.md, Tables and admin panels | The task decides the columns. | references/data.md:11 |
| 199 | references/patterns.md, Tables and admin panels | Identifier first, numbers aligned, units in the header, actions last. | references/data.md:11 |
| 200 | references/patterns.md, Tables and admin panels | Sticky header, sorting on the server for large data, column choice for experts. | references/data.md:12 |
| 201 | references/patterns.md, Tables and admin panels | Bulk actions appear after selecting and say how many are affected. | references/data.md:13 |
| 202 | references/patterns.md, Tables and admin panels | Keep the list's filter and position after opening and closing an item. | references/data.md:14 |
| 203 | references/patterns.md, Dashboards | Start with the question: what will this person decide or do after looking? | references/data.md:18 |
| 204 | references/patterns.md, Dashboards | No answer, no chart. | references/data.md:18 |
| 205 | references/patterns.md, Dashboards | A number needs a comparison: previous period, target, or normal range. | references/data.md:19 |
| 206 | references/patterns.md, Dashboards | Say when it was updated. | references/data.md:19 |
| 207 | references/patterns.md, Dashboards | Line for change over time, bars for comparison, starting from zero. | references/data.md:20 |
| 208 | references/patterns.md, Dashboards | No 3D, and rarely a pie. | references/data.md:20 |
| 209 | references/patterns.md, Dashboards | Label directly rather than with a legend. | references/data.md:20 |
| 210 | references/patterns.md, Dashboards | Three to five key figures on top, details on demand. | references/data.md:21 |
| 211 | references/patterns.md, Shop | Listing**: price, availability, main difference and reviews can be compared without opening. | references/shop.md:3 |
| 212 | references/patterns.md, Shop | The card is one link. | references/shop.md:3 |
| 213 | references/patterns.md, Shop | Product**: several real pictures including scale and use, a full price, delivery cost and time, and the return policy near the buy button. | references/shop.md:4 |
| 214 | references/patterns.md, Shop | Unavailable options stay visible and say why. | references/shop.md:4 |
| 215 | references/patterns.md, Shop | Cart**: editable in place, full cost as early as it can be known, survives a new visit. | references/shop.md:5 |
| 216 | references/patterns.md, Shop | Checkout**: buying as a guest is the most prominent choice, and the account is offered afterwards. | references/shop.md:6 |
| 217 | references/patterns.md, Shop | The number of fields matters more than the number of steps. | references/shop.md:6 |
| 218 | references/patterns.md, Shop | Hide "address line 2" and the discount code behind a link. | references/shop.md:6 |
| 219 | references/patterns.md, Shop | Say why the phone number is needed. | references/shop.md:6 |
| 220 | references/patterns.md, Shop | Nothing new in the price on the last step. | references/shop.md:6 |
| 221 | references/patterns.md, Shop | Payment**: prevent double payment. | references/shop.md:7 |
| 222 | references/patterns.md, Shop | Explain the states "paid but not confirmed" and "failed", and what happens to the money. | references/shop.md:7 |
| 223 | references/patterns.md, Shop | Always give a tracking number. | references/shop.md:7 |
| 224 | references/patterns.md, Notifications and permissions | Ask at the moment of use, after explaining the benefit. | references/ai-and-permissions.md:12 |
| 225 | references/patterns.md, Notifications and permissions | "Not now" is a real choice. | references/ai-and-permissions.md:12 |
| 226 | references/patterns.md, Notifications and permissions | Group notifications, and let people choose by subject and channel. | references/ai-and-permissions.md:12 |
| 227 | references/patterns.md, AI features | Use AI where it removes work, not as decoration. | references/ai-and-permissions.md:5 |
| 228 | references/patterns.md, AI features | If a button or a form is quicker, use that rather than a chat. | references/ai-and-permissions.md:5 |
| 229 | references/patterns.md, AI features | Say that it is AI, what it can use, and where it may be wrong. | references/ai-and-permissions.md:6 |
| 230 | references/patterns.md, AI features | Show sources or the reason where a decision depends on it. | references/ai-and-permissions.md:6 |
| 231 | references/patterns.md, AI features | Results are drafts: editable, repeatable, reversible. | references/ai-and-permissions.md:7 |
| 232 | references/patterns.md, AI features | Ask before anything that sends, pays or deletes. | references/ai-and-permissions.md:7 |
| 233 | references/patterns.md, AI features | Show progress in steps, allow stopping, and keep partial results. | references/ai-and-permissions.md:8 |
| 234 | references/patterns.md, AI features | Design the case where it has no good answer. | references/ai-and-permissions.md:8 |
| 235 | references/rtl.md, Direction | Set `lang="fa" dir="rtl"` on `<html>`, not on scattered elements. | references/rtl.md:5 |
| 236 | references/rtl.md, Direction | Logical properties only: | references/rtl.md:6 |
| 237 | references/rtl.md, Direction | `margin-inline-start`, `padding-inline`, `inset-inline-end`, `text-align: start`. | references/rtl.md:6 |
| 238 | references/rtl.md, Direction | In Tailwind `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`. | references/rtl.md:6 |
| 239 | references/rtl.md, Direction | Mirror**: arrows for back and next, progress, breadcrumbs, sliders, drawers, step indicators. | references/rtl.md:7 |
| 240 | references/rtl.md, Direction | Do not mirror**: logos, media controls, clocks, check marks, code, phone numbers, and usually the time axis of charts. | references/rtl.md:8 |
| 241 | references/rtl.md, Direction | Fields for email, links, card numbers, codes and phone numbers have `dir="ltr"`, and the label stays right-aligned. | references/rtl.md:9 |
| 242 | references/rtl.md, Direction | User content of unknown direction: | references/rtl.md:10 |
| 243 | references/rtl.md, Direction | `dir="auto"`. | references/rtl.md:10 |
| 244 | references/rtl.md, Direction | Mixed names and numbers in a sentence: | references/rtl.md:10 |
| 245 | references/rtl.md, Direction | Check components from libraries: popover position, carousel direction, toast side, keyboard arrows. | references/rtl.md:11 |
| 246 | references/rtl.md, Direction | In shadcn/ui and Radix set the direction provider. | references/rtl.md:11 |
| 247 | references/rtl.md, Type | Use a font made for Persian, such as Vazirmatn, with a matching Latin. | references/rtl.md:15 |
| 248 | references/rtl.md, Type | Load only the needed weights, as WOFF2. | references/rtl.md:15 |
| 249 | references/rtl.md, Type | Persian letters look smaller: often 1 to 2 pixels more than Latin and a line height of 1.7 to 1.9 for text. | references/rtl.md:16 |
| 250 | references/rtl.md, Type | Never use letter spacing, fake italics or capitals. | references/rtl.md:17 |
| 251 | references/rtl.md, Type | Letter spacing breaks the joined letters. | references/rtl.md:17 |
| 252 | references/rtl.md, Type | Leave room for dots and marks above and below. | references/rtl.md:18 |
| 253 | references/rtl.md, Type | Do not cut them with `overflow: hidden` and tight line height. | references/rtl.md:18 |
| 254 | references/rtl.md, Content | Persian digits in text, Latin digits in codes and links. | references/rtl.md:22 |
| 255 | references/rtl.md, Content | Accept both in inputs, and convert before validating and sending. | references/rtl.md:22 |
| 256 | references/rtl.md, Content | `Intl.NumberFormat('fa-IR')` and `Intl.DateTimeFormat('fa-IR-u-ca-persian')`. | references/rtl.md:23 |
| 257 | references/rtl.md, Content | The week starts on Saturday. | references/rtl.md:23 |
| 258 | references/rtl.md, Content | Store dates in ISO format. | references/rtl.md:23 |
| 259 | references/rtl.md, Content | Always write the currency, toman or rial, and make the conversion in one place only. | references/rtl.md:24 |
| 260 | references/rtl.md, Content | Persian text needs the half-space (نیم‌فاصله), and Persian ی and ک, not the Arabic ones. | references/rtl.md:25 |
| 261 | references/rtl.md, Content | Normalize before searching. | references/rtl.md:25 |
| 262 | references/rtl.md, Content | For the wording itself use the `persian-writing` skill, when installed. | references/rtl.md:26 |
| 263 | references/rtl.md, Check | One real page at 375 and 1440 pixels with: a mixed sentence of Persian, English and a number, a long name, a price, a date, an open menu, a form error and an open drawer. | references/rtl.md:30 |
| 264 | references/review.md, Design review | Go in this order. | references/review.md:3 |
| 265 | references/review.md, Design review | An earlier point outweighs a later one. | references/review.md:3 |
| 266 | references/review.md, Design review | Report what you saw, where, whom it hurts, and the smallest fix. | references/review.md:3 |
| 267 | references/review.md, Design review | Do not report taste. | references/review.md:3 |
| 268 | references/review.md, Design review | Can a new user say within five seconds what this is and what to do next? | references/review.md:5 |
| 269 | references/review.md, Design review | Try the main task from start to end. | references/review.md:5 |
| 270 | references/review.md, Design review | Where did you hesitate, wait, or have to remember something? | references/review.md:5 |
| 271 | references/review.md, Design review | Is there a step, field or choice that could go? | references/review.md:5 |
| 272 | references/review.md, Design review | The ten heuristics of Nielsen Norman Group** | references/review.md:6 |
| 273 | references/review.md, Design review | Status is always visible. | references/review.md:6 |
| 274 | references/review.md, Design review | Words and order come from the user's world. | references/review.md:6 |
| 275 | references/review.md, Design review | There is undo, cancel and a way back. | references/review.md:6 |
| 276 | references/review.md, Design review | Same thing, same name, same look. | references/review.md:6 |
| 277 | references/review.md, Design review | Mistakes are prevented rather than reported. | references/review.md:6 |
| 278 | references/review.md, Design review | Options are visible, so nothing has to be remembered. | references/review.md:6 |
| 279 | references/review.md, Design review | There are shortcuts for frequent users. | references/review.md:6 |
| 280 | references/review.md, Design review | Nothing on the screen competes with the essential. | references/review.md:6 |
| 281 | references/review.md, Design review | Errors say what is wrong and how to fix it. | references/review.md:6 |
| 282 | references/review.md, Design review | Help is there at the moment it is needed. | references/review.md:6 |
| 283 | references/review.md, Design review | States**: loading, empty, error, no permission, very long text, very many and very few items, slow network. | references/review.md:7 |
| 284 | references/review.md, Design review | Access**: keyboard alone, visible focus, labels and names, contrast measured, 200% zoom, target size, reduced motion, meaning without color, headings in order. | references/review.md:8 |
| 285 | references/review.md, Design review | An automatic tool such as axe finds only part of this. | references/review.md:8 |
| 286 | references/review.md, Design review | Craft**: clear rank, consistent spacing, alignment, few type sizes, color by role, no layout shift, all at 375, 768 and 1440 pixels. | references/review.md:9 |
| 287 | references/review.md, Design review | Direction and language**: see [rtl.md](rtl.md) for right-to-left pages. | references/review.md:10 |
| 288 | references/review.md, Design review | Honesty**: full costs, no tricks, no invented figures or reviews. | references/review.md:11 |
| 289 | references/review.md, Severity | Blocking**: the task cannot be finished, data or money is lost, a group of people is shut out, or it clearly differs from the approved design. | references/review.md:15 |
| 290 | references/review.md, Severity | Minor**: it slows people down or looks careless. | references/review.md:16 |
| 291 | references/review.md, Severity | Idea**: everything else. | references/review.md:17 |
| 292 | references/review.md, Severity | Leave it out unless asked. | references/review.md:17 |
| 293 | references/review.md, Sources | WCAG 2.2: https://www.w3.org/TR/WCAG22/ and https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/ | references/sources.md:3 |
| 294 | references/review.md, Sources | Ten heuristics: https://www.nngroup.com/articles/ten-usability-heuristics/ | references/sources.md:4 |
| 295 | references/review.md, Sources | Checkout research: https://baymard.com/research-articles/current-state-of-checkout-ux | references/sources.md:5 |
| 296 | references/review.md, Sources | Core Web Vitals: https://web.dev/articles/vitals | references/sources.md:6 |
| 297 | references/review.md, Sources | Interface details: https://github.com/vercel-labs/web-interface-guidelines | references/sources.md:7 |
| 298 | references/review.md, Sources | Design of generative AI: https://dl.acm.org/doi/fullHtml/10.1145/3613904.3642466 | references/sources.md:8 |
