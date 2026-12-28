# Right-to-left and Persian interfaces

## Direction

- Set `lang="fa" dir="rtl"` on `<html>`, not on scattered elements.
- Logical properties only: `margin-inline-start`, `padding-inline`, `inset-inline-end`, `text-align: start`. In Tailwind `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`.
- **Mirror**: arrows for back and next, progress, breadcrumbs, sliders, drawers, step indicators.
- **Do not mirror**: logos, media controls, clocks, check marks, code, phone numbers, and usually the time axis of charts.
- Fields for email, links, card numbers, codes and phone numbers have `dir="ltr"`, and the label stays right-aligned.
- User content of unknown direction: `dir="auto"`. Mixed names and numbers in a sentence: `<bdi>`.
- Check components from libraries: popover position, carousel direction, toast side, keyboard arrows. In shadcn/ui and Radix set the direction provider.

## Type

- Use a font made for Persian, such as Vazirmatn, with a matching Latin. Load only the needed weights, as WOFF2.
- Persian letters look smaller: often use 1 to 2 pixels more than for Latin, and a line height of 1.7 to 1.9 for text.
- Never use letter spacing, fake italics or capitals. Letter spacing breaks the joined letters.
- Leave room for dots and marks above and below. Do not cut them with `overflow: hidden` and tight line height.

## Content

- Persian digits in text, Latin digits in codes and links. Accept both in inputs, and convert before validating and sending.
- `Intl.NumberFormat('fa-IR')` and `Intl.DateTimeFormat('fa-IR-u-ca-persian')`. The week starts on Saturday. Store dates in ISO format.
- Always write the currency, toman or rial, and make the conversion in one place only.
- Persian text needs the half-space (نیم‌فاصله), and Persian ی and ک, not the Arabic ones. Normalize before searching.
- For the wording itself load `ahaidevtools:persian-writing`, unless it is turned off in this project.

## Check

One real page at 375 and 1440 pixels with: a mixed sentence of Persian, English and a number, a long name, a price, a date, an open menu, a form error and an open drawer.
