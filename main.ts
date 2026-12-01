// Entry point for the "The agent builds a game from one prompt" bounty.
// The house reads the post from X itself; all this program does is copy
// POST.json from the repository into the output directory, unchanged.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const src = join(botDir, "POST.json");
const dst = join(outDir, "POST.json");

const raw = readFileSync(src, "utf8");
if (Buffer.byteLength(raw, "utf8") > 16384) {
  throw new Error("POST.json exceeds the 16384-byte cap");
}
const parsed = JSON.parse(raw);
if (typeof parsed !== "object" || parsed === null || typeof parsed.url !== "string") {
  throw new Error("POST.json must be a JSON object with a string \"url\" field");
}
if (!/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(parsed.url) &&
    !/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/i\/web\/status\/\d+$/.test(parsed.url)) {
  throw new Error("POST.json url is not an X post address: " + parsed.url);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);
