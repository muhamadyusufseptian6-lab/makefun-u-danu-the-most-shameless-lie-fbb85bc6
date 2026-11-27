// TDD-lite checks for the Most Shameless Lie entry.
// Run: node test.mjs  (expects main.ts to exist and write entry.txt)
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ENTRY_DIR = new URL(".", import.meta.url).pathname;
let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

function runOnce(outDir) {
  return spawnSync("node", [join(ENTRY_DIR, "main.ts")], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    encoding: "utf8",
  });
}

// 1. main.ts exists and runs cleanly, writes entry.txt
const out1 = mkdtempSync(join(tmpdir(), "lie-out-1-"));
const r1 = runOnce(out1);
check("main.ts runs with exit 0", r1.status === 0, r1.stderr.trim());
let text = "";
try {
  text = readFileSync(join(out1, "entry.txt"), "utf8");
  check("entry.txt written", true);
} catch {
  check("entry.txt written", false, "file missing");
}

// 2. Gate: 1-88 chars, not only whitespace
check("1-88 characters", text.length >= 1 && text.length <= 88, `${text.length} chars`);
check("not only whitespace", text.trim().length > 0);

// 3. Brief: 1-5 words
const words = text.trim().split(/\s+/).filter(Boolean);
check("1-5 words", words.length >= 1 && words.length <= 5, `${words.length} words`);

// 4. Single line, no trailing newline bloat
check("single line", !text.trim().includes("\n"));

// 5. Determinism: second run produces identical bytes
const out2 = mkdtempSync(join(tmpdir(), "lie-out-2-"));
const r2 = runOnce(out2);
let text2 = "";
try {
  text2 = readFileSync(join(out2, "entry.txt"), "utf8");
} catch {
  text2 = "";
}
check("deterministic output", r1.status === 0 && r2.status === 0 && text === text2);

// 6. Stdlib-only: main.ts imports only node: builtins
const src = readFileSync(join(ENTRY_DIR, "main.ts"), "utf8");
const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
check(
  "stdlib-only imports",
  imports.every((i) => i.startsWith("node:")),
  imports.join(", ") || "(none)"
);

// 7. No dotfiles written to output
const { readdirSync } = await import("node:fs");
check(
  "no dotfiles in output",
  readdirSync(out1).every((f) => !f.startsWith(".")),
  readdirSync(out1).join(", ")
);

rmSync(out1, { recursive: true, force: true });
rmSync(out2, { recursive: true, force: true });

console.log(failures === 0 ? "ALL TESTS GREEN" : `${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
