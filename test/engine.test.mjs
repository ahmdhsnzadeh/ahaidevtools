import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { EXISTING, SOURCE, get, project, put, snapshot } from "./helpers.mjs";
const E = await import("../plugins/ahaidevtools/scripts/lib/engine.mjs");
const { TOOLS } = await import("../plugins/ahaidevtools/scripts/lib/catalog.mjs");

const go = (dir, o) => E.apply(dir, o, E.makePlan(dir, o).id);
const json = (dir, p) => JSON.parse(get(dir, p));
const pick = (s, keys) => Object.fromEntries(keys.map((k) => [k, s[k]]));

for (const kind of ["empty", "existing"])
  for (const git of [true, false])
    for (const update of [true, false])
      test(`${kind} project, git ${git}, update ${update}: set up, repeat, restore`, () => {
        const dir = project(kind === "empty" ? {} : EXISTING, { git });
        const before = snapshot(dir);
        const o = { update, tools: "recommended" };
        const first = go(dir, o);
        const after = snapshot(dir);
        for (const p of ["AGENTS.md", "CLAUDE.md", ".claude/ahaidevtools/docs/structure.md", ".claude/ahaidevtools.json"]) assert.ok(after[p], p);
        assert.equal(json(dir, ".claude/ahaidevtools.json").docs, "pending");
        if (kind === "existing") assert.deepEqual(pick(after, SOURCE), pick(before, SOURCE));

        const again = go(dir, o);
        assert.deepEqual(again.changes, [], "a second run changes nothing");
        assert.equal(again.backup, null);
        assert.deepEqual(snapshot(dir), after);

        const r = E.restore(dir, first.backup.split("/").pop());
        assert.deepEqual(r.problems, []);
        assert.deepEqual(snapshot(dir), before, "every byte is back");
        E.restore(dir, r.safety);
        assert.deepEqual(snapshot(dir), after, "a restore can be undone");
      });

test("yes removes exactly the listed AI files", () => {
  const dir = project(EXISTING);
  const plan = E.makePlan(dir, { update: true, tools: "none" });
  const gone = plan.changes.filter((c) => c.action !== "create").map((c) => c.path);
  assert.deepEqual(gone, [".claude/agents/mine.md", ".claude/settings.json", ".claude/settings.local.json", ".cursor/rules/a.mdc", ".github/copilot-instructions.md", ".mcp.json", "AGENTS.md", "CLAUDE.md", "packages/api/CLAUDE.md"]);
  E.apply(dir, { update: true, tools: "none" }, plan.id);
  assert.ok(!existsSync(join(dir, ".cursor")) && !existsSync(join(dir, ".mcp.json")));
  assert.equal(get(dir, "CLAUDE.md"), "@AGENTS.md\n");
  assert.ok(!get(dir, "AGENTS.md").includes("Be kind"));
});

test("yes keeps what the user unticked", () => {
  const dir = project(EXISTING);
  go(dir, { update: true, tools: "none", keep: [".cursor", "CLAUDE.md"] });
  assert.equal(get(dir, ".cursor/rules/a.mdc"), "cursor\n");
  assert.ok(get(dir, "CLAUDE.md").startsWith(EXISTING["CLAUDE.md"]));
  assert.throws(() => E.makePlan(dir, { update: true, keep: ["src/App.tsx"] }), /not in the list/);
});

test("no keeps the user's content and only adds", () => {
  const dir = project(EXISTING);
  go(dir, { update: false, tools: "all" });
  const claude = get(dir, "CLAUDE.md");
  assert.ok(claude.startsWith(EXISTING["CLAUDE.md"]) && claude.includes("@AGENTS.md"));
  assert.ok(!/[^\r]\n/.test(claude), "Windows line endings stay");
  assert.ok(get(dir, "AGENTS.md").startsWith(EXISTING["AGENTS.md"]));
  const mcp = json(dir, ".mcp.json").mcpServers;
  assert.deepEqual(mcp.mine, { command: "mine" });
  assert.equal(mcp.figma.url, "https://example.com");
  assert.equal(mcp["tailwindcss-docs"].env.TAILWIND_DOCS_MCP_DEFAULT_VERSION, "v3");
  assert.deepEqual(json(dir, ".claude/settings.json").permissions.allow, ["Bash(ls)"]);
  assert.equal(json(dir, ".claude/settings.local.json").env.SECRET, "x");
  assert.equal(get(dir, ".claude/agents/mine.md"), EXISTING[".claude/agents/mine.md"]);
});

