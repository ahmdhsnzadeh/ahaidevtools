import assert from "node:assert/strict";
import { test } from "node:test";
import { node, project, put } from "./helpers.mjs";
const S = "plugins/ahaidevtools/scripts/";
const hook = (dir, mode, input = {}) => {
  const r = node(`${S}checks.mjs`, [mode], { cwd: dir, input: JSON.stringify({ cwd: dir, source: "startup", ...input }) });
  assert.equal(r.code, 0, r.err);
  return r.out ? JSON.parse(r.out) : null;
};
const CONFIG = ".claude/ahaidevtools.json";
const context = (r) => r.hookSpecificOutput.additionalContext;

test("setup is offered in new and existing projects, not in random folders", () => {
  assert.match(context(hook(project({}, { git: false }), "baseline")), /ahaidevtools:init/);
  assert.match(context(hook(project({ "package.json": "{}" }, { git: false }), "baseline")), /ahaidevtools:init/);
  assert.match(context(hook(project({ "a.txt": "x" }), "baseline")), /ahaidevtools:init/);
  assert.equal(hook(project({ "photo.jpg": "x" }, { git: false }), "baseline").systemMessage, undefined);
});

test("Claude is told to chat in English everywhere, also after compacting", () => {
  const dirs = [project({}), project({ "photo.jpg": "x" }, { git: false }), project({ [CONFIG]: '{"checks":[],"docs":"done"}' }), project({ ".claude/ahdeveloptools.json": "{}" })];
  for (const dir of dirs) assert.match(context(hook(dir, "baseline")), /^Always reply to the user in English/);
  const compact = hook(dirs[0], "baseline", { source: "compact" });
  assert.match(context(compact), /^Always reply to the user in English/);
  assert.doesNotMatch(context(compact), /ahaidevtools:init/);
});

test("skip is remembered", () => {
  const dir = project({});
  assert.equal(node(`${S}setup.mjs`, ["skip"], { cwd: dir }).code, 0);
  assert.equal(hook(dir, "baseline").systemMessage, undefined);
});

test("pending documentation continues, an old config asks to move", () => {
  assert.match(context(hook(project({ [CONFIG]: '{"checks":[],"docs":"pending"}' }), "baseline")), /"docs"/);
  assert.match(hook(project({ ".claude/ahdeveloptools.json": '{"checks":["npm test"]}' }), "baseline").systemMessage, /earlier version/);
});

test("a project with the old folders is told how to move them, after more important news", () => {
  const files = { "docs/ai/structure.md": "x", ".ahaidevtools/specs/a.md": "x" };
  assert.match(hook(project({ ...files, [CONFIG]: '{"checks":[],"docs":"done"}' }), "baseline").systemMessage, /To move them/);
  assert.match(hook(project({ ...files, [CONFIG]: '{"checks":["npm test"],"docs":"done"}' }), "baseline").systemMessage, /checks are off/);
});

test("commands from a repository run only after a yes on this computer", () => {
  const dir = project({ [CONFIG]: JSON.stringify({ checks: ["node make.mjs"], docs: "done" }), "make.mjs": "import{writeFileSync}from'node:fs';writeFileSync('ran.txt','1')" });
  assert.match(context(hook(dir, "baseline")), /node make\.mjs/);
  put(dir, "code.js", "1");
  assert.match(hook(dir, "stop").systemMessage, /NOT verified/);
  assert.equal(hook(dir, "stop"), null, "said once");
  assert.equal(node("test/exists.mjs", ["ran.txt"], { cwd: dir }).out, "no");
  assert.equal(node(`${S}setup.mjs`, ["trust"], { cwd: dir }).code, 0);
  assert.equal(hook(dir, "stop"), null);
  assert.equal(node("test/exists.mjs", ["ran.txt"], { cwd: dir }).out, "yes");
  put(dir, CONFIG, JSON.stringify({ checks: ["node other.mjs"], docs: "done" }));
  assert.match(context(hook(dir, "baseline")), /other\.mjs/, "a changed list asks again");
});

test("a failing check blocks three times, then says it is not verified", () => {
  const dir = project({ [CONFIG]: '{"checks":["node -e process.exit(1)"],"docs":"done"}', "a.js": "1" });
  node(`${S}setup.mjs`, ["trust"], { cwd: dir });
  assert.equal(hook(dir, "stop").decision, "block");
  for (let i = 0; i < 2; i++) assert.equal(hook(dir, "stop", { stop_hook_active: true }).decision, "block");
  assert.match(hook(dir, "stop", { stop_hook_active: true }).systemMessage, /NOT verified/);
  assert.equal(hook(dir, "stop"), null);
});

test("a broken config never traps Claude", () => {
  assert.match(hook(project({ [CONFIG]: "{" }), "stop").systemMessage, /not valid/);
});

test("the project map works on empty and existing projects", () => {
  assert.match(node(`${S}scan.mjs`, [], { cwd: project({}, { git: false }) }).out, /0 files/);
  assert.match(node(`${S}scan.mjs`, [], { cwd: project({ "src/Card.tsx": "export function Card(){return <i/>}", "src/App.tsx": "export default function App(){return <Card/>}" }) }).out, /1 \| Card \| src\/Card\.tsx/);
});
