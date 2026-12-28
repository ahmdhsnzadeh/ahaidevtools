// The setup engine. It has no questions in it: the npx wizard and the init skill
// ask, then call this. A plan lists every file before anything is touched, and
// apply() refuses to run if the project no longer matches the approved plan.
import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, rmdirSync, statSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { TOOLS } from "./catalog.mjs";
import { CONFIG, LEGACY_CONFIGS, checksOf, gitRoot, parseJson, sha, unsafeRoot } from "./common.mjs";

export const BACKUPS = ".ahaidevtools-backup";
export const PENDING = "<!-- ahaidevtools:pending -->";
const START = "<!-- ahaidevtools:start -->";
const END = "<!-- ahaidevtools:end -->";
const DOCS = ["docs/ai/structure.md", "docs/ai/components.md", "docs/ai/api.md"];
const RULE = ".claude/rules/components.md";
// Working files that only concern this computer. Git never needs them.
const PRIVATE = [".ahaidevtools/", `${BACKUPS}/`, ".claude/settings.local.json", ".codegraph/", ".playwright-mcp/"];

// Before 1.2.0 specs were in specs/. Other projects keep tests or documents in a
// folder with that name, so it counts as ours only if every file in it is.
function hasOldSpecs(root) {
  if (kindOf(join(root, "specs")) !== "dir") return false;
  let found = false;
  const ours = (dir) =>
    readdirSync(dir, { withFileTypes: true }).every((e) => {
      const p = join(dir, e.name);
      if (e.isDirectory()) return ours(p);
      if (!e.isFile()) return false;
      if (/\.mockup\.html$|\.(png|jpe?g|webp)$/i.test(e.name) || e.name === ".DS_Store") return true;
      const spec = e.name.endsWith(".md") && /^# .*\r?\nStatus: (draft|approved|done)\b/.test(readFileSync(p, "utf8"));
      found ||= spec;
      return spec;
    });
  return ours(join(root, "specs")) && found;
}

// ---------------------------------------------------------------- what exists

const SKIP_DIRS = new Set(["node_modules", ".git", ".hg", ".svn", "dist", "build", "out", "coverage", "vendor", "target", "Pods", ".next", ".nuxt", ".turbo", ".cache", ".venv", "venv", "__pycache__", BACKUPS, ".ahaidevtools", ".codegraph", ".playwright-mcp"]);
const AI_FILES = new Set(["CLAUDE.md", "CLAUDE.local.md", "AGENTS.md", "AGENTS.override.md", "AGENT.md", "GEMINI.md", "QWEN.md", ".cursorrules", ".cursorignore", ".windsurfrules", ".clinerules", ".roorules", ".goosehints", ".mcp.json", "opencode.json", "opencode.jsonc", ".aider.conf.yml"]);
const AI_DIRS = new Set([".claude", ".cursor", ".windsurf", ".opencode", ".agents", ".codex", ".gemini", ".qwen", ".kiro", ".roo", ".clinerules", ".continue", ".augment", ".trae", ".junie", "ai-docs"]);
const AI_PATHS = /^(docs\/ai|\.github\/(instructions|prompts|chatmodes|agents))$/;
// A CLAUDE.md in such a folder is usually part of the product, not an instruction.
const PRODUCT = /(^|\/)(templates?|fixtures?|tests?|__tests__|testdata|examples?|__snapshots__)\//i;

const slash = (p) => p.split(sep).join("/");
const kindOf = (path) => {
  try {
    const s = lstatSync(path);
    return s.isSymbolicLink() ? "link" : s.isDirectory() ? "dir" : s.isFile() ? "file" : "other";
  } catch {
    return null;
  }
};

export const projectRoot = (cwd) => realpathSync(gitRoot(cwd) || resolve(cwd));

