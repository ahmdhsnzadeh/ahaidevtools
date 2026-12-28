// The parts of setup that need another program: Claude Code's own plugin
// command, and CodeGraph's index. A failure here never undoes the setup.
import { spawnSync } from "node:child_process";
import { CODEGRAPH } from "./catalog.mjs";

const windows = process.platform === "win32";

// Windows starts .cmd files only through a shell. The arguments are fixed
// strings and folder names, and quoting covers spaces and "&".
export function run(command, args, { cwd, show = false, env = {} } = {}) {
  const list = windows ? args.map((a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a}"`)) : args;
  const r = spawnSync(windows ? [command, ...list].join(" ") : command, windows ? [] : list, {
    cwd,
    encoding: "utf8",
    shell: windows,
    timeout: 600_000,
    windowsHide: true,
    stdio: show ? "inherit" : "pipe",
    env: { ...process.env, ...env },
  });
  return { ok: r.status === 0, out: `${r.stdout || ""}${r.stderr || ""}`.trim() || r.error?.message || "" };
}

export const hasClaude = () => run("claude", ["--version"]).ok;

export function runStep(root, step, show = false) {
  if (step.tool === "codegraph")
    return run("npx", ["-y", CODEGRAPH, "init", "--yes"], { cwd: root, show, env: { DO_NOT_TRACK: "1", CODEGRAPH_TELEMETRY: "0", CODEGRAPH_NO_UPDATE_CHECK: "1" } });
  if (!hasClaude()) return { ok: false, out: `The claude command was not found. In the desktop app, add ${step.plugin} with the + button, under Plugins.` };
  return run("claude", ["plugin", "install", step.plugin, "--scope", "local"], { cwd: root });
}