test("tools can be added and taken away one by one", () => {
  const dir = project(EXISTING);
  const o = (tools) => ({ update: false, tools });
  go(dir, o("playwright,ponytail,component-rule,product-design"));
  assert.ok(json(dir, ".mcp.json").mcpServers.playwright);
  assert.equal(json(dir, ".claude/settings.local.json").enabledPlugins["ponytail@AHAIDevTools"], true);
  assert.deepEqual(json(dir, ".claude/settings.json").permissions.deny, ["Skill(ahaidevtools:frontend-rules)", "Skill(ahaidevtools:persian-writing)"]);
  go(dir, o("frontend-rules,persian-writing,product-design"));
  assert.ok(!json(dir, ".mcp.json").mcpServers.playwright);
  assert.ok(json(dir, ".mcp.json").mcpServers.mine);
  assert.deepEqual(json(dir, ".claude/settings.local.json").enabledPlugins, {});
  assert.deepEqual(json(dir, ".claude/settings.json").permissions.deny, []);
  assert.ok(!existsSync(join(dir, ".claude/rules/components.md")));
  assert.throws(() => E.makePlan(dir, o("nope")), /Unknown tool/);
});

test("a rerun without a tool list keeps the earlier choice", () => {
  const dir = project(EXISTING);
  go(dir, { update: false, tools: "codegraph" });
  assert.deepEqual(go(dir, { update: false }).changes, []);
  go(dir, { update: false, tools: "none" });
  assert.deepEqual(go(dir, { update: false }).tools, []);
});

test("AGENTS.md as a link to CLAUDE.md gets the rules once, without importing itself", { skip: process.platform === "win32" && "links need extra rights on Windows" }, () => {
  const dir = project({ "CLAUDE.md": "mine\n" });
  symlinkSync("CLAUDE.md", join(dir, "AGENTS.md"));
  go(dir, { update: false, tools: "none" });
  const text = get(dir, "CLAUDE.md");
  assert.ok(text.startsWith("mine\n") && text.includes(".claude/ahaidevtools/docs/structure.md") && !text.includes("@AGENTS.md"));
  assert.deepEqual(go(dir, { update: false }).changes, []);
});

test("a changed project stops an approved plan", () => {
  const dir = project(EXISTING);
  const o = { update: true, tools: "none" };
  const { id } = E.makePlan(dir, o);
  put(dir, ".cursor/rules/new.mdc", "added later");
  const before = snapshot(dir);
  assert.throws(() => E.apply(dir, o, id), /changed after you approved/);
  assert.deepEqual(snapshot(dir), before);
});

test("broken or unreadable files stop setup before any change", () => {
  for (const [p, body, error] of [[".mcp.json", "{ nope", /not valid JSON/], [".claude/settings.json", "[]", /JSON object/], ["AGENTS.md", Buffer.from([0xff, 0xfe, 0x41, 0]), /UTF-8/]]) {
    const dir = project({ ...EXISTING, [p]: body });
    const before = snapshot(dir);
    assert.throws(() => E.makePlan(dir, { update: false }), error);
    assert.deepEqual(snapshot(dir), before);
  }
});

test("settings of the earlier version move to the new name", () => {
  const dir = project({ "package.json": "{}", ".claude/ahdeveloptools.json": '{ "checks": ["npm test"] }', "docs/ai/structure.md": "# done\n", "AGENTS.md": "read docs/ai/structure.md\n", "CLAUDE.md": "@AGENTS.md\n" });
  const before = snapshot(dir);
  const r = go(dir, { update: false, tools: "all" });
  assert.deepEqual(json(dir, ".claude/ahaidevtools.json").checks, ["npm test"]);
  assert.equal(json(dir, ".claude/ahaidevtools.json").docs, "done");
  assert.ok(!existsSync(join(dir, ".claude/ahdeveloptools.json")) && !existsSync(join(dir, ".claude/ahaidevtools/docs/api.md")));
  assert.equal(get(dir, "AGENTS.md"), "read .claude/ahaidevtools/docs/structure.md\n");
  E.restore(dir, r.backup.split("/").pop());
  assert.deepEqual(snapshot(dir), before);
});

