// Prints a compact map of a project: stack, folders, components, hooks, API and
// existing AI instruction files. Reads only. Run from inside the project.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";

const MAX = { dirs: 45, components: 70, hooks: 30, api: 20, ai: 60 };
const SKIP = /(^|\/)(node_modules|\.git|\.next|\.nuxt|dist|build|out|coverage|vendor|\.turbo|\.cache|\.ahaidevtools(-backup)?)(\/|$)|^\.claude\/ahaidevtools\/(specs|screenshots|backups|playwright)(\/|$)/;
const git = (args) => spawnSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

const top = git(["rev-parse", "--show-toplevel"]);
const isGit = top.status === 0;
if (isGit) process.chdir(top.stdout.trim());

function walk(dir = ".", out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = dir === "." ? e.name : `${dir}/${e.name}`;
    if (SKIP.test(p) || out.length > 20000) continue;
    if (e.isDirectory()) walk(p, out);
    else if (e.isFile()) out.push(p);
  }
  return out;
}
const files = (isGit
  ? [...new Set(git(["ls-files", "-co", "--exclude-standard", "-z"]).stdout.split("\0"))].filter((f) => f && existsSync(f))
  : walk()
).filter((f) => !SKIP.test(f));

const text = (f) => {
  try {
    return statSync(f).size > 400_000 ? "" : readFileSync(f, "utf8");
  } catch {
    return "";
  }
};
const section = (title, lines, max = Infinity) => {
  if (!lines.length) return;
  console.log(`\n## ${title}`);
  for (const l of lines.slice(0, max)) console.log(l);
  if (lines.length > max) console.log(`... and ${lines.length - max} more`);
};

console.log(`# Project map: ${basename(process.cwd())} (${files.length} files, git: ${isGit ? "yes" : "no"})`);

// Stack
const NOTABLE =
  /^(react|next|vue|nuxt|svelte|@angular\/core|astro|vite|typescript|tailwindcss|zustand|jotai|redux|@reduxjs\/toolkit|@tanstack\/react-query|swr|axios|ky|zod|yup|react-hook-form|formik|next-intl|i18next|react-i18next|styled-components|@emotion\/react|@mui\/material|antd|@chakra-ui\/react|class-variance-authority|framer-motion|motion|vitest|jest|@playwright\/test|cypress|eslint|prettier|@biomejs\/biome|babel-plugin-react-compiler|eslint-plugin-react-hooks|storybook|express|@nestjs\/core|prisma|drizzle-orm)$/;
for (const f of files.filter((f) => basename(f) === "package.json").slice(0, 8)) {
  let pkg = {};
  try {
    pkg = JSON.parse(text(f));
  } catch {}
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  section(`Stack: ${f}`, [
    Object.keys(deps).filter((d) => NOTABLE.test(d)).map((d) => `${d}@${deps[d]}`).join(", ") || "no notable packages",
    `scripts: ${Object.entries(pkg.scripts || {}).map(([k, v]) => `${k}="${String(v).slice(0, 60)}"`).join("; ") || "none"}`,
  ]);
}
section(
  "Config files",
  [files.filter((f) => !f.includes("/") && /(^|\.)(config|rc)|lock|^tsconfig|^components\.json$|^composer\.json$|^pyproject|^go\.mod$|^Dockerfile|^\.gitlab-ci/.test(f)).join(", ")].filter(Boolean),
);

// Folders
const dirs = new Map();
for (const f of files) {
  const parts = dirname(f).split("/");
  if (parts[0].startsWith(".") || parts[0] === "public") continue;
  const key = parts.slice(0, 3).join("/");
  const d = dirs.get(key) || { n: 0, ext: {} };
  d.n++;
  d.ext[extname(f) || basename(f)] = (d.ext[extname(f) || basename(f)] || 0) + 1;
  dirs.set(key, d);
}
section(
  "Folders (up to 3 levels, files inside)",
  [...dirs].sort((a, b) => a[0].localeCompare(b[0])).map(([k, d]) => {
    const kinds = Object.entries(d.ext).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([e, n]) => `${e} ${n}`).join(", ");
    return `${k}/  ${d.n} (${kinds})`;
  }),
  MAX.dirs,
);