export function inventory(root) {
  const files = [];
  const kept = [];
  const facts = { own: 0, codeFiles: 0, ui: false, persian: false, pkgs: [] };
  let sampled = 0;

  const visit = (dir, ai) => {
    let entries = [];
    try {
      entries = readdirSync(join(root, dir), { withFileTypes: true });
    } catch {
      if (ai) kept.push({ path: dir, why: "could not be read" });
      return;
    }
    if (dir && entries.some((e) => e.name === ".git")) {
      if (ai) kept.push({ path: `${dir}/`, why: "a separate git repository" });
      return;
    }
    for (const e of entries.sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const p = dir ? `${dir}/${e.name}` : e.name;
      const isAi = ai || AI_FILES.has(e.name) || AI_DIRS.has(e.name) || AI_PATHS.test(p) || p === ".github/copilot-instructions.md";
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name) && !ai) continue;
        if (/(^|\/)\.claude\/(worktrees|backup)$/.test(p)) {
          kept.push({ path: `${p}/`, why: p.endsWith("backup") ? "an earlier backup" : "working copies of your code" });
          continue;
        }
        visit(p, isAi);
      } else if (isAi) {
        if (PRODUCT.test(p) && !ai) kept.push({ path: p, why: "looks like part of your product" });
        else if (e.isFile() || e.isSymbolicLink()) files.push(p);
      } else if (e.isFile()) look(p, e.name);
    }
  };

  const look = (p, name) => {
    if (!["README.md", "LICENSE", ".gitignore", ".gitattributes", ".DS_Store"].includes(name)) facts.own++;
    const ext = extname(name);
    if (/^\.(tsx|jsx|vue|svelte|astro)$/.test(ext)) facts.ui = true;
    if (/^\.([cm]?[jt]sx?|vue|svelte|py|go|rs|java|kt|php|rb|cs|swift|dart|c|cc|cpp|h)$/.test(ext)) facts.codeFiles++;
    if (name === "package.json" && facts.pkgs.length < 30) facts.pkgs.push(p);
    if (!facts.persian && sampled < 400 && /^\.(tsx?|jsx?|vue|svelte|html|json|md|php|py)$/.test(ext)) {
      sampled++;
      try {
        // Letters that Persian has and Arabic does not.
        if (statSync(join(root, p)).size < 300_000 && /[پچژگ]/.test(readFileSync(join(root, p), "utf8"))) facts.persian = true;
      } catch {}
    }
  };

  visit("", false);

  const deps = {};
  for (const p of facts.pkgs) {
    try {
      const pkg = parseJson(readFileSync(join(root, p), "utf8"));
      Object.assign(deps, pkg.devDependencies, pkg.dependencies);
    } catch {}
  }
  const has = (n) => n in deps;
  return {
    root,
    files,
    kept,
    facts: {
      // AI files do not count, so a new project is still new after setup.
      empty: facts.own === 0,
      git: Boolean(gitRoot(root)),
      codeFiles: facts.codeFiles,
      ui: facts.ui || ["react", "vue", "svelte", "@angular/core", "astro", "next", "nuxt"].some(has),
      react: has("react") || has("next"),
      typescript: has("typescript") || existsSync(join(root, "tsconfig.json")),
      tailwindMajor: has("tailwindcss") ? Number(String(deps.tailwindcss).match(/\d+/)?.[0]) || 4 : 0,
      shadcn: existsSync(join(root, "components.json")),
      persian: facts.persian,
    },
  };
}

export const listTools = (facts) =>
  TOOLS.map((t) => {
    const supported = t.supported ? t.supported() : true;
    const reason = supported && t.recommend(facts);
    return { id: t.id, kind: t.kind, title: t.title, about: t.about, supported, recommended: Boolean(reason), reason: reason || "" };
  });

export function resolveTools(value, facts) {
  const all = listTools(facts);
  if (Array.isArray(value)) value = value.join(",");
  if (value === "all") return all.filter((t) => t.supported).map((t) => t.id);
  if (value === "none") return [];
  if (!value || value === "recommended") return all.filter((t) => t.recommended).map((t) => t.id);
  const ids = [...new Set(value.split(",").map((s) => s.trim()).filter(Boolean))];
  for (const id of ids) {
    const t = all.find((x) => x.id === id);
    if (!t) throw new Error(`Unknown tool "${id}". Available: ${all.map((x) => x.id).join(", ")}`);
    if (!t.supported) throw new Error(`${t.title} does not support this computer (${process.platform} ${process.arch}).`);
  }
  return all.map((t) => t.id).filter((id) => ids.includes(id));
}

