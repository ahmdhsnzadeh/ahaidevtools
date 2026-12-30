import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { cli, get, node, project, put, repo, wizard } from "./helpers.mjs";
const S = "plugins/ahaidevtools/scripts/";
const CONFIG = ".claude/ahaidevtools.json";
const OK = { [CONFIG]: '{"version":1,"checks":[],"docs":"done","tools":["frontend-rules","figma","ponytail"]}' };
const AUTO = { ...OK, ".claude/settings.local.json": '{"model":"opusplan"}' };
let n = 0;
const session = (dir, env = {}) => {
  const id = `s${++n}`;
  return (input) => {
    const r = node(`${S}modes.mjs`, [], { cwd: dir, env, input: JSON.stringify({ session_id: id, cwd: dir, hook_event_name: "UserPromptSubmit", ...input }) });
    assert.equal(r.code, 0, r.err);
    return r.out ? JSON.parse(r.out).hookSpecificOutput : null;
  };
};
const approved = { hook_event_name: "PostToolUse", tool_name: "ExitPlanMode", permission_mode: "auto", tool_response: { plan: "x", filePath: "/p/plan.md" } };

test("plan mode loads the plan skill once, and an approval starts the build", () => {
  const say = session(project(AUTO));
  assert.match(say({ permission_mode: "plan" }).additionalContext, /ahaidevtools:plan/);
  assert.equal(say({ permission_mode: "plan" }), null, "said once");
  const build = say(approved);
  assert.equal(build.hookEventName, "PostToolUse");
  assert.match(build.additionalContext, /\/p\/plan\.md.*ahaidevtools:build.*Build it yourself/s);
  assert.equal(say({ permission_mode: "auto" }), null);
  assert.match(say({ permission_mode: "plan" }).additionalContext, /ahaidevtools:plan/, "the next plan");
});

test("leaving plan mode by hand also leads to the build, other messages get nothing", () => {
  const say = session(project(AUTO));
  assert.equal(say({ permission_mode: "auto" }), null);
  say({ permission_mode: "plan" });
  assert.match(say({ permission_mode: "auto" }).additionalContext, /ahaidevtools:build/);
  assert.equal(say({ permission_mode: "acceptEdits" }), null);
});

test("where the model does not switch by itself, agents bring the right one", () => {
  for (const say of [session(project(AUTO), { CLAUDE_CODE_ENTRYPOINT: "claude-desktop" }), session(project({ ...OK, ".claude/settings.json": '{"model":"opus"}' }))]) {
    assert.match(say({ permission_mode: "plan" }).additionalContext, /Plan agent with model opus/);
    assert.match(say(approved).additionalContext, /ahaidevtools:builder/);
  }
});

test("projects without setup, agents and broken input are left alone", () => {
  assert.equal(session(project({}))({ permission_mode: "plan" }), null);
  assert.equal(session(project(AUTO))({ permission_mode: "plan", agent_id: "a" }), null);
  const r = node(`${S}modes.mjs`, [], { input: "{" });
  assert.deepEqual([r.code, r.out], [0, ""]);
});

test("a session is told when to use the chosen tools, and only those", () => {
  const start = (dir) => JSON.parse(node(`${S}checks.mjs`, ["baseline"], { cwd: dir, input: JSON.stringify({ cwd: dir, source: "startup" }) }).out).hookSpecificOutput.additionalContext;
  const text = start(project(OK));
  assert.match(text, /only what the present task needs/);
  assert.match(text, /- ahaidevtools:frontend-rules: .*\n- figma: /);
  assert.doesNotMatch(text, /playwright|persian-writing|ponytail/);
  assert.ok(text.length < 1800, `${text.length} characters in every session`);
  assert.doesNotMatch(start(project({})), /present task needs/);
});

test("the menu has five commands, and only init can also start by itself", () => {
  const dir = join(repo, "plugins/ahaidevtools/skills");
  const top = (s) => readFileSync(join(dir, s, "SKILL.md"), "utf8").split("\n---")[0];
  const all = readdirSync(dir);
  assert.deepEqual(all.filter((s) => !/^user-invocable: false$/m.test(top(s))), ["backup", "handoff", "init", "restore", "update"]);
  assert.deepEqual(all.filter((s) => /^disable-model-invocation: true$/m.test(top(s))), ["backup", "handoff", "restore", "update"]);
});

