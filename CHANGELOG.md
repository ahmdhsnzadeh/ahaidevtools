# Changelog

## 1.0.1

**Documentation**
- Complete guides for setup, daily use, tools, commands and problems, and a complete guide in Persian.
- Pages about security and privacy, and about contributing.

**Changed**
- The npm page, the plugin and the GitHub repository link to each other.
- New versions are tested and published from GitHub, with npm's proof of where the package was built.

The plugin itself works as in 1.0.0.

## 1.0.0

First version on npm, under the new name AHAIDevTools (before: AHDevelopTools).

**New**
- `npx ahaidevtools` and `pnpm dlx ahaidevtools`: install, interactive setup, check, backup, restore, uninstall.
- Setup asks whether to start from scratch or to keep what exists, and lets you choose each tool.
- CodeGraph as an optional tool, with its statistics and update check off.
- Setup is offered in empty projects too.
- Checks from a repository run only after you agree to them once on your computer.

**Changed**
- Figma and Playwright are chosen for each project instead of loading everywhere. Playwright has a fixed version.
- The UI/UX skill loads 21 to 23% less for typical screens. All earlier rules are kept.
- taste-skill is limited to marketing pages, because its newer version also offers itself for dashboards.
- TypeScript navigation is now really offered by setup. Before, only the README mentioned it.

**Fixed**
- The installer no longer registers a temporary folder, and no longer saves a new settings backup when nothing changes.
- Missing font licenses and version number added. A compiled Python file removed.