// ---------------------------------------------------------------- what to write

const RULES_BLOCK = `${START}
## Stay inside the structure
- Before creating a file, read docs/ai/structure.md and put it where it belongs.
- Before creating a component, hook or helper, look in docs/ai/components.md. Use or extend what exists. Create a new one only when nothing fits, and say why.
- Before calling an API, follow docs/ai/api.md, when it exists.
- No new library, folder or pattern without the user's approval.
${END}`;

const AGENTS = (name) => `# ${name}
${PENDING}

## Commands

${RULES_BLOCK}

## Conventions

## Do not touch
`;

const DOC_TEXT = {
  "docs/ai/structure.md": `# Structure\n${PENDING}\nWhat each main folder is for, and where new files go.\n`,
  "docs/ai/components.md": `# Shared components\n${PENDING}\n| Name | Path | For | Main props |\n|---|---|---|---|\n`,
  "docs/ai/api.md": `# API calls\n${PENDING}\nThe path of one request, from screen to server.\n`,
};

const RULE_TEXT = `---
paths:
  - "**/*.{tsx,jsx,vue,svelte}"
---
Reuse the components in docs/ai/components.md. Place new files as docs/ai/structure.md says.
`;

const eol = (text) => (text.includes("\r\n") ? "\r\n" : "\n");

// Adds our block, or refreshes the one between our markers. Nothing else changes.
function withBlock(text, block) {
  const nl = eol(text);
  const b = block.split("\n").join(nl);
  const from = text.indexOf(START);
  const to = text.indexOf(END);
  if (from >= 0 && to > from) return text.slice(0, from) + b + text.slice(to + END.length);
  return `${text}${text === "" || text.endsWith(nl) ? "" : nl}${text.trim() ? nl : ""}${b}${nl}`;
}

