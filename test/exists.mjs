import { existsSync } from "node:fs";
process.stdout.write(existsSync(process.argv[2]) ? "yes" : "no");
