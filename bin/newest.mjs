// pnpm does not start versions that are less than a day old, even with @latest,
// and it reuses its saved copy for a day. npx can reuse an old copy too. So the
// command looks for itself whether it is the newest, and says so.
import { readFileSync } from "node:fs";
import { handOver } from "../plugins/ahaidevtools/scripts/lib/steps.mjs";
import { command, interactive, log, yesNo } from "./ui.mjs";

const URL_LATEST = "https://registry.npmjs.org/ahaidevtools/latest";
const parts = (v) => /^(\d+)\.(\d+)\.(\d+)$/.exec(v ?? "")?.slice(1).map(Number);

export function isNewer(a, b) {
  const [x, y] = [parts(a), parts(b)];
  if (!x || !y) return false;
  const i = x.findIndex((n, k) => n !== y[k]);
  return i >= 0 && x[i] > y[i];
}

async function newest() {
  // The tests name a file here, so that they need no network.
  const file = process.env.AHAIDEVTOOLS_LATEST_FILE;
  try {
    if (file) return JSON.parse(readFileSync(file, "utf8")).version;
    const r = await fetch(URL_LATEST, { signal: AbortSignal.timeout(2500) });
    return r.ok ? (await r.json()).version : null;
  } catch {
    return null; // offline: go on with this version
  }
}

// Returns an exit code when the newer version did the work, otherwise null.
export async function useNewest(version, args) {
  if (process.env.AHAIDEVTOOLS_NO_VERSION_CHECK) return null;
  const latest = await newest();
  if (!isNewer(latest, version)) return null;
  const pnpm = /^pnpm\//.test(process.env.npm_config_user_agent ?? "") || /[\\/]pnpm[\\/]/.test(process.argv[1] ?? "");
  const [program, first] = pnpm ? ["pnpm", "dlx"] : ["npx", "-y"];
  const exact = [first, `ahaidevtools@${latest}`];
  const text = `Version ${latest} is out, but ${pnpm ? "pnpm" : "npx"} started ${version}.${pnpm ? " pnpm holds new versions back for about a day." : ""}`;
  if (!interactive || args.includes("--yes") || args.includes("-y")) {
    console.error(`${text}\nFor the newest: ${program} ${exact.join(" ")}`);
    return null;
  }
  log.warn(text);
  if (!(await yesNo(`Continue with ${latest}?`))) {
    log.info(`Going on with ${version}. For the newest: ${command(`${program} ${exact.join(" ")}`)}`);
    return null;
  }
  return handOver(program, [...exact, ...args], { AHAIDEVTOOLS_NO_VERSION_CHECK: "1" });
}
