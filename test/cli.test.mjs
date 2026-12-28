import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { EXISTING, KEY, cli, get, node, project, put, snapshot, wizard } from "./helpers.mjs";
const conf = process.env.CLAUDE_CONFIG_DIR;
// The wizard tests must not start downloads, so they pick only local tools.
const LOCAL = "product-design,frontend-rules,persian-writing,component-rule,playwright,figma";

const UPDATE = "Do you want to update";
const REMOVE = "Ticked files are removed";
const { down, left, enter, space, stop } = KEY;

test("wizard: yes, keep one file, confirm, restore", async () => {
  const dir = project(EXISTING);
  const before = snapshot(dir);
  const files = JSON.parse(node("plugins/ahaidevtools/scripts/setup.mjs", ["look"], { cwd: dir }).out).aiFiles;
  const to = files.indexOf(".cursor/rules/a.mdc");
  const r = await wizard(dir, ["setup", "--tools", LOCAL], [[UPDATE, down, enter], [REMOVE, ...Array(to).fill(down), space, enter], ["Back up, then", left, enter]]);
  assert.equal(r.code, 0, r.out);
  const shown = r.out.slice(r.out.indexOf("What will happen"));
  for (const f of files) if (!existsSync(join(dir, f))) assert.ok(shown.includes(f), `${f} is shown before it is removed`);
  assert.ok(existsSync(join(dir, ".cursor/rules/a.mdc")) && !existsSync(join(dir, "packages/api/CLAUDE.md")));
  assert.equal((await wizard(dir, ["restore"], [["Restore?", left, enter]])).code, 0);
  assert.deepEqual(snapshot(dir), before);
});

test("wizard: Space ticks and unticks tools, Enter continues", async () => {
  const dir = project({});
  const start = await wizard(dir, ["setup", "--dry-run"], [[UPDATE, enter], ["Which tools", enter]]);
  const other = await wizard(dir, ["setup", "--dry-run"], [[UPDATE, enter], ["Which tools", space, down, down, down, down, space, enter]]);
  const tools = (r) => r.out.slice(r.out.indexOf("What will happen")).split("Tools")[1];
  assert.equal(other.code, 0, other.out);
  assert.match(tools(start), /UI\/UX design skill/);
  assert.doesNotMatch(tools(start), /CodeGraph/);
  assert.doesNotMatch(tools(other), /UI\/UX design skill/);
  assert.match(tools(other), /CodeGraph/);
  assert.deepEqual(snapshot(dir), {});
});

test("saying no, Ctrl+C, or closing the window changes nothing", async () => {
  const toEnd = [[UPDATE, down, enter], [REMOVE, enter]];
  // Enter alone is a no when files would be removed.
  for (const steps of [[...toEnd, ["Back up, then", enter]], [...toEnd, ["Back up, then", stop]], [[UPDATE, stop]], [[UPDATE, null]]]) {
    const dir = project(EXISTING);
    const before = snapshot(dir);
    const r = await wizard(dir, ["setup", "--tools", LOCAL], [...steps]);
    assert.equal(r.left, 0, r.out);
    assert.deepEqual(snapshot(dir), before);
  }
});

test("without a terminal it needs options, and never hangs or deletes", () => {
  const dir = project(EXISTING);
  const before = snapshot(dir);
  assert.equal(cli(dir, ["setup"]).code, 1);
  assert.equal(cli(dir, ["setup", "--update", "yes", "--tools", LOCAL]).code, 1);
  assert.equal(cli(dir, ["setup", "--update", "maybe"]).code, 1);
  assert.equal(cli(dir, []).code, 1);
  assert.deepEqual(snapshot(dir), before);
  assert.equal(cli(dir, ["setup", "--update", "no", "--tools", LOCAL, "--yes"]).code, 0);
});

