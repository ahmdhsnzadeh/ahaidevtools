#!/usr/bin/env node
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { check, installPlugin, uninstallPlugin, version } from "./plugin.mjs";
import { CONFIG, MANIFESTS, checksOf, gitRoot, isEmptyProject, isTrusted, readJson, trust, unsafeRoot } from "../plugins/ahaidevtools/scripts/lib/common.mjs";
import { apply, inventory, listBackups, listTools, makePlan, previewRestore, projectRoot, resolveTools, restore } from "../plugins/ahaidevtools/scripts/lib/engine.mjs";
import { hasClaude, run, runStep } from "../plugins/ahaidevtools/scripts/lib/steps.mjs";

const HELP = `AHAIDevTools ${version}

Usage: npx ahaidevtools [command] [options]

  (no command)   install or update the plugin, then set up this project
  install        only install or update the plugin
  setup          only set up this project
  restore [id]   bring back the files from a setup backup
  backups        list the backups in this project
  check          show whether everything is in place
  uninstall      remove the plugin from Claude (project files stay)

Setup options, for use without questions:
  --update yes|no     answer "Do you want to update the project?"
  --tools LIST        recommended, all, none, or names separated by commas
  --keep PATH         with --update yes: do not remove this file or folder (repeatable)
  --yes               confirm the list of changes
  --dry-run           show the list of changes and stop
`;

// ------------------------------------------------------------------ questions

const interactive = process.stdin.isTTY || process.env.AHAIDEVTOOLS_PIPED_ANSWERS === "1";
class Stopped extends Error {}
let lines;
let reader;
async function ask(question) {
  if (!interactive) throw new Stopped("This needs an answer, but there is no terminal to ask in. See --help for the options.");
  reader ??= createInterface({ input: process.stdin, output: process.stdout, terminal: Boolean(process.stdin.isTTY) });
  lines ??= reader[Symbol.asyncIterator]();
  process.stdout.write(question);
  const { value, done } = await lines.next();
  if (done) throw new Stopped("\nStopped.");
  return value.trim();
}
async function yesNo(question, fallback) {
  const hint = fallback === undefined ? "yes/no" : fallback ? "Yes/no" : "yes/No";
  for (;;) {
    const a = (await ask(`${question} [${hint}] `)).toLowerCase();
    if (!a && fallback !== undefined) return fallback;
    if (["y", "yes", "بله"].includes(a)) return true;
    if (["n", "no", "نه", "خیر"].includes(a)) return false;
    console.log("Please type yes or no.");
  }
}
// "1 3-5" becomes [0, 2, 3, 4]; null when something is not a number in range.
function numbers(text, max) {
  const out = new Set();
  for (const part of text.split(/[\s,]+/).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    const from = Number(m?.[1]);
    const to = Number(m?.[2] ?? m?.[1]);
    if (!m || from < 1 || to > max || from > to) return null;
    for (let i = from; i <= to; i++) out.add(i - 1);
  }
  return [...out];
}
const say = (text = "") => console.log(text);

// ---------------------------------------------------------------------- setup

async function chooseTools(facts, current) {
  const tools = listTools(facts);
  const chosen = new Set(tools.filter((t) => (current ? t.supported && current.includes(t.id) : t.recommended)).map((t) => t.id));
  if (current) say("\nYour present choice is already ticked.");
  for (;;) {
    say("\nStep 2 of 3: choose the tools for this project\n");
    tools.forEach((t, i) => {
      const mark = !t.supported ? "[-]" : chosen.has(t.id) ? "[x]" : "[ ]";
      say(` ${mark} ${String(i + 1).padStart(2)}  ${t.title}${t.recommended ? `  (recommended: ${t.reason})` : ""}`);
      say(`         ${t.supported ? t.about : "does not support this computer"}`);
    });
    const a = (await ask("\nNumbers switch a tool on or off. a = install all, r = recommended, n = none, Enter = continue: ")).toLowerCase();
    if (!a) return [...chosen];
    if (["a", "r", "n"].includes(a)) {
      chosen.clear();
      for (const id of resolveTools({ a: "all", r: "recommended", n: "none" }[a], facts)) chosen.add(id);
      continue;
    }
    const picked = numbers(a, tools.length);
    if (!picked) say("Please type numbers from the list.");
    else for (const i of picked) if (tools[i].supported) chosen.has(tools[i].id) ? chosen.delete(tools[i].id) : chosen.add(tools[i].id);
  }
}

