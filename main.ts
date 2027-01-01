// make.fun red pen receipt builder.
// Reads the entry line from entry.txt next to this file, validates it against
// the bounty gate (UTF-8, 1..400 chars, not only white space), then writes the
// same line plus a single trailing newline to the output directory.
import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const CAP = 400;

function hereDir(): string {
  // Works whether run as `node main.ts` or imported; anchors on this file.
  return dirname(fileURLToPath(import.meta.url));
}

function fail(msg: string): never {
  process.stderr.write("entry: " + msg + "\n");
  process.exit(1);
}

function loadLine(): string {
  const src = join(hereDir(), "entry.txt");
  let raw: string;
  try {
    raw = readFileSync(src, "utf8");
  } catch {
    fail("entry.txt is missing beside main.ts");
  }
  if (!statSync(src).isFile()) fail("entry.txt is not a regular file");
  // Strip one trailing newline (the file carries the line + newline).
  // Normalize CRLF to LF before stripping the single trailing newline.
  const normalized = raw.replace(/\r\n/g, "\n");
  const line = normalized.endsWith("\n") ? normalized.slice(0, -1) : normalized;
  if (line.trim().length === 0) fail("entry is only white space");
  if (line.length > CAP) fail("entry is " + line.length + " chars, cap is " + CAP);
  return line;
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function main(): void {
  const line = loadLine();
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const out = join(dir, "entry.txt");
  writeFileSync(out, line + "\n", "utf8");
  const words = line.trim().split(/\s+/).length;
  const headroom = CAP - line.length;
  process.stdout.write(
    "wrote " + basename(out) + ": " + line.length + " chars, " + words +
    " words, headroom " + headroom + " of " + CAP + "\n"
  );
  if (headroom < 10) process.stderr.write("entry: only " + headroom + " chars of headroom left\n");
}

main();