test("links are removed as links, and never followed", { skip: process.platform === "win32" && "links need extra rights on Windows" }, () => {
  const outside = project({ "secret.md": "outside\n" });
  const dir = project({ "AGENTS.md": "a\n", ".claude/x.md": "x\n" });
  symlinkSync("AGENTS.md", join(dir, "CLAUDE.md"));
  symlinkSync(outside, join(dir, ".claude/linked"));
  const before = snapshot(dir);
  const no = go(dir, { update: false, tools: "none" });
  assert.ok(no.notes.some((n) => n.startsWith("CLAUDE.md was left alone")));
  E.restore(dir);
  assert.deepEqual(snapshot(dir), before);
  go(dir, { update: true, tools: "none" });
  assert.equal(get(outside, "secret.md"), "outside\n");
  assert.ok(!existsSync(join(dir, ".claude/linked")));
  E.restore(dir);
  assert.deepEqual(snapshot(dir), before);

  const linked = project({});
  symlinkSync(outside, join(linked, ".claude"));
  assert.throws(() => E.makePlan(linked, { update: true, tools: "none" }), /is a link/);
  assert.deepEqual(Object.keys(snapshot(outside)), ["secret.md"]);
});

test("a tampered backup cannot write outside the project", () => {
  const dir = project({ "CLAUDE.md": "x\n" });
  const r = go(dir, { update: true, tools: "none" });
  const m = join(dir, r.backup, "manifest.json");
  const manifest = JSON.parse(get(dir, `${r.backup}/manifest.json`));
  for (const path of ["../evil.txt", ".git/config", "/etc/evil", "C:\\evil"]) {
    writeFileSync(m, JSON.stringify({ ...manifest, entries: [{ path, was: "missing" }] }));
    assert.throws(() => E.restore(dir, r.backup.split("/").pop()), /unsafe path/);
  }
});

test("backups are hidden from git", () => {
  const dir = project(EXISTING);
  const r = go(dir, { update: true, tools: "none" });
  assert.equal(get(dir, ".claude/ahaidevtools/backups/.gitignore"), "*\n");
  assert.equal(get(dir, `${r.backup}/files/.claude/settings.local.json`), EXISTING[".claude/settings.local.json"]);
});

test("plans, backups and local files stay out of git, and .gitignore is edited once", () => {
  const dir = project({ ...EXISTING, ".gitignore": "node_modules\r\n/.codegraph" });
  const before = snapshot(dir);
  go(dir, { update: false, tools: "all" });
  for (const p of [".claude/ahaidevtools/specs/a.md", ".claude/ahaidevtools/screenshots/a.png", ".claude/ahaidevtools/playwright/a.yml", ".codegraph/db", ".playwright-mcp/page.png"]) put(dir, p, "x");
  const seen = spawnSync("git", ["status", "--porcelain", "-uall"], { cwd: dir, encoding: "utf8" }).stdout;
  assert.doesNotMatch(seen, /ahaidevtools\/(specs|screenshots|backups|playwright)|settings\.local|codegraph|playwright-mcp/);
  assert.match(seen, /\.claude\/ahaidevtools\/docs\/structure\.md/);
  const text = get(dir, ".gitignore");
  assert.ok(text.startsWith("node_modules\r\n/.codegraph\r\n") && text.match(/codegraph/g).length === 1 && !/[^\r]\n/.test(text));
  assert.equal(E.makePlan(dir, { update: false, tools: "all" }).changes.length, 0);
  E.restore(dir);
  assert.equal(snapshot(dir)[".gitignore"], before[".gitignore"]);
});

test("the old specs folder moves only when everything in it is ours", () => {
  const spec = { "specs/chat.md": "# Chat\nStatus: approved\nMockup: specs/chat.mockup.html\n", "specs/chat.mockup.html": "x", "specs/screenshots/375.jpg": "x" };
  const moved = (files) => {
    const dir = project(files);
    go(dir, { update: false, tools: "none" });
    return !existsSync(join(dir, "specs")) && existsSync(join(dir, ".claude/ahaidevtools/specs/screenshots/375.jpg")) && get(dir, ".claude/ahaidevtools/specs/chat.md").includes("Mockup: .claude/ahaidevtools/specs/chat.mockup.html");
  };
  assert.equal(moved(spec), true);
  assert.equal(moved({ ...spec, "specs/login.spec.ts": "test" }), false);
  assert.equal(moved({ ...spec, "specs/api.md": "# Our API\n" }), false);
  assert.equal(moved({ "specs/logo.png": "x" }), false);
});