test("setup turns on opusplan, but keeps a model that the project names", () => {
  const set = (files) => {
    const dir = project(files);
    const r = cli(dir, ["setup", "--update", "no", "--tools", "none", "--yes"]);
    assert.equal(r.code, 0, r.err);
    return [JSON.parse(get(dir, ".claude/settings.local.json")), r.out];
  };
  assert.deepEqual(set({})[0], { model: "opusplan", plansDirectory: ".claude/ahaidevtools/specs" });
  const [mine, out] = set({ ".claude/settings.local.json": '{"model":"haiku"}' });
  assert.equal(mine.model, "haiku");
  assert.match(out, /already sets the model "haiku"/);
  assert.equal(set({ ".claude/settings.json": '{"model":"opus"}' })[0].model, undefined);
});

test("backup saves AI files and plans, and restore brings them back", () => {
  const dir = project({ "AGENTS.md": "a\n", "src/a.ts": "1", ".claude/ahaidevtools/specs/p.md": "plan\n", ".claude/ahaidevtools/screenshots/x.png": "x" });
  const r = cli(dir, ["backup"]);
  assert.equal(r.code, 0, r.err);
  const saved = JSON.parse(node(`${S}setup.mjs`, ["preview-restore"], { cwd: dir }).out);
  assert.deepEqual(saved.back.sort(), [".claude/ahaidevtools/specs/p.md", "AGENTS.md"]);
  put(dir, "AGENTS.md", "changed\n");
  put(dir, "src/a.ts", "2");
  assert.equal(cli(dir, ["restore", "--yes"]).code, 0);
  assert.equal(get(dir, "AGENTS.md"), "a\n");
  assert.equal(get(dir, "src/a.ts"), "2", "code is never touched");
  assert.equal(JSON.parse(node(`${S}setup.mjs`, ["backup"], { cwd: dir }).out).files.length, 2);
  assert.equal(cli(project({ "a.txt": "x" }), ["backup"]).code, 1);
});

test("update keeps the chosen tools, and does not set up a new folder", () => {
  const dir = project(OK);
  const env = { PATH: "", Path: "" };
  const run = (d) => node("bin/cli.mjs", ["update", "--yes"], { cwd: d, env });
  assert.equal(run(dir).code, 0);
  assert.deepEqual(JSON.parse(get(dir, CONFIG)).tools, ["frontend-rules", "figma", "ponytail"]);
  assert.equal(JSON.parse(get(dir, ".claude/settings.local.json")).model, "opusplan");
  const other = project({ "a.txt": "x" });
  assert.match(run(other).out, /not set up yet/);
  assert.deepEqual(readdirSync(other).filter((f) => f !== ".git"), ["a.txt"]);
});

test("an old version says that a newer one exists", async () => {
  const { isNewer } = await import("../bin/newest.mjs");
  assert.ok(isNewer("1.10.0", "1.9.9") && isNewer("2.0.0", "1.3.0"));
  assert.ok(!isNewer("1.3.0", "1.3.0") && !isNewer("1.2.9", "1.3.0") && !isNewer(null, "1.3.0") && !isNewer("9.0.0; rm", "1.3.0"));
  const dir = project({ "latest.json": '{"version":"99.0.0"}' });
  const env = { AHAIDEVTOOLS_LATEST_FILE: join(dir, "latest.json"), npm_config_user_agent: "pnpm/12.0.0 npm/?" };
  const r = node("bin/cli.mjs", ["setup", "--update", "no", "--dry-run"], { cwd: dir, env });
  assert.equal(r.code, 0);
  assert.match(r.err, /pnpm dlx ahaidevtools@99\.0\.0/);
  Object.assign(process.env, env);
  try {
    const w = await wizard(dir, ["setup", "--update", "no", "--tools", "none", "--dry-run"], [["Continue with 99.0.0", "n"]]);
    assert.equal(w.code, 0, w.out);
    assert.match(w.out, /Going on with/);
  } finally {
    process.env.AHAIDEVTOOLS_LATEST_FILE = join(dir, "none.json");
    delete process.env.npm_config_user_agent;
  }
});
