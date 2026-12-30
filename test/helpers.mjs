import { spawn, spawnSync } from "node:child_process";
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const repo = dirname(dirname(fileURLToPath(import.meta.url)));
const base = realpathSync(mkdtempSync(join(tmpdir(), "ahai test ")));
process.on("exit", () => rmSync(base, { recursive: true, force: true }));
// Nothing here may touch the real Claude settings of this computer.
process.env.CLAUDE_CONFIG_DIR = join(base, "claude config");
delete process.env.CLAUDE_PROJECT_DIR;
delete process.env.CLAUDE_CODE_ENTRYPOINT;
delete process.env.ANTHROPIC_MODEL;
// No test may depend on the network. The version test names its own file.
process.env.AHAIDEVTOOLS_LATEST_FILE = join(base, "none.json");

let n = 0;
export function project(files = {}, { git = true } = {}) {
  const dir = join(base, `my project ${++n}`);
  mkdirSync(dir, { recursive: true });
  if (git) spawnSync("git", ["init", "-q"], { cwd: dir });
  for (const [p, text] of Object.entries(files)) put(dir, p, text);
  return dir;
}
export function put(dir, p, text) {
  mkdirSync(dirname(join(dir, p)), { recursive: true });
  writeFileSync(join(dir, p), text);
}
export const get = (dir, p) => readFileSync(join(dir, p), "utf8");

// Every file with its exact bytes, without git and our backups.
export function snapshot(dir, sub = "", out = {}) {
  for (const e of readdirSync(join(dir, sub)).sort()) {
    const p = sub ? `${sub}/${e}` : e;
    if ([".git", ".ahaidevtools-backup", ".claude/ahaidevtools/backups"].includes(p)) continue;
    const s = lstatSync(join(dir, p));
    if (s.isSymbolicLink()) out[p] = `link:${readlinkSync(join(dir, p))}`;
    else if (s.isDirectory()) snapshot(dir, p, out);
    else out[p] = readFileSync(join(dir, p)).toString("base64");
  }
  return out;
}
export function node(script, args, { cwd, input = "", env = {} } = {}) {
  const r = spawnSync(process.execPath, [join(repo, script), ...args], { cwd, input, encoding: "utf8", env: { ...process.env, ...env } });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
export const cli = (cwd, args) => node("bin/cli.mjs", args, { cwd });

// Presses keys like a person: each step waits for its question, then sends its keys. null closes the window.
export const KEY = { down: "\x1b[B", left: "\x1b[D", enter: "\r", space: " ", stop: "\x03" };
export const wizard = (cwd, args, steps) =>
  new Promise((done, fail) => {
    const child = spawn(process.execPath, [join(repo, "bin/cli.mjs"), ...args], { cwd, env: { ...process.env, NO_COLOR: "1", AHAIDEVTOOLS_PIPED_ANSWERS: "1" } });
    let out = "";
    let from = 0;
    let busy = false;
    const timer = setTimeout(() => (child.kill(), fail(new Error(`No answer to: ${steps[0]?.[0]}\n${out}`))), 10_000);
    const next = async () => {
      if (busy || !steps.length || !out.slice(from).includes(steps[0][0])) return;
      busy = true;
      const keys = steps.shift().slice(1);
      for (const k of keys) {
        await new Promise((r) => setTimeout(r, 60));
        from = out.length;
        if (k === null) child.stdin.end();
        else child.stdin.write(k);
      }
      busy = false;
      if (!steps.length && !child.stdin.writableEnded) child.stdin.end();
      next();
    };
    for (const s of [child.stdout, child.stderr]) s.setEncoding("utf8").on("data", (d) => ((out += d), next()));
    child.stdin.on("error", () => {});
    child.on("close", (code) => (clearTimeout(timer), done({ code, out, left: steps.length })));
  });

export const EXISTING = {
  "package.json": '{"name":"shop","dependencies":{"react":"^19.0.0","tailwindcss":"^3.4.0"},"devDependencies":{"typescript":"^5"},"scripts":{"test":"node -e 0"}}\n',
  "src/App.tsx": "export default function App() { return <b>سلام چطوری</b>; }\n",
  "docs/guide.md": "# Product guide\n",
  "templates/CLAUDE.md": "# shipped with the product\n",
  "CLAUDE.md": "# My rules\r\n\r\nUse tabs.\r\n",
  "AGENTS.md": "# Agents\n\nBe kind.\n",
  "packages/api/CLAUDE.md": "nested\n",
  ".cursor/rules/a.mdc": "cursor\n",
  ".github/copilot-instructions.md": "copilot\n",
  ".github/workflows/ci.yml": "name: ci\n",
  ".claude/settings.json": '{\n    "permissions": { "allow": ["Bash(ls)"] }\n}\n',
  ".claude/settings.local.json": '{"env":{"SECRET":"x"}}',
  ".claude/agents/mine.md": "---\nname: mine\n---\n",
  ".claude/worktrees/w1/src/code.ts": "export const x = 1;\n",
  ".mcp.json": '{"mcpServers":{"mine":{"command":"mine"},"figma":{"type":"http","url":"https://example.com"}}}',
};
export const SOURCE = ["package.json", "src/App.tsx", "docs/guide.md", "templates/CLAUDE.md", ".github/workflows/ci.yml", ".claude/worktrees/w1/src/code.ts"];