// Code symbols
const code = files.filter((f) => /\.(tsx?|jsx?|mjs|vue|svelte)$/.test(f) && !/\.(d|test|spec|stories)\.[jt]sx?$/.test(f) && !/\.config\./.test(f));
const src = new Map(code.map((f) => [f, text(f)]));
const exportsOf = (body) => {
  const names = new Set();
  for (const m of body.matchAll(/export\s+(?:default\s+)?(?:async\s+)?(?:function|const|class)\s+([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of body.matchAll(/export\s*(?:default\s+)?\{([^}]*)\}(?!\s*from)/g))
    for (const part of m[1].split(",")) if (!/^\s*type\s/.test(part)) names.add(part.trim().split(/\s+as\s+/).pop());
  const def = body.match(/export\s+default\s+(?:memo\(|forwardRef\()?([A-Z][\w$]*)\)?/);
  if (def) names.add(def[1]);
  names.delete("");
  names.delete("default");
  return [...names];
};
const FRAMEWORK = /(^|\/)(page|layout|loading|error|not-found|template|route|default|opengraph-image|_app|_document)\.[jt]sx?$|(^|\/)pages\//;
const components = [];
const hooks = [];
for (const [f, body] of src) {
  if (/\.(vue|svelte)$/.test(f)) {
    const name = basename(f, extname(f));
    components.push({ f, names: [name], uses: usage(f, [name], "<") });
    continue;
  }
  const names = exportsOf(body);
  const h = names.filter((n) => /^use[A-Z]/.test(n));
  if (h.length) hooks.push(`${h.join(", ")}  ${f}`);
  if (!/\.[jt]sx$/.test(f) || FRAMEWORK.test(f)) continue;
  const c = names.filter((n) => /^[A-Z]/.test(n) && !/^[A-Z0-9_]+$/.test(n));
  if (c.length) components.push({ f, names: c, uses: usage(f, c, "<") });
}
function usage(self, names, prefix) {
  const re = new RegExp(`${prefix}(?:${names.map((n) => n.replace(/\$/g, "\\$")).join("|")})\\b`);
  let n = 0;
  for (const [f, body] of src) if (f !== self && re.test(body)) n++;
  return n;
}
components.sort((a, b) => b.uses - a.uses || a.f.localeCompare(b.f));
section(
  `Components: ${components.length} files (used in N files | exports | path)`,
  components.map((c) => `${c.uses} | ${c.names.slice(0, 6).join(", ")}${c.names.length > 6 ? ", ..." : ""} | ${c.f}`),
  MAX.components,
);
section("Hooks", hooks, MAX.hooks);

const api = [...src]
  .map(([f, b]) => [f, [["fetch", /\bfetch\(/], ["axios", /\baxios\b/], ["ky", /from ["']ky["']/], ["query", /\buse(?:Suspense|Infinite)?Query\(|\buseMutation\(|createApi\(/], ["swr", /\buseSWR/], ["server action", /^["']use server["']/m]].filter(([, r]) => r.test(b)).map(([n]) => n)])
  .filter(([, k]) => k.length);
section(`API calls: ${api.length} files`, api.map(([f, k]) => `${k.join(", ")}  ${f}`), MAX.api);

const style = { "kebab-case": 0, PascalCase: 0, camelCase: 0, other: 0 };
for (const c of components) {
  const n = basename(c.f).split(".")[0];
  style[/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n) ? "kebab-case" : /^[A-Z]\w*$/.test(n) ? "PascalCase" : /^[a-z]\w*$/.test(n) ? "camelCase" : "other"]++;
}
section("Component file names", [Object.entries(style).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(", ")].filter(Boolean));

// Instruction files, including ignored ones that git does not list
const AI = /(^|\/)(CLAUDE(\.local)?\.md|AGENTS?\.md|GEMINI\.md|\.cursorrules|\.windsurfrules|\.clinerules|\.mcp\.json|opencode\.jsonc?)$|(^|\/)(\.claude|\.cursor|\.windsurf|\.opencode|\.agents|ai-docs|docs\/ai)\/|^\.github\/copilot-instructions\.md$/;
const tracked = new Set(isGit ? git(["ls-files", "-z"]).stdout.split("\0") : []);
const ai = [...new Set([...files, ...walk()])].filter((f) => AI.test(f) && !/^\.claude\/(backup|worktrees)\//.test(f)).sort();
section(
  "AI instruction and config files",
  ai.map((f) => `${f}  ${text(f).split("\n").length} lines, ${tracked.has(f) ? "in git" : "NOT in git"}`),
  MAX.ai,
);
if (!ai.length) console.log("\n## AI instruction and config files\nnone");
