// Tests the package as people get it: packed, then started with npx and pnpm.
//   node test/package.mjs [npm|pnpm] [registry-version]
// With a version, it tests the published package instead of a local one.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = dirname(dirname(fileURLToPath(import.meta.url)));
const [manager = "npm", version] = process.argv.slice(2);
const windows = process.platform === "win32";
const base = realpathSync(mkdtempSync(join(tmpdir(), "ahai pack ")));
const env = { ...process.env, CLAUDE_CONFIG_DIR: join(base, "claude config") };
const run = (cmd, args, cwd) => {
  const q = windows ? args.map((a) => (/\s/.test(a) ? `"${a}"` : a)) : args;
  const r = spawnSync(windows ? [cmd, ...q].join(" ") : cmd, windows ? [] : q, { cwd, env, encoding: "utf8", shell: windows, timeout: 300_000 });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}\n${r.stdout}\n${r.stderr}\n${r.error ?? ""}`);
  return r.stdout;
};

try {
  let spec = `ahaidevtools@${version}`;
  if (!version) {
    // The space-free name keeps the spec valid for every package manager.
    const out = mkdtempSync(join(tmpdir(), "ahai-tgz-"));
    process.on("exit", () => rmSync(out, { recursive: true, force: true }));
    run("npm", ["pack", "--silent", "--pack-destination", out], repo);
    const tgz = join(out, readdirSync(out).find((f) => f.endsWith(".tgz")));
    // Only the file name, from its own folder: Git's tar on Windows misreads full paths.
    const tar = spawnSync("tar", ["-tzf", basename(tgz)], { encoding: "utf8", cwd: out });
    assert.equal(tar.status, 0, `tar: ${tar.stderr} ${tar.error ?? ""}`);
    const list = tar.stdout.split(/\r?\n/).filter(Boolean);
    assert.ok(list.length > 50, "the package has its files");
    for (const f of [".claude-plugin/marketplace.json", "plugins/ahaidevtools/.claude-plugin/plugin.json", "plugins/ahaidevtools/hooks/hooks.json", "README.md", "LICENSE"]) assert.ok(list.includes(`package/${f}`), `${f} is packed`);
    const strange = list.filter((f) => /(__pycache__|\.pyc$|\.env|\.npmrc|\/test\/|\.zip$|\.tgz$|settings\.local|\.git\/|\/docs\/)/.test(f));
    assert.deepEqual(strange, [], "nothing private or useless is packed");
    spec = tgz.replaceAll("\\", "/");
  }
  const start = (args, cwd) => (manager === "pnpm" ? run("pnpm", ["dlx", spec, ...args], cwd) : run("npx", version ? ["--yes", spec, ...args] : ["--yes", `--package=${spec}`, "ahaidevtools", ...args], cwd));

  // A project of the earlier version, in a folder with spaces.
  const old = join(base, "old project");
  mkdirSync(join(old, ".claude"), { recursive: true });
  spawnSync("git", ["init", "-q"], { cwd: old });
  writeFileSync(join(old, "CLAUDE.md"), "mine\n");
  writeFileSync(join(old, ".claude/ahdeveloptools.json"), '{"checks":["npm test"]}');
  const empty = join(base, "empty project");
  mkdirSync(empty);

  const tools = "product-design,frontend-rules,persian-writing,component-rule,playwright";
  console.log(start(["--update", "no", "--tools", tools, "--yes"], old));
  assert.ok(readFileSync(join(old, "CLAUDE.md"), "utf8").startsWith("mine\n"));
  assert.deepEqual(JSON.parse(readFileSync(join(old, ".claude/ahaidevtools.json"), "utf8")).checks, ["npm test"]);
  start(["setup", "--update", "yes", "--tools", tools, "--yes"], empty);
  assert.ok(existsSync(join(empty, "AGENTS.md")));
  start(["restore", "--yes"], empty);
  assert.ok(!existsSync(join(empty, "AGENTS.md")));
  assert.match(start(["check"], empty), /plugin is on/);
  const backups = () => readdirSync(env.CLAUDE_CONFIG_DIR).filter((f) => f.startsWith("settings.json.backup")).length;
  const count = backups();
  start(["install"], empty);
  assert.equal(backups(), count, "installing again changes no settings");
  assert.match(start(["check"], empty), /plugin is on/);

  if (spawnSync(windows ? "claude --version" : "claude", windows ? [] : ["--version"], { shell: windows }).status === 0) {
    assert.match(run("claude", ["plugin", "list"], empty), /ahaidevtools@AHAIDevTools/);
    const d = run("claude", ["plugin", "details", "ahaidevtools"], empty);
    for (const s of ["init", "plan", "build", "product-design", "frontend-rules", "persian-writing", "code-reviewer", "ui-reviewer"]) assert.ok(d.includes(s), s);
    console.log(d);
  } else console.log("The claude command is not here, so its plugin list was not tested.");
  start(["uninstall", "--yes"], empty);
  assert.ok(!existsSync(join(env.CLAUDE_CONFIG_DIR, "ahaidevtools")));
  console.log(`PASS: ${manager}, ${spec.split("/").pop()}`);
} catch (e) {
  // Shown on the run's page, so the reason is readable without the full log.
  if (process.env.GITHUB_ACTIONS) console.log(`::error title=package test (${manager})::${String(e.stack ?? e).slice(0, 3500).replaceAll("%", "%25").replaceAll("\r", "").replaceAll("\n", "%0A")}`);
  throw e;
} finally {
  rmSync(base, { recursive: true, force: true, maxRetries: 3 });
}
