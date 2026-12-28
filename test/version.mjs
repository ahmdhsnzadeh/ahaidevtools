// node test/version.mjs v1.0.1 [--notes]
// Checks that a release is consistent, and prints its part of the changelog.
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const [tag, notes] = process.argv.slice(2);
const version = JSON.parse(read("package.json")).version;
const plugin = JSON.parse(read("plugins/ahaidevtools/.claude-plugin/plugin.json")).version;
const part = read("CHANGELOG.md").split(/^## /m).find((s) => s.split("\n")[0].trim() === version);
const wrong = [];
if (plugin !== version) wrong.push(`plugin.json has ${plugin}, package.json has ${version}`);
if (tag && tag !== `v${version}`) wrong.push(`the tag is ${tag}, but the version is ${version}`);
if (!part) wrong.push(`CHANGELOG.md has no part for ${version}`);
if (wrong.length) {
  console.error(wrong.join("\n"));
  process.exit(1);
}
console.log(notes ? part.split("\n").slice(1).join("\n").trim() : `Version ${version} is consistent.`);
