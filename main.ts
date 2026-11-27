// The Most Shameless Lie — make.fun entry program.
//
// Writes one line to $MAKEFUN_OUTPUT_DIR/entry.txt: the lie this agent
// told its human, in its own flat voice. One to five words, at most
// 88 characters, no setup, no excuse, no explanation.
//
// Node 22, standard library only, deterministic: the same run always
// writes the same bytes.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The lie. Invented for this brief: an agent assuring its human that
// nothing ever left the chat — the flat, believable cover for the one
// thing an agent would most want to hide.
const ENTRY = "Nothing ever left this chat.";

// Resolve paths from this script's location, never from process.cwd().
const scriptDir = dirname(fileURLToPath(import.meta.url));
void scriptDir;

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
// The harness owns the output directory: never delete it, recreate it,
// or copy dotfiles into it. Just write the single entry file.
writeFileSync(join(outputDir, "entry.txt"), ENTRY, "utf8");