async function chooseRemovals({ files, kept }) {
  const keep = new Set();
  for (;;) {
    say("\nThese AI files will be removed. A backup is made first. Source code is not touched.\n");
    files.forEach((f, i) => say(` ${keep.has(f) ? "[keep]  " : "[remove]"} ${String(i + 1).padStart(3)}  ${f}`));
    if (kept.length) say(`\nNever removed:\n${kept.map((k) => `  ${k.path}  (${k.why})`).join("\n")}`);
    const a = await ask("\nNumbers (for example 2 5-7) switch between remove and keep. Enter = continue: ");
    if (!a) return [...keep];
    const picked = numbers(a, files.length);
    if (!picked) say("Please type numbers from the list.");
    else for (const i of picked) keep.has(files[i]) ? keep.delete(files[i]) : keep.add(files[i]);
  }
}

function showPlan(plan) {
  const titles = { remove: "Remove", replace: "Replace with a new one", edit: "Add to, keeping your content", create: "Create" };
  for (const [action, title] of Object.entries(titles)) {
    const list = plan.changes.filter((c) => c.action === action);
    if (list.length) say(`\n${title}:\n${list.map((c) => `  ${c.path}`).join("\n")}`);
  }
  if (!plan.changes.length) say("\nEverything is already in place. No file changes.");
  for (const n of plan.notes) say(`Note: ${n}`);
}

