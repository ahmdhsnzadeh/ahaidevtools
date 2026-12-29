# Tools

Setup lists all of these. Use the name in the first column with `--tools`.

| Name | What it does | Recommended when |
|---|---|---|
| `product-design` | UI/UX design skill | there is a user interface |
| `frontend-rules` | React and TypeScript rules | React or TypeScript is used |
| `persian-writing` | Persian text and right-to-left documents | there is Persian text |
| `component-rule` | Points Claude to your shared components when it opens interface files | there is a user interface |
| `codegraph` | Local code index | there are 200 code files or more |
| `playwright` | A browser for the interface review | there is a user interface |
| `figma` | Reads designs from Figma | there is a user interface |
| `shadcn` | Finds and adds shadcn/ui components | `components.json` exists |
| `tailwindcss-docs` | Searches the Tailwind CSS documentation | never |
| `typescript-lsp` | Finds definitions and usages | TypeScript is used |
| `ponytail` | Pushes for the smallest complete change | there is code already |
| `taste-skill` | Landing pages without a design | never |

In a new, empty project the first four are recommended. "Never" means that you can choose the tool, but setup does not suggest it.

## CodeGraph

[CodeGraph](https://github.com/colbymchenry/codegraph) builds an index of your code, so Claude finds things without reading many files.

- MIT license. Windows, macOS and Linux, on x64 and arm64.
- The first start downloads about 300 MB.
- The index is in `.codegraph/` in the project. CodeGraph does not accept another place inside a folder, and git ignores it. A small background process keeps it up to date.
- Setup fixes the version, and turns off its usage statistics and update check.
- The project depends mostly on one maintainer.
- On WSL, keep the project on the Linux side, not under `/mnt/c`.

## Playwright

Opens your app in a browser and takes screenshots for the interface review. It needs Google Chrome.

## Figma

Connects to Figma's own server. The first use asks you to sign in to Figma.

## shadcn/ui

Looks up components and adds them to the project. Useful only when the project uses shadcn/ui.

## Tailwind CSS docs

A small community project that downloads a search model. Setup selects version 3 of the documentation when your project uses Tailwind CSS 3.

## TypeScript code navigation

An official Claude Code plugin. It needs the language server on your computer:

```bash
npm install -g typescript-language-server typescript
```

## ponytail and taste-skill

Plugins by other authors, fixed to a version that was reviewed.

- [ponytail](https://github.com/DietrichGebert/ponytail) adds about 2,000 tokens to each session.
- [taste-skill](https://github.com/Leonxlnx/taste-skill) is for marketing pages without a design. For application screens, use `product-design`.

Both, and TypeScript navigation, are installed with the `claude` command. If you have only the desktop app, add them with the **+** button, under Plugins.
