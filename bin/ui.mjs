// The look of the terminal: arrow keys and Enter to choose, Space to tick.
import * as clack from "@clack/prompts";
import { styleText } from "node:util";

export class Stopped extends Error {}

// AHAIDEVTOOLS_PIPED_ANSWERS lets the tests press keys without a real terminal.
export const interactive = Boolean((process.stdin.isTTY && process.stdout.isTTY) || process.env.AHAIDEVTOOLS_PIPED_ANSWERS === "1");
export const paint = (style, text) => styleText(style, text, { stream: process.stdout });
export const { log, outro } = clack;
export const title = (text) => clack.intro(paint(["bgCyan", "black"], ` ${text} `));
export const box = (text, heading) => clack.note(text, heading, { format: (line) => line });
export const stopped = (text) => clack.cancel(text);
export const command = (text) => paint("cyan", text);

async function ask(prompt) {
  if (!interactive) throw new Stopped("This needs an answer, but there is no terminal to ask in. See --help for the options.");
  const answer = await prompt();
  if (clack.isCancel(answer)) throw new Stopped("Stopped.");
  return answer;
}

export const choose = (message, options, initialValue) => ask(() => clack.select({ message, options, initialValue, showInstructions: true }));

// Yes and No side by side: arrow keys or y and n, then Enter.
export const yesNo = (message, initialValue = true) => ask(() => clack.confirm({ message, initialValue }));

export const tick = (message, options, initialValues) =>
  ask(() => clack.multiselect({ message, options, initialValues, required: false, maxItems: 14, showInstructions: true }));

// Shows that something is happening while fn runs. fn returns { ok, ... }.
export async function working(text, fn) {
  if (!process.stdout.isTTY) return fn();
  const s = clack.spinner({ indicator: "timer" });
  s.start(text);
  try {
    return await fn();
  } finally {
    s.clear();
  }
}
