// Makes planning and building start by themselves, from Claude Code's own modes:
//   plan mode on                         -> plan as skills/plan says, on Opus
//   plan approved, or plan mode left     -> build as skills/build says, on Sonnet
// In the terminal the setting "opusplan" switches the model. The desktop app
// starts Claude with a fixed model, which wins over that setting, so there the
// other model gets the work through an agent.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CONFIG, configDir, findProject, modesPath, readJson } from "./lib/common.mjs";

const KEEP = 50; // sessions

function switchesItself(root) {
  if (process.env.CLAUDE_CODE_ENTRYPOINT?.includes("desktop")) return false;
  const files = [join(root, ".claude/settings.local.json"), join(root, ".claude/settings.json"), join(configDir(), "settings.json")];
  const model = process.env.ANTHROPIC_MODEL || files.map((f) => readJson(f, null)?.model).find(Boolean);
  return /^opusplan/.test(model ?? "");
}

const planning = (auto) =>
  "Plan mode is on. If this request changes the project, load the ahaidevtools:plan skill, unless you already have, and plan as it says. A question needs no plan." +
  (auto ? "" : " If you are not an Opus or Fable model, let the Plan agent with model opus work out the plan, then check it and write it yourself.");

const building = (auto, path) =>
  `${path ? `The plan is approved and saved in ${path}. Build it now` : "Plan mode is off. If the user wants the plan of this conversation built, build it now"}: load the ahaidevtools:build skill and follow it. ` +
  (auto ? "Build it yourself, without the builder agent." : "If you are a Sonnet model, build it yourself. Otherwise give the building to the ahaidevtools:builder agent, which runs on Sonnet.");

function before(session, mode) {
  const path = modesPath();
  const seen = readJson(path, {});
  const last = seen[session];
  if (last !== mode) {
    delete seen[session];
    writeFileSync(path, JSON.stringify(Object.fromEntries([...Object.entries(seen), [session, mode]].slice(-KEEP))));
  }
  return last;
}

try {
  const input = JSON.parse(readFileSync(0, "utf8") || "{}");
  const project = findProject(input.cwd);
  const event = input.hook_event_name;
  if (project?.file === CONFIG && !input.agent_id) {
    const auto = switchesItself(project.root);
    let text;
    if (event === "PostToolUse") {
      // What follows is the build, so leaving plan mode is not news any more.
      before(input.session_id, "building");
      text = building(auto, input.tool_response?.filePath || input.tool_input?.planFilePath || "this conversation");
    } else if (input.permission_mode === "plan") {
      if (before(input.session_id, "plan") !== "plan") text = planning(auto);
    } else if (before(input.session_id, "building") === "plan") text = building(auto);
    if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: text } }));
  }
} catch {
  // Without this hint Claude still plans and builds. It must never stop a message.
}
