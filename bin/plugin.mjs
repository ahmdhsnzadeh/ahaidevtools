// Installs the plugin for this user. The desktop app and the terminal read the
// same settings file, so one install serves both.
import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { configDir, homeDir, parseJson, readJson, real } from "../plugins/ahaidevtools/scripts/lib/common.mjs";
import { hasClaude, run, runAsync } from "../plugins/ahaidevtools/scripts/lib/steps.mjs";
import { command, log, working } from "./ui.mjs";

const NAME = "AHAIDevTools";
const ID = `ahaidevtools@${NAME}`;
const OLD = ["AHDevelopTools", "dev-home"]; // earlier names of this marketplace
const source = dirname(dirname(fileURLToPath(import.meta.url)));
const settingsPath = join(configDir(), "settings.json");
// npx and pnpm dlx run from a cache that is cleaned, so Claude gets its own copy.
const marketplace = join(homeDir(), "marketplace");
const forClaude = marketplace.replaceAll("\\", "/");
// Claude Code may save the same folder with other slashes than we wrote.
const isOurs = (entry) => entry?.source?.source === "directory" && typeof entry.source.path === "string" && real(entry.source.path) === real(marketplace);
export const version = readJson(join(source, "package.json"), {}).version;

const ok = (t) => log.success(t, { spacing: 0 });
const info = (t) => log.info(t, { spacing: 0 });

function readSettings() {
  if (!existsSync(settingsPath)) return {};
  const text = readFileSync(settingsPath, "utf8");
  if (!text.replace(/^\uFEFF/, "").trim()) return {};
  try {
    const v = parseJson(text);
    if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("it is not a JSON object");
    return v;
  } catch (e) {
    throw new Error(`${settingsPath} is not valid (${e.message}). Correct or rename it, then run this again. Nothing was changed.`);
  }
}

function saveSettings(before, after) {
  if (isDeepStrictEqual(before, after)) return;
  mkdirSync(configDir(), { recursive: true });
  if (existsSync(settingsPath)) {
    const backup = `${settingsPath}.backup-${new Date().toISOString().replace(/[:.]/g, "-")}`;
    copyFileSync(settingsPath, backup);
    info(`Your previous Claude settings were saved in ${backup}`);
  }
  writeFileSync(settingsPath, `${JSON.stringify(after, null, 2)}\n`);
}

function drop(settings, name) {
  if (settings.extraKnownMarketplaces) delete settings.extraKnownMarketplaces[name];
  for (const id of Object.keys(settings.enabledPlugins || {})) if (id.endsWith(`@${name}`)) delete settings.enabledPlugins[id];
}

function copyFiles() {
  const next = `${marketplace}.new`;
  const old = `${marketplace}.old`;
  for (const d of [next, old]) rmSync(d, { recursive: true, force: true });
  for (const p of [".claude-plugin", "plugins"]) cpSync(join(source, p), join(next, p), { recursive: true });
  try {
    if (existsSync(marketplace)) renameSync(marketplace, old);
    renameSync(next, marketplace);
  } catch {
    // Windows refuses to move a folder that a running Claude still has open.
    cpSync(next, marketplace, { recursive: true, force: true });
    rmSync(next, { recursive: true, force: true });
  }
  rmSync(old, { recursive: true, force: true });
}

// Copies uploaded at claude.ai arrive here and would load beside this one.
function uploadedCopies() {
  const dir = join(configDir(), "plugins", "synced");
  try {
    return readdirSync(dir, { recursive: true }).map(String).filter((p) => /(^|[\\/])(ahdeveloptools|ahaidevtools)$/i.test(p));
  } catch {
    return [];
  }
}

