// Command line for the setup engine, used by the init skill. Prints JSON.
//   setup.mjs look
//   setup.mjs plan  --update yes|no [--tools recommended|all|none|a,b] [--keep path]...
//   setup.mjs apply --update yes|no [--tools ...] [--keep ...] --plan <id>
//   setup.mjs step <tool>  finish a tool from "steps": its plugin install or index
//   setup.mjs finish       the documentation is written
//   setup.mjs backup       save the AI files, documents and plans now
//   setup.mjs backups | restore [id] | trust | skip
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { TOOLS } from "./lib/catalog.mjs";
import { CONFIG, checksOf, readJson, skipPath, trust } from "./lib/common.mjs";
import { apply, backup, finish, inventory, listBackups, listTools, makePlan, previewRestore, projectRoot, restore } from "./lib/engine.mjs";
import { runStep } from "./lib/steps.mjs";

const print = (v) => console.log(JSON.stringify(v, null, 1));
// The new place of a moved file is shown with the old one, not as a file of its own.
const brief = ({ changes, facts, ...p }) => ({ ...p, changes: changes.filter((c) => !c.from).map(({ path, action, to }) => ({ path, action, to })) });

try {
  const { values: o, positionals: [command, id] } = parseArgs({
    allowPositionals: true,
    options: { update: { type: "string" }, tools: { type: "string" }, keep: { type: "string", multiple: true }, plan: { type: "string" } },
  });
  const root = projectRoot(process.cwd());
  const options = () => {
    if (!["yes", "no"].includes(o.update)) throw new Error("Pass --update yes or --update no.");
    return { update: o.update === "yes", tools: o.tools, keep: o.keep };
  };
  if (command === "look") {
    const { files, kept, facts } = inventory(root);
    print({ root, version: readJson(new URL("../.claude-plugin/plugin.json", import.meta.url), {}).version, facts, aiFiles: files, notTouched: kept, tools: listTools(facts), config: readJson(join(root, CONFIG), null) });
  } else if (command === "plan") print(brief(makePlan(root, options())));
  else if (command === "apply") print(brief(apply(root, options(), o.plan)));
  else if (command === "step") {
    const t = TOOLS.find((t) => t.id === id && (t.plugin || t.id === "codegraph"));
    if (!t) throw new Error(`"${id}" has no extra step.`);
    print(runStep(root, { tool: t.id, plugin: t.plugin }));
  }
  else if (command === "finish") print(finish(root));
  else if (command === "backup") print(backup(root));
  else if (command === "backups") print(listBackups(root));
  else if (command === "preview-restore") print(previewRestore(root, id));
  else if (command === "restore") print(restore(root, id));
  else if (command === "trust") {
    const checks = checksOf(readJson(join(root, CONFIG), null));
    if (!checks) throw new Error(`${CONFIG} has no valid list of checks.`);
    trust(root, checks);
    print({ trusted: checks });
  } else if (command === "skip") {
    writeFileSync(skipPath(root), "");
    print("Setup will not be suggested again in this project.");
  } else throw new Error("Unknown command. See the top of setup.mjs.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
