import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { cli, project, repo } from "./helpers.mjs";
const { TOOLS } = await import("../plugins/ahaidevtools/scripts/lib/catalog.mjs");

const pages = ["README.md", "README.fa.md", "SECURITY.md", "CONTRIBUTING.md", ...readdirSync(join(repo, "docs")).map((f) => `docs/${f}`)];
const text = (p) => readFileSync(join(repo, p), "utf8");
const HERE = "https://github.com/ahmdhsnzadeh/ahaidevtools/blob/main/";
const anchors = (md) => [...md.matchAll(/^#+ (.+)$/gm)].map((m) => m[1].toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\u200c\- ]/gu, "").replaceAll(" ", "-"));

test("every link inside the documentation leads somewhere", () => {
  // The rule map quotes links of the earlier version.
  for (const p of pages.filter((x) => x !== "docs/ui-rule-map.md"))
    for (const [, url] of text(p).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:)/.test(url) && !url.startsWith(HERE)) continue;
      const [file, anchor] = url.replace(HERE, "/").split("#");
      const target = !file ? p : file.startsWith("/") ? file.slice(1) : join(dirname(p), file);
      assert.ok(existsSync(join(repo, target)), `${p}: ${url}`);
      if (anchor) assert.ok(anchors(text(target)).includes(decodeURIComponent(anchor)), `${p}: ${url}`);
    }
});

test("links on the npm page are complete addresses", () => {
  for (const [, url] of text("README.md").matchAll(/\]\(([^)\s]+)\)/g)) assert.match(url, /^https:/);
});

test("the tables name exactly the tools that setup offers", () => {
  const ids = TOOLS.map((t) => t.id);
  for (const p of ["docs/tools.md", "README.fa.md"]) {
    const named = [...text(p).matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1]);
    assert.deepEqual(named, ids, p);
  }
});

test("the documented commands and options exist", () => {
  const help = cli(project({}), ["--help"]).out;
  for (const p of pages)
    for (const [, line] of text(p).matchAll(/(?:npx|pnpm dlx) ahaidevtools(?:@latest)?((?: +[^\s`|]+)*)/g)) {
      const words = line.trim().split(/ +/).filter(Boolean);
      if (words[0] && !words[0].startsWith("-")) assert.ok(help.includes(`\n  ${words[0]} `), `${p}: ${line}`);
      for (const w of words.filter((x) => x.startsWith("--"))) assert.ok(help.includes(w), `${p}: ${w}`);
    }
  for (const [, o] of text("docs/commands.md").matchAll(/^\| `(--[a-z-]+)/gm)) assert.ok(help.includes(o) || ["--help", "--version"].includes(o), o);
  for (const [, skill] of pages.map(text).join("\n").matchAll(/\/ahaidevtools:([a-z-]+)/g)) assert.ok(existsSync(join(repo, "plugins/ahaidevtools/skills", skill, "SKILL.md")), skill);
});

test("the documented examples run", () => {
  const dir = project({ ".cursor/rules/a.mdc": "x", "package.json": "{}" });
  assert.equal(cli(dir, ["setup", "--update", "yes", "--dry-run"]).code, 0);
  assert.equal(cli(dir, ["setup", "--update", "yes", "--keep", ".cursor", "--tools", "none", "--yes"]).code, 0);
  assert.ok(existsSync(join(dir, ".cursor/rules/a.mdc")));
  assert.equal(cli(dir, ["--version"]).code, 0);
  assert.equal(cli(dir, ["backups"]).code, 0);
});
