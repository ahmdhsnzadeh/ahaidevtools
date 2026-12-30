#!/usr/bin/env node
import { existsSync } from "node:fs";
import { basename, join } from "node:path";
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { check, installPlugin, uninstallPlugin, version } from "./plugin.mjs";
import { CONFIG, HOME, LEGACY_CONFIGS, MANIFESTS, OLD_BACKUPS, OLD_WORK, checksOf, gitRoot, isEmptyProject, isTrusted, readJson, trust, unsafeRoot } from "../plugins/ahaidevtools/scripts/lib/common.mjs";
import { TOOLS } from "../plugins/ahaidevtools/scripts/lib/catalog.mjs";
import { apply, backup, inventory, listBackups, listTools, makePlan, previewRestore, projectRoot, restore } from "../plugins/ahaidevtools/scripts/lib/engine.mjs";
import { hasClaude, runAsync, runStep } from "../plugins/ahaidevtools/scripts/lib/steps.mjs";
import { useNewest } from "./newest.mjs";
import { Stopped, box, choose, command as cmd, interactive, log, outro, paint, stopped, tick, title, working, yesNo } from "./ui.mjs";

let newer = null;
const say = (text = "") => console.log(text);

const HELP = `AHAIDevTools ${version}

Usage: npx ahaidevtools [command] [options]

  (no command)   install or update the plugin, then set up this project
  install        only install or update the plugin
  setup          only set up this project
  update         update the plugin and this project, and keep your choices
  backup         save the AI files, documentation and plans of this project
  restore [id]   bring back the files from a backup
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

// ---------------------------------------------------------------------- setup

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const names = (ids) => TOOLS.filter((t) => ids.includes(t.id)).map((t) => t.title).join(", ") || "none";

async function chooseTools(facts, current) {
  const tools = listTools(facts);
  const missing = tools.filter((t) => !t.supported);
  if (missing.length) log.info(`Not available for this computer: ${missing.map((t) => t.title).join(", ")}`);
  const options = tools.filter((t) => t.supported).map((t) => ({ value: t.id, label: t.title, hint: t.recommended && current ? `${t.about}, recommended` : t.about }));
  const start = options.map((x) => x.value).filter((id) => (current ? current.includes(id) : tools.find((t) => t.id === id).recommended));
  return tick(current ? "Which tools do you want? Your present choice is ticked." : "Which tools do you want? The recommended ones are ticked.", options, start);
}

async function chooseRemovals({ files, kept }) {
  if (kept.length) box(kept.map((k) => `${k.path}  ${paint("dim", k.why)}`).join("\n"), "These always stay");
  const remove = await tick(`Ticked files are removed, after a backup. Untick what you want to keep. (${plural(files.length, "file")})`, files.map((f) => ({ value: f, label: f })), files);
  return files.filter((f) => !remove.includes(f));
}

function showPlan(plan) {
  const groups = [
    ["remove", "-", "red", "Remove"],
    ["replace", "~", "yellow", "Replace with a new one"],
    ["edit", "+", "cyan", "Add to, keeping your content"],
    ["move", ">", "cyan", `Move into ${HOME}/`],
    ["create", "+", "green", "Create"],
  ];
  const parts = groups.flatMap(([action, sign, color, heading]) => {
    const list = plan.changes.filter((c) => c.action === action && !c.from).map((c) => c.path);
    if (action === "move" && plan.oldBackups) list.push(`${OLD_BACKUPS}/`);
    return list.length ? [`${paint("bold", heading)}\n${list.map((c) => paint(color, `${sign} ${c}`)).join("\n")}`] : [];
  });
  parts.push(`${paint("bold", "Tools")}\n${names(plan.tools)}`);
  box(parts.join("\n\n"), plan.changes.length || plan.oldBackups ? "What will happen" : "Everything is already in place");
  for (const n of plan.notes) log.info(n);
}

async function setup(o) {
  const root = projectRoot(process.cwd());
  if (unsafeRoot(root)) throw new Error(`Setup does not run in ${root}. Open a project folder first.`);
  if (o.update !== undefined && !["yes", "no"].includes(o.update)) throw new Error("--update must be yes or no.");
  const inv = inventory(root);
  log.step(`${paint("bold", basename(root))}  ${paint("dim", root)}\n${inv.facts.empty ? "New, empty project" : `${plural(inv.facts.codeFiles, "code file")}, ${plural(inv.files.length, "AI file")}`}`);

  const update =
    o.update !== undefined
      ? o.update === "yes"
      : await choose("Do you want to update the project?", [
          { value: false, label: "No, keep my AI files", hint: "only adds what the plugin needs" },
          { value: true, label: "Yes, start from scratch", hint: "removes old AI docs and settings, after a backup" },
        ], false);
  const present = update ? null : readJson(join(root, CONFIG), null)?.tools;
  const tools = o.tools ?? (o.update !== undefined || !interactive ? (Array.isArray(present) ? undefined : "recommended") : (await chooseTools(inv.facts, Array.isArray(present) ? present : null)).join(",") || "none");
  const keep = o.keep ?? (update && inv.files.length && !o.yes && !o["dry-run"] ? await chooseRemovals(inv) : []);

  const plan = makePlan(root, { update, tools, keep });
  showPlan(plan);
  if (o["dry-run"]) return log.info("Nothing was changed (--dry-run).");
  if ((plan.changes.length || plan.oldBackups) && !o.yes) {
    // The old folder's own .gitignore goes with the move. It is nobody's content.
    const removing = plan.changes.filter((c) => ["remove", "replace"].includes(c.action) && c.path !== `${OLD_WORK}/.gitignore`).length;
    if (!(await yesNo(removing ? `Back up, then remove or replace ${plural(removing, "file")} and make the other changes?` : "Make these changes?", !removing))) return log.info("Nothing was changed.");
  }
  const done = apply(root, { update, tools, keep }, plan.id);
  if (done.backup) log.success(`Project files are ready\n${paint("dim", `Backup: ${done.backup}`)}`);

  for (const step of done.steps) {
    const r = await working(`Setting up ${step.title}`, () => runStep(root, step, runAsync));
    if (r.ok) log.success(step.title);
    else log.warn(`${step.title} is not finished. Everything else works without it.\n${paint("dim", r.out.split("\n").slice(-3).join("\n"))}`);
  }
  if (!inv.facts.git) log.info(`This is not a git repository. The automatic checks need one: ${cmd("git init")}`);
  const checks = checksOf(readJson(join(root, CONFIG), null)) ?? [];
  if (checks.length && !isTrusted(root, checks)) {
    box(checks.join("\n"), "This project asks to run these after each change");
    if (o.yes) log.info("They stay off until you agree to them in Claude.");
    else if (await yesNo("Run them on this computer?", false)) trust(root, checks);
  }
  if (!done.docsPending) return;
  log.step("Next, Claude reads your code and writes the project documentation.");
  if (!o.yes && process.stdin.isTTY && hasClaude() && (await yesNo("Open Claude Code now to write it? This uses your Claude plan."))) {
    const start = process.platform === "win32" ? ['claude "/ahaidevtools:init docs"', []] : ["claude", ["/ahaidevtools:init docs"]];
    spawnSync(start[0], start[1], { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
  } else log.info("Open this project in Claude (terminal or desktop app). It continues there with your first request.");
}

async function restoreCommand(id, o) {
  const root = projectRoot(process.cwd());
  const p = previewRestore(root, id);
  const parts = [];
  if (p.back.length) parts.push(`${paint("bold", "Bring back")}\n${p.back.map((f) => paint("green", `+ ${f}`)).join("\n")}`);
  if (p.remove.length) parts.push(`${paint("bold", "Remove, because setup created them")}\n${p.remove.map((f) => paint("red", `- ${f}`)).join("\n")}`);
  box(parts.join("\n\n"), `Backup ${p.id}`);
  if (!o.yes && !(await yesNo("Restore? The present files are backed up first.", false))) return log.info("Nothing was changed.");
  const r = restore(root, p.id);
  if (r.problems.length) throw new Error(`These files could not be restored:\n  ${r.problems.join("\n  ")}`);
  log.success(`Restored\nTo undo this: ${cmd(`npx ahaidevtools restore ${r.safety}`)}`);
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
  else if ([undefined, "install", "setup", "update", "check"].includes(command) && (newer = await useNewest(version, process.argv.slice(2))) !== null) process.exitCode = newer;
  else if (command === "install") {
    title(`AHAIDevTools ${version}`);
    await installPlugin();
    outro("Close Claude completely and open it again.");
  } else if (command === "setup") {
    title(`AHAIDevTools ${version}`);
    await setup(o);
    outro(o["dry-run"] ? "Done" : `Done. To undo a setup: ${cmd("npx ahaidevtools restore")}`);
  } else if (command === "update") {
    title(`AHAIDevTools ${version}`);
    if (o.update !== undefined && o.update !== "no") throw new Error("update keeps your files. To start from scratch, use: setup --update yes");
    const root = projectRoot(process.cwd());
    const known = !unsafeRoot(root) && [CONFIG, ...LEGACY_CONFIGS].some((p) => existsSync(join(root, p)));
    if (!o["dry-run"]) await installPlugin();
    if (known) await setup({ ...o, update: "no" });
    else log.info(`This folder is not set up yet. For that: ${cmd("npx ahaidevtools setup")}`);
    outro(o["dry-run"] ? "Done" : "Close Claude completely and open it again.");
  } else if (command === "backup") {
    title(`AHAIDevTools ${version}`);
    const b = backup(projectRoot(process.cwd()));
    log.success(`${plural(b.files.length, "file")} saved in ${b.path}\nTo bring them back: ${cmd(`npx ahaidevtools restore ${b.id}`)}`);
    log.info("Source code is not in it. Git keeps that.");
    outro("Done");
  } else if (command === "restore") {
    title(`AHAIDevTools ${version}`);
    await restoreCommand(id, o);
    outro("Done");
  }
  else if (command === "backups") {
    const all = listBackups(projectRoot(process.cwd()));
    say(all.length ? all.map((b) => `${b.id}  ${b.files} file(s)  ${b.reason}`).join("\n") : "No backups in this project.");
  } else if (command === "check") {
    title(`AHAIDevTools ${version}`);
    const problems = check();
    outro(problems ? `${plural(problems, "problem")} found` : "Everything is in place");
  } else if (command === "uninstall") {
    title(`AHAIDevTools ${version}`);
    if (o.yes || (await yesNo("Remove AHAIDevTools from Claude on this computer? Project files stay.", false))) uninstallPlugin();
    outro("Done");
  } else if (command) throw new Error(`Unknown command "${command}". See --help.`);
  else {
    if (!interactive && o.update === undefined) throw new Error("Without a terminal, use: ahaidevtools install, or pass --update yes|no and --yes. See --help.");
    title(`AHAIDevTools ${version}`);
    if (!o["dry-run"]) await installPlugin();
    const root = projectRoot(process.cwd());
    // Checked first: the home folder must never be searched.
    const isProject = !unsafeRoot(root) && (existsSync(join(root, CONFIG)) || isEmptyProject(root) || gitRoot(root) || MANIFESTS.some((m) => existsSync(join(root, m))));
    if (unsafeRoot(root)) log.info("To set up a project, open its folder and run this again.");
    else if (isProject || o.update !== undefined || (await yesNo(`Set up ${root} as a project?`, false))) await setup(o);
    outro(o["dry-run"] ? "Done" : "Close Claude completely and open it again.");
  }
} catch (error) {
  if (interactive && error instanceof Stopped) stopped(error.message);
  else if (interactive) log.error(error.message);
  else console.error(error.message);
  process.exitCode = 1;
}
