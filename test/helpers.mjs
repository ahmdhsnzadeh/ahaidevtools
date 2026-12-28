import { spawnSync } from "node:child_process";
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
    if (!sub && [".git", ".ahaidevtools-backup"].includes(e)) continue;
    const p = sub ? `${sub}/${e}` : e;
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
export const cli = (cwd, args, answers) => node("bin/cli.mjs", args, { cwd, input: answers ?? "", env: answers === undefined ? {} : { AHAIDEVTOOLS_PIPED_ANSWERS: "1" } });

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
