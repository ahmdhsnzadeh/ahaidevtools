// The parts of setup that need another program: Claude Code's own plugin
// command, and CodeGraph's index. A failure here never undoes the setup.
import { spawn, spawnSync } from "node:child_process";
import { CODEGRAPH } from "./catalog.mjs";

const windows = process.platform === "win32";

// Windows starts .cmd files only through a shell. The arguments are fixed
// strings and folder names, and quoting covers spaces and "&".
function call(command, args, { cwd, env = {} } = {}) {
  const list = windows ? args.map((a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a}"`)) : args;
  return [windows ? [command, ...list].join(" ") : command, windows ? [] : list, { cwd, shell: windows, timeout: 600_000, windowsHide: true, env: { ...process.env, ...env } }];
}

export function run(...args) {
  const [command, list, options] = call(...args);
  const r = spawnSync(command, list, { ...options, encoding: "utf8" });
  return { ok: r.status === 0, out: `${r.stdout || ""}${r.stderr || ""}`.trim() || r.error?.message || "" };
}

// The same without blocking, so that the terminal can show progress.
export const runAsync = (...args) =>
  new Promise((done) => {
    const [command, list, options] = call(...args);
    const child = spawn(command, list, { ...options, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", (d) => (out += d));
    child.on("error", (e) => done({ ok: false, out: e.message }));
    child.on("close", (code) => done({ ok: code === 0, out: out.trim() }));
  });

// Hands the terminal over to another program and returns its exit code.
export function handOver(command, args, env = {}) {
  const [c, list, options] = call(command, args, { cwd: process.cwd(), env });
  return spawnSync(c, list, { ...options, timeout: undefined, stdio: "inherit" }).status ?? 1;
}

export const hasClaude = () => run("claude", ["--version"]).ok;

export function runStep(root, step, exec = run) {
  if (step.tool === "codegraph")
    return exec("npx", ["-y", CODEGRAPH, "init", "--yes"], { cwd: root, env: { DO_NOT_TRACK: "1", CODEGRAPH_TELEMETRY: "0", CODEGRAPH_NO_UPDATE_CHECK: "1" } });
  if (!hasClaude()) return { ok: false, out: `The claude command was not found. In the desktop app, add ${step.plugin} with the + button, under Plugins.` };
  return exec("claude", ["plugin", "install", step.plugin, "--scope", "local"], { cwd: root });
}