export async function installPlugin() {
  const before = readSettings();
  if (!run("git", ["--version"]).ok) info("Git was not found. The automatic checks need it: https://git-scm.com");
  copyFiles();

  const next = structuredClone(before);
  const carried = ["ponytail", "taste-skill"].filter((p) => before.enabledPlugins?.[`${p}@${OLD[0]}`] === true);
  const hadOld = OLD.filter((n) => before.extraKnownMarketplaces?.[n]);
  for (const n of OLD) drop(next, n);
  if (!isOurs(next.extraKnownMarketplaces?.[NAME])) next.extraKnownMarketplaces = { ...next.extraKnownMarketplaces, [NAME]: { source: { source: "directory", path: forClaude } } };
  next.enabledPlugins = { ...next.enabledPlugins, [ID]: true };
  for (const p of carried) next.enabledPlugins[`${p}@${NAME}`] = true;

  const cli = hasClaude();
  if (cli) for (const n of hadOld) run("claude", ["plugin", "marketplace", "remove", n]);
  saveSettings(before, next);
  if (hadOld.length) ok("The earlier version (AHDevelopTools) was replaced. Commands now start with /ahaidevtools:");
  if (cli) {
    const added = await working("Installing the plugin in Claude", () => runAsync("claude", ["plugin", "marketplace", "add", forClaude]));
    if (!added.ok) throw new Error(`Claude Code could not read the plugin folder.\n${added.out}`);
    for (const id of [ID, ...carried.map((p) => `${p}@${NAME}`)]) {
      const r = await working(`Installing ${id.split("@")[0]}`, () => runAsync("claude", ["plugin", "install", id]));
      if (r.ok) id !== ID && ok(`Installed ${id.split("@")[0]}`);
      else if (id === ID) throw new Error(`Could not install ${id}.\n${r.out}`);
      else info(`${id} was not installed. Everything else works without it.`);
    }
  } else info("The claude command was not found. That is fine if you use the desktop app: it reads the same settings.");
  ok(`Plugin ${version} is installed in Claude`);
  if (uploadedCopies().length) log.warn("An uploaded copy of this plugin is also on your claude.ai account. Remove it on the Plugins page, or its commands appear twice.", { spacing: 0 });
}

export function check() {
  let problems = 0;
  const bad = (t, fix) => {
    problems++;
    log.error(`${t}\nFix: ${command(fix)}`, { spacing: 0 });
  };
  ok(`Node.js ${process.versions.node}`);
  const git = run("git", ["--version"]);
  git.ok ? ok(git.out) : bad("Git was not found", "install Git, then open a new terminal");
  const s = readSettings();
  const plugin = join(marketplace, "plugins", "ahaidevtools");
  const installed = readJson(join(plugin, ".claude-plugin", "plugin.json"), {}).version;
  installed ? ok(`Plugin files, version ${installed}`) : bad("The plugin files are missing", "npx ahaidevtools@latest install");
  const entry = s.extraKnownMarketplaces?.[NAME];
  if (s.enabledPlugins?.[ID] !== true) bad("The plugin is off in Claude's settings", "npx ahaidevtools@latest install");
  else if (!isOurs(entry)) bad(`Claude's settings point to another folder: ${entry?.source?.path ?? "none"}, not ${forClaude}`, "npx ahaidevtools@latest install");
  else ok("The plugin is on in Claude's settings");
  if (installed) {
    const hook = spawnSync(process.execPath, [join(plugin, "scripts", "checks.mjs"), "stop"], { input: "{}", encoding: "utf8" });
    hook.status === 0 ? ok("The automatic checks can run") : bad("The automatic checks cannot run", hook.stderr);
  }
  const cli = run("claude", ["--version"]);
  info(cli.ok ? `Claude Code in the terminal: ${cli.out.split("\n")[0]}` : "Claude Code in the terminal: not found (not needed for the desktop app)");
  if (uploadedCopies().length) info("An uploaded copy of this plugin is also on your claude.ai account.");
  if (problems) process.exitCode = 1;
  return problems;
}

export function uninstallPlugin() {
  readSettings();
  if (hasClaude()) run("claude", ["plugin", "marketplace", "remove", NAME]);
  const before = readSettings();
  const after = structuredClone(before);
  drop(after, NAME);
  saveSettings(before, after);
  rmSync(homeDir(), { recursive: true, force: true });
  ok("Removed from Claude. Files in your projects were not touched.");
}
