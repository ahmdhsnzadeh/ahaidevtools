# Forms and sign-in

**[S]** marks a WCAG 2.2 requirement.

## Forms

- Ask only for what this step needs. For each field: what happens if we do not ask?
- One column. The label is always visible above the field. A placeholder is never the label.
- Mark both required and optional fields. In Baymard's tests, people missed required fields when only the optional ones were marked.
- Field width hints at the length of the answer. Correct `type`, `inputmode` and `autocomplete`. Allow pasting.
- Accept any reasonable format (spaces, dashes, Persian or Latin digits) and clean it up in code.
- Check when leaving a field, not on the first letter. After an error, check while typing, so it disappears as soon as it is fixed.
- The message sits next to its field, is linked to it for screen readers, and names the exact problem: "The card number is 2 digits short", not "Invalid value".
- On submit, focus the first error. Never clear what was entered.
- Never ask for the same thing twice in one process **[S]**. Long forms: named steps, saved progress.

## Sign-in

- Allow password managers and pasting. No puzzle or memory test without an alternative **[S]**.
- One-time code: one field with `autocomplete="one-time-code"`, numeric keyboard, a countdown for resending, and a way to correct the number.
- The same message for an unknown account and a wrong password. After signing in, return to where they were.