async function setup(o) {
  const root = projectRoot(process.cwd());
  if (unsafeRoot(root)) throw new Error(`Setup does not run in ${root}. Open a project folder first.`);
  if (o.update !== undefined && !["yes", "no"].includes(o.update)) throw new Error("--update must be yes or no.");
  say(`\nProject: ${root}`);
  const inv = inventory(root);
  if (inv.facts.empty) say("This is a new, empty project.");
  else say(`AI files found: ${inv.files.length || "none"}`);

  if (o.update === undefined) {
    say("\nStep 1 of 3\n  yes  remove the existing AI documentation and settings, then start from scratch\n  no   keep them, and only add what the plugin needs");
  }
  const update = o.update === undefined ? await yesNo("Do you want to update the project?") : o.update === "yes";
  const present = update ? null : readJson(join(root, CONFIG), null)?.tools;
  const tools = o.tools ?? (o.update !== undefined || !interactive ? (Array.isArray(present) ? undefined : "recommended") : (await chooseTools(inv.facts, Array.isArray(present) ? present : null)).join(",") || "none");
  const keep = o.keep ?? (update && inv.files.length && !o.yes && !o["dry-run"] ? await chooseRemovals(inv) : []);

  const plan = makePlan(root, { update, tools, keep });
  if (o.update === undefined) say("\nStep 3 of 3: install and configure");
  showPlan(plan);
  say(`\nTools: ${plan.tools.join(", ") || "none"}`);
  if (o["dry-run"]) return say("\nNothing was changed (--dry-run).");
  if (plan.changes.length && !o.yes) {
    const removing = plan.changes.filter((c) => c.action === "remove" || c.action === "replace").length;
    if (!(await yesNo(removing ? `\nBack up, then remove or replace ${removing} file(s) and make the other changes?` : "\nMake these changes?"))) return say("Nothing was changed.");
  }
  const done = apply(root, { update, tools, keep }, plan.id);
  if (done.backup) say(`\n[ OK ] Project files are ready. Backup: ${done.backup}`);

  for (const step of done.steps) {
    say(`[ .. ] ${step.title}`);
    const r = runStep(root, step);
    say(r.ok ? `[ OK ] ${step.title}` : `[INFO] ${step.title} is not finished. Everything else works without it.\n       ${r.out.split("\n").slice(-3).join("\n       ")}`);
  }
  if (!inv.facts.git) say("[INFO] This is not a git repository. The automatic checks need one: git init");
  const checks = checksOf(readJson(join(root, CONFIG), null)) ?? [];
  if (checks.length && !isTrusted(root, checks)) {
    say(`\nThis project asks to run these commands after each change:\n${checks.map((c) => `  ${c}`).join("\n")}`);
    if (o.yes) say("They stay off until you agree to them in Claude.");
    else if (await yesNo("Run them on this computer?")) trust(root, checks);
  }
  if (!done.docsPending) return;
  say("\nThe documentation about this project is written by Claude, because it has to read your code.");
  if (!o.yes && process.stdin.isTTY && hasClaude() && (await yesNo("Open Claude Code now to write it? This uses your Claude plan.", true))) {
    reader?.close();
    const cmd = process.platform === "win32" ? ['claude "/ahaidevtools:init docs"', []] : ["claude", ["/ahaidevtools:init docs"]];
    spawnSync(cmd[0], cmd[1], { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
  } else say("Open this project in Claude (terminal or desktop app). It continues there with your first request.");
}

async function restoreCommand(id, o) {
  const root = projectRoot(process.cwd());
  const p = previewRestore(root, id);
  say(`\nBackup ${p.id} in ${root}`);
  if (p.back.length) say(`\nBring back:\n${p.back.map((f) => `  ${f}`).join("\n")}`);
  if (p.remove.length) say(`\nRemove, because setup created them:\n${p.remove.map((f) => `  ${f}`).join("\n")}`);
  if (!o.yes && !(await yesNo("\nRestore? The present files are backed up first."))) return say("Nothing was changed.");
  const r = restore(root, p.id);
  if (r.problems.length) throw new Error(`These files could not be restored:\n  ${r.problems.join("\n  ")}`);
  say(`[ OK ] Restored. To undo this: npx ahaidevtools restore ${r.safety}`);
}

// ----------------------------------------------------------------------- main

try {
  const { values: o, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      update: { type: "string" },
      tools: { type: "string" },
      keep: { type: "string", multiple: true },
      yes: { type: "boolean", short: "y" },
      "dry-run": { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
  const [command, id, extra] = positionals;
  if (Number(process.versions.node.split(".")[0]) < 22) throw new Error(`Node.js ${process.versions.node} is too old. Install version 22 or newer.`);
  if (o.help) say(HELP);
  else if (o.version) say(version);
  else if (extra || (id && command !== "restore")) throw new Error("Too many arguments. See --help.");
  else if (command === "install") installPlugin();
  else if (command === "setup") await setup(o);
  else if (command === "restore") await restoreCommand(id, o);
  else if (command === "backups") {
    const all = listBackups(projectRoot(process.cwd()));
    say(all.length ? all.map((b) => `${b.id}  ${b.files} file(s)  ${b.reason}`).join("\n") : "No backups in this project.");
  } else if (command === "check") check();
  else if (command === "uninstall") {
    if (o.yes || (await yesNo("Remove AHAIDevTools from Claude on this computer? Project files stay."))) uninstallPlugin();
  } else if (command) throw new Error(`Unknown command "${command}". See --help.`);
  else {
    if (!interactive && o.update === undefined) throw new Error("Without a terminal, use: ahaidevtools install, or pass --update yes|no and --yes. See --help.");
    if (!o["dry-run"]) installPlugin();
    const root = projectRoot(process.cwd());
    // Checked first: the home folder must never be searched.
    const isProject = !unsafeRoot(root) && (existsSync(join(root, CONFIG)) || isEmptyProject(root) || gitRoot(root) || MANIFESTS.some((m) => existsSync(join(root, m))));
    if (unsafeRoot(root)) say("\nTo set up a project, open its folder and run this again.");
    else if (isProject || o.update !== undefined || (await yesNo(`\nSet up ${root} as a project?`, false))) await setup(o);
    say("\nClose Claude completely and open it again.");
  }
} catch (error) {
  console.error(error instanceof Stopped ? error.message : `[FAIL] ${error.message}`);
  process.exitCode = 1;
} finally {
  reader?.close();
}
