// Every tool that setup can offer. To add one, add an entry here.
//   kind "skill":  part of this plugin; turned off in a project with a deny rule
//   kind "rule":   a file in .claude/rules
//   kind "mcp":    a server in the project's .mcp.json
//   kind "plugin": another Claude Code plugin, enabled for you in this project
// when is told to Claude at session start, for the chosen tools only.
// recommend(facts) returns a short reason, or a falsy value.
import { HOME } from "./common.mjs";

const npx = (...args) => ({ command: "npx", args: ["-y", ...args] });

export const CODEGRAPH = "@colbymchenry/codegraph@1.6.7";

export const TOOLS = [
  {
    id: "product-design",
    kind: "skill",
    title: "UI/UX design skill",
    about: "Design, build and review screens, flows and forms",
    when: "designing or reviewing a screen or flow. Not for wording, small style fixes or logic",
    recommend: (f) => (f.empty ? "new project" : f.ui && "this project has a user interface"),
  },
  {
    id: "frontend-rules",
    kind: "skill",
    title: "React and TypeScript rules",
    about: "House rules for components, state, effects and API calls",
    when: "writing or reviewing React or TypeScript code beyond a small edit",
    recommend: (f) => (f.empty ? "new project" : (f.react || f.typescript) && "React or TypeScript found"),
  },
  {
    id: "persian-writing",
    kind: "skill",
    title: "Persian writing",
    about: "Persian text, spelling and right-to-left documents",
    when: "writing or correcting more than a line or two of Persian",
    recommend: (f) => (f.empty ? "new project" : f.persian && "Persian text found"),
  },
  {
    id: "component-rule",
    kind: "rule",
    title: "Reuse-components rule",
    about: "Reminds Claude to reuse shared components when it opens UI files",
    recommend: (f) => (f.empty ? "new project" : f.ui && "this project has a user interface"),
  },
  {
    id: "codegraph",
    kind: "mcp",
    title: "CodeGraph",
    about: "Local code index, so Claude reads fewer files. About 300 MB",
    when: "finding what a change affects across many files. Read or search directly when you know the file or name",
    server: {
      ...npx(CODEGRAPH, "serve", "--mcp", "--no-telemetry"),
      env: { CODEGRAPH_NO_UPDATE_CHECK: "1" },
    },
    supported: () => ["win32", "darwin", "linux"].includes(process.platform) && ["x64", "arm64"].includes(process.arch),
    recommend: (f) => f.codeFiles >= 200 && `${f.codeFiles} code files`,
  },
  {
    id: "playwright",
    kind: "mcp",
    title: "Playwright",
    about: "Opens your app in a browser for the UI review. Needs Chrome",
    when: "looking at a finished interface change",
    server: npx("@playwright/mcp@0.0.88", "--output-dir", `${HOME}/playwright`),
    // What earlier versions wrote, so that setup knows it as its own.
    earlier: [npx("@playwright/mcp@0.0.88")],
    recommend: (f) => f.ui && "used by the UI review",
  },
  {
    id: "figma",
    kind: "mcp",
    title: "Figma",
    about: "Reads designs from Figma. Asks you to sign in",
    when: "a task with a Figma link",
    server: { type: "http", url: "https://mcp.figma.com/mcp" },
    recommend: (f) => f.ui && "for building from a design",
  },
  {
    id: "shadcn",
    kind: "mcp",
    title: "shadcn/ui",
    about: "Looks up and adds shadcn/ui components",
    when: "adding a shadcn/ui component that the project does not have yet",
    server: npx("shadcn@4.24.1", "mcp"),
    recommend: (f) => f.shadcn && "components.json found",
  },
  {
    id: "tailwindcss-docs",
    kind: "mcp",
    title: "Tailwind CSS docs",
    about: "Searches the Tailwind docs. Small community project, downloads a search model",
    when: "a Tailwind class or setting that you are not sure of",
    server: (f) => ({
      ...npx("tailwindcss-docs-mcp@1.5.3"),
      ...(f.tailwindMajor === 3 ? { env: { TAILWIND_DOCS_MCP_DEFAULT_VERSION: "v3" } } : {}),
    }),
    recommend: () => false,
  },
  {
    id: "typescript-lsp",
    kind: "plugin",
    title: "TypeScript code navigation",
    about: "Finds definitions and usages. Needs: npm install -g typescript-language-server typescript",
    when: "definitions and usages that a text search cannot settle",
    plugin: "typescript-lsp@claude-plugins-official",
    recommend: (f) => f.typescript && "TypeScript found",
  },
  {
    id: "ponytail",
    kind: "plugin",
    title: "ponytail",
    about: "Pushes for the smallest complete change. About 2,000 tokens per session",
    plugin: "ponytail@AHAIDevTools",
    recommend: (f) => !f.empty && "existing code to keep small",
  },
  {
    id: "taste-skill",
    kind: "plugin",
    title: "taste-skill",
    about: "Original landing pages when you have no design. Adds its own check at the end of a turn",
    when: "a public landing page without a design",
    plugin: "taste-skill@AHAIDevTools",
    recommend: () => false,
  },
];