test("from the home folder it installs, and searches nothing", () => {
  const home = project({ "work/CLAUDE.md": "x", ".cursor/rules/a.mdc": "x" });
  const env = { PATH: "", Path: "", HOME: home, USERPROFILE: home, AHAIDEVTOOLS_PIPED_ANSWERS: "1", CLAUDE_CONFIG_DIR: join(home, ".claude") };
  const r = node("bin/cli.mjs", [], { cwd: home, env });
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /open its folder/);
  assert.ok(!r.out.includes(".cursor") && existsSync(join(home, ".cursor/rules/a.mdc")) && !existsSync(join(home, "AGENTS.md")));
});

test("the skill's plan, apply and restore commands", () => {
  const dir = project(EXISTING);
  const before = snapshot(dir);
  const run = (...a) => node("plugins/ahaidevtools/scripts/setup.mjs", a, { cwd: dir });
  const plan = JSON.parse(run("plan", "--update", "yes", "--tools", "none").out);
  assert.ok(plan.changes.length && plan.id);
  assert.equal(run("apply", "--update", "yes", "--tools", "none", "--plan", "wrong").code, 1);
  assert.deepEqual(snapshot(dir), before);
  assert.equal(run("apply", "--update", "yes", "--tools", "none", "--plan", plan.id).code, 0);
  assert.equal(run("restore").code, 0);
  assert.deepEqual(snapshot(dir), before);
});

test("install replaces the old version, is repeatable, and uninstall cleans up", () => {
  put(conf, "settings.json", JSON.stringify({ model: "sonnet", enabledPlugins: { "ahdeveloptools@AHDevelopTools": true, "x@y": true }, extraKnownMarketplaces: { AHDevelopTools: { source: { source: "directory", path: "/gone" } } } }));
  // An empty PATH stands for a computer that has only the desktop app.
  const env = { PATH: "", Path: "" };
  const dir = project({});
  const run = (cmd) => node("bin/cli.mjs", [cmd, ...(cmd === "uninstall" ? ["--yes"] : [])], { cwd: dir, env });
  const first = run("install");
  assert.equal(first.code, 0, first.err);
  const s = JSON.parse(get(conf, "settings.json"));
  assert.deepEqual(s.enabledPlugins, { "x@y": true, "ahaidevtools@AHAIDevTools": true });
  assert.deepEqual(Object.keys(s.extraKnownMarketplaces), ["AHAIDevTools"]);
  assert.equal(s.model, "sonnet");
  assert.ok(existsSync(join(conf, "ahaidevtools/marketplace/plugins/ahaidevtools/skills/init/SKILL.md")));
  const backups = () => readdirSync(conf).filter((f) => f.includes("backup")).length;
  const count = backups();
  assert.equal(run("install").code, 0);
  assert.equal(backups(), count, "no new backup when nothing changes");
  assert.equal(cli(dir, ["check"]).code, 0);
  // Claude Code can spell the same folder differently, as it does on Windows.
  const file = JSON.parse(get(conf, "settings.json"));
  const place = file.extraKnownMarketplaces.AHAIDevTools.source;
  place.path = process.platform === "win32" ? place.path.replaceAll("/", "\\") : `${place.path}/../marketplace`;
  put(conf, "settings.json", JSON.stringify(file));
  assert.equal(cli(dir, ["check"]).code, 0);
  assert.equal(run("install").code, 0);
  assert.equal(backups(), count, "another spelling is not a change");
  place.path = dir;
  put(conf, "settings.json", JSON.stringify(file));
  assert.match(cli(dir, ["check"]).out, /point to another folder/);
  assert.equal(run("install").code, 0);
  assert.equal(cli(dir, ["check"]).code, 0, "install repairs a wrong folder");
  assert.equal(run("uninstall").code, 0);
  assert.deepEqual(JSON.parse(get(conf, "settings.json")).enabledPlugins, { "x@y": true });
  assert.ok(!existsSync(join(conf, "ahaidevtools")));
});