// A project as version 1.2 left it.
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0xff, 0xfe, 0]);
const V12 = {
  "package.json": "{}",
  "AGENTS.md": "# shop\n\nMore in docs/ai/.\n\n<!-- ahaidevtools:start -->\n- read docs/ai/structure.md\n<!-- ahaidevtools:end -->\n",
  "CLAUDE.md": "@AGENTS.md\n",
  ".claude/ahaidevtools.json": '{"version":1,"checks":["npm test"],"docs":"done","tools":["component-rule","playwright"]}\n',
  ".claude/rules/components.md": '---\npaths:\n  - "src/**/*.tsx"\n---\nReuse the components in docs/ai/components.md.\n',
  ".mcp.json": '{"mcpServers":{"playwright":{"command":"npx","args":["-y","@playwright/mcp@0.0.88"]}}}',
  "docs/ai/structure.md": "# Structure\nSee docs/ai/components.md, [parts](components.md) and [App](../../src/App.tsx).\n",
  "docs/ai/components.md": "# Shared components\n",
  ".ahaidevtools/.gitignore": "*\n",
  ".ahaidevtools/specs/list.md": "# List\nStatus: done\nMockup: `.ahaidevtools/specs/list.mockup.html`\n",
  ".ahaidevtools/screenshots/375.png": png,
  ".ahaidevtools-backup/.gitignore": "*\n",
  ".ahaidevtools-backup/20261201-101010/manifest.json": '{"version":1,"id":"20261201-101010","reason":"setup","update":false,"entries":[{"path":"old.md","was":"file","sha256":"2d711642b726b04401627ca9fbac32f5c8530fb1903cc4db02258717921a4881","mode":420}]}',
  ".ahaidevtools-backup/20261201-101010/files/old.md": "x",
  ".gitignore": "dist\r\n\r\n# AHAIDevTools: plans, backups and local files\r\n.ahaidevtools/\r\n.ahaidevtools-backup/\r\n.claude/settings.local.json\r\n.codegraph/\r\n.playwright-mcp/\r\n\r\n# mine\r\n.env\r\n",
};

test("a 1.2 project moves into .claude/ahaidevtools, and back", () => {
  const dir = project(V12);
  const before = snapshot(dir);
  assert.deepEqual(E.listBackups(dir).map((b) => b.id), ["20261201-101010"], "found before the move");
  const r = go(dir, { update: false });
  assert.deepEqual(r.notes, []);
  for (const p of ["docs", ".ahaidevtools", ".ahaidevtools-backup"]) assert.ok(!existsSync(join(dir, p)), p);
  const H = ".claude/ahaidevtools/";
  assert.equal(get(dir, `${H}docs/structure.md`), `# Structure\nSee ${H}docs/components.md, [parts](components.md) and [App](../../../src/App.tsx).\n`);
  assert.ok(!existsSync(join(dir, `${H}docs/api.md`)), "a project without an API still has no api.md");
  assert.match(get(dir, `${H}specs/list.md`), /`\.claude\/ahaidevtools\/specs\/list\.mockup\.html`/);
  assert.equal(snapshot(dir)[`${H}screenshots/375.png`], png.toString("base64"));
  assert.equal(get(dir, ".claude/rules/components.md"), V12[".claude/rules/components.md"].replace("docs/ai", `${H}docs`));
  assert.doesNotMatch(get(dir, "AGENTS.md"), /docs\/ai/);
  assert.ok(get(dir, "AGENTS.md").includes(`More in ${H}docs/.`));
  assert.equal(json(dir, ".claude/ahaidevtools.json").docs, "done");
  assert.deepEqual(json(dir, ".claude/ahaidevtools.json").checks, ["npm test"]);
  assert.deepEqual(json(dir, ".mcp.json").mcpServers.playwright.args.slice(-2), ["--output-dir", `${H}playwright`]);
  const ignore = get(dir, ".gitignore");
  assert.ok(!/^\.ahaidevtools|[^\r]\n/m.test(ignore) && ignore.startsWith("dist\r\n\r\n#") && ignore.endsWith("\r\n\r\n# mine\r\n.env\r\n") && ignore.match(/AHAIDevTools/g).length === 1, ignore);
  assert.deepEqual(go(dir, { update: false }).changes, [], "a second run changes nothing");
  assert.equal(E.listBackups(dir).length, 2);
  E.restore(dir, "20261201-101010");
  assert.equal(get(dir, "old.md"), "x", "an old backup still works");
  rmSync(join(dir, "old.md"));
  assert.deepEqual(E.restore(dir, r.backup.split("/").pop()).problems, []);
  assert.deepEqual(snapshot(dir), before, "every byte is back");
});

