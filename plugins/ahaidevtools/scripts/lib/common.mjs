// Small helpers shared by the hook, the setup engine and the npx command.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, parse, resolve } from "node:path";

export const CONFIG = ".claude/ahaidevtools.json";
// Names used by earlier versions of this plugin, newest first.
export const LEGACY_CONFIGS = [".claude/ahdeveloptools.json", ".claude/devflow.json"];
// Everything the plugin keeps in a project is in one folder. The documents in it
// go to git; the working folders only concern this computer.
export const HOME = ".claude/ahaidevtools";
export const WORK_DIRS = ["specs", "handoffs", "screenshots", "backups", "playwright"].map((d) => `${HOME}/${d}`);
// Where all of this was before 1.3.0.
export const OLD_DOCS = "docs/ai";
export const OLD_WORK = ".ahaidevtools";
export const OLD_BACKUPS = ".ahaidevtools-backup";
export const MANIFESTS = ["package.json", "composer.json", "pyproject.toml", "go.mod", "Cargo.toml", "pubspec.yaml"];

export const configDir = () => process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude");
// Everything this tool keeps on a computer, outside any project.
export const homeDir = () => join(configDir(), "ahaidevtools");
export const sha = (data) => createHash("sha256").update(data).digest("hex");

export function git(cwd, args, env = {}) {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", env: { ...process.env, ...env }, maxBuffer: 256 * 1024 * 1024, windowsHide: true });
  return r.status === 0 ? r.stdout : null;
}

export const parseJson = (text) => JSON.parse(text.replace(/^\uFEFF/, ""));

export function readJson(path, fallback) {
  try {
    return parseJson(readFileSync(path, "utf8"));
  } catch {
    return fallback;
  }
}

export function gitRoot(cwd) {
  const top = git(cwd, ["rev-parse", "--show-toplevel"])?.trim();
  return top ? resolve(top) : null;
}

// The project's settings, also under the names of earlier versions.
export function findProject(cwd) {
  for (const dir of [cwd, process.env.CLAUDE_PROJECT_DIR]) {
    if (!dir || !existsSync(dir)) continue;
    const top = gitRoot(dir);
    for (const root of [top, dir]) {
      const file = root && [CONFIG, ...LEGACY_CONFIGS].find((p) => existsSync(join(root, p)));
      if (file) return { root, file, isGit: Boolean(top) };
    }
  }
  return null;
}

// Setup must never run on the home folder or a drive root.
// Links and, on Windows, slashes and upper or lower case can spell one folder in
// several ways. They must not hide the home folder either.
export const real = (p) => {
  let r = resolve(p);
  try {
    r = realpathSync.native(r);
  } catch {}
  return process.platform === "win32" ? r.toLowerCase() : r;
};
export const unsafeRoot = (dir) => {
  const d = real(dir);
  return d === real(homedir()) || d === parse(d).root || d === real(configDir());
};

export function isEmptyProject(dir) {
  try {
    return readdirSync(dir).every((n) => [".git", ".gitignore", ".DS_Store", "README.md", "LICENSE", ".claude"].includes(n));
  } catch {
    return false;
  }
}

function stateFile(suffix, id) {
  const dir = join(homeDir(), "state");
  mkdirSync(dir, { recursive: true });
  return join(dir, `${sha(id).slice(0, 16)}${suffix}`);
}
export const resultPath = (root) => stateFile(".json", resolve(root));
export const modesPath = () => stateFile(".modes", "modes");
export const skipPath = (root) => stateFile(".skip", resolve(root));

// Checks are commands from a file in the repository, so each computer agrees to
// a list once. Worktrees of one repository share the answer.
function trustPath(root) {
  const common = git(root, ["rev-parse", "--path-format=absolute", "--git-common-dir"])?.trim();
  return stateFile(".trust", common ? resolve(common) : resolve(root));
}
export const isTrusted = (root, checks) => {
  const p = trustPath(root);
  return existsSync(p) && readFileSync(p, "utf8").split("\n").includes(sha(JSON.stringify(checks)));
};
export function trust(root, checks) {
  if (isTrusted(root, checks)) return;
  const p = trustPath(root);
  const old = existsSync(p) ? readFileSync(p, "utf8") : "";
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, `${old}${sha(JSON.stringify(checks))}\n`);
}

export const checksOf = (config) => (Array.isArray(config?.checks) ? config.checks.filter((c) => typeof c === "string" && c.trim()) : null);