function editJson(text, path, edit) {
  let value = {};
  if (text?.trim()) {
    try {
      value = parseJson(text);
    } catch (e) {
      throw new Error(`${path} is not valid JSON (${e.message}). Correct it, then run setup again. Nothing was changed.`);
    }
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${path} must contain a JSON object. Nothing was changed.`);
  }
  const before = structuredClone(value);
  edit(value);
  if (isDeepStrictEqual(before, value)) return text;
  const indent = text?.match(/\n([ \t]+)"/)?.[1] ?? "  ";
  return `${JSON.stringify(value, null, indent)}\n`.replaceAll("\n", text ? eol(text) : "\n");
}

const object = (parent, key, path) => {
  parent[key] ??= {};
  if (typeof parent[key] !== "object" || Array.isArray(parent[key])) throw new Error(`"${key}" in ${path} is not a JSON object. Nothing was changed.`);
  return parent[key];
};

const covers = (keep, path) => keep.some((k) => path === k || path.startsWith(`${k}/`));

export function makePlan(root, { update, tools, keep = [] }) {
  if (typeof update !== "boolean") throw new Error('Say whether to update the project: "yes" or "no".');
  if (unsafeRoot(root)) throw new Error(`Setup does not run in ${root}. Open a project folder first.`);
  const inv = inventory(root);
  const notes = [];

  keep = keep.map((k) => slash(k).replace(/^\.\//, "").replace(/\/+$/, "")).filter(Boolean);
  for (const k of keep) if (!inv.files.some((f) => covers([k], f))) throw new Error(`"${k}" is not in the list of AI files.`);
  const removed = update ? inv.files.filter((f) => !covers(keep, f)) : [];

  // The project as it will look: a layer of changes over the files on disk.
  const layer = new Map(removed.map((f) => [f, null]));
  const disk = (p) => {
    const k = kindOf(join(root, p));
    if (k !== "file") return null;
    const bytes = readFileSync(join(root, p));
    const text = bytes.toString("utf8");
    if (!Buffer.from(text).equals(bytes)) throw new Error(`${p} is not saved as UTF-8. Convert it, then run setup again. Nothing was changed.`);
    return text;
  };
  const read = (p) => (layer.has(p) ? layer.get(p) : disk(p));
  const linkStays = (p) => !layer.has(p) && kindOf(join(root, p)) === "link";
  const write = (p, text) => {
    // Never write through a link, or into a folder that leaves the project.
    let dir = dirname(p);
    for (let d = p; d !== "."; d = dirname(d)) {
      if (d !== p && kindOf(join(root, d)) === "link") throw new Error(`${d} is a link to another folder. Replace it with a real folder, then run setup again. Nothing was changed.`);
      if (linkStays(d)) {
        if (p === CONFIG) throw new Error(`${p} is a link. Replace it with a real file, then run setup again. Nothing was changed.`);
        return void notes.push(`${p} was left alone, because it is a link.`);
      }
    }
    while (dir !== "." && !existsSync(join(root, dir))) dir = dirname(dir);
    if (kindOf(join(root, dir)) !== "dir") throw new Error(`${dir} is in the way of ${p}: it is not a folder. Nothing was changed.`);
    if (kindOf(join(root, p)) === "dir") throw new Error(`${p} is a folder, but setup needs a file there. Nothing was changed.`);
    layer.set(p, text);
  };
  const edit = (p, fn) => {
    const before = read(p);
    const after = editJson(before, p, fn);
    if (after !== before && after != null) write(p, after);
  };

  // Settings of an earlier version move to the new name.
  let config = read(CONFIG);
  let old = {};
  if (config === null) {
    for (const p of LEGACY_CONFIGS) {
      const text = disk(p);
      if (text === null) continue;
      editJson(text, p, (v) => (old = structuredClone(v)));
      break;
    }
  }
  if (!update) for (const p of LEGACY_CONFIGS) if (disk(p) !== null) layer.set(p, null);
  let previous = [];
  if (config !== null) editJson(config, CONFIG, (v) => (previous = Array.isArray(v.tools) ? v.tools.filter((id) => TOOLS.some((t) => t.id === id)) : []));
  // Without a new choice, an earlier one stays.
  const hasChoice = config !== null && Array.isArray(parseJson(config).tools);
  const selected = resolveTools(tools ?? (hasChoice ? previous.join(",") || "none" : undefined), inv.facts);

  // Documentation
  // structure.md stands for the whole set: a project without an API has no api.md.
  if (read(DOCS[0]) === null) for (const p of DOCS) if (read(p) === null) write(p, DOC_TEXT[p]);

  // AGENTS.md is the one source of rules; CLAUDE.md imports it.
  const agents = read("AGENTS.md");
  const claudePath = read(".claude/CLAUDE.md") !== null && read("CLAUDE.md") === null ? ".claude/CLAUDE.md" : "CLAUDE.md";
  const claude = read(claudePath);
  // AGENTS.md can be a link to CLAUDE.md. Then the rules go there, without an import.
  const oneFile = linkStays("AGENTS.md") && existsSync(join(root, "AGENTS.md")) && claude !== null && realpathSync(join(root, "AGENTS.md")) === realpathSync(join(root, claudePath));
  if (oneFile) {
    if (claude.includes(START) || !claude.includes("docs/ai/structure.md")) {
      const next = withBlock(claude, RULES_BLOCK);
      if (next !== claude) write(claudePath, next);
    }
  } else if (agents === null) write("AGENTS.md", AGENTS(basename(root)));
  else if (agents.includes(START) || !agents.includes("docs/ai/structure.md")) {
    const next = withBlock(agents, RULES_BLOCK);
    if (next !== agents) write("AGENTS.md", next);
  }
  const imported = claudePath === "CLAUDE.md" ? "@AGENTS.md" : "@../AGENTS.md";
  if (oneFile) notes.push("AGENTS.md is a link to CLAUDE.md, so the rules were added there.");
  else if (claude === null) write(claudePath, `${imported}\n`);
  else if (!/@(\.\/|\.\.\/)?AGENTS\.md/.test(claude) && !/@(\.\/)?CLAUDE\.md/.test(agents ?? "")) write(claudePath, withBlock(claude, `${START}\n${imported}\n${END}`));

  // Tools
  const on = (id) => selected.includes(id);
  const was = (id) => previous.includes(id);
  const steps = [];
  edit(".mcp.json", (v) => {
    for (const t of TOOLS.filter((t) => t.kind === "mcp")) {
      const server = typeof t.server === "function" ? t.server(inv.facts) : t.server;
      const present = v.mcpServers?.[t.id];
      if (on(t.id)) {
        if (present === undefined) object(v, "mcpServers", ".mcp.json")[t.id] = server;
        else if (!isDeepStrictEqual(present, server)) notes.push(`.mcp.json already has a "${t.id}" server, so yours was kept.`);
      } else if (was(t.id) && isDeepStrictEqual(present, server)) delete v.mcpServers[t.id];
    }
  });
  edit(".claude/settings.json", (v) => {
    const off = TOOLS.filter((t) => t.kind === "skill").map((t) => [`Skill(ahaidevtools:${t.id})`, !on(t.id)]);
    if (v.permissions?.deny === undefined && !off.some(([, no]) => no)) return;
    const permissions = object(v, "permissions", ".claude/settings.json");
    permissions.deny ??= [];
    if (!Array.isArray(permissions.deny)) throw new Error('"permissions.deny" in .claude/settings.json is not a list. Nothing was changed.');
    for (const [rule, no] of off) {
      if (no && !permissions.deny.includes(rule)) permissions.deny.push(rule);
      if (!no) permissions.deny = permissions.deny.filter((r) => r !== rule);
    }
  });
  edit(".claude/settings.local.json", (v) => {
    for (const t of TOOLS.filter((t) => t.kind === "plugin")) {
      if (on(t.id)) {
        object(v, "enabledPlugins", ".claude/settings.local.json")[t.plugin] ??= true;
        steps.push({ tool: t.id, title: t.title, plugin: t.plugin });
      } else if (was(t.id) && v.enabledPlugins?.[t.plugin] === true) delete v.enabledPlugins[t.plugin];
    }
  });
  if (on("codegraph")) steps.push({ tool: "codegraph", title: "CodeGraph index" });
  if (on("component-rule")) {
    if (read(RULE) === null) write(RULE, RULE_TEXT);
  } else if (was("component-rule") && read(RULE) === RULE_TEXT) layer.set(RULE, null);

  const ignore = read(".gitignore") ?? "";
  const bare = (line) => line.trim().replace(/^\/|\/$/g, "");
  const present = new Set(ignore.split("\n").map(bare));
  const missing = [...PRIVATE, ...(hasOldSpecs(root) ? ["specs/"] : [])].filter((p) => !present.has(bare(p)));
  if (missing.length) {
    const eol = ignore.includes("\r\n") ? "\r\n" : "\n";
    const gap = !ignore ? "" : ignore.endsWith("\n") ? eol : eol + eol;
    write(".gitignore", `${ignore}${gap}${["# AHAIDevTools: plans, backups and local files", ...missing].join(eol)}${eol}`);
  }

  // Written last, because it marks the project as set up.
  const pending = [...DOCS, "AGENTS.md"].some((p) => read(p)?.includes(PENDING));
  edit(CONFIG, (v) => {
    if (config === null) Object.assign(v, { version: 1, ...(update ? {} : old) });
    if (!Array.isArray(v.checks)) v.checks = [];
    v.docs = pending ? "pending" : "done";
    v.tools = selected;
  });

  const changes = [];
  for (const [path, after] of layer) {
    const k = kindOf(join(root, path));
    const before = k === "link" ? `link:${readlinkSync(join(root, path))}` : k === "file" ? sha(readFileSync(join(root, path))) : null;
    if (before === null && after === null) continue;
    if (k === "file" && after !== null && before === sha(after)) continue;
    changes.push({ path, action: after === null ? "remove" : before === null ? "create" : removed.includes(path) ? "replace" : "edit", before, after });
  }
  changes.sort((a, b) => (a.path < b.path ? -1 : 1));
  const id = sha(JSON.stringify([update, selected, changes.map((c) => [c.path, c.before, c.after])])).slice(0, 12);
  return { id, root, update, tools: selected, changes, steps, kept: update ? [...inv.kept, ...keep.map((path) => ({ path, why: "you chose to keep it" }))] : [], notes, docsPending: pending, facts: inv.facts };
}

// ---------------------------------------------------------------- doing it

function safePath(root, rel) {
  if (typeof rel !== "string" || !rel || isAbsolute(rel) || /^[a-z]:/i.test(rel) || rel.split(/[\\/]/).some((s) => s === ".." || s.toLowerCase() === ".git")) throw new Error(`Refusing an unsafe path: ${rel}`);
  const full = resolve(root, rel);
  // A parent that is a link could lead outside the project.
  let dir = dirname(full);
  while (!existsSync(dir)) dir = dirname(dir);
  const inside = relative(realpathSync(root), realpathSync(dir));
  if (inside.startsWith("..") || isAbsolute(inside)) throw new Error(`Refusing a path outside the project: ${rel}`);
  return full;
}

function put(root, path, text) {
  const full = safePath(root, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, text);
}

function remove(root, path) {
  const full = safePath(root, path);
  if (kindOf(full)) unlinkSync(full);
  // Remove folders this left empty, but only the AI ones.
  for (let d = dirname(path); d !== "."; d = dirname(d)) {
    const name = basename(d);
    if (![...d.split("/")].some((s) => AI_DIRS.has(s)) && !AI_PATHS.test(d)) break;
    try {
      rmdirSync(join(root, d));
    } catch {
      break;
    }
    if (AI_DIRS.has(name)) break;
  }
}

const manifestPath = (root, id) => join(root, BACKUPS, id, "manifest.json");

// Copies the current state of `paths` and proves the copies before returning.
function backUp(root, paths, info) {
  const base = join(root, BACKUPS);
  if (kindOf(base) === "link") throw new Error(`${BACKUPS} is a link. Remove it, then run setup again.`);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
  let id = stamp;
  for (let n = 2; existsSync(join(base, id)); n++) id = `${stamp}-${n}`;
  const dir = join(base, id);
  mkdirSync(join(dir, "files"), { recursive: true });
  // The backup can hold private settings, so git must never see it.
  writeFileSync(join(base, ".gitignore"), "*\n");
  const entries = paths.map((path) => {
    const full = safePath(root, path);
    const k = kindOf(full);
    if (k === null) return { path, was: "missing" };
    if (k === "link") return { path, was: "link", target: readlinkSync(full) };
    if (k !== "file") throw new Error(`${path} is not a file.`);
    const copy = join(dir, "files", path);
    mkdirSync(dirname(copy), { recursive: true });
    copyFileSync(full, copy);
    const hash = sha(readFileSync(full));
    if (sha(readFileSync(copy)) !== hash) throw new Error(`The backup copy of ${path} is not correct. Nothing was changed.`);
    return { path, was: "file", sha256: hash, mode: statSync(full).mode & 0o777 };
  });
  const manifest = { version: 1, id, ...info, entries };
  writeFileSync(manifestPath(root, id), `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

function putBack(root, manifest) {
  const problems = [];
  for (const e of manifest.entries) {
    try {
      const full = safePath(root, e.path);
      if (e.was === "missing") {
        remove(root, e.path);
        continue;
      }
      mkdirSync(dirname(full), { recursive: true });
      if (e.was === "link") {
        if (kindOf(full)) unlinkSync(full);
        symlinkSync(e.target, full);
        continue;
      }
      const copy = safePath(root, `${BACKUPS}/${manifest.id}/files/${e.path}`);
      if (sha(readFileSync(copy)) !== e.sha256) throw new Error("the backup copy was changed");
      if (kindOf(full) === "link") unlinkSync(full);
      copyFileSync(copy, full);
      chmodSync(full, e.mode);
    } catch (error) {
      problems.push(`${e.path}: ${error.message}`);
    }
  }
  return problems;
}

export function apply(root, options, approvedId) {
  const plan = makePlan(root, options);
  if (approvedId !== plan.id) throw new Error("The project changed after you approved the list, so nothing was done. Make a new plan and look at it again.");
  let backup = null;
  if (plan.changes.length) {
    backup = backUp(root, plan.changes.map((c) => c.path), { reason: "setup", update: plan.update });
    try {
      for (const c of plan.changes) if (c.action === "remove" || c.before?.startsWith("link:")) remove(root, c.path);
      for (const c of plan.changes) if (c.after !== null && c.path !== CONFIG) put(root, c.path, c.after);
      const last = plan.changes.find((c) => c.path === CONFIG && c.after !== null);
      if (last) put(root, CONFIG, last.after);
    } catch (error) {
      const problems = putBack(root, backup);
      throw new Error(`${error.message}\n${problems.length ? `Some files could not be put back: ${problems.join("; ")}. Copies are in ${BACKUPS}/${backup.id}.` : "Everything was put back as it was."}`);
    }
  }
  return { ...plan, backup: backup && `${BACKUPS}/${backup.id}` };
}

export function listBackups(root) {
  const base = join(root, BACKUPS);
  if (kindOf(base) !== "dir") return [];
  return readdirSync(base)
    .filter((id) => /^\d{8}-\d{6}(-\d+)?$/.test(id) && existsSync(manifestPath(root, id)))
    .map((id) => {
      const m = parseJson(readFileSync(manifestPath(root, id), "utf8"));
      return { id, reason: m.reason, update: m.update, files: m.entries.length };
    })
    .sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
}

const loadBackup = (root, id) => {
  const all = listBackups(root);
  const pick = id ? all.find((b) => b.id === id) : all.filter((b) => b.reason === "setup").pop();
  if (!pick) throw new Error(id ? `There is no backup called ${id}.` : "There is no backup in this project.");
  const m = parseJson(readFileSync(manifestPath(root, pick.id), "utf8"));
  return { ...m, id: pick.id };
};

export function previewRestore(root, id) {
  const m = loadBackup(root, id);
  return { id: m.id, back: m.entries.filter((e) => e.was !== "missing").map((e) => e.path), remove: m.entries.filter((e) => e.was === "missing" && kindOf(join(root, e.path))).map((e) => e.path) };
}

// Saves the present state first, so a restore can itself be undone.
export function restore(root, id) {
  const m = loadBackup(root, id);
  const safety = backUp(root, m.entries.map((e) => e.path), { reason: "before-restore" });
  return { id: m.id, safety: safety.id, problems: putBack(root, m) };
}

// Called when the documentation has been written. It does not agree to the
// checks: that is a separate step, after the user said yes.
export function finish(root) {
  const missing = [];
  let config;
  try {
    config = parseJson(readFileSync(join(root, CONFIG), "utf8"));
  } catch (e) {
    throw new Error(`${CONFIG} cannot be read: ${e.message}`);
  }
  const checks = checksOf(config);
  if (!checks) missing.push(`${CONFIG}: "checks" must be a list of commands, or []`);
  for (const p of ["AGENTS.md", ...DOCS]) {
    const full = join(root, p);
    if (existsSync(full) && readFileSync(full, "utf8").includes(PENDING)) missing.push(`${p}: still has the line ${PENDING}`);
  }
  for (const p of [".mcp.json", ".claude/settings.json"]) if (existsSync(join(root, p))) editJson(readFileSync(join(root, p), "utf8"), p, () => {});
  if (missing.length) throw new Error(`Not finished yet:\n- ${missing.join("\n- ")}`);
  config.docs = "done";
  writeFileSync(join(root, CONFIG), `${JSON.stringify(config, null, 2)}\n`);
  return { checks };
}
