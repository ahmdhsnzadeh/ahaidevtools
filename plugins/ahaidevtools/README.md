# AHAIDevTools

A Claude Code plugin for building features inside the structure your project already has. `/ahaidevtools:init` learns and documents the project once and lets you choose its tools. After that, Claude's own modes do the work: plan mode plans with Opus, and an approved plan is built, checked and reviewed with Sonnet. Claude asks before committing.

The other commands are `/ahaidevtools:update`, `/ahaidevtools:backup`, `/ahaidevtools:restore` and `/ahaidevtools:handoff`. It also has skills for UI/UX design, React and TypeScript code, and Persian writing, which Claude loads when a task needs them. It needs Node.js 22 or newer and Git. Install it with `npx ahaidevtools`.
