# Security and privacy

## Reporting a vulnerability

Please do not describe it in a public issue. Use **Report a vulnerability** on the [Security page](https://github.com/ahmdhsnzadeh/ahaidevtools/security) of the repository. If that button is missing, open an issue that only asks for a private contact.

Fixes are made for the newest version.

## What runs on your computer

- **Four hooks** in Claude Code: at the start of a session, when you send a message, when a plan is approved, and when Claude wants to finish. They run Node.js scripts from this package. The one for messages looks only at the mode, not at your text.
- **Your project's checks**, but only after you agree to the exact list. A changed list needs a new yes, because the commands come from the repository.
- **The tools you choose in setup.** They are programs by other authors with fixed versions, except Figma, which is a web service.

The package has no install scripts. It has one npm dependency with a fixed version, `@clack/prompts`, which draws the questions in the terminal. The plugin inside Claude does not use it.

## What leaves your computer

- AHAIDevTools collects no statistics and has no server.
- Claude itself sends what it reads to Anthropic, as in every Claude session.
- The terminal command asks npm's registry for the newest version number. It sends nothing about you or the project. `AHAIDEVTOOLS_NO_VERSION_CHECK=1` turns it off.
- npm, pnpm and Claude Code download packages and plugins when you install them.
- The Persian writing skill can download fonts from GitHub when a document needs one.
- Figma and other tools follow their own terms. CodeGraph works locally, and setup turns off its statistics and update check.

## How your files are protected

- Every change is listed before it is made, and needs your confirmation.
- Setup stops if the project changed after you approved the list.
- Old files are saved with a checksum before they are replaced or removed. If something fails half-way, the changes are taken back.
- Links are never followed out of the project.
- Setup refuses to run in your home folder or at the root of a drive.
- Backups are hidden from git, because they can contain private settings.