test("starting from scratch keeps specs, screenshots and backups", () => {
  const dir = project(V12);
  go(dir, { update: false });
  const plan = E.makePlan(dir, { update: true, tools: "none" });
  assert.ok(!plan.changes.some((c) => /specs|screenshots|backups/.test(c.path)));
  assert.ok(plan.changes.some((c) => c.path === ".claude/ahaidevtools/docs/structure.md" && c.action === "replace"));
  const old = project(V12);
  go(old, { update: true, tools: "none" });
  assert.ok(!existsSync(join(old, ".ahaidevtools")) && !existsSync(join(old, "docs")) && existsSync(join(old, ".claude/ahaidevtools/specs/list.md")));
});

test("moving never replaces a file, and leaves another tool's docs/ai alone", () => {
  const dir = project({ ...V12, ".claude/ahaidevtools/specs/list.md": "newer\n" });
  const r = go(dir, { update: false });
  assert.match(r.notes.join(), /list\.md was left where it is/);
  assert.equal(get(dir, ".claude/ahaidevtools/specs/list.md"), "newer\n");
  assert.ok(existsSync(join(dir, ".ahaidevtools/specs/list.md")));
  assert.match(get(dir, ".gitignore"), /^\.ahaidevtools\/\r$/m, "what stays is still ignored");
  assert.deepEqual(go(dir, { update: false }).changes, []);
  const other = project({ "docs/ai/structure.md": "theirs\n", "AGENTS.md": "read docs/ai/structure.md\n" });
  go(other, { update: false, tools: "none" });
  assert.equal(get(other, "docs/ai/structure.md"), "theirs\n");
  assert.ok(get(other, "AGENTS.md").startsWith("read docs/ai/structure.md\n"));
});

test("setup says when git ignores the documents", () => {
  const notes = (files) => E.makePlan(project(files), { update: false, tools: "none" }).notes.join();
  assert.match(notes({ ".gitignore": ".claude/\n" }), /Git ignores/);
  assert.equal(notes({ ".gitignore": "dist\n" }), "");
});

test("setup refuses the home folder", () => {
  assert.throws(() => E.makePlan(homedir(), { update: true }), /does not run in/);
  // The same folder, reached through a link.
  if (process.platform === "win32") return;
  const home = project({ ".claude/keep.md": "x" });
  const link = `${home} link`;
  symlinkSync(home, link);
  const old = process.env.HOME;
  process.env.HOME = link;
  try {
    assert.throws(() => E.makePlan(E.projectRoot(link), { update: true }), /does not run in/);
  } finally {
    process.env.HOME = old;
  }
});

test("finish waits for the documentation and never agrees to checks by itself", async () => {
  const { isTrusted } = await import("../plugins/ahaidevtools/scripts/lib/common.mjs");
  const dir = project(EXISTING);
  go(dir, { update: true, tools: "none" });
  assert.throws(() => E.finish(dir), /still has the line/);
  for (const p of ["AGENTS.md", ".claude/ahaidevtools/docs/structure.md", ".claude/ahaidevtools/docs/components.md"]) put(dir, p, "written\n");
  rmSync(join(dir, ".claude/ahaidevtools/docs/api.md"));
  put(dir, ".claude/ahaidevtools.json", '{"checks":["npm test"],"docs":"pending"}');
  E.finish(dir);
  assert.equal(json(dir, ".claude/ahaidevtools.json").docs, "done");
  assert.ok(!isTrusted(dir, ["npm test"]));
  go(dir, { update: false, tools: "none" });
  assert.equal(json(dir, ".claude/ahaidevtools.json").docs, "done", "docs stay finished");
});

test("recommendations follow the project", () => {
  const rec = (files) => E.listTools(E.inventory(project(files)).facts).filter((t) => t.recommended).map((t) => t.id);
  assert.deepEqual(rec({}), ["product-design", "frontend-rules", "persian-writing", "component-rule"]);
  assert.ok(rec(EXISTING).includes("persian-writing"));
  assert.deepEqual(rec({ "main.go": "package main", "go.mod": "module x" }), ["ponytail"]);
  assert.ok(rec({ "components.json": "{}", "package.json": "{}" }).includes("shadcn"));
  assert.equal(new Set(TOOLS.map((t) => t.id)).size, TOOLS.length);
});
